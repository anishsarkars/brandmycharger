"use client";

import { useEffect, useState } from "react";

export default function LiveStats() {
  const [stats, setStats] = useState({ total: 0 });
  const [fakeActive, setFakeActive] = useState(17);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/stats");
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

    void fetchStats();
    const interval = setInterval(fetchStats, 5000);

    // Subtle active viewers fluctuation
    const activeInterval = setInterval(() => {
      setFakeActive((prev) => {
        const change = Math.random() > 0.5 ? 1 : -1;
        const next = prev + change;
        return next < 12 ? 12 : next > 45 ? 45 : next;
      });
    }, 4500);

    return () => {
      clearInterval(interval);
      clearInterval(activeInterval);
    };
  }, []);

  if (loading) return null;

  return (
    <div className="inline-flex items-center text-[11px] md:text-xs font-medium text-[#f5efe2]/70 uppercase tracking-[0.16em] border border-[#f5efe2]/20 rounded-full px-4 py-1.5 bg-black/55 backdrop-blur-md">
      <div className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-[#f5efe2] font-semibold">{fakeActive}</span> Active
      </div>

      <div className="w-px h-3 bg-[#f5efe2]/25 mx-4" />

      <div className="flex items-center gap-1.5">
        <span className="text-emerald-400 font-semibold">${stats.total}+</span> Vol
      </div>
    </div>
  );
}
