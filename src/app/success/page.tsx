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
      reader.onerror = (err) => reject(err);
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
        } catch {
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
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (!bidId) {
    return (
      <div className="text-center py-20">
        <h2 className="font-display text-3xl mb-4">Invalid request</h2>
        <Link href="/" className="text-[#f5efe2]/70 hover:text-[#f5efe2] underline">
          Return home
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="text-center py-20 bg-[#0d0d0b] rounded-2xl border border-[#f5efe2]/20 p-12 max-w-lg mx-auto transform transition-all">
        <div className="w-16 h-16 border border-[#f5efe2]/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-6 h-6 text-[#f5efe2]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h2 className="font-display text-4xl tracking-tight mb-2">
          Asset Secured.
        </h2>
        <p className="text-[#f5efe2]/65 font-medium mb-8 text-sm">
          Your brand data has been written to the ledger.
        </p>
        <div className="flex gap-2 justify-center items-center text-xs font-medium text-[#f5efe2]/50 uppercase tracking-[0.16em]">
          Redirecting to network...
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg mx-auto bg-[#0d0d0b] rounded-2xl p-8 md:p-12 border border-[#f5efe2]/20 mt-10 md:mt-20">
      <div className="mb-8">
        <h1 className="font-display text-4xl tracking-tight mb-2">
          Configure Asset
        </h1>
        <p className="text-[#f5efe2]/65 font-medium text-sm">
          Provide your brand details to complete the integration.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-[10px] font-medium text-[#f5efe2]/55 uppercase tracking-[0.16em] mb-2">
            Brand Name <span className="text-[#f5efe2]/30">*</span>
          </label>
          <input
            type="text"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            className="w-full bg-black/60 border border-[#f5efe2]/20 rounded-lg px-4 py-3 text-[#f5efe2] focus:outline-none focus:border-[#f5efe2] font-medium text-sm transition-colors"
            placeholder="e.g. Acme Corp"
            required
          />
        </div>

        <div>
          <label className="block text-[10px] font-medium text-[#f5efe2]/55 uppercase tracking-[0.16em] mb-2">
            Website URL <span className="text-[#f5efe2]/30">*</span>
          </label>
          <input
            type="url"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            className="w-full bg-black/60 border border-[#f5efe2]/20 rounded-lg px-4 py-3 text-[#f5efe2] focus:outline-none focus:border-[#f5efe2] font-medium text-sm transition-colors"
            placeholder="https://acme.com"
            required
          />
        </div>

        <div>
          <label className="block text-[10px] font-medium text-[#f5efe2]/55 uppercase tracking-[0.16em] mb-2">
            Upload Logo (Optional)
          </label>
          <div className="border border-[#f5efe2]/20 rounded-lg p-1.5 bg-black/50">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full focus:outline-none font-medium text-xs text-[#f5efe2]/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#f5efe2] file:text-[#151510] hover:file:opacity-90 transition-all cursor-pointer"
            />
          </div>
          <p className="text-[10px] text-[#f5efe2]/45 font-medium uppercase tracking-[0.16em] mt-2">
            1:1 Aspect ratio · Max 2MB
          </p>
        </div>

        {error && <p className="text-red-400 text-xs font-semibold mt-4">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#f5efe2] hover:opacity-90 text-[#151510] font-semibold py-3.5 rounded-full transition-opacity mt-8 disabled:opacity-50 text-sm"
        >
          {loading ? "Processing..." : "Deploy to Charger"}
        </button>
      </form>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-start p-6 selection:bg-[#f5efe2] selection:text-[#151510] text-[#f5efe2] font-sans">
      <Suspense
        fallback={
          <div className="font-medium text-xs tracking-[0.16em] uppercase text-[#f5efe2]/50 mt-20">
            Initializing...
          </div>
        }
      >
        <SuccessForm />
      </Suspense>
    </div>
  );
}
