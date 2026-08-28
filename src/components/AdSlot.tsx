import React from 'react';

export default function AdSlot({ slotNumber }: { slotNumber: number }) {
  return (
    <a href="https://gemini.google.com" target="_blank" rel="noopener noreferrer" className="block outline-none">
      <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 flex flex-col gap-3 w-[240px] bg-white/50 backdrop-blur-sm hover:border-yellow-200 transition-colors cursor-pointer group">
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
          <button className="bg-yellow-50 text-yellow-700 font-semibold px-3 py-1.5 rounded-md text-xs group-hover:bg-yellow-100 transition-colors flex items-center gap-1 border border-yellow-200/50">
            Claim <span className="text-[14px] leading-none">→</span>
          </button>
        </div>
      </div>
    </a>
  );
}
