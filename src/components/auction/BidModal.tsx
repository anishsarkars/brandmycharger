"use client";

import { useEffect, useState } from "react";

interface BidModalEventDetail {
  spotId: string;
  currentBid: number;
  spotName: string;
}

export default function BidModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [spotId, setSpotId] = useState<string | null>(null);
  const [currentBid, setCurrentBid] = useState(0);
  const [spotName, setSpotName] = useState("");
  const [bidAmount, setBidAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const handleOpen = (e: Event) => {
      const customEvent = e as CustomEvent<BidModalEventDetail>;
      setSpotId(customEvent.detail.spotId);
      setCurrentBid(customEvent.detail.currentBid);
      setSpotName(customEvent.detail.spotName);
      const minBidForSpot = customEvent.detail.currentBid === 0 ? 10 : customEvent.detail.currentBid + 1;
      setBidAmount(minBidForSpot.toString());
      setIsOpen(true);
      setError("");
    };

    window.addEventListener("openBidModal", handleOpen);
    return () => window.removeEventListener("openBidModal", handleOpen);
  }, []);

  const close = () => {
    setIsOpen(false);
    setSpotId(null);
  };

  const minBid = currentBid === 0 ? 10 : currentBid + 1;

  const handleCheckout = async () => {
    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount < minBid) {
      setError(`Minimum bid for this spot is $${minBid}`);
      return;
    }

    try {
      setIsLoading(true);
      setError("");
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spotId: spotId,
          amount: amount,
        }),
      });

      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError(data.error || "Unknown checkout error");
        setIsLoading(false);
      }
    } catch (err: any) {
      setError(err.message || "Failed to start checkout");
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl transform transition-all">
        <h3 className="text-xl font-bold mb-2">Bid on {spotName}</h3>
        {currentBid === 0 ? (
          <p className="text-gray-500 text-sm mb-6">
            This spot is currently <span className="font-bold text-green-600">available</span>! Minimum starting bid is $10.
          </p>
        ) : (
          <p className="text-gray-500 text-sm mb-6">
            The highest bid right now is <span className="font-bold text-black">${currentBid}</span>.
          </p>
        )}
        
        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">Your Bid Amount ($)</label>
          <input 
            type="number"
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
            className="w-full text-2xl font-black bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            min={minBid}
            step="1"
          />
          {error && <p className="text-red-500 text-sm mt-2 font-medium">{error}</p>}
        </div>

        <div className="flex gap-3">
          <button 
            disabled={isLoading}
            onClick={close}
            className="flex-1 bg-gray-100 text-gray-700 font-bold py-3 rounded-full hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button 
            disabled={isLoading}
            onClick={handleCheckout}
            className="flex-1 bg-blue-600 text-white font-bold py-3 rounded-full hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30 disabled:opacity-50"
          >
            {isLoading ? "Loading..." : "Continue"}
          </button>
        </div>

        <p className="text-xs text-gray-400 text-center mt-4">
          You'll pay the displayed amount securely, then add your brand details on the confirmation page.
        </p>
      </div>
    </div>
  );
}
