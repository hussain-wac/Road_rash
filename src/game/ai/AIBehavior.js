/**
 * AIBehavior.js — State machine for AI racer combat behavior.
 *
 * States:
 *   RACING      → normal driving, checking for attack opportunities
 *   ATTACKING   → executing a melee attack animation
 *   RECOVERING  → cooldown after attacking or being hit
 *   KNOCKED_DOWN → tumbling, no control
 *   SWERVING    → defensive dodge after being hit
 *
 * This is a pure logic module — no React, no rendering.
 * Returns actions that the AIRacer component applies to its RigidBody.
 */

import {
  AI_ATTACK_CHANCE,
  AI_ATTACK_RECOVERY,
  AI_SWERVE_DURATION,
  KNOCKDOWN_DURATION,
  ATTACK_RANGE,
} from "../core/constants";

export const AI_STATES = {
  RACING: "racing",
  ATTACKING: "attacking",
  RECOVERING: "recovering",
  KNOCKED_DOWN: "knocked_down",
  SWERVING: "swerving",
};

/**
 * Create a new AI behavior state.
 */
export function createAIState() {
  return {
    state: AI_STATES.RACING,
    stateTimer: 0,
    attackSide: null, // "left" or "right"
    swerveDirection: 0, // -1 or 1
  };
}

/**
 * Update AI state machine. Returns the new state + action to perform.
 *
 * @param {object} aiState — mutable state object
 * @param {number} dt — delta time
 * @param {number} distToPlayer — distance to player in XZ plane
 * @param {string} sideOfPlayer — "left"|"right"|null
 * @param {boolean} wasHit — was this AI hit this frame?
 * @returns {{ state: string, action: string|null, attackSide: string|null }}
 */
export function updateAIBehavior(
  aiState,
  dt,
  distToPlayer,
  sideOfPlayer,
  wasHit
) {
  aiState.stateTimer -= dt;

  // ── Knockdown overrides everything ─────────────────────
  if (aiState.state === AI_STATES.KNOCKED_DOWN) {
    if (aiState.stateTimer <= 0) {
      aiState.state = AI_STATES.RACING;
      return { state: AI_STATES.RACING, action: "recover", attackSide: null };
    }
    return { state: AI_STATES.KNOCKED_DOWN, action: null, attackSide: null };
  }

  // ── If hit, enter swerve ───────────────────────────────
  if (wasHit && aiState.state !== AI_STATES.KNOCKED_DOWN) {
    aiState.state = AI_STATES.SWERVING;
    aiState.stateTimer = AI_SWERVE_DURATION;
    aiState.swerveDirection = Math.random() > 0.5 ? 1 : -1;
    return { state: AI_STATES.SWERVING, action: "swerve", attackSide: null };
  }

  // ── State transitions ──────────────────────────────────
  switch (aiState.state) {
    case AI_STATES.RACING: {
      // Check if we should attack
      if (
        distToPlayer < ATTACK_RANGE * 1.2 &&
        sideOfPlayer !== null &&
        Math.random() < AI_ATTACK_CHANCE
      ) {
        aiState.state = AI_STATES.ATTACKING;
        aiState.stateTimer = 0.3; // attack animation duration
        aiState.attackSide = sideOfPlayer;
        return {
          state: AI_STATES.ATTACKING,
          action: "attack",
          attackSide: sideOfPlayer,
        };
      }
      return { state: AI_STATES.RACING, action: "drive", attackSide: null };
    }

    case AI_STATES.ATTACKING: {
      if (aiState.stateTimer <= 0) {
        aiState.state = AI_STATES.RECOVERING;
        aiState.stateTimer = AI_ATTACK_RECOVERY;
        return { state: AI_STATES.RECOVERING, action: null, attackSide: null };
      }
      return {
        state: AI_STATES.ATTACKING,
        action: "attack",
        attackSide: aiState.attackSide,
      };
    }

    case AI_STATES.RECOVERING: {
      if (aiState.stateTimer <= 0) {
        aiState.state = AI_STATES.RACING;
      }
      return { state: aiState.state, action: "drive", attackSide: null };
    }

    case AI_STATES.SWERVING: {
      if (aiState.stateTimer <= 0) {
        aiState.state = AI_STATES.RACING;
        return { state: AI_STATES.RACING, action: "drive", attackSide: null };
      }
      return {
        state: AI_STATES.SWERVING,
        action: "swerve",
        attackSide: null,
        swerveDir: aiState.swerveDirection,
      };
    }

    default:
      return { state: AI_STATES.RACING, action: "drive", attackSide: null };
  }
}

/**
 * Trigger knockdown state.
 */
export function triggerAIKnockdown(aiState) {
  aiState.state = AI_STATES.KNOCKED_DOWN;
  aiState.stateTimer = KNOCKDOWN_DURATION;
}
