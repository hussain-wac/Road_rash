/**
 * constants.js — Central configuration for all gameplay tuning values.
 *
 * Keep every magic number here so designers (or future you) can tweak
 * the game feel from a single file without hunting through components.
 */

// ─── Physics ──────────────────────────────────────────────
export const GRAVITY = [0, -9.81, 0];
export const PHYSICS_DEBUG = false; // toggle Rapier debug wireframes

// ─── Player Movement ─────────────────────────────────────
export const MAX_SPEED = 30; // m/s — top forward velocity
export const ACCELERATION_FORCE = 15; // impulse strength per frame
export const BRAKE_DAMPING = 0.98; // velocity multiplier when no input
export const TURN_SPEED = 2.5; // radians/sec at full input
export const LEAN_ANGLE = 0.15; // visual lean on turns (radians)

// ─── Camera ───────────────────────────────────────────────
export const CAMERA_OFFSET = [0, 4, 8]; // [x, y, z] behind player
export const CAMERA_LOOK_AHEAD = 3; // look slightly ahead of player
export const CAMERA_SMOOTHING = 0.08; // lerp factor (lower = smoother)

// ─── World ────────────────────────────────────────────────
export const GROUND_SIZE = 500; // half-extent of ground plane
export const TRACK_WIDTH = 12; // road width in meters
export const TRACK_LENGTH = 400; // road length in meters
