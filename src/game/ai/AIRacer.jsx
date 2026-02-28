import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import { useAtomValue, useSetAtom } from "jotai";
import * as THREE from "three";
import {
  playerPositionAtom,
  playerYRotationAtom,
  aiHealthAtom,
  aiCombatStatesAtom,
  combatEventAtom,
  playerHealthAtom,
  cameraShakeAtom,
  screenFlashAtom,
  slowMotionAtom,
  playerCombatStateAtom,
} from "../../store/gameStore";
import {
  AI_MAX_SPEED,
  AI_ACCELERATION,
  AI_LANE_VARIATION,
  TRACK_WIDTH,
  TRACK_LENGTH,
  HIT_DAMAGE,
  KNOCKDOWN_FORCE,
  SHAKE_INTENSITY,
  MAX_HEALTH,
  KNOCKDOWN_RECOVERY_HEALTH,
} from "../core/constants";
import {
  createAIState,
  updateAIBehavior,
  triggerAIKnockdown,
  AI_STATES,
} from "./AIBehavior";
import { isInAttackRange, getAttackSide } from "../combat/combatUtils";

/**
 * AIRacer — self-contained AI opponent with physics, movement, and combat.
 *
 * Each AIRacer:
 *   1. Drives forward autonomously with slight lane wander
 *   2. Runs its own AI behavior state machine
 *   3. Attacks the player when close and in position
 *   4. Takes damage and can be knocked down
 *   5. Recovers and resumes racing
 *
 * Uses a ref-based position/rotation tracker instead of atoms for its
 * own state — only the player's position is read from Jotai.
 */

const _aiForward = new THREE.Vector3();
const _aiQuat = new THREE.Quaternion();
const _aiEuler = new THREE.Euler();
const _toPlayer = new THREE.Vector3();

// Bike colors for variety
const BIKE_COLORS = ["#2563eb", "#16a34a", "#d97706"];
const RIDER_COLORS = ["#1e293b", "#1e3a2f", "#3b1f0b"];

