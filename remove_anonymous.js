const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const anonBidders = await prisma.bidder.findMany({
    where: { brandName: "Anonymous Bidder" }
  });

  for (const bidder of anonBidders) {
    // Reset spots that have this bidder
    await prisma.spot.updateMany({
      where: { currentBidderId: bidder.id },
      data: { currentBid: 0, currentBidderId: null, status: "available" }
    });

    // Delete related records
    const bids = await prisma.bid.findMany({ where: { bidderId: bidder.id } });
    for (const bid of bids) {
      await prisma.payment.deleteMany({ where: { bidId: bid.id } });
    }
    
    await prisma.bid.deleteMany({ where: { bidderId: bidder.id } });
    await prisma.bidder.delete({ where: { id: bidder.id } });
  }

  console.log("Removed all Anonymous Bidders.");
}
run();
