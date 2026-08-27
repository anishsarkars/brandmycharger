import ChargerScene from "@/components/charger/ChargerScene";
import SpotList from "@/components/auction/SpotList";
import BidModal from "@/components/auction/BidModal";
import LiveStats from "@/components/auction/LiveStats";
import FAQ from "@/components/FAQ";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#0F172A] font-sans selection:bg-blue-100">
      
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 max-w-5xl mx-auto w-full">
        <div className="font-bold text-xl tracking-tight">BrandMyCharger <span className="text-blue-600">🔌</span></div>
        <a 
          href="#spots" 
          className="bg-black text-white px-5 py-2.5 rounded-full font-bold shadow-md shadow-black/20 hover:scale-105 active:scale-95 transition-all text-sm flex items-center gap-1.5"
        >
          Claim a slot for $10 ⚡️
        </a>
      </header>

      <main className="flex flex-col items-center flex-1 px-6 max-w-5xl mx-auto w-full mt-2">
        {/* Stats */}
        <LiveStats />

        {/* Hero Copy */}
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-center mb-2 mt-4">
          Put your logo on <span className="text-blue-600">the charger</span>.
        </h1>
        <p className="text-gray-500 font-medium text-center bg-white/50 backdrop-blur-sm px-4 py-1 rounded-full mb-10">
          <span className="font-bold text-black">10</span> limited spots · live auction, highest bidder gets the spot
        </p>

        {/* 3D Model Area */}
        <div className="w-full h-[400px] md:h-[500px] mb-8 relative cursor-grab active:cursor-grabbing">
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
        className="fixed bottom-6 right-6 bg-white/90 backdrop-blur-md shadow-lg border border-gray-200 text-sm font-semibold px-4 py-2.5 rounded-full z-50 hover:scale-105 transition-transform hover:shadow-xl text-gray-800 flex items-center gap-2"
      >
        Made by Anish.
        <span className="text-gray-400 font-normal">x</span>
        <span className="text-blue-600">@anishsarkars</span>
      </a>
    </div>
  );
}
