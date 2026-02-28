import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TRACK_WIDTH, TRACK_LENGTH } from "../core/constants";

/**
 * Track — racing road with scenery: trees, buildings, guardrails, rumble strips.
 *
 * Uses instanced meshes for trees and barriers to keep draw calls low.
 * All visual — Ground.jsx handles the physics collision plane.
 */

const DASH_COUNT = 60;
const DASH_LENGTH = TRACK_LENGTH / DASH_COUNT / 2;
const TREE_COUNT = 50;
const BUILDING_COUNT = 12;

// Deterministic pseudo-random from seed
function seededRandom(seed) {
  const x = Math.sin(seed * 9301 + 49297) * 49297;
  return x - Math.floor(x);
}

// Generate tree positions along both sides of the road
function generateTrees() {
  const trees = [];
  for (let i = 0; i < TREE_COUNT; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const lateralOffset = TRACK_WIDTH / 2 + 4 + seededRandom(i * 7) * 15;
    const z = -TRACK_LENGTH / 2 + seededRandom(i * 13) * TRACK_LENGTH;
    const scale = 0.7 + seededRandom(i * 3) * 0.6;
    trees.push({
      position: [side * lateralOffset, 0, z],
      scale,
      trunkHeight: 1.5 + seededRandom(i * 11) * 1.5,
      crownRadius: 1.2 + seededRandom(i * 17) * 0.8,
      hue: 95 + seededRandom(i * 23) * 30, // green hue variation
    });
  }
  return trees;
}

// Generate buildings further from road
function generateBuildings() {
  const buildings = [];
  for (let i = 0; i < BUILDING_COUNT; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const lateralOffset = TRACK_WIDTH / 2 + 20 + seededRandom(i * 31) * 25;
    const z =
      -TRACK_LENGTH / 2 + 30 + (i / BUILDING_COUNT) * (TRACK_LENGTH - 60);
    const width = 3 + seededRandom(i * 41) * 5;
    const height = 4 + seededRandom(i * 47) * 10;
    const depth = 3 + seededRandom(i * 53) * 4;
    buildings.push({
      position: [side * lateralOffset, height / 2, z],
      size: [width, height, depth],
      color: `hsl(${20 + seededRandom(i * 59) * 30}, ${
        15 + seededRandom(i * 61) * 20
      }%, ${55 + seededRandom(i * 67) * 20}%)`,
    });
  }
  return buildings;
}

function Tree({ position, scale, trunkHeight, crownRadius, hue }) {
  return (
    <group position={position} scale={scale}>
      {/* Trunk */}
      <mesh position={[0, trunkHeight / 2, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, trunkHeight, 6]} />
        <meshStandardMaterial color="#5c3a1e" roughness={0.9} />
      </mesh>
      {/* Crown — layered spheres for depth */}
      <mesh position={[0, trunkHeight + crownRadius * 0.5, 0]} castShadow>
        <sphereGeometry args={[crownRadius, 8, 6]} />
        <meshStandardMaterial
          color={`hsl(${hue}, 55%, 30%)`}
          roughness={0.85}
        />
      </mesh>
      <mesh position={[0, trunkHeight + crownRadius * 1.0, 0]} castShadow>
        <sphereGeometry args={[crownRadius * 0.7, 8, 6]} />
        <meshStandardMaterial
          color={`hsl(${hue + 10}, 60%, 35%)`}
          roughness={0.85}
        />
      </mesh>
    </group>
  );
}

