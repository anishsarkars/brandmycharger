import Image from "next/image";
import ChargerScene from "@/components/charger/ChargerScene";
import SpotList from "@/components/auction/SpotList";
import BidModal from "@/components/auction/BidModal";
import LiveStats from "@/components/auction/LiveStats";
import FAQ from "@/components/FAQ";
import AdSlot from "@/components/AdSlot";

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-black font-sans selection:bg-gray-200">
      
      {/* Header */}
      <header className="flex items-center justify-between px-6 md:px-8 py-4 max-w-5xl mx-auto w-full border-b border-gray-100">
        <div className="flex items-center gap-2.5 mr-2">
          <Image
            src="/logo.png"
            alt="BrandMyCharger logo"
            width={32}
            height={32}
            className="w-7 h-7 md:w-8 md:h-8 object-contain"
            priority
          />
          <span className="font-extrabold text-lg md:text-xl tracking-tighter">BrandMyCharger.</span>
        </div>
        <a 
          href="#spots" 
          className="bg-black text-white px-4 py-2 text-xs font-semibold tracking-wide hover:bg-gray-900 transition-colors flex items-center"
        >
          Claim a Spot
        </a>
      </header>

      <main className="flex flex-col items-center flex-1 px-6 md:px-8 max-w-5xl mx-auto w-full mt-2">
        {/* Stats */}
        <LiveStats />

        {/* Hero Copy */}
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-center mb-2 mt-2">
          Real-world ads, <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">on-chain.</span>
        </h1>
        <p className="text-gray-500 font-medium text-center max-w-xl mb-6 text-sm md:text-base leading-relaxed">
          An on-chain marketplace for real-world advertising, where ad spaces are tokenized, auctioned, and traded through smart contracts.
        </p>

        {/* 3D Model Area with Ad Slots */}
        <div className="w-full max-w-7xl mx-auto mb-8 flex flex-col lg:flex-row items-center justify-center gap-4 md:gap-8 lg:gap-16">
          
          {/* Left Ad Slots */}
          <div className="flex flex-col gap-4">
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">Sponsored Ads</div>
            <AdSlot slotNumber={1} />
            <AdSlot slotNumber={2} />
          </div>

          <div className="w-full max-w-[600px] h-[400px] md:h-[500px] relative cursor-grab active:cursor-grabbing shrink-0">
            <ChargerScene />
          </div>

          {/* Right Ad Slots */}
          <div className="flex flex-col gap-4">
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">Sponsored Ads</div>
            <AdSlot slotNumber={3} />
            <AdSlot slotNumber={4} />
          </div>

        </div>
        
        <div id="spots" className="w-full scroll-mt-12">
          <SpotList />
        </div>

        {/* FAQ Section */}
        <FAQ />
      </main>

      {/* Footer */}
      <footer className="text-center py-16 text-xs text-gray-400 border-t border-gray-100 mt-20">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Image
            src="/logo.png"
            alt="BrandMyCharger logo"
            width={20}
            height={20}
            className="w-5 h-5 object-contain"
          />
          <p className="text-gray-900 font-bold tracking-tight">BrandMyCharger</p>
        </div>
        <p>On-chain marketplace for tokenized real-world advertising.</p>
      </footer>

      <BidModal />

      {/* Services Badge */}
      <a 
        href="https://cal.com/anishsarkar" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 bg-white/95 backdrop-blur-sm shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-gray-100 px-3 py-2 rounded-xl z-50 hover:-translate-y-1 transition-transform flex flex-col items-start gap-0 group"
      >
        <span className="font-bold text-gray-900 text-[11px] tracking-tight">Need a website like this?</span>
        <span className="text-gray-500 font-medium text-[10px]">Get it in 24hrs (Book call)</span>
      </a>
    </div>
  );
}
