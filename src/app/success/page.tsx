"use client";

import { useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";

function SuccessForm() {
  const searchParams = useSearchParams();
  const bidId = searchParams.get("bid_id");
  
  const [brandName, setBrandName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would submit to an API route to update the Bid record
    console.log("Submitting details for bid:", bidId, { brandName, websiteUrl, logoUrl });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">✓</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Awesome, you're all set!</h2>
        <p className="text-gray-500">Your logo will be placed on the charger shortly.</p>
        <a href="/" className="inline-block mt-8 text-blue-600 font-bold hover:underline">
          Return Home
        </a>
      </div>
    );
  }

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight mb-2">Payment Successful! 🎉</h1>
        <p className="text-gray-500">Now, let's get your brand on the charger.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Brand Name</label>
          <input 
            required
            type="text" 
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            placeholder="Acme Corp"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Website URL</label>
          <input 
            required
            type="url" 
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            placeholder="https://acmecorp.com"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Logo URL</label>
          <input 
            required
            type="url" 
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            placeholder="https://acmecorp.com/logo.png"
          />
          <p className="text-xs text-gray-400 mt-2">
            Please provide a direct link to a high-res square logo (PNG or SVG).
          </p>
        </div>

        <button 
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/30 transition-colors mt-4"
        >
          Submit Brand Details
        </button>
      </form>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center p-6 font-sans">
      <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-gray-200 max-w-lg w-full">
        <Suspense fallback={<div className="text-center text-gray-500 py-12">Loading...</div>}>
          <SuccessForm />
        </Suspense>
      </div>
    </div>
  );
}
