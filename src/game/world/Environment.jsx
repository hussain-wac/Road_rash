import { Sky } from "@react-three/drei";

/**
 * Environment — rich lighting, sky, and atmosphere.
 *
 * Upgraded with:
 *   • Drei's <Sky> for a realistic procedural sky (Preetham model)
 *   • Three-light setup for depth and warmth
 *   • Fog for depth perspective
 *   • Higher shadow map resolution
 */
export default function Environment() {
  return (
    <>
      {/* Procedural sky with sun position */}
      <Sky
        distance={450000}
        sunPosition={[100, 40, 100]}
        inclination={0.55}
        azimuth={0.25}
        turbidity={8}
        rayleigh={2}
        mieCoefficient={0.005}
        mieDirectionalG={0.8}
      />

      {/* Fog for depth — objects fade at distance */}
      <fog attach="fog" args={["#c9dff0", 60, 300]} />

      {/* Ambient fill light */}
      <ambientLight intensity={0.35} color="#ffeedd" />

      {/* Hemisphere light — warm sky, cool ground bounce */}
      <hemisphereLight intensity={0.6} color="#b1e1ff" groundColor="#3a5a2a" />

      {/* Main directional (sun) light with shadows */}
      <directionalLight
        position={[40, 60, 30]}
        intensity={1.8}
        color="#fff5e6"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-camera-near={0.5}
        shadow-camera-far={250}
        shadow-bias={-0.0005}
      />

      {/* Secondary fill light — subtle, opposite side */}
      <directionalLight
        position={[-30, 20, -20]}
        intensity={0.3}
        color="#aaccff"
      />
    </>
  );
}
