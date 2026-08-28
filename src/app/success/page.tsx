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
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 2 * 1024 * 1024) {
        setError("Logo image must be less than 2MB.");
        return;
      }
      setLogoFile(file);
      setError("");
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName) {
      setError("Brand Name is required.");
      return;
    }
    if (!websiteUrl) {
      setError("Website URL is required.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      let logoBase64 = "";
      if (logoFile) {
        try {
          logoBase64 = await fileToBase64(logoFile);
        } catch (e) {
          setError("Failed to process logo image.");
          setLoading(false);
          return;
        }
      }

      const res = await fetch("/api/bidder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bidId,
          brandName,
          websiteUrl,
          logoUrl: logoBase64,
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
      <div className="text-center py-20 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 p-12 max-w-lg mx-auto transform transition-all">
        <div className="w-16 h-16 border border-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
        </div>
        <h2 className="text-2xl md:text-3xl font-black tracking-tight mb-2">Asset Secured.</h2>
        <p className="text-gray-500 font-medium mb-8 text-sm">Your brand data has been written to the ledger.</p>
        <div className="flex gap-2 justify-center items-center text-xs font-semibold text-gray-400 uppercase tracking-widest">
          Redirecting to network...
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg mx-auto bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 md:p-12 border border-gray-100 mt-10 md:mt-20">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-black tracking-tight mb-2">Configure Asset</h1>
        <p className="text-gray-500 font-medium text-sm">Provide your brand details to complete the integration.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Brand Name <span className="text-gray-300">*</span></label>
          <input 
            type="text" 
            value={brandName}
            onChange={e => setBrandName(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-md px-4 py-3 focus:outline-none focus:border-black focus:ring-1 focus:ring-black font-medium text-sm transition-colors"
            placeholder="e.g. Acme Corp"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Website URL <span className="text-gray-300">*</span></label>
          <input 
            type="url" 
            value={websiteUrl}
            onChange={e => setWebsiteUrl(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-md px-4 py-3 focus:outline-none focus:border-black focus:ring-1 focus:ring-black font-medium text-sm transition-colors"
            placeholder="https://acme.com"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Upload Logo (Optional)</label>
          <div className="border border-gray-200 rounded-md p-1 bg-gray-50/50">
            <input 
              type="file" 
              accept="image/*"
              onChange={handleFileChange}
              className="w-full focus:outline-none font-medium text-xs file:mr-4 file:py-2.5 file:px-4 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-white file:border file:border-gray-200 file:text-black hover:file:bg-gray-50 transition-all cursor-pointer"
            />
          </div>
          <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider mt-2">1:1 Aspect ratio · Max 2MB</p>
        </div>

        {error && <p className="text-red-500 text-xs font-semibold mt-4">{error}</p>}

        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-black hover:bg-gray-900 text-white font-semibold py-3.5 rounded-md transition-colors mt-8 disabled:opacity-50 text-sm"
        >
          {loading ? "Processing..." : "Deploy to Charger"}
        </button>
      </form>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-start p-6 selection:bg-gray-200 text-black font-sans">
      <Suspense fallback={<div className="font-semibold text-xs tracking-widest uppercase text-gray-400 mt-20">Initializing...</div>}>
        <SuccessForm />
      </Suspense>
    </div>
  );
}
