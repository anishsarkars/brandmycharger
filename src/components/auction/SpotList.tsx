"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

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

export default function SpotList() {
  const [spots, setSpots] = useState<SpotData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSpots = async () => {
    try {
      const res = await fetch('/api/spots');
      if (res.ok) {
        const data = await res.json();
        setSpots(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpots();
    // Poll every 5 seconds for real-time updates
    const interval = setInterval(fetchSpots, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleCheckout = (spotId: string, currentBid: number, spotName: string) => {
    // We pass the string ID now since the DB uses cuid strings like spot_1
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
    <div className="w-full max-w-4xl mx-auto space-y-4">
      <div className="flex items-center gap-4 mb-4">
        <h2 className="text-xl font-bold tracking-tight">Tokenized Ad Spaces</h2>
      </div>

      <div className="bg-white border-y md:border md:rounded-lg border-gray-200 overflow-hidden">
        <div className="overflow-x-auto w-full">
          <div className="min-w-[650px]">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 px-6 py-3 border-b border-gray-200 text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50/50">
              <div className="col-span-4">Spot</div>
              <div className="col-span-2 text-center">Size</div>
              <div className="col-span-3">Owner</div>
              <div className="col-span-3 text-right">Value</div>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-gray-100">
              {loading ? (
                <div className="p-12 text-center text-gray-400 font-medium animate-pulse text-sm">Syncing Ledger...</div>
              ) : spots.length === 0 ? (
                <div className="p-12 text-center text-gray-400 font-medium text-sm">No assets available.</div>
              ) : (
                spots.map((spot, index) => (
                  <div 
                    key={spot.id} 
                    className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-gray-50 transition-colors group"
                  >
                    {/* Spot Info */}
                    <div className="col-span-4 flex items-center gap-3">
                      <div className="text-gray-400 font-mono text-xs w-4">
                        {index + 1 < 10 ? `0${index + 1}` : index + 1}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 text-sm leading-tight tracking-tight">
                          {spot.name}
                        </h3>
                        <p className="text-gray-400 text-xs mt-0.5 truncate max-w-[180px]">
                          {spot.description}
                        </p>
                      </div>
                    </div>

                    {/* Size */}
                    <div className="col-span-2 flex items-center justify-center">
                      <span className="text-gray-400 text-[10px] font-bold tracking-widest uppercase">
                        {spot.name.includes("Premium") ? "Lrg" : "Med"}
                      </span>
                    </div>

                    {/* Held By */}
                    <div className="col-span-3 flex items-center gap-3">
                      {spot.bidder ? (
                        <>
                          {spot.logo ? (
                            <div className="w-6 h-6 bg-gray-50 shrink-0 overflow-hidden relative border border-gray-100">
                              <Image src={spot.logo} alt={spot.bidder} layout="fill" objectFit="contain" />
                            </div>
                          ) : (
                            <div className="w-6 h-6 bg-black text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                              {spot.bidder.charAt(0)}
                            </div>
                          )}
                          <span className="font-medium text-gray-900 text-sm truncate tracking-tight">{spot.bidder}</span>
                        </>
                      ) : (
                        <span className="text-gray-400 text-xs tracking-tight">Available</span>
                      )}
                    </div>

                    {/* Current Bid & Action */}
                    <div className="col-span-3 flex items-center justify-end gap-6">
                      <div className="text-right">
                        <div className="font-mono font-semibold text-sm text-gray-900">
                          ${spot.currentBid === 0 ? spot.minimumBid : spot.currentBid}
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => handleCheckout(spot.id, spot.currentBid, spot.name)}
                        className="bg-black text-white hover:bg-gray-800 font-semibold py-1.5 px-4 rounded text-xs transition-colors shrink-0 tracking-wide"
                      >
                        {spot.currentBid === 0 ? "Claim" : "Outbid"}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
