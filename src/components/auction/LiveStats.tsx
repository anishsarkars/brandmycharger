"use client";

import { useEffect, useState } from "react";

export default function LiveStats() {
  const [stats, setStats] = useState({ total: 0 });
  const [fakeActive, setFakeActive] = useState(17);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    
    // Fake active users fluctuation
    const activeInterval = setInterval(() => {
      setFakeActive(prev => {
        const change = Math.random() > 0.5 ? 1 : -1;
        const next = prev + change;
        return next < 12 ? 12 : (next > 45 ? 45 : next);
      });
    }, 4500);

    return () => {
      clearInterval(interval);
      clearInterval(activeInterval);
    };
  }, []);

  if (loading) return null;

  return (
    <div className="flex items-center text-xs md:text-sm font-semibold mb-6 text-gray-500 uppercase tracking-widest border border-gray-100 rounded-full px-4 py-1.5 shadow-[0_0_0_1px_rgba(0,0,0,0.03)] bg-white">
      <div className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
        <span className="text-gray-900 font-bold">{fakeActive}</span> Active
      </div>
      
      <div className="w-px h-3 bg-gray-200 mx-4"></div>
      
      <div className="flex items-center gap-1.5">
        <span className="text-emerald-600 font-bold">${stats.total}+</span> Vol
      </div>
    </div>
  );
}
