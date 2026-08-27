"use client";

import { useState } from "react";

// Mock data for initial UI
const MOCK_SPOTS = [
  { id: 1, name: "Front Premium", currentBid: 0, bidder: null, logo: null },
  { id: 2, name: "Front Bottom L", currentBid: 0, bidder: null, logo: null },
  { id: 3, name: "Front Bottom R", currentBid: 0, bidder: null, logo: null },
  { id: 4, name: "Right Side Top", currentBid: 0, bidder: null, logo: null },
  { id: 5, name: "Right Side Bottom", currentBid: 0, bidder: null, logo: null },
  { id: 6, name: "Left Side Top", currentBid: 0, bidder: null, logo: null },
  { id: 7, name: "Left Side Bottom", currentBid: 0, bidder: null, logo: null },
  { id: 8, name: "Top Center", currentBid: 0, bidder: null, logo: null },
  { id: 9, name: "Back Above Plug", currentBid: 0, bidder: null, logo: null },
  { id: 10, name: "Back Top", currentBid: 0, bidder: null, logo: null },
];

export default function SpotList() {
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
    <div className="w-full max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-center mb-6">
        <span className="bg-white border border-gray-200 text-gray-500 text-xs font-bold uppercase tracking-wider px-4 py-1 rounded-full">
          All Spots
        </span>
      </div>

      {MOCK_SPOTS.map((spot, index) => (
        <div 
          key={spot.id} 
          onClick={() => handleCheckout(spot.id, spot.currentBid, spot.name)}
          className={`bg-white border border-gray-200 rounded-3xl p-5 flex items-center gap-5 hover:shadow-md transition-all cursor-pointer`}
        >
          {/* Rank/Number Bubble */}
          <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center font-bold text-sm shrink-0">
            #{index + 1}
          </div>
          
          {/* Mock Logo / Icon Box */}
          <div className="w-14 h-14 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
            <span className="text-2xl">🔌</span>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-gray-900 text-lg truncate">
              {spot.name}
            </h3>
            {spot.bidder ? (
              <p className="text-gray-500 text-sm truncate">
                Current: <span className="font-semibold text-black">${spot.currentBid}</span> by {spot.bidder}
              </p>
            ) : (
              <p className="text-green-600 font-semibold text-sm">Available (Min $10)</p>
            )}
            <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
              <span>{spot.bidder ? "active" : "waiting"}</span>
              <span className="w-1 h-1 rounded-full bg-gray-300"></span>
              <span className={spot.bidder ? "text-green-500" : "text-gray-400"}>
                {spot.bidder ? "Live on charger" : "Open for bids"}
              </span>
            </div>
          </div>

          {/* Price */}
          <div className="text-right shrink-0 pl-4">
            <div className="font-black text-3xl tracking-tight text-gray-900">
              ${spot.currentBid}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
