import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PATCH(request: Request) {
  try {
    const { bidId, brandName, websiteUrl } = await request.json();

    if (!bidId || !brandName || !websiteUrl) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const bid = await prisma.bid.findUnique({
      where: { id: bidId },
      include: { bidder: true }
    });

    if (!bid || !bid.bidderId) {
      return NextResponse.json({ error: "Bid not found" }, { status: 404 });
    }

    // Extract domain from URL
    let domain = "";
    try {
      const url = new URL(websiteUrl);
      domain = url.hostname;
    } catch (e) {
      domain = websiteUrl.replace(/^https?:\/\//, '').split('/')[0];
    }
    
    // Automatically fetch logo URL via Google Favicon API
    const autoLogoUrl = domain ? `https://s2.googleusercontent.com/s2/favicons?domain=${domain}&sz=256` : "";

    // Update the bidder information
    const updatedBidder = await prisma.bidder.update({
      where: { id: bid.bidderId },
      data: {
        brandName,
        websiteUrl,
        logoUrl: autoLogoUrl,
      }
    });

    return NextResponse.json({ success: true, bidder: updatedBidder });
  } catch (error: any) {
    console.error("Update Bidder Error:", error);
    return NextResponse.json({ error: "Failed to update bidder info" }, { status: 500 });
  }
}
