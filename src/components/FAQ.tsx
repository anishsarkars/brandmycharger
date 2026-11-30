"use client";

import { useState } from "react";

const faqs = [
  {
    question: "What is BrandMyCharger?",
    answer:
      "BrandMyCharger is building an on-chain marketplace for real-world advertising, where ad spaces are tokenized, auctioned, and traded through smart contracts. Each spot on the charger represents a real-world placement you can claim, showcase, and trade.",
  },
  {
    question: "How do tokenized ad spaces work?",
    answer:
      "Each physical ad space is represented as a digital asset with transparent ownership and pricing. Brands and advertisers can bid in live auctions to acquire a spot, display their logo and link, or trade the ad space through smart contracts.",
  },
  {
    question: "How do I claim or outbid a spot?",
    answer:
      "Click on any available or occupied spot on the charger or in the list above. Available spots start at $5, and occupied spots require bidding at least $1 more than the current highest bid. After checkout, you can upload your brand logo and website link.",
  },
  {
    question: "What happens if someone outbids me?",
    answer:
      "When a higher bid settles, ownership and display rights for that ad space transfer to the new highest bidder, updating the logo and link on the charger in real time.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div id="faq" className="w-full mt-28 px-6 max-w-2xl mx-auto mb-16 scroll-mt-24">
      <p className="text-[11px] font-medium text-[#f5efe2]/55 uppercase tracking-[0.16em] mb-1">
        Protocol &amp; Auction
      </p>
      <h2 className="font-display text-3xl md:text-4xl tracking-[-0.01em] text-[#f5efe2] mb-8">
        FAQ
      </h2>

      <div className="border-t border-[#f5efe2]/15">
        {faqs.map((faq, index) => (
          <div key={index} className="border-b border-[#f5efe2]/15">
            <button
              suppressHydrationWarning
              onClick={() => toggle(index)}
              className="w-full py-6 flex justify-between items-center text-left hover:bg-[#f5efe2]/[0.03] transition-colors group"
            >
              <span className="font-medium text-[#f5efe2] text-sm md:text-base">
                {faq.question}
              </span>
              <span
                className={`text-[#f5efe2]/50 font-mono text-lg transition-transform duration-200 ${
                  openIndex === index
                    ? "rotate-45 text-[#f5efe2]"
                    : "group-hover:text-[#f5efe2]"
                }`}
              >
                +
              </span>
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                openIndex === index
                  ? "max-h-60 pb-6 opacity-100"
                  : "max-h-0 opacity-0"
              }`}
            >
              <p className="text-[#f5efe2]/65 leading-relaxed text-sm pr-8">
                {faq.answer}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
