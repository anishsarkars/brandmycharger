import { NextResponse } from "next/server";
import DodoPayments from "dodopayments";

export async function POST(request: Request) {
  const dodopayments = new DodoPayments({
    bearerToken: process.env.DODO_API_KEY || "", // Provide fallback to prevent SDK throw
    environment: process.env.DODO_ENVIRONMENT === "live_mode" ? "live_mode" : "test_mode",
  });

  try {
    const { spotId, amount, brandName, websiteUrl, logoUrl } = await request.json();

    if (!spotId || !amount || !brandName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // In a real implementation, we would:
    // 1. Verify the spot exists and the bid is valid (higher than current bid).
    // 2. Create a pending 'Bidder' and 'Bid' record in our database via Prisma.
    // 3. Pass the new 'bidId' as metadata to DodoPayments.
    
    // For now, we mock the bidId creation
    const tempBidId = "bid_" + Math.random().toString(36).substring(7);

    // Create a payment link using the DodoPayments SDK
    const payment = await dodopayments.payments.create({
      billing: {
        city: "San Francisco",
        country: "US",
        state: "CA",
        street: "Market Street",
        zipcode: "94105",
      },
      customer: {
        email: "bidder@example.com",
        name: brandName,
      },
      product_cart: [
        {
          product_id: process.env.DODO_PRODUCT_ID || "",
          quantity: 1,
          amount: Math.round(amount * 100), // Convert to cents if required by Dodo API, adjust based on SDK
        },
      ],
      return_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/success?bid_id=${tempBidId}`,
      metadata: {
        bidId: tempBidId,
        spotId,
        brandName,
        websiteUrl,
        logoUrl,
      },
    });

    // DodoPayments payments.create should return a payment session/link
    // Assuming the API returns a checkout URL or payment ID
    const checkoutUrl = (payment as any).checkoutUrl || (payment as any).url || null;

    if (!checkoutUrl) {
      // Fallback if SDK returns different structure
      console.warn("Could not find checkout URL in response", payment);
      return NextResponse.json({ error: "Failed to generate checkout link", payment }, { status: 500 });
    }

    return NextResponse.json({ url: checkoutUrl, bidId: tempBidId });
  } catch (error: any) {
    console.error("DodoPayments Checkout Error:", error);
    return NextResponse.json({ error: error.message || "Checkout failed" }, { status: 500 });
  }
}
