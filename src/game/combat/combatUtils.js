import * as THREE from "three";
import {
  ATTACK_RANGE,
  ATTACK_SIDE_ANGLE,
  HIT_DAMAGE,
  CRITICAL_DAMAGE,
  KNOCKDOWN_THRESHOLD,
} from "../core/constants";

/**
 * combatUtils.js — Pure utility functions for combat calculations.
 *
 * No React, no state — just geometry math. This keeps combat logic
 * testable and decoupled from rendering.
 */

const _toTarget = new THREE.Vector3();
const _attackerForward = new THREE.Vector3();
const _attackerRight = new THREE.Vector3();

/**
 * Check if a target is within melee attack range of the attacker.
 * @param {[number,number,number]} attackerPos
 * @param {[number,number,number]} targetPos
 * @returns {boolean}
 */
export function isInAttackRange(attackerPos, targetPos) {
  _toTarget.set(
    targetPos[0] - attackerPos[0],
    0, // ignore Y — combat is lateral
    targetPos[2] - attackerPos[2]
  );
  return _toTarget.length() <= ATTACK_RANGE;
}

/**
 * Determine which side a target is on relative to the attacker.
 * @param {[number,number,number]} attackerPos
 * @param {number} attackerYRotation — radians
 * @param {[number,number,number]} targetPos
 * @returns {"left"|"right"|null} — null if target is not to either side
 */
export function getAttackSide(attackerPos, attackerYRotation, targetPos) {
  // Attacker's forward direction
  _attackerForward.set(0, 0, -1);
  _attackerForward.applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    attackerYRotation
  );

  // Attacker's right direction
  _attackerRight.set(_attackerForward.z, 0, -_attackerForward.x);

  // Vector to target (XZ plane)
  _toTarget.set(
    targetPos[0] - attackerPos[0],
    0,
    targetPos[2] - attackerPos[2]
  );
  _toTarget.normalize();

  // Dot with right vector: positive = right side, negative = left side
  const sideDot = _toTarget.dot(_attackerRight);

  // Dot with forward: must be roughly alongside (not behind or far ahead)
  const forwardDot = _toTarget.dot(_attackerForward);

  // Target should be roughly to the side, not directly ahead or behind
  if (Math.abs(forwardDot) > Math.cos(ATTACK_SIDE_ANGLE)) return null;

  if (sideDot > 0.2) return "right";
  if (sideDot < -0.2) return "left";
  return null;
}

/**
 * Calculate damage based on relative speed difference.
 * Faster attacker = more damage.
 * @param {number} attackerSpeed
 * @param {number} targetSpeed
 * @returns {number}
 */
export function calculateDamage(attackerSpeed, targetSpeed) {
  const speedDiff = Math.abs(attackerSpeed - targetSpeed);
  // Higher speed difference = critical hit chance
  if (speedDiff > 5) return CRITICAL_DAMAGE;
  return HIT_DAMAGE;
}

/**
 * Should this hit cause a knockdown?
 * @param {number} currentHealth
 * @param {number} damage
 * @returns {boolean}
 */
export function shouldKnockdown(currentHealth, damage) {
  return currentHealth - damage <= KNOCKDOWN_THRESHOLD;
}

/**
 * Get the knock impulse direction (away from attacker).
 * @param {[number,number,number]} attackerPos
 * @param {[number,number,number]} targetPos
 * @returns {{x: number, y: number, z: number}}
 */
export function getKnockDirection(attackerPos, targetPos) {
  _toTarget.set(
    targetPos[0] - attackerPos[0],
    0,
    targetPos[2] - attackerPos[2]
  );
  _toTarget.normalize();
  return { x: _toTarget.x, y: 0.5, z: _toTarget.z };
}
