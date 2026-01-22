import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromRequest } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const transactions = await prisma.transaction.findMany({
      where: {
        userId: user.id,
        paymentStatus: 'completed',
      },
      include: {
        party: {
          select: {
            id: true,
            title: true,
            venue: true,
            startDate: true,
            endDate: true,
            imageUrl: true,
          },
        },
        ticket: {
          select: {
            id: true,
            type: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json(transactions)
  } catch (error) {
    console.error('Error fetching user tickets:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}







