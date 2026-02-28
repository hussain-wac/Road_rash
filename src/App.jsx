import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { Provider as JotaiProvider } from "jotai";
import GameScene from "./game/GameScene";
import HUD from "./game/HUD";
import "./index.css";

/**
 * App — root component.
 *
 * Architecture:
 *   • JotaiProvider wraps everything so atoms are shared between
 *     the Canvas (3D) and the HUD (2D DOM) worlds.
 *   • Canvas enables shadows and sets a reasonable pixel ratio.
 *   • Suspense handles async loading of physics WASM.
 *   • HUD sits in a DOM overlay above the Canvas.
 */
export default function App() {
  return (
    <JotaiProvider>
      <div style={{ width: "100%", height: "100vh", position: "relative" }}>
        {/* 3D Canvas */}
        <Canvas
          shadows
          camera={{ fov: 60, near: 0.1, far: 500, position: [0, 5, 10] }}
          dpr={[1, 2]}
          gl={{ antialias: true }}
        >
          <Suspense fallback={null}>
            <GameScene />
          </Suspense>
        </Canvas>

        {/* 2D HUD overlay */}
        <HUD />
      </div>
    </JotaiProvider>
  );
}
