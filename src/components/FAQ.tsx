"use client";

import { useState } from "react";

const faqs = [
  {
    question: "What is this?",
    answer: "This is a live 3D auction. You can claim one of the premium advertising spots on our virtual 3D charger. The highest bidder for a spot gets to place their brand's logo and a link to their website directly on the charger."
  },
  {
    question: "How do I get my logo on the charger?",
    answer: "Click on any available or occupied spot on the 3D model or in the list below it. If it's available, the minimum bid is $10. If it's occupied, you must bid at least $1 more than the current bid. After payment, you'll be redirected to upload your logo and website link."
  },
  {
    question: "What happens if someone outbids me?",
    answer: "If someone outbids you, their logo and link will instantly replace yours on the 3D model. This is an ongoing live auction, so keep an eye on your spot!"
  }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="w-full mt-24 px-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-8">Questions & Answers</h2>
      
      <div className="border-t border-gray-200">
        {faqs.map((faq, index) => (
          <div key={index} className="border-b border-gray-200">
            <button 
              suppressHydrationWarning
              onClick={() => toggle(index)}
              className="w-full py-5 flex justify-between items-center text-left hover:bg-gray-50 transition-colors px-4 group"
            >
              <span className="font-semibold text-gray-900">{faq.question}</span>
              <span className={`text-gray-400 font-medium text-xl transition-transform duration-300 ${openIndex === index ? "rotate-45 text-black" : "group-hover:text-black"}`}>
                +
              </span>
            </button>
            <div 
              className={`overflow-hidden transition-all duration-300 ease-in-out px-4 ${
                openIndex === index ? "max-h-40 pb-5 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                {faq.answer}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
