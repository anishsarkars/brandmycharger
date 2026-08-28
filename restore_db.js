const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const bidder = await prisma.bidder.create({
    data: {
      brandName: "BuildBid",
      websiteUrl: "https://buildbid.lol/",
      logoUrl: "",
    }
  });
  
  const bid = await prisma.bid.create({
    data: {
      spotId: "spot_1",
      bidderId: bidder.id,
      amount: 10,
      status: "verified",
      verifiedAt: new Date()
    }
  });

  await prisma.spot.update({
    where: { id: "spot_1" },
    data: {
      currentBid: 10,
      currentBidderId: bidder.id,
      status: "claimed"
    }
  });
  console.log("Restored BuildBid on spot_1.");
}
run();
