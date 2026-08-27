import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const aggregate = await prisma.spot.aggregate({
      _sum: {
        currentBid: true
      }
    });
    
    const total = aggregate._sum.currentBid || 0;
    const activeBidders = await prisma.bidder.count();

    return NextResponse.json({ total, activeBidders });
  } catch (error: any) {
    console.error("Failed to fetch stats:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
