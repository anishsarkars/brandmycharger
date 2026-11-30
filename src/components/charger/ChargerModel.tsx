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

function useTextTexture(text: string | null, isAvailable: boolean = false) {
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
      if (isAvailable) {
        ctx.fillStyle = "#E5E7EB"; // Tailwind gray-200
        ctx.fillRect(0, 0, 512, 512);
        ctx.fillStyle = "#9CA3AF"; // Tailwind gray-400
        ctx.font = "bold 80px sans-serif";
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 512, 512);
        ctx.fillStyle = "#000000";
        ctx.font = "bold 70px sans-serif";
      }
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
  }, [text, isAvailable]);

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
  const isAvailable = !spot.bidder;
  const textToRender = isAvailable ? "AVAILABLE" : spot.bidder;
  const shouldUseText = (!spot.logo || logoError) || isAvailable;
  
  const textTexture = useTextTexture(shouldUseText ? textToRender : null, isAvailable);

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
              <div className="bg-[#0d0d0b]/95 backdrop-blur-md rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.6)] border border-[#f5efe2]/20 p-4 pointer-events-none select-none transform -translate-y-16 w-[200px] transition-opacity text-[#f5efe2]">
                
                {spot.bidder ? (
                  <>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-1.5 h-1.5 rounded-full shrink-0 bg-red-400 animate-pulse"></div>
                      <span className="font-semibold text-[#f5efe2] text-sm truncate leading-tight tracking-tight">
                        {spot.name}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mb-4 mt-1 border-b border-[#f5efe2]/15 pb-3">
                      <span className="bg-[#f5efe2]/10 text-[#f5efe2]/55 font-medium text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-sm">Status</span>
                      <div className="flex items-center gap-1.5 bg-[#f5efe2]/10 px-2 py-0.5 rounded-sm">
                        {spot.logo ? (
                          <img src={spot.logo} alt={spot.bidder} className="w-3 h-3 object-contain" />
                        ) : null}
                        <span className="text-[#f5efe2] font-semibold text-[10px] uppercase tracking-widest truncate max-w-[70px]">
                          {spot.bidder}
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-1.5 h-1.5 rounded-full shrink-0 bg-[#f5efe2]"></div>
                      <span className="font-semibold text-[#f5efe2] text-sm truncate leading-tight tracking-tight">
                        {spot.name}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mb-4 mt-1 border-b border-[#f5efe2]/15 pb-3">
                      <span className="bg-[#f5efe2]/10 text-[#f5efe2]/55 font-medium text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-sm">Status</span>
                      <span className="bg-[#f5efe2]/10 text-[#f5efe2] font-semibold text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-sm">
                        Available
                      </span>
                    </div>
                  </>
                )}

                <button 
                  onClick={() => handleCheckout(spot.id, spot.currentBid, spot.name)}
                  className="pointer-events-auto w-full bg-[#f5efe2] hover:opacity-90 text-[#151510] font-semibold py-2 px-4 rounded-full text-xs transition-opacity flex items-center justify-center gap-2 tracking-wide"
                >
                  {spot.currentBid === 0 ? (
                    <>Claim for $5</>
                  ) : (
                    <>Outbid (${spot.currentBid + 1}+)</>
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
