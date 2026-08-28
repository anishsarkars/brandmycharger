import ChargerScene from "@/components/charger/ChargerScene";
import SpotList from "@/components/auction/SpotList";
import BidModal from "@/components/auction/BidModal";
import LiveStats from "@/components/auction/LiveStats";
import FAQ from "@/components/FAQ";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#0F172A] font-sans selection:bg-blue-100">
      
      {/* Header */}
      <header className="flex items-center justify-between px-4 md:px-6 py-4 max-w-5xl mx-auto w-full">
        <div className="font-bold text-lg md:text-xl tracking-tight truncate mr-2">BrandMyCharger <span className="text-blue-600">🔌</span></div>
        <a 
          href="#spots" 
          className="bg-black text-white px-3 py-2 md:px-5 md:py-2.5 rounded-full font-bold shadow-md shadow-black/20 hover:scale-105 active:scale-95 transition-all text-xs md:text-sm flex items-center gap-1.5 shrink-0"
        >
          Claim a slot for $10 ⚡️
        </a>
      </header>

      <main className="flex flex-col items-center flex-1 px-4 md:px-6 max-w-5xl mx-auto w-full mt-2">
        {/* Stats */}
        <LiveStats />

        {/* Hero Copy */}
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-center mb-2 mt-4">
          Your brand, on <span className="text-blue-600">my Charger</span>.
        </h1>
        <p className="text-gray-500 font-medium text-center bg-white/50 backdrop-blur-sm px-4 py-1 rounded-full mb-8 text-xs md:text-sm">
          <span className="font-bold text-black">10</span> limited spots · live auction, highest bidder gets the spot
        </p>

        {/* 3D Model Area */}
        <div className="w-full max-w-[600px] h-[400px] md:h-[500px] mx-auto mb-8 relative cursor-grab active:cursor-grabbing">
          <ChargerScene />
        </div>
        
        <div id="spots" className="w-full scroll-mt-8">
          <SpotList />
        </div>

        {/* FAQ Section */}
        <FAQ />
      </main>

      {/* Footer */}
      <footer className="text-center py-12 text-sm text-gray-400 border-t border-gray-200 mt-12 bg-white/80 backdrop-blur-sm">
        <p className="mb-2 text-black font-semibold">BrandMyCharger</p>
        <p>This is a live auction experiment.</p>
      </footer>

      <BidModal />
      
      {/* Floating Badge */}
      <a 
        href="https://x.com/anishsarkars" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-6 left-6 bg-white shadow-lg border border-gray-200 text-[15px] px-4 py-2 rounded-full z-50 hover:scale-105 transition-transform hover:shadow-xl flex items-center gap-2.5 group"
      >
        <span className="text-gray-500 font-medium">Built by <span className="text-black font-bold">anish</span></span>
        <div className="bg-black text-white w-6 h-6 rounded-full flex items-center justify-center">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path>
          </svg>
        </div>
      </a>
    </div>
  );
}
