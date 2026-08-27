"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, Decal, Html } from "@react-three/drei";
import * as THREE from "three";

const SPOTS = [
  { id: 1, position: [0, 0, 0.41], rotation: [0, 0, 0], scale: 0.5, name: "Front Premium", currentBid: 0 },
  { id: 2, position: [-0.2, -0.2, 0.41], rotation: [0, 0, 0], scale: 0.2, name: "Front Bottom L", currentBid: 0 },
  { id: 3, position: [0.2, -0.2, 0.41], rotation: [0, 0, 0], scale: 0.2, name: "Front Bottom R", currentBid: 0 },
  { id: 4, position: [0.41, 0.1, 0], rotation: [0, Math.PI / 2, 0], scale: 0.3, name: "Right Side Top", currentBid: 0 },
  { id: 5, position: [0.41, -0.2, 0], rotation: [0, Math.PI / 2, 0], scale: 0.3, name: "Right Side Bottom", currentBid: 0 },
  { id: 6, position: [-0.41, 0.1, 0], rotation: [0, -Math.PI / 2, 0], scale: 0.3, name: "Left Side Top", currentBid: 0 },
  { id: 7, position: [-0.41, -0.2, 0], rotation: [0, -Math.PI / 2, 0], scale: 0.3, name: "Left Side Bottom", currentBid: 0 },
  { id: 8, position: [0, 0.41, 0], rotation: [-Math.PI / 2, 0, 0], scale: 0.3, name: "Top Center", currentBid: 0 },
  { id: 9, position: [0, -0.1, -0.41], rotation: [0, Math.PI, 0], scale: 0.3, name: "Back Above Plug", currentBid: 0 },
  { id: 10, position: [0, 0.2, -0.41], rotation: [0, Math.PI, 0], scale: 0.3, name: "Back Top", currentBid: 0 },
] as const;

export default function ChargerModel() {
  const group = useRef<THREE.Group>(null);
  const [hoveredSpot, setHoveredSpot] = useState<number | null>(null);
  const [activeSpot, setActiveSpot] = useState<number | null>(null);

  const handleCheckout = (spotId: number, currentBid: number, spotName: string) => {
    window.dispatchEvent(
      new CustomEvent("openBidModal", {
        detail: {
          spotId,
          currentBid,
          spotName
        }
      })
    );
  };

  return (
    <group ref={group} dispose={null} scale={2} position={[0, 0.4, 0]}>
      <RoundedBox args={[0.8, 0.8, 0.8]} radius={0.05} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} metalness={0.1} />
        
        {SPOTS.map((spot) => (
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
              setActiveSpot(activeSpot === spot.id ? null : spot.id);
            }}
          >
            <meshStandardMaterial 
              color={hoveredSpot === spot.id || activeSpot === spot.id ? "#2563EB" : "#9CA3AF"}
              polygonOffset
              polygonOffsetFactor={-1} 
              transparent
              opacity={0.8}
            />
          </Decal>
        ))}

        {SPOTS.map((spot) => (
          activeSpot === spot.id && (
            <Html
              key={`tooltip-${spot.id}`}
              position={spot.position as [number, number, number]}
              center
              zIndexRange={[100, 0]}
              distanceFactor={2} // Keeps it somewhat scaled to the camera
            >
              <div className="bg-white rounded-full shadow-lg border border-gray-200 flex items-center gap-3 px-4 py-2 pointer-events-auto transform -translate-y-12">
                <div className="w-2 h-2 rounded-full bg-red-500 shrink-0"></div>
                <span className="font-bold text-gray-900 truncate max-w-[120px] leading-tight">
                  {spot.name}
                </span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${spot.currentBid === 0 ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>
                  {spot.currentBid === 0 ? "Available" : `$${spot.currentBid}`}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <button 
                  onClick={() => handleCheckout(spot.id, spot.currentBid, spot.name)}
                  className="bg-[#E11D48] hover:bg-[#BE123C] text-white font-bold py-1.5 px-4 rounded-full text-xs transition-colors shadow-sm ml-1 whitespace-nowrap"
                >
                  Claim
                </button>
              </div>
            </Html>
          )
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
