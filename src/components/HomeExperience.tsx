"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import NightValleyBackground from "@/components/valley/NightValleyBackground";
import { useAmbientAudio } from "@/components/valley/useAmbientAudio";
import ChargerScene from "@/components/charger/ChargerScene";
import SpotList from "@/components/auction/SpotList";
import BidModal from "@/components/auction/BidModal";
import LiveStats from "@/components/auction/LiveStats";
import FAQ from "@/components/FAQ";
import AdSlot from "@/components/AdSlot";

export default function HomeExperience() {
  const [valleyLoaded, setValleyLoaded] = useState(false);
  const [uiVisible, setUiVisible] = useState(false);
  const [isHoveringCTA, setIsHoveringCTA] = useState(false);
  const { isPlaying, toggle } = useAmbientAudio(isHoveringCTA);

  const handleReady = useCallback(() => {
    setValleyLoaded(true);
  }, []);

  useEffect(() => {
    // Fallback so UI never stays hidden if WebGL takes longer
    const safety = setTimeout(() => {
      setValleyLoaded(true);
      setUiVisible(true);
    }, 900);

    if (valleyLoaded) {
      const reveal = setTimeout(() => setUiVisible(true), 220);
      return () => {
        clearTimeout(safety);
        clearTimeout(reveal);
      };
    }

    return () => clearTimeout(safety);
  }, [valleyLoaded]);

  return (
    <div className="relative min-h-screen bg-black text-[#f5efe2] font-sans">
      {/* Interactive 3D Night Flower Valley Canvas */}
      <NightValleyBackground
        isHoveringCTA={isHoveringCTA}
        onReady={handleReady}
      />

      {/* Initial Pulsing Cream Dot Loader */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-50 grid place-items-center bg-black pointer-events-none transition-opacity duration-1000 ${
          valleyLoaded ? "opacity-0" : "opacity-100"
        }`}
      >
        <span className="valley-dot w-2.5 h-2.5 rounded-full bg-[#f5efe2]" />
      </div>

      {/* Main Content Layered Above Valley */}
      <div
        className={`relative z-10 transition-opacity duration-[1600ms] ease-out ${
          uiVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Full-Screen Hero */}
        <section className="relative min-h-[100svh] flex flex-col justify-between">
          {/* Header */}
          <header className="flex items-center justify-between px-5 md:px-11 pt-5 md:pt-6 max-w-[1600px] mx-auto w-full">
            <a
              href="#"
              aria-label="BrandMyCharger"
              className="flex items-center gap-2.5 group"
            >
              <Image
                src="/logo.png"
                alt="BrandMyCharger logo"
                width={32}
                height={32}
                className="w-7 h-7 md:w-8 md:h-8 object-contain rounded-lg bg-white p-0.5"
                priority
              />
              <span className="text-[20px] md:text-[26px] font-medium tracking-[-0.02em] text-[#f5efe2]">
                BrandMyCharger
              </span>
            </a>

            <nav
              aria-label="Main"
              className="flex items-center gap-6 md:gap-11 text-[13px] md:text-[14.5px] font-medium tracking-[0.16em] uppercase"
            >
              <a
                href="#charger"
                className="hidden md:inline-block transition-opacity hover:opacity-60"
              >
                Charger
              </a>
              <a
                href="#spots"
                className="hidden md:inline-block transition-opacity hover:opacity-60"
              >
                Spaces
              </a>
              <a
                href="#faq"
                className="hidden md:inline-block transition-opacity hover:opacity-60"
              >
                FAQ
              </a>
              <a
                href="#spots"
                className="inline-flex items-center h-10 md:h-[46px] px-4 md:px-[26px] rounded-full bg-[#f5efe2] text-[#151510] text-xs md:text-[14px] font-medium tracking-[0.12em] uppercase transition-transform hover:-translate-y-0.5"
              >
                Claim a spot
              </a>
            </nav>
          </header>

          {/* Centered Hero Stack */}
          <div className="flex-1 flex flex-col items-center justify-center text-center px-5 -mt-6">
            <div className="mb-6">
              <LiveStats />
            </div>

            <h1 className="font-display font-normal text-[clamp(58px,15vw,152px)] leading-[0.92] tracking-[-0.012em] text-[#f5efe2] md:whitespace-nowrap">
              Real-world ads, on-chain.
            </h1>

            <p className="mt-8 md:mt-11 text-[17px] md:text-[20px] leading-[1.35] text-[#f5efe2]/85 max-w-xl">
              An on-chain marketplace for real-world advertising.
              <br />
              Tokenized, auctioned, and traded through smart contracts.
            </p>

            <a
              id="go"
              href="#charger"
              aria-label="Explore the 3D charger and ad spaces"
              onPointerEnter={() => setIsHoveringCTA(true)}
              onPointerLeave={() => setIsHoveringCTA(false)}
              className="mt-8 md:mt-9 grid place-items-center w-[54px] h-[54px] md:w-[58px] md:h-[58px] border-[1.5px] border-[#f5efe2] rounded-full text-[#f5efe2] transition-colors duration-300 hover:bg-[#f5efe2] hover:text-[#151510]"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-[22px] h-[22px] fill-none stroke-current stroke-[1.6]"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 12h16M14 6l6 6-6 6" />
              </svg>
            </a>
          </div>

          {/* Hero Bottom Bar */}
          <div className="flex items-center justify-center md:justify-end gap-[18px] px-5 md:px-11 pb-20 sm:pb-11 max-w-[1600px] mx-auto w-full text-[11px] md:text-[12.5px] font-medium tracking-[0.16em] uppercase text-[#f5efe2]">
            <span className="text-[#f5efe2]/80">Scroll to wander</span>
            <i className="w-px h-[26px] bg-[#f5efe2]/45" aria-hidden="true" />
            <button
              type="button"
              onClick={toggle}
              aria-pressed={isPlaying}
              aria-label="Ambient sound"
              className="grid place-items-center w-7 h-7 text-[#f5efe2] hover:opacity-80 transition-opacity"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-full h-full fill-none stroke-current stroke-[1.5]"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 9.5v5h3.5L12 18V6L7.5 9.5Z" />
                <path
                  className={`transition-opacity duration-300 ${
                    isPlaying ? "opacity-100" : "opacity-0"
                  }`}
                  d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"
                />
                <path
                  className={`transition-opacity duration-300 ${
                    isPlaying ? "opacity-0" : "opacity-100"
                  }`}
                  d="m16 10 4 4m0-4-4 4"
                />
              </svg>
            </button>
          </div>
        </section>

        {/* Interactive 3D Charger + Sponsored Ad Slots */}
        <main className="flex flex-col items-center px-6 md:px-8 max-w-6xl mx-auto w-full pt-12 pb-10">
          <div
            id="charger"
            className="w-full scroll-mt-16 mb-20 flex flex-col lg:flex-row items-center justify-center gap-6 md:gap-8 lg:gap-14"
          >
            {/* Left Ad Slots */}
            <div className="flex flex-col gap-4">
              <div className="text-[10px] font-medium text-[#f5efe2]/50 uppercase tracking-[0.16em] text-center">
                Sponsored Ads
              </div>
              <AdSlot slotNumber={1} />
              <AdSlot slotNumber={2} />
            </div>

            <div className="w-full max-w-[580px] h-[400px] md:h-[500px] relative cursor-grab active:cursor-grabbing shrink-0">
              <ChargerScene />
            </div>

            {/* Right Ad Slots */}
            <div className="flex flex-col gap-4">
              <div className="text-[10px] font-medium text-[#f5efe2]/50 uppercase tracking-[0.16em] text-center">
                Sponsored Ads
              </div>
              <AdSlot slotNumber={3} />
              <AdSlot slotNumber={4} />
            </div>
          </div>

          {/* Tokenized Ad Spaces Table */}
          <div id="spots" className="w-full scroll-mt-16">
            <SpotList />
          </div>

          {/* FAQ Section */}
          <FAQ />
        </main>

        {/* Footer */}
        <footer className="text-center py-16 text-xs text-[#f5efe2]/50 border-t border-[#f5efe2]/15 mt-12 bg-black/50 backdrop-blur-sm">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Image
              src="/logo.png"
              alt="BrandMyCharger logo"
              width={20}
              height={20}
              className="w-5 h-5 object-contain rounded bg-white p-0.5"
            />
            <p className="text-[#f5efe2] font-semibold tracking-tight">
              BrandMyCharger
            </p>
          </div>
          <p>On-chain marketplace for tokenized real-world advertising.</p>
        </footer>
      </div>

      <BidModal />

      {/* Services Badge */}
      <a
        href="https://cal.com/anishsarkar"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 bg-[#0d0d0b]/90 backdrop-blur-md shadow-[0_4px_24px_rgba(0,0,0,0.45)] border border-[#f5efe2]/20 px-3.5 py-2 rounded-xl z-40 hover:-translate-y-1 transition-transform flex flex-col items-start gap-0"
      >
        <span className="font-semibold text-[#f5efe2] text-[11px] tracking-tight">
          Need a website like this?
        </span>
        <span className="text-[#f5efe2]/55 font-medium text-[10px]">
          Get it in 24hrs (Book call)
        </span>
      </a>
    </div>
  );
}
