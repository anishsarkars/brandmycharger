const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  await prisma.spot.updateMany({
    where: { minimumBid: 10 },
    data: { minimumBid: 5 }
  });
  console.log("Updated minimum bids in DB to 5.");
}
run();
