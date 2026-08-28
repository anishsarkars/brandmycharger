"use client";

import React, { useState } from 'react';

export default function AdSlot({ slotNumber }: { slotNumber: number }) {
  const [loading, setLoading] = useState(false);

  const handleClaim = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (loading) return;
    
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spotId: `spot_${slotNumber}`,
          amount: 39,
        }),
      });

      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || "Failed to initiate checkout");
      }
    } catch (err) {
      alert("Checkout error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div onClick={handleClaim} className="border-2 border-dashed border-gray-200 rounded-xl p-4 flex flex-col gap-3 w-[240px] bg-white/50 backdrop-blur-sm hover:border-yellow-200 transition-colors cursor-pointer group">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 border border-gray-200 rounded-lg flex items-center justify-center text-gray-400 bg-white group-hover:border-yellow-200 transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </div>
        <div className="font-bold text-gray-900 text-[15px]">Slot #{slotNumber}</div>
      </div>
      <div className="flex items-center justify-between">
        <div className="text-xs text-gray-500 font-mono tracking-tight">
          $39 <span className="mx-1">·</span> 1 month
        </div>
        <button 
          disabled={loading}
          className="bg-yellow-50 text-yellow-700 font-semibold px-3 py-1.5 rounded-md text-xs group-hover:bg-yellow-100 transition-colors flex items-center gap-1 border border-yellow-200/50 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Claim"} <span className="text-[14px] leading-none">→</span>
        </button>
      </div>
    </div>
  );
}
