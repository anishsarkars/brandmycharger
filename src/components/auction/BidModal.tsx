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
      const minBidForSpot =
        customEvent.detail.currentBid === 0
          ? 5
          : customEvent.detail.currentBid + 1;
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

  const minBid = currentBid === 0 ? 5 : currentBid + 1;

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
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to start checkout"
      );
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-md px-4">
      <div className="bg-[#0d0d0b] text-[#f5efe2] rounded-2xl p-8 max-w-sm w-full shadow-2xl border border-[#f5efe2]/20 transform transition-all">
        <h3 className="font-display text-3xl tracking-[-0.01em] mb-2">
          Bid on {spotName}
        </h3>
        {currentBid === 0 ? (
          <p className="text-[#f5efe2]/65 text-sm mb-6 leading-relaxed">
            This asset is currently{" "}
            <span className="font-semibold text-[#f5efe2]">unclaimed</span>.
            Starting bid is $5.
          </p>
        ) : (
          <p className="text-[#f5efe2]/65 text-sm mb-6 leading-relaxed">
            Highest recorded bid is{" "}
            <span className="font-semibold text-[#f5efe2]">${currentBid}</span>.
          </p>
        )}

        <div className="mb-8">
          <label className="block text-[10px] font-medium text-[#f5efe2]/50 uppercase tracking-[0.16em] mb-3">
            Bid Amount ($)
          </label>
          <input
            type="number"
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
            className="w-full text-3xl font-mono font-semibold text-[#f5efe2] border-b border-[#f5efe2]/30 pb-2 focus:border-[#f5efe2] focus:outline-none transition-colors rounded-none bg-transparent"
            min={minBid}
            step="1"
          />
          {error && (
            <p className="text-red-400 text-xs mt-2 font-medium">{error}</p>
          )}
        </div>

        <div className="flex gap-3">
          <button
            disabled={isLoading}
            onClick={close}
            className="flex-1 bg-transparent border border-[#f5efe2]/25 text-[#f5efe2] font-medium py-2.5 rounded-full hover:bg-[#f5efe2]/10 transition-colors disabled:opacity-50 text-sm"
          >
            Cancel
          </button>
          <button
            disabled={isLoading}
            onClick={handleCheckout}
            className="flex-1 bg-[#f5efe2] text-[#151510] font-semibold py-2.5 rounded-full hover:opacity-90 transition-opacity disabled:opacity-50 text-sm"
          >
            {isLoading ? "Processing..." : "Continue"}
          </button>
        </div>

        <p className="text-xs text-[#f5efe2]/45 text-center mt-5 leading-relaxed">
          Complete payment to claim this tokenized ad space, then add your brand
          details on the confirmation page.
        </p>
      </div>
    </div>
  );
}
