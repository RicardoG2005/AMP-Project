import { prisma } from './prisma'

/**
 * Update party statuses based on dates
 * Should be called periodically to activate parties and mark them as completed
 */
export async function updatePartyStatuses(): Promise<void> {
  try {
    const now = new Date()

    // Activate parties that have started
    await prisma.party.updateMany({
      where: {
        status: 'DRAFT',
        startDate: {
          lte: now,
        },
        endDate: {
          gte: now,
        },
      },
      data: {
        status: 'ACTIVE',
      },
    })

    // Mark completed parties
    await prisma.party.updateMany({
      where: {
        status: {
          in: ['ACTIVE', 'DRAFT'],
        },
        endDate: {
          lt: now,
        },
      },
      data: {
        status: 'COMPLETED',
      },
    })

    console.log('Party statuses updated')
  } catch (error) {
    console.error('Error updating party statuses:', error)
  }
}









