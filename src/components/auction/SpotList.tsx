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
      <div className="flex items-center gap-4 mb-6">
        <span className="bg-white border border-gray-200 text-black font-semibold text-sm px-5 py-2 rounded-full shadow-sm">
          Spots
        </span>
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto w-full">
          <div className="min-w-[650px]">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider">
              <div className="col-span-4">Spot</div>
              <div className="col-span-2 text-center">Size</div>
              <div className="col-span-3">Held by</div>
              <div className="col-span-3 text-right">Current bid</div>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-gray-100">
              {loading ? (
                <div className="p-12 text-center text-gray-400 font-medium animate-pulse">Loading live bids...</div>
              ) : spots.length === 0 ? (
                <div className="p-12 text-center text-gray-400 font-medium">No spots available.</div>
              ) : (
                spots.map((spot, index) => (
                  <div 
                    key={spot.id} 
                    className="grid grid-cols-12 gap-4 px-6 py-5 items-center hover:bg-gray-50 transition-colors group"
                  >
                {/* Spot Info */}
                <div className="col-span-4 flex items-center gap-4">
                  <div className="w-8 h-8 rounded-lg bg-gray-100 text-gray-700 flex items-center justify-center font-bold text-sm shrink-0">
                    {index + 1}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm leading-tight">
                      {spot.name}
                    </h3>
                    <p className="text-gray-500 text-xs mt-0.5 truncate max-w-[180px]">
                      {spot.description}
                    </p>
                  </div>
                </div>

                {/* Size (Mocked based on spot name for now to match UI) */}
                <div className="col-span-2 flex items-center justify-center">
                  <span className="bg-gray-100 text-gray-500 text-[10px] font-bold px-2 py-1 rounded">
                    {spot.name.includes("Premium") ? "L" : "M"}
                  </span>
                </div>

                {/* Held By */}
                <div className="col-span-3 flex items-center gap-3">
                  {spot.bidder ? (
                    <>
                      {spot.logo ? (
                        <div className="w-8 h-8 rounded bg-gray-100 shrink-0 overflow-hidden relative">
                          <Image src={spot.logo} alt={spot.bidder} layout="fill" objectFit="contain" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded bg-black text-white flex items-center justify-center font-bold text-xs shrink-0">
                          {spot.bidder.charAt(0)}
                        </div>
                      )}
                      <span className="font-bold text-gray-900 text-sm truncate">{spot.bidder}</span>
                    </>
                  ) : (
                    <span className="text-gray-400 text-sm italic font-medium">Available</span>
                  )}
                </div>

                {/* Current Bid & Action */}
                <div className="col-span-3 flex items-center justify-end gap-6">
                  <div className="text-right">
                    <div className="font-black text-base text-gray-900">
                      ${spot.currentBid === 0 ? spot.minimumBid : spot.currentBid}
                    </div>
                    {spot.currentBid > 0 && (
                      <div className="text-gray-400 text-xs font-medium mt-0.5">
                        Active
                      </div>
                    )}
                  </div>
                  
                  <button 
                    onClick={() => handleCheckout(spot.id, spot.currentBid, spot.name)}
                    className="border-2 border-blue-500 text-blue-600 hover:bg-blue-50 hover:border-blue-600 font-bold py-1.5 px-5 rounded-full text-sm transition-colors shrink-0"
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
