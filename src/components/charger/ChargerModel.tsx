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

function TextureMaterial({ logo }: { logo: string }) {
  const texture = useLoader(THREE.TextureLoader, logo) as THREE.Texture;
  return (
    <meshStandardMaterial 
      map={texture}
      color="#ffffff"
      polygonOffset
      polygonOffsetFactor={-1} 
      transparent
      opacity={1}
      roughness={0.2}
    />
  );
}

function TextTextureMaterial({ text }: { text: string }) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    if (typeof document === "undefined") return;
    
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

  if (!texture) {
    return (
      <meshStandardMaterial 
        color="#ffffff"
        polygonOffset
        polygonOffsetFactor={-1} 
        transparent
        opacity={1}
        roughness={0.2}
      />
    );
  }

  return (
    <meshStandardMaterial 
      map={texture}
      color="#ffffff"
      polygonOffset
      polygonOffsetFactor={-1} 
      transparent
      opacity={1}
      roughness={0.2}
    />
  );
}

// Component to handle individual decal textures safely
function SpotDecal({ spot, geo, hoveredSpot, activeSpot, setActiveSpot, setHoveredSpot }: any) {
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
      {spot.logo ? (
        <TextureMaterial logo={spot.logo} />
      ) : spot.bidder ? (
        <TextTextureMaterial text={spot.bidder} />
      ) : (
        <meshStandardMaterial 
          color={hoveredSpot === spot.id || activeSpot === spot.id ? "#2563EB" : "#9CA3AF"}
          polygonOffset
          polygonOffsetFactor={-1} 
          transparent
          opacity={0.7}
          roughness={0.2}
        />
      )}
    </Decal>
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
