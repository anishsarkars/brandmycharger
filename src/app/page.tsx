import ChargerScene from "@/components/charger/ChargerScene";
import SpotList from "@/components/auction/SpotList";
import BidModal from "@/components/auction/BidModal";
import LiveStats from "@/components/auction/LiveStats";
import FAQ from "@/components/FAQ";

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-black font-sans selection:bg-gray-200">
      
      {/* Header */}
      <header className="flex items-center justify-between px-6 md:px-8 py-6 max-w-5xl mx-auto w-full border-b border-gray-100">
        <div className="font-extrabold text-lg md:text-xl tracking-tighter mr-2">BrandMyCharger.</div>
        <a 
          href="#spots" 
          className="bg-black text-white px-4 py-2 text-xs font-semibold tracking-wide hover:bg-gray-900 transition-colors flex items-center"
        >
          Claim a Spot
        </a>
      </header>

      <main className="flex flex-col items-center flex-1 px-6 md:px-8 max-w-5xl mx-auto w-full mt-12">
        {/* Stats */}
        <LiveStats />

        {/* Hero Copy */}
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-center mb-4 mt-6">
          Your brand, on <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">my Charger.</span>
        </h1>
        <p className="text-gray-500 font-medium text-center max-w-lg mb-12 text-sm md:text-base leading-relaxed">
          10 limited spots. Live auction. The highest bidder secures the space.
        </p>

        {/* 3D Model Area */}
        <div className="w-full max-w-[600px] h-[400px] md:h-[500px] mx-auto mb-16 relative cursor-grab active:cursor-grabbing">
          <ChargerScene />
        </div>
        
        <div id="spots" className="w-full scroll-mt-12">
          <SpotList />
        </div>

        {/* FAQ Section */}
        <FAQ />
      </main>

      {/* Footer */}
      <footer className="text-center py-16 text-xs text-gray-400 border-t border-gray-100 mt-20">
        <p className="mb-2 text-gray-900 font-bold tracking-tight">BrandMyCharger</p>
        <p>Live Auction Experiment.</p>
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

      {/* Services Badge */}
      <a 
        href="https://cal.com/anishsarkar" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 bg-black text-white shadow-lg border border-gray-800 text-[13px] px-4 py-2.5 rounded-full z-50 hover:scale-105 transition-transform hover:shadow-xl flex items-center gap-2 group hidden sm:flex"
      >
        <span className="font-medium">Need a website like this? <span className="text-emerald-400 font-bold ml-1">Get it in 24hrs (Book a call)</span></span>
      </a>

      {/* Mobile Services Badge (Shorter text for small screens) */}
      <a 
        href="https://cal.com/anishsarkar" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-6 right-4 bg-black text-white shadow-lg border border-gray-800 text-[11px] px-3 py-2 rounded-full z-50 hover:scale-105 transition-transform hover:shadow-xl flex items-center gap-1.5 group sm:hidden"
      >
        <span className="font-medium">Need a site? <span className="text-emerald-400 font-bold ml-0.5">Book a call</span></span>
      </a>
    </div>
  );
}
