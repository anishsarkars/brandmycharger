import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PATCH(request: Request) {
  try {
    const { bidId, brandName, websiteUrl, logoUrl } = await request.json();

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

    // Update the bidder information
    const updatedBidder = await prisma.bidder.update({
      where: { id: bid.bidderId },
      data: {
        brandName,
        websiteUrl,
        logoUrl: logoUrl || "",
      }
    });

    return NextResponse.json({ success: true, bidder: updatedBidder });
  } catch (error: any) {
    console.error("Update Bidder Error:", error);
    return NextResponse.json({ error: "Failed to update bidder info" }, { status: 500 });
  }
}
