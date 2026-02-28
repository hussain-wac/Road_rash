import { KeyboardControls as DreiKeyboardControls } from "@react-three/drei";
import { useMemo } from "react";

/**
 * KeyboardControls — maps physical keys to named game actions.
 *
 * Uses Drei's <KeyboardControls> which provides a React context
 * that any child can subscribe to via useKeyboardControls().
 * Adding new bindings here automatically makes them available
 * throughout the game tree.
 */

// Action names used throughout the codebase
export const Controls = {
  forward: "forward",
  left: "left",
  right: "right",
};

export default function KeyboardControls({ children }) {
  // Memoize the key map so the provider doesn't re-create on each render
  const keyMap = useMemo(
    () => [
      { name: Controls.forward, keys: ["KeyW", "ArrowUp"] },
      { name: Controls.left, keys: ["KeyA", "ArrowLeft"] },
      { name: Controls.right, keys: ["KeyD", "ArrowRight"] },
    ],
    []
  );

  return <DreiKeyboardControls map={keyMap}>{children}</DreiKeyboardControls>;
}
