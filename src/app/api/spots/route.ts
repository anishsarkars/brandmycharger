import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const spots = await prisma.spot.findMany({
      include: {
        bids: {
          include: {
            bidder: true
          },
          orderBy: { amount: 'desc' },
          take: 1
        }
      },
      orderBy: {
        currentBid: 'desc'
      }
    });

    const formattedSpots = spots.map(spot => {
      const topBid = spot.bids[0];
      return {
        id: spot.id,
        spotNumber: spot.spotNumber,
        name: spot.name,
        description: spot.description,
        currentBid: spot.currentBid,
        minimumBid: spot.minimumBid,
        bidder: topBid?.bidder?.brandName || null,
        logo: topBid?.bidder?.logoUrl || null,
        websiteUrl: topBid?.bidder?.websiteUrl || null,
        status: spot.status
      };
    });

    return NextResponse.json(formattedSpots);
  } catch (error: any) {
    console.error("Failed to fetch spots:", error);
    return NextResponse.json({ error: "Failed to fetch spots" }, { status: 500 });
  }
}
