import { prisma } from './prisma'

/**
 * Update host rating based on all completed party ratings
 */
export async function updateHostRating(hostId: string): Promise<void> {
  const hostParties = await prisma.party.findMany({
    where: { hostId, status: 'COMPLETED' },
    include: {
      ratings: true,
    },
  })

  const allRatings = hostParties.flatMap((p) => p.ratings.map((r) => r.rating))
  const avgRating =
    allRatings.length > 0 ? allRatings.reduce((a, b) => a + b, 0) / allRatings.length : null

  if (avgRating !== null) {
    await prisma.user.update({
      where: { id: hostId },
      data: { hostRating: Math.round(avgRating * 10) / 10 }, // Round to 1 decimal
    })
  }
}









