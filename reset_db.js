const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  await prisma.payment.deleteMany({});
  await prisma.bid.deleteMany({});
  await prisma.bidder.deleteMany({});
  await prisma.spot.updateMany({
    data: {
      currentBid: 0,
      currentBidderId: null,
      status: "available"
    }
  });
  console.log("Database completely reset to 0.");
}
run();
