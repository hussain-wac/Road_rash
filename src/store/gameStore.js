import { atom } from "jotai";

/**
 * gameStore.js — Jotai atoms for shared game state.
 *
 * Why Jotai instead of prop-drilling or context?
 *   • Fine-grained subscriptions — only components that READ an atom re-render.
 *   • The player controller WRITES position/rotation every frame,
 *     but only the camera (and HUD) need to read them.
 *   • Zero boilerplate compared to Zustand for this simple case.
 *
 * These atoms are intentionally primitive (arrays, numbers) so
 * Three.js objects aren't stored in React state (which would
 * trigger unnecessary serialisation).
 */

// Player world position [x, y, z] — updated every frame by PlayerController
export const playerPositionAtom = atom([0, 0.5, 0]);

// Player rotation quaternion [x, y, z, w] — updated every frame
export const playerRotationAtom = atom([0, 0, 0, 1]);

// Current forward speed (scalar, m/s) — for HUD display
export const speedAtom = atom(0);

// Player's forward direction as euler Y rotation (radians)
export const playerYRotationAtom = atom(0);
