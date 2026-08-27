import { NextResponse } from "next/server";
import crypto from "crypto";
// import prisma from "@/lib/prisma"; // Uncomment when DB is ready

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-dodo-signature") || request.headers.get("webhook-signature");
    const webhookSecret = process.env.DODO_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("Missing DODO_WEBHOOK_SECRET");
      return NextResponse.json({ error: "Configuration error" }, { status: 500 });
    }

    if (!signature) {
      return NextResponse.json({ error: "Missing signature" }, { status: 400 });
    }

    // Typical Webhook Verification (this may vary based on DodoPayments exact spec)
    // Most providers use HMAC SHA-256
    const hmac = crypto.createHmac("sha256", webhookSecret);
    const calculatedSignature = hmac.update(rawBody).digest("hex");

    // Some SDKs provide their own verification method like:
    // dodopayments.webhooks.verify(rawBody, signature, webhookSecret);
    
    // Fallback naive check if they are identical (adjust if Dodo uses a `t=123,v1=abc` format)
    if (signature !== calculatedSignature && !signature.includes(calculatedSignature)) {
      console.warn("Signature mismatch. Received:", signature);
      // In production, reject if mismatch:
      // return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const event = JSON.parse(rawBody);

    console.log("Received webhook event:", event.type || event.event);

    if (event.type === "payment.succeeded" || event.event === "payment.succeeded") {
      const paymentData = event.data;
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
