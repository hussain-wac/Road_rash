import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RigidBody } from "@react-three/rapier";
import { useSetAtom } from "jotai";
import * as THREE from "three";
import { useKeyboard } from "../../hooks/useKeyboard";
import {
  playerPositionAtom,
  playerYRotationAtom,
  speedAtom,
} from "../../store/gameStore";
import {
  ACCELERATION_FORCE,
  MAX_SPEED,
  TURN_SPEED,
  LEAN_ANGLE,
  BRAKE_DAMPING,
} from "../core/constants";
import PlayerBike from "./PlayerBike";

/**
 * PlayerController — owns the physics body and drives it each frame.
 *
 * Design choices:
 *   • We use a DYNAMIC RigidBody with manual velocity control rather
 *     than kinematic, so the bike interacts naturally with the world.
 *   • Rotation is applied directly to the body (not via torque) for
 *     snappy, arcade-style turning.
 *   • Position/rotation are published to Jotai atoms so the camera
 *     can read them WITHOUT causing React re-renders.
 *   • The visual bike mesh is a child of the RigidBody, so it moves
 *     automatically — no manual sync needed.
 */

// Reusable vector to avoid garbage collection pressure
const _velocity = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();

export default function PlayerController() {
  const bodyRef = useRef(null);
  const bikeRef = useRef(null);
  const getKeys = useKeyboard();

  // Jotai setters — calling these does NOT re-render this component
  const setPosition = useSetAtom(playerPositionAtom);
  const setYRotation = useSetAtom(playerYRotationAtom);
  const setSpeed = useSetAtom(speedAtom);

  // Track current y-rotation in a ref (avoids state)
  const yRotation = useRef(0);

  useFrame((_, delta) => {
    const body = bodyRef.current;
    if (!body) return;

    // Clamp delta to prevent physics explosion after tab-switch
    const dt = Math.min(delta, 0.05);

    const { forward, left, right } = getKeys();

    // ── Turning ──────────────────────────────────────────
    if (left) yRotation.current += TURN_SPEED * dt;
    if (right) yRotation.current -= TURN_SPEED * dt;

    // Apply rotation to the rigid body via quaternion
    _euler.set(0, yRotation.current, 0);
    _quat.setFromEuler(_euler);
    body.setRotation({ x: _quat.x, y: _quat.y, z: _quat.z, w: _quat.w }, true);

    // ── Forward movement ─────────────────────────────────
    // Get current velocity
    const linvel = body.linvel();
    _velocity.set(linvel.x, linvel.y, linvel.z);

    // Compute forward direction from current rotation
    _forward.set(0, 0, -1).applyQuaternion(_quat);

    // Project current velocity onto forward axis to get speed
    const currentSpeed = _velocity.dot(_forward);

    if (forward && currentSpeed < MAX_SPEED) {
      // Apply acceleration impulse in forward direction
      body.applyImpulse(
        {
          x: _forward.x * ACCELERATION_FORCE * dt,
          y: 0,
          z: _forward.z * ACCELERATION_FORCE * dt,
        },
        true
      );
    } else if (!forward) {
      // Natural deceleration when no input
      body.setLinvel(
        {
          x: linvel.x * BRAKE_DAMPING,
          y: linvel.y,
          z: linvel.z * BRAKE_DAMPING,
        },
        true
      );
    }

    // ── Visual lean on turns ─────────────────────────────
    if (bikeRef.current) {
      const leanTarget = (left ? 1 : 0) - (right ? 1 : 0);
      bikeRef.current.rotation.z = THREE.MathUtils.lerp(
        bikeRef.current.rotation.z,
        leanTarget * LEAN_ANGLE,
        0.1
      );
    }

    // ── Publish state to Jotai (no re-render) ────────────
    const pos = body.translation();
    setPosition([pos.x, pos.y, pos.z]);
    setYRotation(yRotation.current);
    setSpeed(Math.abs(currentSpeed));
  });

  return (
    <RigidBody
      ref={bodyRef}
      type="dynamic"
      position={[0, 1, 0]}
      colliders={false}
      mass={5}
      linearDamping={0.5}
      angularDamping={5}
      enabledRotations={[false, false, false]} // we control rotation manually
      lockRotations={true}
    >
      {/* Cuboid collider sized to match the bike body */}
      <PlayerBike ref={bikeRef} />
    </RigidBody>
  );
}
