import { RigidBody } from "@react-three/rapier";
import { useMemo } from "react";
import * as THREE from "three";
import { GROUND_SIZE } from "../core/constants";

/**
 * Ground — terrain ground plane with textured grass pattern.
 *
 * Uses a fixed RigidBody so the bike rests on it naturally.
 * The texture is generated procedurally via a canvas to avoid
 * loading external assets.
 */

function useGrassTexture() {
  return useMemo(() => {
    // Create a small canvas texture for grass
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    // Base color
    ctx.fillStyle = "#3a7a2e";
    ctx.fillRect(0, 0, size, size);

    // Add noise/texture variation
    for (let i = 0; i < 8000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const brightness = 35 + Math.random() * 30;
      const hue = 90 + Math.random() * 40;
      ctx.fillStyle = `hsl(${hue}, 50%, ${brightness}%)`;
      ctx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 3);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(80, 80);
    return texture;
  }, []);
}

export default function Ground() {
  const grassTexture = useGrassTexture();

  return (
    <RigidBody type="fixed" friction={1} restitution={0}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.01, 0]}
        receiveShadow
      >
        <planeGeometry args={[GROUND_SIZE * 2, GROUND_SIZE * 2]} />
        <meshStandardMaterial
          map={grassTexture}
          roughness={0.92}
          color="#4a8a3e"
        />
      </mesh>
    </RigidBody>
  );
}