function Building({ position, size, color }) {
  return (
    <group position={position}>
      {/* Main structure */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      {/* Roof accent */}
      <mesh position={[0, size[1] / 2 + 0.15, 0]}>
        <boxGeometry args={[size[0] + 0.3, 0.3, size[2] + 0.3]} />
        <meshStandardMaterial color="#555" roughness={0.5} metalness={0.3} />
      </mesh>
      {/* Windows — simple emissive patches */}
      {Array.from({ length: Math.floor(size[1] / 2) }).map((_, row) =>
        Array.from({ length: Math.floor(size[0] / 1.5) }).map((__, col) => (
          <mesh
            key={`${row}-${col}`}
            position={[
              -size[0] / 2 + 0.8 + col * 1.5,
              -size[1] / 2 + 1.5 + row * 2,
              size[2] / 2 + 0.01,
            ]}
          >
            <planeGeometry args={[0.6, 0.8]} />
            <meshStandardMaterial
              color="#fffde0"
              emissive="#fffde0"
              emissiveIntensity={0.3}
            />
          </mesh>
        ))
      )}
    </group>
  );
}

function GuardRail({ side }) {
  const xPos = side * (TRACK_WIDTH / 2 + 0.6);
  const postCount = Math.floor(TRACK_LENGTH / 8);

  return (
    <group>
      {/* Horizontal rail */}
      <mesh position={[xPos, 0.45, 0]} castShadow>
        <boxGeometry args={[0.08, 0.08, TRACK_LENGTH]} />
        <meshStandardMaterial color="#aaaaaa" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Posts */}
      {Array.from({ length: postCount }).map((_, i) => (
        <mesh
          key={i}
          position={[xPos, 0.25, -TRACK_LENGTH / 2 + i * 8]}
          castShadow
        >
          <boxGeometry args={[0.06, 0.5, 0.06]} />
          <meshStandardMaterial
            color="#888888"
            metalness={0.6}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

function RumbleStrip({ side }) {
  const xPos = side * (TRACK_WIDTH / 2 - 0.6);
  const stripCount = Math.floor(TRACK_LENGTH / 1.5);

  return (
    <group>
      {Array.from({ length: stripCount }).map((_, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[xPos, 0.015, -TRACK_LENGTH / 2 + i * 1.5]}
        >
          <planeGeometry args={[0.5, 0.6]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? "#dd2222" : "#ffffff"}
            roughness={0.7}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function Track() {
  const trees = useMemo(() => generateTrees(), []);
  const buildings = useMemo(() => generateBuildings(), []);

  return (
    <group>
      {/* Road surface with subtle roughness */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.005, 0]}
        receiveShadow
      >
        <planeGeometry args={[TRACK_WIDTH, TRACK_LENGTH]} />
        <meshStandardMaterial color="#2e2e2e" roughness={0.9} />
      </mesh>

      {/* Road shoulders */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-TRACK_WIDTH / 2 - 1, 0.003, 0]}
        receiveShadow
      >
        <planeGeometry args={[2, TRACK_LENGTH]} />
        <meshStandardMaterial color="#555555" roughness={0.85} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[TRACK_WIDTH / 2 + 1, 0.003, 0]}
        receiveShadow
      >
        <planeGeometry args={[2, TRACK_LENGTH]} />
        <meshStandardMaterial color="#555555" roughness={0.85} />
      </mesh>

      {/* Left edge line */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-TRACK_WIDTH / 2 + 0.2, 0.015, 0]}
      >
        <planeGeometry args={[0.15, TRACK_LENGTH]} />
        <meshStandardMaterial color="#eeeeee" roughness={0.5} />
      </mesh>

      {/* Right edge line */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[TRACK_WIDTH / 2 - 0.2, 0.015, 0]}
      >
        <planeGeometry args={[0.15, TRACK_LENGTH]} />
        <meshStandardMaterial color="#eeeeee" roughness={0.5} />
      </mesh>

      {/* Center dashed line */}
      {Array.from({ length: DASH_COUNT }).map((_, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[
            0,
            0.015,
            -TRACK_LENGTH / 2 +
              i * (TRACK_LENGTH / DASH_COUNT) +
              DASH_LENGTH / 2,
          ]}
        >
          <planeGeometry args={[0.12, DASH_LENGTH * 0.6]} />
          <meshStandardMaterial color="#f5c542" roughness={0.5} />
        </mesh>
      ))}

      {/* Rumble strips */}
      <RumbleStrip side={-1} />
      <RumbleStrip side={1} />

      {/* Guardrails */}
      <GuardRail side={-1} />
      <GuardRail side={1} />

      {/* Trees */}
      {trees.map((tree, i) => (
        <Tree key={`tree-${i}`} {...tree} />
      ))}

      {/* Buildings */}
      {buildings.map((building, i) => (
        <Building key={`building-${i}`} {...building} />
      ))}
    </group>
  );
}
