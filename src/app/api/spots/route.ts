import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    let spots = await prisma.spot.findMany({
      include: {
        bids: {
          where: { status: "verified" },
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

    if (spots.length === 0) {
      // Auto-seed spots for the live database
      const names = [
        "Front Premium",
        "Front Bottom L",
        "Front Bottom R",
        "Right Side Top",
        "Right Side Bottom",
        "Left Side Top",
        "Left Side Bottom",
        "Top Center",
        "Back Above Plug",
        "Back Top"
      ];
      
      const descriptions = [
        "The prime spot on the front face.",
        "Lower left visibility on the front.",
        "Lower right visibility on the front.",
        "Top alignment on the right face.",
        "Bottom alignment on the right face.",
        "Top alignment on the left face.",
        "Bottom alignment on the left face.",
        "Directly on top, highly visible.",
        "Visible when plugged in.",
        "Top alignment on the back face."
      ];

      const campaign = await prisma.campaign.upsert({
        where: { id: 'default_campaign' },
        update: {},
        create: {
          id: 'default_campaign',
          name: 'Launch Charger Campaign',
          startsAt: new Date(),
          endsAt: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
        },
      });

      for (let i = 1; i <= 10; i++) {
        await prisma.spot.create({
          data: {
            id: `spot_${i}`,
            campaignId: campaign.id,
            spotNumber: i,
            name: names[i - 1],
            description: descriptions[i - 1],
            minimumBid: 10,
            currentBid: 0,
            status: "available",
          }
        });
      }

      // Re-fetch after seeding
      spots = await prisma.spot.findMany({
        include: {
          bids: {
            where: { status: "verified" },
            include: { bidder: true },
            orderBy: { amount: 'desc' },
            take: 1
          }
        },
        orderBy: { currentBid: 'desc' }
      });
    }

    const formattedSpots = spots.map(spot => {
      const verifiedBids = spot.bids.filter(b => b.status === "verified");
      const highestBid = verifiedBids.sort((a, b) => b.amount - a.amount)[0];
      
      return {
        id: spot.id,
        spotNumber: spot.spotNumber,
        name: spot.name,
        description: spot.description,
        currentBid: highestBid ? highestBid.amount : spot.currentBid,
        minimumBid: spot.minimumBid,
        bidder: highestBid ? highestBid.bidder.brandName : null,
        logo: highestBid ? highestBid.bidder.logoUrl : null,
        websiteUrl: highestBid ? highestBid.bidder.websiteUrl : null,
        status: spot.status
      };
    });

    return NextResponse.json(formattedSpots);
  } catch (error: any) {
    console.error("Failed to fetch spots:", error);
    return NextResponse.json({ error: error?.message || String(error), stack: error?.stack }, { status: 500 });
  }
}
