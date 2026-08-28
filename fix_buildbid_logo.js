const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const logoBase64 = "data:image/png;base64," + fs.readFileSync('/Users/anishsarkar/Desktop/Projects/WorthBid/public/logo.png').toString('base64');
  await prisma.bidder.updateMany({
    where: { brandName: "BuildBid" },
    data: { logoUrl: logoBase64 }
  });
  console.log("BuildBid logo updated to actual base64 local image.");
}
run();
