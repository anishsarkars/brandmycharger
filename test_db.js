const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const bids = await prisma.bid.findMany({ include: { bidder: true } });
  console.log(JSON.stringify(bids, null, 2));
}
run();
