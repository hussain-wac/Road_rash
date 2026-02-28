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

// ─── Combat ───────────────────────────────────────────────
export const ATTACK_RANGE = 3.0; // max distance to land a hit (meters)
export const ATTACK_SIDE_ANGLE = 1.2; // radians — how far to the side target can be
export const ATTACK_COOLDOWN = 0.6; // seconds between attacks
export const HIT_DAMAGE = 20; // damage per successful punch
export const CRITICAL_DAMAGE = 35; // damage on a "strong" hit
export const MAX_HEALTH = 100; // starting health for all racers
export const KNOCKDOWN_THRESHOLD = 0; // health at or below triggers knockdown
export const KNOCKDOWN_FORCE = 8; // impulse applied on knockdown
export const KNOCKDOWN_DURATION = 3.0; // seconds of disabled control
export const KNOCKDOWN_RECOVERY_HEALTH = 40; // health restored after recovery

// ─── Emotional Feedback ──────────────────────────────────
export const SLOW_MO_DURATION = 0.5; // seconds of slow motion
export const SLOW_MO_SCALE = 0.2; // time scale during slow-mo (1.0 = normal)
export const SHAKE_INTENSITY = 0.3; // camera shake amplitude
export const SHAKE_DURATION = 0.3; // camera shake duration (seconds)
export const FLASH_DURATION = 0.2; // screen flash duration (seconds)

// ─── AI Racers ────────────────────────────────────────────
export const AI_COUNT = 3; // number of AI opponents
export const AI_MAX_SPEED = 25; // slightly slower than player
export const AI_ACCELERATION = 12;
export const AI_ATTACK_CHANCE = 0.015; // probability per frame to initiate attack
export const AI_ATTACK_RECOVERY = 1.5; // seconds AI waits after attacking
export const AI_SWERVE_DURATION = 0.8; // defensive swerve after being hit
export const AI_LANE_VARIATION = 3; // max lateral offset from center lane
