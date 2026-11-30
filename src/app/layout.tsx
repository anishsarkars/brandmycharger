import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BrandMyCharger — On-Chain Marketplace for Real-World Advertising",
  description: "An on-chain marketplace for real-world advertising, where ad spaces are tokenized, auctioned, and traded through smart contracts.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Script
          src="https://datafa.st/js/script.js"
          data-website-id="dfid_8ZRbGSwpJXGu4DiA7aMYx"
          data-domain="brandmycharger.shop"
          strategy="afterInteractive"
        />
        {children}
      </body>
    </html>
  );
}
