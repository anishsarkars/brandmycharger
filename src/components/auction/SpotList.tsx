"use client";

import { useState } from "react";

// Mock data for initial UI
const MOCK_SPOTS = [
  { id: 1, name: "Front Premium", currentBid: 50, bidder: "BrandMyCharger", status: "claimed" },
  { id: 2, name: "Front Bottom L", currentBid: 20, bidder: "Acme Corp", status: "claimed" },
  { id: 3, name: "Front Bottom R", currentBid: 10, bidder: "Placeholder", status: "available" },
  { id: 4, name: "Right Side Top", currentBid: 10, bidder: "Placeholder", status: "available" },
  { id: 5, name: "Right Side Bottom", currentBid: 10, bidder: "Placeholder", status: "available" },
  { id: 6, name: "Left Side Top", currentBid: 10, bidder: "Placeholder", status: "available" },
  { id: 7, name: "Left Side Bottom", currentBid: 10, bidder: "Placeholder", status: "available" },
  { id: 8, name: "Top Center", currentBid: 10, bidder: "Placeholder", status: "available" },
  { id: 9, name: "Back Above Plug", currentBid: 10, bidder: "Placeholder", status: "available" },
  { id: 10, name: "Back Top", currentBid: 10, bidder: "Placeholder", status: "available" },
];

export default function SpotList() {
  return (
    <div className="w-full flex flex-col gap-6">
      {MOCK_SPOTS.map((spot) => (
        <div key={spot.id} className="w-full">
          <h3 className="text-sm font-bold text-gray-800 mb-2">{spot.name}</h3>
          
          <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-200">
                {spot.status === "claimed" ? (
                  <div className="w-full h-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">
                    {spot.bidder.substring(0, 2).toUpperCase()}
                  </div>
                ) : (
                  <span className="text-gray-400 text-xs">Logo</span>
                )}
              </div>
              <div>
                <p className="font-bold text-gray-900">{spot.status === 'claimed' ? spot.bidder : 'Available'}</p>
                <p className="text-xs text-gray-500">
                  {spot.status === 'claimed' ? 'Current holder' : 'Starting bid'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="font-bold text-lg leading-none">${spot.currentBid}</p>
                {spot.status === 'claimed' && (
                  <p className="text-[10px] text-gray-400 mt-1">Min. ${spot.currentBid + 1} to outbid</p>
                )}
              </div>
              <button className="border border-red-500 text-red-500 hover:bg-red-50 font-medium px-4 py-2 rounded-full text-sm transition-colors min-w-[100px]">
                Claim ${spot.status === 'claimed' ? spot.currentBid + 1 : spot.currentBid}
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
