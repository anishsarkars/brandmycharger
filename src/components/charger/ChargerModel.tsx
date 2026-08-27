"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, Decal, useTexture } from "@react-three/drei";
import * as THREE from "three";

export default function ChargerModel() {
  const group = useRef<THREE.Group>(null);
  const [hoveredSpot, setHoveredSpot] = useState<number | null>(null);

  // Using a procedural "Charger" which is a rounded box.
  // In production, this would be `useGLTF('/charger.glb')`
  
  // Create 10 spots for decals.
  // Front face (Z=0.41), Side faces (X=0.41, X=-0.41), Top face (Y=0.41)
  const spots = [
    { id: 1, position: [0, 0, 0.41], rotation: [0, 0, 0], scale: 0.5, name: "Front Premium" },
    { id: 2, position: [-0.2, -0.2, 0.41], rotation: [0, 0, 0], scale: 0.2, name: "Front Bottom L" },
    { id: 3, position: [0.2, -0.2, 0.41], rotation: [0, 0, 0], scale: 0.2, name: "Front Bottom R" },
    { id: 4, position: [0.41, 0.1, 0], rotation: [0, Math.PI / 2, 0], scale: 0.3, name: "Right Side Top" },
    { id: 5, position: [0.41, -0.2, 0], rotation: [0, Math.PI / 2, 0], scale: 0.3, name: "Right Side Bottom" },
    { id: 6, position: [-0.41, 0.1, 0], rotation: [0, -Math.PI / 2, 0], scale: 0.3, name: "Left Side Top" },
    { id: 7, position: [-0.41, -0.2, 0], rotation: [0, -Math.PI / 2, 0], scale: 0.3, name: "Left Side Bottom" },
    { id: 8, position: [0, 0.41, 0], rotation: [-Math.PI / 2, 0, 0], scale: 0.3, name: "Top Center" },
    { id: 9, position: [0, -0.1, -0.41], rotation: [0, Math.PI, 0], scale: 0.3, name: "Back Above Plug" },
    { id: 10, position: [0, 0.2, -0.41], rotation: [0, Math.PI, 0], scale: 0.3, name: "Back Top" },
  ] as const;

  return (
    <group ref={group}>
      {/* Charger Brick */}
      <RoundedBox args={[0.8, 0.8, 0.8]} radius={0.05} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color="#F3F4F6" roughness={0.4} metalness={0.1} />
        
        {/* Render interactive spots/decals */}
        {spots.map((spot) => (
          <Decal
            key={spot.id}
            position={spot.position as [number, number, number]}
            rotation={spot.rotation as [number, number, number]}
            scale={spot.scale}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
              setHoveredSpot(spot.id);
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
              setHoveredSpot(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              // Scroll to the spot in the list or open bidding modal
              console.log("Clicked spot", spot.id);
            }}
          >
            <meshStandardMaterial 
              color={hoveredSpot === spot.id ? "#2563EB" : "#9CA3AF"}
              polygonOffset
              polygonOffsetFactor={-1} 
              transparent
              opacity={0.8}
            />
          </Decal>
        ))}
      </RoundedBox>

      {/* Prongs (Plug) */}
      <group position={[0, -0.2, -0.5]}>
        <mesh position={[-0.15, 0, 0]} castShadow>
          <boxGeometry args={[0.05, 0.2, 0.2]} />
          <meshStandardMaterial color="#D1D5DB" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0.15, 0, 0]} castShadow>
          <boxGeometry args={[0.05, 0.2, 0.2]} />
          <meshStandardMaterial color="#D1D5DB" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}
