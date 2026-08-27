const DodoPayments = require("dodopayments").default;
require("dotenv").config({ path: ".env.local" });

async function run() {
  const dodopayments = new DodoPayments({
    bearerToken: process.env.DODO_API_KEY, 
    environment: "test_mode",
  });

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
      name: "Anonymous Bidder",
    },
    product_cart: [
      {
        product_id: "pdt_0Nlvreoxy8YXlYqbpZJOe",
        quantity: 1,
      },
    ],
    return_url: `http://localhost:3000/success?bid_id=test`,
    payment_link: true,
  });

  console.log(JSON.stringify(payment, null, 2));
}

run().catch(console.error);
