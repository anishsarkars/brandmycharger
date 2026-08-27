import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import DodoPayments from "dodopayments";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  const dodopayments = new DodoPayments({
    bearerToken: process.env.DODO_API_KEY || "", 
    environment: process.env.DODO_ENVIRONMENT === "live_mode" ? "live_mode" : "test_mode",
  });

  try {
    const { spotId, amount } = await request.json();

    if (!spotId || !amount) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const spot = await prisma.spot.findUnique({ where: { id: spotId } });
    if (!spot) {
      return NextResponse.json({ error: "Spot not found" }, { status: 404 });
    }

    const minRequired = spot.currentBid === 0 ? spot.minimumBid : spot.currentBid + 1;
    if (amount < minRequired) {
      return NextResponse.json({ error: `Bid must be at least $${minRequired}` }, { status: 400 });
    }

    // Create a pending Bidder and Bid
    const bidder = await prisma.bidder.create({
      data: {
        brandName: "Anonymous Bidder",
        websiteUrl: "",
        logoUrl: "",
      }
    });

    const bid = await prisma.bid.create({
      data: {
        spotId: spotId,
        bidderId: bidder.id,
        amount: amount,
        status: "pending"
      }
    });

    const cookieStore = await cookies();
    const visitorIdFromCookie = cookieStore.get("datafast_visitor_id")?.value;

    const session = await dodopayments.checkoutSessions.create({
      billing_address: {
        city: "San Francisco",
        country: "US",
        state: "CA",
        street: "Market Street",
        zipcode: "94105",
      },
      customer: {
        email: "bidder@example.com",
        name: "Anonymous Bidder",
      },
      product_cart: [
        {
          product_id: "pdt_0Nlvreoxy8YXlYqbpZJOe",
          quantity: 1,
          amount: Math.round(amount * 100), 
        },
      ],
      return_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/success?bid_id=${bid.id}`,
      metadata: {
        bidId: bid.id,
        spotId: spotId,
        ...(visitorIdFromCookie ? { datafast_visitor_id: visitorIdFromCookie } : {})
      },
    });

    const checkoutUrl = (session as any).checkout_url || (session as any).url || null;

    if (!checkoutUrl) {
      return NextResponse.json({ error: "Failed to generate checkout link", session }, { status: 500 });
    }

    return NextResponse.json({ url: checkoutUrl, bidId: bid.id });
  } catch (error: any) {
    console.error("DodoPayments Checkout Error:", error);
    return NextResponse.json({ error: error.message || "Checkout failed" }, { status: 500 });
  }
}
