const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  await prisma.bid.updateMany({
    where: { status: 'pending' },
    data: { status: 'verified', verifiedAt: new Date() }
  });
  console.log("All pending bids forcefully verified!");
}
run();
