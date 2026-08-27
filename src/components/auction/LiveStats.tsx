"use client";

import { useEffect, useState } from "react";

export default function LiveStats() {
  const [stats, setStats] = useState({ total: 0, activeBidders: 0 });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return null;

  return (
    <div className="flex items-center text-[15px] font-bold mb-8 bg-white shadow-[0_4px_24px_-6px_rgba(0,0,0,0.08)] pl-1.5 pr-5 py-1.5 rounded-full border border-gray-100">
      <div className="bg-[#E6F7ED] text-[#137A4B] px-4 py-2 rounded-full flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-[#137A4B] animate-pulse"></span>
        {stats.activeBidders} active bidders
      </div>
      
      <div className="w-px h-6 bg-gray-200 mx-4"></div>
      
      <div className="text-gray-700 flex items-center gap-1.5">
        <span className="text-[#05C656]">${stats.total}+</span> Total bids
      </div>
    </div>
  );
}
