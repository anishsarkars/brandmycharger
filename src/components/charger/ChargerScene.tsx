"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, ContactShadows, PerspectiveCamera, Preload } from "@react-three/drei";
import { Suspense } from "react";
import ChargerModel from "./ChargerModel";

export default function ChargerScene() {
  return (
    <Canvas shadows className="w-full h-full" gl={{ alpha: true }}>
      <PerspectiveCamera makeDefault position={[-1.8, 1.2, 2.2]} fov={35} />
      
      <ambientLight intensity={0.5} />
      <directionalLight 
        position={[5, 5, 5]} 
        intensity={1} 
        castShadow 
        shadow-mapSize={1024}
      />
      <directionalLight position={[-5, 5, -5]} intensity={0.5} color="#2563EB" />

      <Suspense fallback={null}>
        <group position={[0, -0.5, 0]}>
          <ChargerModel />
          <ContactShadows 
            position={[0, -0.4, 0]} 
            opacity={0.6} 
            scale={5} 
            blur={2} 
            far={4} 
            color="#0F172A"
          />
        </group>
        <Environment preset="city" />
      </Suspense>

      <OrbitControls 
        enablePan={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2 + 0.1}
        minDistance={1.5}
        maxDistance={5}
      />
      <Preload all />
    </Canvas>
  );
}
