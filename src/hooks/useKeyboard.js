import { useKeyboardControls } from "@react-three/drei";
import { Controls } from "../game/core/KeyboardControls";

/**
 * useKeyboard — convenience hook that returns the current pressed
 * state of all game actions as a flat object.
 *
 * Returns the *subscribed* selector form so it only causes a
 * re-render when a key actually changes state.
 *
 * Usage:
 *   const get = useKeyboard();
 *   // inside useFrame:
 *   const { forward, left, right } = get();
 */
export function useKeyboard() {
  // The [1] element is the imperative `get` function —
  // call it inside useFrame to avoid React re-renders entirely.
  const [, get] = useKeyboardControls();
  return get;
}
