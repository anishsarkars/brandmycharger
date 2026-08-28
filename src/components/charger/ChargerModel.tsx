"use client";
import { useRef, useState, useEffect, useMemo } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { RoundedBox, Decal, Html } from "@react-three/drei";
import * as THREE from "three";

const SPOT_GEOMETRY: Record<number, { position: number[], rotation: number[], scale: number }> = {
  1: { position: [0, 0, 0.41], rotation: [0, 0, 0], scale: 0.35 },
  2: { position: [-0.22, -0.25, 0.41], rotation: [0, 0, 0], scale: 0.15 },
  3: { position: [0.22, -0.25, 0.41], rotation: [0, 0, 0], scale: 0.15 },
  4: { position: [0.41, 0.15, 0], rotation: [0, Math.PI / 2, 0], scale: 0.2 },
  5: { position: [0.41, -0.2, 0], rotation: [0, Math.PI / 2, 0], scale: 0.2 },
  6: { position: [-0.41, 0.15, 0], rotation: [0, -Math.PI / 2, 0], scale: 0.2 },
  7: { position: [-0.41, -0.2, 0], rotation: [0, -Math.PI / 2, 0], scale: 0.2 },
  8: { position: [0, 0.41, 0], rotation: [-Math.PI / 2, 0, 0], scale: 0.2 },
  9: { position: [0, -0.15, -0.41], rotation: [0, Math.PI, 0], scale: 0.2 },
  10: { position: [0, 0.25, -0.41], rotation: [0, Math.PI, 0], scale: 0.2 },
};

type SpotData = {
  id: string;
  spotNumber: number;
  name: string;
  description: string;
  currentBid: number;
  minimumBid: number;
  bidder: string | null;
  logo: string | null;
  websiteUrl: string | null;
  status: string;
};

function useTextTexture(text: string | null) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    if (!text || typeof document === "undefined") {
      setTexture(null);
      return;
    }
    
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = "#000000";
      ctx.font = "bold 70px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 256, 256);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    setTexture(tex);

    return () => {
      tex.dispose();
    };
  }, [text]);

  return texture;
}

// Component to handle individual decal textures safely
function SpotDecal({ spot, geo, hoveredSpot, activeSpot, setActiveSpot, setHoveredSpot }: any) {
  // Try to load logo if it exists, otherwise it's null
  // We have to use useLoader conditionally cautiously, but R3F useLoader handles null poorly if changing dynamically.
  // We can just use a separate component for logo vs no-logo, but since we know spot data doesn't change for this instance:
  
  // Actually, to prevent useLoader hook rules violations, we can just use TextureLoader manually in useEffect, 
  // but since spots are fetched, it's easier to create a safe material component.
  
  return (
    <Decal
      position={geo.position as [number, number, number]}
      rotation={geo.rotation as [number, number, number]}
      scale={geo.scale}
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
        if (spot.websiteUrl && (spot.logo || spot.bidder)) {
          window.open(spot.websiteUrl, "_blank");
        }
        setActiveSpot(activeSpot === spot.id ? null : spot.id);
      }}
    >
      <SpotMaterial spot={spot} hoveredSpot={hoveredSpot} activeSpot={activeSpot} />
    </Decal>
  );
}

function useSafeTexture(url: string | null) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!url) {
      setTexture(null);
      setError(false);
      return;
    }
    
    setError(false);
    const loader = new THREE.TextureLoader();
    loader.load(
      url,
      (loadedTexture) => {
        setTexture(loadedTexture);
      },
      undefined,
      (err) => {
        console.error("Failed to load texture:", url, err);
        setError(true);
      }
    );
  }, [url]);

  return { texture, error };
}

function SpotMaterial({ spot, hoveredSpot, activeSpot }: any) {
  // Use safe texture loader that won't throw Suspense errors on 404
  const { texture: logoTexture, error: logoError } = useSafeTexture(spot.logo);
  
  // If no logo provided, OR if the logo failed to load (404), generate text texture
  const shouldUseText = (!spot.logo || logoError) && spot.bidder;
  const textTexture = useTextTexture(shouldUseText ? spot.bidder : null);

  const textureToUse = logoTexture || textTexture;

  const isHovered = hoveredSpot === spot.id || activeSpot === spot.id;

  return (
    <meshStandardMaterial 
      attach="material"
      map={textureToUse || undefined}
      color={!textureToUse && isHovered ? "#2563EB" : textureToUse ? "#ffffff" : "#9CA3AF"}
      emissive={isHovered ? (textureToUse ? "#4F46E5" : "#000000") : "#000000"}
      emissiveIntensity={isHovered && textureToUse ? 0.4 : 0}
      polygonOffset
      polygonOffsetFactor={-1} 
      transparent
      opacity={textureToUse ? (isHovered ? 0.85 : 1) : 0.7}
      roughness={0.2}
    />
  );
}

export default function ChargerModel() {
  const group = useRef<THREE.Group>(null);
  const [hoveredSpot, setHoveredSpot] = useState<string | null>(null);
  const [activeSpot, setActiveSpot] = useState<string | null>(null);
  const [spots, setSpots] = useState<SpotData[]>([]);

  const fetchSpots = async () => {
    try {
      const res = await fetch('/api/spots');
      if (res.ok) {
        const data = await res.json();
        setSpots(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchSpots();
    const interval = setInterval(fetchSpots, 5000);
    return () => clearInterval(interval);
  }, []);

  useFrame((state, delta) => {
    if (group.current && !activeSpot && !hoveredSpot) {
      group.current.rotation.y += delta * 0.15;
    }
  });

  const handleCheckout = (spotId: string, currentBid: number, spotName: string) => {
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
        
        {spots.map((spot) => {
          const geo = SPOT_GEOMETRY[spot.spotNumber];
          if (!geo) return null;

          return (
            <SpotDecal 
              key={spot.id} 
              spot={spot} 
              geo={geo} 
              hoveredSpot={hoveredSpot} 
              activeSpot={activeSpot} 
              setActiveSpot={setActiveSpot} 
              setHoveredSpot={setHoveredSpot} 
            />
          );
        })}

        {spots.map((spot) => {
          const geo = SPOT_GEOMETRY[spot.spotNumber];
          if (!geo) return null;

          return activeSpot === spot.id && (
            <Html
              key={`tooltip-${spot.id}`}
              position={geo.position as [number, number, number]}
              center
              zIndexRange={[100, 0]}
              distanceFactor={2}
            >
              <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200/50 p-4 pointer-events-auto transform -translate-y-16 w-[200px] transition-all hover:shadow-2xl">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${spot.bidder ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></div>
                    <span className="font-extrabold text-gray-900 text-[15px] truncate leading-tight tracking-tight">
                      {spot.name}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mb-4 mt-1">
                  <span className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider">Status</span>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${spot.currentBid === 0 ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>
                    {spot.currentBid === 0 ? "Available" : `$${spot.currentBid}`}
                  </span>
                </div>

                <button 
                  onClick={() => handleCheckout(spot.id, spot.currentBid, spot.name)}
                  className="w-full bg-black hover:bg-gray-800 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition-all shadow-md hover:shadow-lg active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  {spot.currentBid === 0 ? (
                    <>Claim for $10 ⚡️</>
                  ) : (
                    <>Outbid 🚀</>
                  )}
                </button>
              </div>
            </Html>
          )
        })}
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
