import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useAtomValue } from "jotai";
import * as THREE from "three";
import { playerPositionAtom, playerYRotationAtom } from "../../store/gameStore";
import {
  CAMERA_OFFSET,
  CAMERA_LOOK_AHEAD,
  CAMERA_SMOOTHING,
} from "../core/constants";

/**
 * ChaseCamera — smooth third-person camera that follows the player.
 *
 * How it works:
 *   1. Each frame, compute the IDEAL camera position: offset behind
 *      the player in their local space (respects rotation).
 *   2. Lerp the actual camera position toward the ideal position.
 *      The low lerp factor (CAMERA_SMOOTHING) creates a cinematic
 *      "rubber band" delay.
 *   3. Compute a look-at target slightly AHEAD of the player so the
 *      camera anticipates the direction of travel.
 *
 * Why not use Drei's <OrbitControls>?
 *   • We need the camera to auto-follow without user input.
 *   • OrbitControls fights with programmatic camera updates.
 */

const _idealPosition = new THREE.Vector3();
const _idealLookAt = new THREE.Vector3();
const _currentPosition = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3();
const _forward = new THREE.Vector3();

export default function ChaseCamera() {
  const { camera } = useThree();
  const currentLookAt = useRef(new THREE.Vector3());

  // Read Jotai atoms — these are updated every frame by PlayerController
  const position = useAtomValue(playerPositionAtom);
  const yRotation = useAtomValue(playerYRotationAtom);

  useFrame(() => {
    // Player's forward direction
    _forward.set(0, 0, -1);
    _forward.applyAxisAngle(new THREE.Vector3(0, 1, 0), yRotation);

    // ── Ideal camera position (behind and above player) ──
    _idealPosition.set(
      position[0] - _forward.x * CAMERA_OFFSET[2],
      position[1] + CAMERA_OFFSET[1],
      position[2] - _forward.z * CAMERA_OFFSET[2]
    );

    // ── Ideal look-at target (slightly ahead of player) ──
    _idealLookAt.set(
      position[0] + _forward.x * CAMERA_LOOK_AHEAD,
      position[1] + 1,
      position[2] + _forward.z * CAMERA_LOOK_AHEAD
    );

    // ── Smooth interpolation ─────────────────────────────
    _currentPosition.copy(camera.position);
    _currentPosition.lerp(_idealPosition, CAMERA_SMOOTHING);
    camera.position.copy(_currentPosition);

    currentLookAt.current.lerp(_idealLookAt, CAMERA_SMOOTHING);
    camera.lookAt(currentLookAt.current);
  });

  return null; // This component only manipulates the camera — no JSX output
}
