"use client";

import { useState } from "react";

const faqs = [
  {
    question: "What is BrandMyCharger?",
    answer: "BrandMyCharger is building an on-chain marketplace for real-world advertising, where ad spaces are tokenized, auctioned, and traded through smart contracts. Each spot on the charger represents a real-world placement you can claim, showcase, and trade."
  },
  {
    question: "How do tokenized ad spaces work?",
    answer: "Each physical ad space is represented as a digital asset with transparent ownership and pricing. Brands and advertisers can bid in live auctions to acquire a spot, display their logo and link, or trade the ad space through smart contracts."
  },
  {
    question: "How do I claim or outbid a spot?",
    answer: "Click on any available or occupied spot on the charger or in the list above. Available spots start at $5, and occupied spots require bidding at least $1 more than the current highest bid. After checkout, you can upload your brand logo and website link."
  },
  {
    question: "What happens if someone outbids me?",
    answer: "When a higher bid settles, ownership and display rights for that ad space transfer to the new highest bidder, updating the logo and link on the charger in real time."
  }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="w-full mt-32 px-6 max-w-2xl mx-auto mb-20">
      <h2 className="text-xl font-bold tracking-tight mb-8">FAQ</h2>
      
      <div className="border-t border-gray-200">
        {faqs.map((faq, index) => (
          <div key={index} className="border-b border-gray-200">
            <button 
              suppressHydrationWarning
              onClick={() => toggle(index)}
              className="w-full py-6 flex justify-between items-center text-left hover:bg-gray-50/50 transition-colors group"
            >
              <span className="font-semibold text-gray-900 text-sm">{faq.question}</span>
              <span className={`text-gray-400 font-mono text-lg transition-transform duration-200 ${openIndex === index ? "rotate-45 text-black" : "group-hover:text-black"}`}>
                +
              </span>
            </button>
            <div 
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                openIndex === index ? "max-h-60 pb-6 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <p className="text-gray-500 leading-relaxed text-sm pr-8">
                {faq.answer}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
