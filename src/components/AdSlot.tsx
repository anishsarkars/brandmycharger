"use client";

import React, { useState } from "react";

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
    } catch {
      alert("Checkout error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={handleClaim}
      className="border border-dashed border-[#f5efe2]/25 rounded-2xl p-4 flex flex-col gap-3 w-[240px] bg-black/55 backdrop-blur-md hover:border-[#f5efe2]/60 hover:bg-black/75 transition-all cursor-pointer group"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 border border-[#f5efe2]/20 rounded-xl flex items-center justify-center text-[#f5efe2]/60 bg-[#f5efe2]/5 group-hover:border-[#f5efe2]/50 group-hover:text-[#f5efe2] transition-colors">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </div>
        <div className="font-medium text-[#f5efe2] text-[15px] tracking-tight">
          Slot #{slotNumber}
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="text-xs text-[#f5efe2]/60 font-mono tracking-tight">
          $39 <span className="mx-1">·</span> 1 month
        </div>
        <button
          disabled={loading}
          className="bg-[#f5efe2] text-[#151510] font-semibold px-3.5 py-1.5 rounded-full text-xs group-hover:opacity-90 transition-opacity flex items-center gap-1 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Claim"}{" "}
          <span className="text-[14px] leading-none">→</span>
        </button>
      </div>
    </div>
  );
}
