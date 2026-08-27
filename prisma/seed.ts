import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const INITIAL_SPOTS = [
  { spotNumber: 1, name: "Front Premium", description: "The prime spot on the front face.", minimumBid: 10 },
  { spotNumber: 2, name: "Front Bottom L", description: "Lower left visibility on the front.", minimumBid: 10 },
  { spotNumber: 3, name: "Front Bottom R", description: "Lower right visibility on the front.", minimumBid: 10 },
  { spotNumber: 4, name: "Right Side Top", description: "Top alignment on the right face.", minimumBid: 10 },
  { spotNumber: 5, name: "Right Side Bottom", description: "Bottom alignment on the right face.", minimumBid: 10 },
  { spotNumber: 6, name: "Left Side Top", description: "Top alignment on the left face.", minimumBid: 10 },
  { spotNumber: 7, name: "Left Side Bottom", description: "Bottom alignment on the left face.", minimumBid: 10 },
  { spotNumber: 8, name: "Top Center", description: "Directly on top, highly visible.", minimumBid: 10 },
  { spotNumber: 9, name: "Back Above Plug", description: "Visible when plugged in.", minimumBid: 10 },
  { spotNumber: 10, name: "Back Top", description: "Top alignment on the back face.", minimumBid: 10 },
]

async function main() {
  console.log('Seeding database...')
  
  // Create a default campaign to tie the spots to
  const campaign = await prisma.campaign.upsert({
    where: { id: 'default_campaign' },
    update: {},
    create: {
      id: 'default_campaign',
      name: 'Launch Charger Campaign',
      startsAt: new Date(),
      endsAt: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
    },
  })

  // Upsert the 10 spots
  for (const spot of INITIAL_SPOTS) {
    await prisma.spot.upsert({
      where: { 
        id: `spot_${spot.spotNumber}` 
      },
      update: {
        name: spot.name,
        description: spot.description,
      },
      create: {
        id: `spot_${spot.spotNumber}`,
        campaignId: campaign.id,
        spotNumber: spot.spotNumber,
        name: spot.name,
        description: spot.description,
        minimumBid: spot.minimumBid,
        currentBid: 0,
      },
    })
  }
  
  console.log('Database seeded successfully.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
