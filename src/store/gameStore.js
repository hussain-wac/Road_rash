import { atom } from "jotai";
import { MAX_HEALTH } from "../game/core/constants";

/**
 * gameStore.js — Jotai atoms for shared game state.
 *
 * Architecture:
 *   • Primitive values only — avoids Three.js object serialisation.
 *   • Player controller WRITES, camera/HUD READ — one-way data flow.
 *   • Combat events are transient — written on hit, consumed by effects.
 *   • Racer registry is a ref-based Map (not an atom) to avoid re-renders
 *     on every frame's position update. Only the CombatSystem reads it.
 */

// ─── Player Movement ──────────────────────────────────────
export const playerPositionAtom = atom([0, 0.5, 0]);
export const playerRotationAtom = atom([0, 0, 0, 1]);
export const speedAtom = atom(0);
export const playerYRotationAtom = atom(0);

// ─── Player Health ────────────────────────────────────────
export const playerHealthAtom = atom(MAX_HEALTH);

// ─── Player Combat State ──────────────────────────────────
// "idle" | "attacking_left" | "attacking_right" | "knocked_down" | "recovering"
export const playerCombatStateAtom = atom("idle");

// ─── Combat Events (transient — for triggering effects) ──
// { type: "hit"|"knockdown", attackerId, targetId, side, damage, position, timestamp }
export const combatEventAtom = atom(null);

// ─── Emotional Feedback Triggers ──────────────────────────
export const slowMotionAtom = atom(false);
export const cameraShakeAtom = atom(0); // shake intensity (0 = none)
export const screenFlashAtom = atom(null); // { color, timestamp }

// ─── AI Racer Health (indexed by racer ID) ────────────────
export const aiHealthAtom = atom({
  ai_0: MAX_HEALTH,
  ai_1: MAX_HEALTH,
  ai_2: MAX_HEALTH,
});

// ─── AI Combat States ─────────────────────────────────────
export const aiCombatStatesAtom = atom({
  ai_0: "racing",
  ai_1: "racing",
  ai_2: "racing",
});
