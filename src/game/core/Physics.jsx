import { Physics as RapierPhysics } from "@react-three/rapier";
import { GRAVITY, PHYSICS_DEBUG } from "./constants";

/**
 * Physics — thin wrapper around Rapier's <Physics> provider.
 *
 * Centralises gravity and debug config so child components don't
 * need to know about Rapier directly.
 */
export default function Physics({ children }) {
  return (
    <RapierPhysics gravity={GRAVITY} debug={PHYSICS_DEBUG}>
      {children}
    </RapierPhysics>
  );
}
