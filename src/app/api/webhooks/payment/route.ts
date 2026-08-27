import { NextResponse } from "next/server";
import DodoPayments from "dodopayments";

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
        // 1. Mark Payment as verified in DB
        // 2. Mark Bid as verified in DB
        // 3. Update Spot's currentBidder and currentBid
        // 4. Trigger Realtime update to connected clients
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Webhook Error:", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
