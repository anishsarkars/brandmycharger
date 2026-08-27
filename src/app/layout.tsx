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
  title: "Brand My Charger - Claim Your Spot",
  description: "Live auction for premium ad space on our 3D charger model. Highest bidder gets the spot.",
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
