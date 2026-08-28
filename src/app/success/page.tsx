"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, Suspense } from "react";
import Link from "next/link";

function SuccessForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const bidId = searchParams.get("bid_id");

  const [brandName, setBrandName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName) {
      setError("Brand Name is required.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/bidder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bidId,
          brandName,
          websiteUrl,
          logoUrl,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          router.push("/");
        }, 3000);
      } else {
        setError(data.error || "Failed to save details");
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (!bidId) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold mb-4">Invalid request</h2>
        <Link href="/" className="text-blue-600 hover:underline">Return home</Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="text-center py-20 bg-white rounded-3xl shadow-xl p-12 max-w-lg mx-auto transform transition-all">
        <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
        </div>
        <h2 className="text-3xl font-extrabold mb-2">Spot Secured!</h2>
        <p className="text-gray-500 font-medium mb-8">Your brand has been added to the charger.</p>
        <div className="animate-pulse flex gap-2 justify-center items-center text-sm font-bold text-gray-400">
          Redirecting to the charger <span className="text-black">⚡️</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto bg-white rounded-3xl shadow-xl p-8 md:p-10 border border-gray-100 mt-20">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight mb-2">Payment Successful! 🎉</h1>
        <p className="text-gray-500 font-medium">You now own the spot. Let's add your brand details.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Brand Name <span className="text-red-500">*</span></label>
          <input 
            type="text" 
            value={brandName}
            onChange={e => setBrandName(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            placeholder="e.g. Acme Corp"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Website URL</label>
          <input 
            type="url" 
            value={websiteUrl}
            onChange={e => setWebsiteUrl(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            placeholder="https://acme.com"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Logo URL (Optional)</label>
          <input 
            type="url" 
            value={logoUrl}
            onChange={e => setLogoUrl(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            placeholder="https://acme.com/logo.png"
          />
          <p className="text-xs text-gray-400 font-medium mt-2">Provide a direct link to your logo image.</p>
        </div>

        {error && <p className="text-red-500 text-sm font-bold text-center mt-4">{error}</p>}

        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-black hover:bg-gray-800 text-white font-bold py-4 rounded-xl transition-all shadow-md mt-6 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Put me on the charger ⚡️"}
        </button>
      </form>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-start p-6 selection:bg-blue-100 text-[#0F172A] font-sans">
      <Suspense fallback={<div className="font-bold text-gray-400 animate-pulse mt-20">Loading...</div>}>
        <SuccessForm />
      </Suspense>
    </div>
  );
}
