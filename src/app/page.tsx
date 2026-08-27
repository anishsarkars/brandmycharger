import ChargerScene from "@/components/charger/ChargerScene";
import SpotList from "@/components/auction/SpotList";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#0F172A] font-sans selection:bg-blue-100 relative overflow-hidden">
      
      {/* 3D Background */}
      <div className="absolute inset-0 z-0 flex items-center justify-center pt-32 cursor-grab active:cursor-grabbing">
        <ChargerScene />
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 flex flex-col min-h-screen pointer-events-none">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 max-w-5xl mx-auto w-full pointer-events-auto">
        <div className="font-bold text-xl tracking-tight">BrandMyCharger <span className="text-blue-600">🔌</span></div>
        <button className="bg-[#0F172A] text-white px-5 py-2 rounded-full font-medium hover:bg-black transition-colors">
          Claim a spot
        </button>
      </header>

        <main className="flex flex-col items-center flex-1 px-6 max-w-5xl mx-auto w-full mt-10">
          {/* Stats */}
          <div className="flex items-center gap-6 text-sm font-medium mb-8 bg-white/50 backdrop-blur-sm px-6 py-2 rounded-full shadow-sm border border-gray-100 pointer-events-auto">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            <span className="text-green-600 font-bold">$320</span> made
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-300"></span>
            <span className="text-green-600 font-bold">45</span> watching
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            <span className="text-blue-600 font-bold">4,127</span> visitors in 1d
          </div>
        </div>

        {/* Hero Copy */}
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-center mb-2">
          Put your logo on <span className="text-blue-600">the charger</span>.
        </h1>
          <p className="text-gray-500 font-medium text-center bg-white/50 backdrop-blur-sm px-4 py-1 rounded-full pointer-events-auto">
            <span className="font-bold text-black">10</span> limited spots · live auction, highest bidder gets the spot
          </p>
        </main>
        
        <div className="w-full pointer-events-auto">
          <SpotList />
        </div>

        {/* FAQ Section */}
        <div className="w-full mt-24 px-6 max-w-3xl mx-auto pointer-events-auto">
          <h2 className="text-2xl font-bold mb-8">Questions & Answers</h2>
          
          <div className="border-t border-gray-200">
            <div className="py-4 border-b border-gray-200 flex justify-between items-center cursor-pointer hover:bg-gray-50 transition-colors px-2">
              <span className="font-medium">What is this?</span>
              <span className="text-gray-400">+</span>
            </div>
            <div className="py-4 border-b border-gray-200 flex justify-between items-center cursor-pointer hover:bg-gray-50 transition-colors px-2">
              <span className="font-medium">How do I get my logo on the charger?</span>
              <span className="text-gray-400">+</span>
            </div>
            <div className="py-4 border-b border-gray-200 flex justify-between items-center cursor-pointer hover:bg-gray-50 transition-colors px-2">
              <span className="font-medium">What happens if someone outbids me?</span>
              <span className="text-gray-400">+</span>
            </div>
          </div>
        </div>
        {/* Footer */}
        <footer className="text-center py-12 text-sm text-gray-400 border-t border-gray-200 mt-12 bg-white/80 backdrop-blur-sm pointer-events-auto">
          <p className="mb-2 text-black font-semibold">BrandMyCharger</p>
          <p>This is a live auction experiment.</p>
        </footer>
      </div>
    </div>
  );
}
