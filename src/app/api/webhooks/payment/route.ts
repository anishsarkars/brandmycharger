import { NextResponse } from "next/server";
import DodoPayments from "dodopayments";
import prisma from "@/lib/prisma";

const dodo = new DodoPayments({
  bearerToken: process.env.DODO_API_KEY || "", 
  environment: process.env.DODO_ENVIRONMENT === "live_mode" ? "live_mode" : "test_mode",
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const headers = Object.fromEntries(request.headers);
    const webhookSecret = process.env.DODO_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("Missing DODO_WEBHOOK_SECRET");
      return NextResponse.json({ error: "Configuration error" }, { status: 500 });
    }

    let event;
    try {
      event = await dodo.webhooks.unwrap(rawBody, { headers, key: webhookSecret });
    } catch (err: any) {
      console.warn("Signature mismatch or unwrapping failed:", err.message);
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    console.log("Received webhook event:", event.type || (event as any).event);

    if (event.type === "payment.succeeded" || (event as any).event === "payment.succeeded") {
      const paymentData = event.data as any;
      const metadata = paymentData.metadata || {};
      
      const bidId = metadata.bidId;
      if (bidId) {
        console.log(`Payment succeeded for Bid: ${bidId}`);
        
        const bid = await prisma.bid.findUnique({
          where: { id: bidId },
        });

        if (bid) {
          // 1. Mark Bid as verified
          await prisma.bid.update({
            where: { id: bidId },
            data: { status: "verified", verifiedAt: new Date() },
          });

          // 2. Insert Payment record
          await prisma.payment.create({
            data: {
              providerPaymentId: paymentData.payment_id || paymentData.id,
              bidId: bid.id,
              amount: paymentData.total_amount ? paymentData.total_amount / 100 : bid.amount, // Dodo usually returns cents
              status: "completed",
              verifiedAt: new Date(),
            }
          });

          // 3. Update Spot's currentBidder and currentBid
          await prisma.spot.update({
            where: { id: bid.spotId },
            data: {
              currentBid: bid.amount,
              currentBidderId: bid.bidderId,
              status: "claimed",
            }
          });
        } else {
          console.error("Bid record not found for metadata bidId:", bidId);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Webhook Error:", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