export default function AIRacer({ id, startPosition, color, riderColor }) {
  const bodyRef = useRef(null);
  const bikeGroupRef = useRef(null);
  const yRotation = useRef(0);
  const aiState = useRef(createAIState());
  const aiPosition = useRef([...startPosition]);
  const attackCooldown = useRef(0);
  const laneTarget = useRef(0);
  const laneTimer = useRef(Math.random() * 3);
  const wasHitRef = useRef(false);

  // Read player position (Jotai atom)
  const playerPos = useAtomValue(playerPositionAtom);
  const playerYRot = useAtomValue(playerYRotationAtom);
  const playerHealth = useAtomValue(playerHealthAtom);
  const playerCombatState = useAtomValue(playerCombatStateAtom);

  // Writers
  const setAiHealth = useSetAtom(aiHealthAtom);
  const setAiCombatStates = useSetAtom(aiCombatStatesAtom);
  const setCombatEvent = useSetAtom(combatEventAtom);
  const setPlayerHealth = useSetAtom(playerHealthAtom);
  const setCameraShake = useSetAtom(cameraShakeAtom);
  const setScreenFlash = useSetAtom(screenFlashAtom);
  const setSlowMotion = useSetAtom(slowMotionAtom);

  useFrame((_, delta) => {
    const body = bodyRef.current;
    if (!body) return;

    const dt = Math.min(delta, 0.05);
    attackCooldown.current = Math.max(0, attackCooldown.current - dt);

    // Current AI position
    const pos = body.translation();
    aiPosition.current = [pos.x, pos.y, pos.z];

    // Distance and side detection relative to player
    _toPlayer.set(playerPos[0] - pos.x, 0, playerPos[2] - pos.z);
    const distToPlayer = _toPlayer.length();
    const sideOfPlayer = getAttackSide(
      aiPosition.current,
      yRotation.current,
      playerPos
    );

    // ── AI Behavior State Machine ────────────────────────
    const wasHit = wasHitRef.current;
    wasHitRef.current = false;

    const behavior = updateAIBehavior(
      aiState.current,
      dt,
      distToPlayer,
      sideOfPlayer,
      wasHit
    );

    // Update atom for HUD display
    setAiCombatStates((prev) => ({
      ...prev,
      [id]: behavior.state,
    }));

    // ── Knocked down — just apply tumble, no control ─────
    if (behavior.state === AI_STATES.KNOCKED_DOWN) {
      if (behavior.action === "recover") {
        // Reset health partially on recovery
        setAiHealth((prev) => ({
          ...prev,
          [id]: KNOCKDOWN_RECOVERY_HEALTH,
        }));
        // Reset position to upright
        body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      }

      // Visual tumble
      if (bikeGroupRef.current) {
        bikeGroupRef.current.rotation.z = Math.sin(Date.now() * 0.01) * 0.5;
        bikeGroupRef.current.rotation.x = Math.sin(Date.now() * 0.008) * 0.3;
      }
      return;
    }

    // Reset visual rotation
    if (bikeGroupRef.current) {
      bikeGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        bikeGroupRef.current.rotation.z,
        0,
        0.1
      );
      bikeGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        bikeGroupRef.current.rotation.x,
        0,
        0.1
      );
    }

    // ── AI Attack → damage player ────────────────────────
    if (
      behavior.action === "attack" &&
      attackCooldown.current <= 0 &&
      distToPlayer < 3.5 &&
      sideOfPlayer !== null &&
      playerCombatState !== "knocked_down"
    ) {
      attackCooldown.current = 1.5;

      const damage = HIT_DAMAGE;
      const newHealth = Math.max(0, playerHealth - damage);
      setPlayerHealth(newHealth);

      // Trigger combat event for effects
      setCombatEvent({
        type: newHealth <= 0 ? "knockdown" : "hit",
        attackerId: id,
        targetId: "player",
        side: sideOfPlayer,
        damage,
        position: [...playerPos],
        timestamp: Date.now(),
      });

      // Trigger feedback
      setCameraShake(SHAKE_INTENSITY * 0.7);
      setScreenFlash({ color: "#ff0000", timestamp: Date.now() });
    }

    // ── Lane wander ──────────────────────────────────────
    laneTimer.current -= dt;
    if (laneTimer.current <= 0) {
      laneTarget.current = (Math.random() - 0.5) * AI_LANE_VARIATION * 2;
      laneTimer.current = 2 + Math.random() * 4;
    }

    // ── Steering toward lane target ──────────────────────
    const lateralError = laneTarget.current - pos.x;
    let steerAdjust = THREE.MathUtils.clamp(lateralError * 0.02, -0.03, 0.03);

    // Swerve behavior — stronger lateral push
    if (behavior.action === "swerve" && behavior.swerveDir) {
      steerAdjust += behavior.swerveDir * 0.05;
    }

    yRotation.current += steerAdjust;

    // Keep within track bounds
    const trackHalfWidth = TRACK_WIDTH / 2 - 1;
    if (pos.x < -trackHalfWidth) yRotation.current += 0.02;
    if (pos.x > trackHalfWidth) yRotation.current -= 0.02;

    // Apply rotation
    _aiEuler.set(0, yRotation.current, 0);
    _aiQuat.setFromEuler(_aiEuler);
    body.setRotation(
      { x: _aiQuat.x, y: _aiQuat.y, z: _aiQuat.z, w: _aiQuat.w },
      true
    );

    // ── Forward movement ─────────────────────────────────
    _aiForward.set(0, 0, -1).applyQuaternion(_aiQuat);

    const linvel = body.linvel();
    const currentSpeed = new THREE.Vector3(linvel.x, 0, linvel.z).dot(
      _aiForward
    );

    if (currentSpeed < AI_MAX_SPEED) {
      body.applyImpulse(
        {
          x: _aiForward.x * AI_ACCELERATION * dt,
          y: 0,
          z: _aiForward.z * AI_ACCELERATION * dt,
        },
        true
      );
    }

    // ── Wrap around track ────────────────────────────────
    if (pos.z < -TRACK_LENGTH / 2) {
      body.setTranslation(
        { x: pos.x, y: pos.y, z: TRACK_LENGTH / 2 - 5 },
        true
      );
    }
    if (pos.z > TRACK_LENGTH / 2) {
      body.setTranslation(
        { x: pos.x, y: pos.y, z: -TRACK_LENGTH / 2 + 5 },
        true
      );
    }
  });

  /**
   * Called by CombatSystem when this AI takes damage.
   */
  const takeDamage = (damage, knockdown) => {
    wasHitRef.current = true;
    setAiHealth((prev) => {
      const newHealth = Math.max(0, (prev[id] || MAX_HEALTH) - damage);
      return { ...prev, [id]: newHealth };
    });

    if (knockdown) {
      triggerAIKnockdown(aiState.current);
      // Apply knockdown impulse
      const body = bodyRef.current;
      if (body) {
        body.applyImpulse(
          {
            x: (Math.random() - 0.5) * KNOCKDOWN_FORCE,
            y: KNOCKDOWN_FORCE * 0.5,
            z: (Math.random() - 0.5) * KNOCKDOWN_FORCE * 0.3,
          },
          true
        );
      }
    }
  };

  // Expose takeDamage via ref for CombatSystem
  const racerRef = useRef({
    takeDamage,
    getPosition: () => aiPosition.current,
    id,
  });
  racerRef.current.takeDamage = takeDamage;
  racerRef.current.getPosition = () => aiPosition.current;
  racerRef.current.getYRotation = () => yRotation.current;

  // Register on mount — store ref globally
  useMemo(() => {
    if (!window.__aiRacerRegistry) window.__aiRacerRegistry = {};
    window.__aiRacerRegistry[id] = racerRef.current;
  }, [id]);

  return (
    <RigidBody
      ref={bodyRef}
      type="dynamic"
      position={startPosition}
      colliders={false}
      mass={5}
      linearDamping={0.5}
      angularDamping={5}
      lockRotations
    >
      <CuboidCollider args={[0.4, 0.5, 0.9]} position={[0, 0.5, 0]} />
      <group ref={bikeGroupRef}>
        {/* ═══ AI Bike — simplified version ═══ */}

        {/* Body */}
        <mesh position={[0, 0.5, -0.1]} castShadow>
          <boxGeometry args={[0.55, 0.28, 1.3]} />
          <meshStandardMaterial
            color={color}
            metalness={0.7}
            roughness={0.25}
          />
        </mesh>

        {/* Lower frame */}
        <mesh position={[0, 0.32, 0]} castShadow>
          <boxGeometry args={[0.35, 0.12, 1.4]} />
          <meshStandardMaterial
            color="#1a1a2e"
            metalness={0.5}
            roughness={0.4}
          />
        </mesh>

        {/* Seat */}
        <mesh position={[0, 0.68, 0.2]} castShadow>
          <boxGeometry args={[0.4, 0.1, 0.65]} />
          <meshStandardMaterial color="#1a1a2e" roughness={0.95} />
        </mesh>

        {/* Front wheel */}
        <mesh
          position={[0, 0.18, -0.65]}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
        >
          <torusGeometry args={[0.18, 0.06, 8, 16]} />
          <meshStandardMaterial color="#111" roughness={0.85} />
        </mesh>

        {/* Rear wheel */}
        <mesh
          position={[0, 0.18, 0.55]}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
        >
          <torusGeometry args={[0.2, 0.07, 8, 16]} />
          <meshStandardMaterial color="#111" roughness={0.85} />
        </mesh>

        {/* Handlebar */}
        <mesh
          position={[0, 0.82, -0.65]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.02, 0.02, 0.6, 8]} />
          <meshStandardMaterial color="#888" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* ═══ Rider ═══ */}
        {/* Torso */}
        <mesh position={[0, 0.95, 0.05]} rotation={[0.3, 0, 0]} castShadow>
          <boxGeometry args={[0.35, 0.4, 0.25]} />
          <meshStandardMaterial color={riderColor} roughness={0.9} />
        </mesh>

        {/* Head */}
        <mesh position={[0, 1.22, -0.1]} castShadow>
          <sphereGeometry args={[0.13, 10, 8]} />
          <meshStandardMaterial
            color={riderColor}
            metalness={0.4}
            roughness={0.3}
          />
        </mesh>

        {/* Arms */}
        <mesh
          position={[-0.22, 0.88, -0.25]}
          rotation={[-0.8, 0, -0.2]}
          castShadow
        >
          <boxGeometry args={[0.08, 0.35, 0.08]} />
          <meshStandardMaterial color={riderColor} roughness={0.9} />
        </mesh>
        <mesh
          position={[0.22, 0.88, -0.25]}
          rotation={[-0.8, 0, 0.2]}
          castShadow
        >
          <boxGeometry args={[0.08, 0.35, 0.08]} />
          <meshStandardMaterial color={riderColor} roughness={0.9} />
        </mesh>

        {/* Tail light */}
        <mesh position={[0, 0.62, 0.73]}>
          <boxGeometry args={[0.2, 0.04, 0.02]} />
          <meshStandardMaterial
            color="#ff0000"
            emissive="#ff0000"
            emissiveIntensity={2}
          />
        </mesh>

        {/* Number plate — unique identifier */}
        <mesh position={[0, 0.55, 0.76]}>
          <boxGeometry args={[0.25, 0.12, 0.01]} />
          <meshStandardMaterial color="#fff" roughness={0.3} />
        </mesh>
      </group>
    </RigidBody>
  );
}

AIRacer.defaultProps = {
  color: "#2563eb",
  riderColor: "#1e293b",
};
