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
  attackLeft: "attackLeft",
  attackRight: "attackRight",
};

export default function KeyboardControls({ children }) {
  const keyMap = useMemo(
    () => [
      { name: Controls.forward, keys: ["KeyW", "ArrowUp"] },
      { name: Controls.left, keys: ["KeyA", "ArrowLeft"] },
      { name: Controls.right, keys: ["KeyD", "ArrowRight"] },
      { name: Controls.attackLeft, keys: ["KeyQ"] },
      { name: Controls.attackRight, keys: ["KeyE"] },
    ],
    []
  );

  return <DreiKeyboardControls map={keyMap}>{children}</DreiKeyboardControls>;
}
