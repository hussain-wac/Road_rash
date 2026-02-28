import { forwardRef } from "react";
import { CuboidCollider } from "@react-three/rapier";

/**
 * PlayerBike — detailed placeholder motorcycle mesh built from primitives.
 *
 * Upgraded with:
 *   • More detailed frame geometry
 *   • Engine block
 *   • Fork tubes
 *   • Mudguards/fenders
 *   • Better materials with metalness/roughness
 *   • Rider placeholder silhouette
 *
 * Once we have a real GLTF model we can swap this out without
 * touching PlayerController at all (it only uses the ref).
 */

const BIKE_COLOR = "#c41e3a"; // racing red
const ACCENT_COLOR = "#1a1a2e"; // dark navy
const WHEEL_COLOR = "#111111";
const METAL_COLOR = "#8a8a8a";
const CHROME_COLOR = "#cccccc";
const RIDER_COLOR = "#1a1a1a";

const PlayerBike = forwardRef(function PlayerBike(_, ref) {
  return (
    <group ref={ref}>
      {/* Physics collider for the whole bike */}
      <CuboidCollider args={[0.4, 0.5, 0.9]} position={[0, 0.5, 0]} />

      {/* ═══ Frame & Body ═══ */}

      {/* Main body / tank */}
      <mesh position={[0, 0.5, -0.1]} castShadow>
        <boxGeometry args={[0.55, 0.28, 1.3]} />
        <meshStandardMaterial
          color={BIKE_COLOR}
          metalness={0.7}
          roughness={0.25}
        />
      </mesh>

      {/* Lower frame */}
      <mesh position={[0, 0.32, 0]} castShadow>
        <boxGeometry args={[0.35, 0.12, 1.4]} />
        <meshStandardMaterial
          color={ACCENT_COLOR}
          metalness={0.5}
          roughness={0.4}
        />
      </mesh>

      {/* Engine block */}
      <mesh position={[0, 0.3, 0.05]} castShadow>
        <boxGeometry args={[0.45, 0.22, 0.5]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Engine fins (visual detail) */}
      {[-0.08, 0, 0.08].map((z, i) => (
        <mesh key={`fin-${i}`} position={[0, 0.3, z]} castShadow>
          <boxGeometry args={[0.5, 0.02, 0.04]} />
          <meshStandardMaterial color="#444" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}

      {/* Seat */}
      <mesh position={[0, 0.68, 0.2]} castShadow>
        <boxGeometry args={[0.4, 0.1, 0.65]} />
        <meshStandardMaterial color={ACCENT_COLOR} roughness={0.95} />
      </mesh>

      {/* Fuel tank (more rounded look) */}
      <mesh position={[0, 0.66, -0.3]} castShadow>
        <boxGeometry args={[0.4, 0.18, 0.35]} />
        <meshStandardMaterial
          color={BIKE_COLOR}
          metalness={0.8}
          roughness={0.15}
        />
      </mesh>

      {/* Tank stripe */}
      <mesh position={[0, 0.76, -0.3]}>
        <boxGeometry args={[0.08, 0.01, 0.32]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>

      {/* ═══ Front Assembly ═══ */}

      {/* Front fork tubes */}
      <mesh position={[-0.12, 0.5, -0.6]} rotation={[0.2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.55, 8]} />
        <meshStandardMaterial
          color={CHROME_COLOR}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>
      <mesh position={[0.12, 0.5, -0.6]} rotation={[0.2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.55, 8]} />
        <meshStandardMaterial
          color={CHROME_COLOR}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Handlebar */}
      <mesh
        position={[0, 0.82, -0.65]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.02, 0.02, 0.6, 8]} />
        <meshStandardMaterial
          color={METAL_COLOR}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Handlebar grips */}
      <mesh position={[-0.3, 0.82, -0.65]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.028, 0.028, 0.08, 8]} />
        <meshStandardMaterial color="#333" roughness={0.9} />
      </mesh>
      <mesh position={[0.3, 0.82, -0.65]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.028, 0.028, 0.08, 8]} />
        <meshStandardMaterial color="#333" roughness={0.9} />
      </mesh>

      {/* Front mudguard */}
      <mesh position={[0, 0.28, -0.65]} castShadow>
        <boxGeometry args={[0.3, 0.06, 0.35]} />
        <meshStandardMaterial
          color={BIKE_COLOR}
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>

      {/* ═══ Rear Assembly ═══ */}

      {/* Rear tail section */}
      <mesh position={[0, 0.58, 0.6]} castShadow>
        <boxGeometry args={[0.3, 0.15, 0.25]} />
        <meshStandardMaterial
          color={BIKE_COLOR}
          metalness={0.6}
          roughness={0.3}
        />
      </mesh>

      {/* Rear mudguard */}
      <mesh position={[0, 0.28, 0.55]} castShadow>
        <boxGeometry args={[0.3, 0.06, 0.3]} />
        <meshStandardMaterial color={ACCENT_COLOR} roughness={0.7} />
      </mesh>

      {/* Exhaust pipes */}
      <mesh position={[0.22, 0.28, 0.3]} rotation={[-0.1, 0, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.04, 0.6, 8]} />
        <meshStandardMaterial
          color={CHROME_COLOR}
          metalness={0.95}
          roughness={0.05}
        />
      </mesh>
      <mesh position={[0.22, 0.28, 0.6]} castShadow>
        <cylinderGeometry args={[0.05, 0.04, 0.15, 8]} />
        <meshStandardMaterial color="#222" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* ═══ Wheels ═══ */}

      {/* Front wheel */}
      <mesh
        position={[0, 0.18, -0.65]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
      >
        <torusGeometry args={[0.18, 0.06, 8, 16]} />
        <meshStandardMaterial color={WHEEL_COLOR} roughness={0.85} />
      </mesh>
      {/* Front hub */}
      <mesh position={[0, 0.18, -0.65]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.08, 8]} />
        <meshStandardMaterial
          color={CHROME_COLOR}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Rear wheel */}
      <mesh
        position={[0, 0.18, 0.55]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
      >
        <torusGeometry args={[0.2, 0.07, 8, 16]} />
        <meshStandardMaterial color={WHEEL_COLOR} roughness={0.85} />
      </mesh>
      {/* Rear hub */}
      <mesh position={[0, 0.18, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.1, 8]} />
        <meshStandardMaterial
          color={CHROME_COLOR}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* ═══ Rider Silhouette ═══ */}

      {/* Torso */}
      <mesh position={[0, 0.95, 0.05]} rotation={[0.3, 0, 0]} castShadow>
        <boxGeometry args={[0.35, 0.4, 0.25]} />
        <meshStandardMaterial color={RIDER_COLOR} roughness={0.9} />
      </mesh>

      {/* Head (helmet) */}
      <mesh position={[0, 1.22, -0.1]} castShadow>
        <sphereGeometry args={[0.13, 10, 8]} />
        <meshStandardMaterial color="#222" metalness={0.4} roughness={0.3} />
      </mesh>
      {/* Helmet visor */}
      <mesh position={[0, 1.2, -0.22]}>
        <boxGeometry args={[0.2, 0.06, 0.02]} />
        <meshStandardMaterial
          color="#112244"
          metalness={0.9}
          roughness={0.1}
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Arms */}
      <mesh
        position={[-0.22, 0.88, -0.25]}
        rotation={[-0.8, 0, -0.2]}
        castShadow
      >
        <boxGeometry args={[0.08, 0.35, 0.08]} />
        <meshStandardMaterial color={RIDER_COLOR} roughness={0.9} />
      </mesh>
      <mesh position={[0.22, 0.88, -0.25]} rotation={[-0.8, 0, 0.2]} castShadow>
        <boxGeometry args={[0.08, 0.35, 0.08]} />
        <meshStandardMaterial color={RIDER_COLOR} roughness={0.9} />
      </mesh>

      {/* Legs */}
      <mesh position={[-0.15, 0.6, 0.2]} rotation={[-0.5, 0, -0.15]} castShadow>
        <boxGeometry args={[0.1, 0.4, 0.1]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.9} />
      </mesh>
      <mesh position={[0.15, 0.6, 0.2]} rotation={[-0.5, 0, 0.15]} castShadow>
        <boxGeometry args={[0.1, 0.4, 0.1]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.9} />
      </mesh>

      {/* ═══ Lights ═══ */}

      {/* Headlight */}
      <mesh position={[0, 0.6, -0.85]}>
        <sphereGeometry args={[0.06, 10, 8]} />
        <meshStandardMaterial
          color="#fffdd0"
          emissive="#fffdd0"
          emissiveIntensity={3}
        />
      </mesh>
      {/* Headlight housing */}
      <mesh position={[0, 0.6, -0.83]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.04, 10]} />
        <meshStandardMaterial
          color={CHROME_COLOR}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Tail light */}
      <mesh position={[0, 0.62, 0.73]}>
        <boxGeometry args={[0.2, 0.04, 0.02]} />
        <meshStandardMaterial
          color="#ff0000"
          emissive="#ff0000"
          emissiveIntensity={2}
        />
      </mesh>

      {/* Turn signal indicators */}
      <mesh position={[-0.25, 0.8, -0.65]}>
        <sphereGeometry args={[0.02, 6, 6]} />
        <meshStandardMaterial
          color="#ffaa00"
          emissive="#ffaa00"
          emissiveIntensity={1}
        />
      </mesh>
      <mesh position={[0.25, 0.8, -0.65]}>
        <sphereGeometry args={[0.02, 6, 6]} />
        <meshStandardMaterial
          color="#ffaa00"
          emissive="#ffaa00"
          emissiveIntensity={1}
        />
      </mesh>
    </group>
  );
});

export default PlayerBike;
