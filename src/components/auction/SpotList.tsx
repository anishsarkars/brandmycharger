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

  useEffect(() => {
    const fetchSpots = async () => {
      try {
        const res = await fetch("/api/spots");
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

    void fetchSpots();
    // Poll every 5 seconds for real-time updates
    const interval = setInterval(fetchSpots, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleCheckout = (
    spotId: string,
    currentBid: number,
    spotName: string
  ) => {
    window.dispatchEvent(
      new CustomEvent("openBidModal", {
        detail: {
          spotId,
          currentBid,
          spotName,
        },
      })
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-5">
      <div className="flex items-end justify-between gap-4 mb-4">
        <div>
          <p className="text-[11px] font-medium text-[#f5efe2]/55 uppercase tracking-[0.16em] mb-1">
            Live On-Chain Ledger
          </p>
          <h2 className="font-display text-3xl md:text-4xl tracking-[-0.01em] text-[#f5efe2]">
            Tokenized Ad Spaces
          </h2>
        </div>
        <span className="text-xs text-[#f5efe2]/50 font-mono">10 Spots</span>
      </div>

      <div className="bg-black/60 backdrop-blur-md border border-[#f5efe2]/15 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto w-full">
          <div className="min-w-[650px]">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 px-6 py-3.5 border-b border-[#f5efe2]/15 text-[10px] font-medium text-[#f5efe2]/50 uppercase tracking-[0.16em] bg-[#f5efe2]/[0.03]">
              <div className="col-span-4">Spot</div>
              <div className="col-span-2 text-center">Size</div>
              <div className="col-span-3">Owner</div>
              <div className="col-span-3 text-right">Value</div>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-[#f5efe2]/10">
              {loading ? (
                <div className="p-12 text-center text-[#f5efe2]/50 font-medium animate-pulse text-sm">
                  Syncing Ledger...
                </div>
              ) : spots.length === 0 ? (
                <div className="p-12 text-center text-[#f5efe2]/50 font-medium text-sm">
                  No assets available.
                </div>
              ) : (
                spots.map((spot, index) => (
                  <div
                    key={spot.id}
                    className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-[#f5efe2]/[0.04] transition-colors group"
                  >
                    {/* Spot Info */}
                    <div className="col-span-4 flex items-center gap-3">
                      <div className="text-[#f5efe2]/40 font-mono text-xs w-4">
                        {index + 1 < 10 ? `0${index + 1}` : index + 1}
                      </div>
                      <div>
                        <h3 className="font-medium text-[#f5efe2] text-sm leading-tight tracking-tight">
                          {spot.name}
                        </h3>
                        <p className="text-[#f5efe2]/45 text-xs mt-0.5 truncate max-w-[180px]">
                          {spot.description}
                        </p>
                      </div>
                    </div>

                    {/* Size */}
                    <div className="col-span-2 flex items-center justify-center">
                      <span className="text-[#f5efe2]/50 text-[10px] font-medium tracking-[0.16em] uppercase">
                        {spot.name.includes("Premium") ? "Lrg" : "Med"}
                      </span>
                    </div>

                    {/* Held By */}
                    <div className="col-span-3 flex items-center gap-3">
                      {spot.bidder ? (
                        <>
                          {spot.logo ? (
                            <div className="w-6 h-6 bg-[#f5efe2]/10 rounded shrink-0 overflow-hidden relative border border-[#f5efe2]/20">
                              <Image
                                src={spot.logo}
                                alt={spot.bidder}
                                fill
                                className="object-contain"
                              />
                            </div>
                          ) : (
                            <div className="w-6 h-6 bg-[#f5efe2] text-[#151510] rounded flex items-center justify-center font-bold text-[10px] shrink-0">
                              {spot.bidder.charAt(0)}
                            </div>
                          )}
                          <span className="font-medium text-[#f5efe2] text-sm truncate tracking-tight">
                            {spot.bidder}
                          </span>
                        </>
                      ) : (
                        <span className="text-[#f5efe2]/40 text-xs tracking-tight">
                          Available
                        </span>
                      )}
                    </div>

                    {/* Current Bid & Action */}
                    <div className="col-span-3 flex items-center justify-end gap-5">
                      <div className="text-right">
                        <div className="font-mono font-semibold text-sm text-[#f5efe2]">
                          ${spot.currentBid === 0 ? spot.minimumBid : spot.currentBid}
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          handleCheckout(spot.id, spot.currentBid, spot.name)
                        }
                        className="bg-[#f5efe2] text-[#151510] hover:-translate-y-0.5 font-semibold py-1.5 px-4 rounded-full text-xs transition-transform shrink-0 tracking-wide"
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
