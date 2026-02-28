import Physics from "./core/Physics";
import PostProcessing from "./core/PostProcessing";
import KeyboardControls from "./core/KeyboardControls";
import PlayerController from "./player/PlayerController";
import ChaseCamera from "./camera/ChaseCamera";
import Ground from "./world/Ground";
import Track from "./world/Track";
import Environment from "./world/Environment";

/**
 * GameScene — top-level compositor that assembles the 3D world.
 *
 * Render order matters:
 *   1. Environment  — sets lighting / sky (renders first)
 *   2. Physics      — Rapier provider wraps everything physical
 *     3. Ground     — static collision surface
 *     4. Track      — visual road + scenery (trees, buildings, guardrails)
 *     5. Player     — dynamic body + bike mesh
 *   6. Camera       — reads player atoms, no physics needed
 *   7. PostProcess  — bloom, vignette, chromatic aberration
 *
 * KeyboardControls wraps everything so input is available globally.
 */
export default function GameScene() {
  return (
    <KeyboardControls>
      <Environment />
      <Physics>
        <Ground />
        <Track />
        <PlayerController />
      </Physics>
      <ChaseCamera />
      <PostProcessing />
    </KeyboardControls>
  );
}
