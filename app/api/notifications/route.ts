import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromRequest } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get price alerts that were triggered
    const priceAlerts = await prisma.priceAlert.findMany({
      where: {
        userId: user.id,
        notified: true,
      },
      include: {
        party: {
          select: {
            id: true,
            title: true,
          },
        },
      },
      orderBy: {
        notifiedAt: 'desc',
      },
      take: 20,
    })

    // Format as notifications
    const notifications = priceAlerts.map((alert) => ({
      id: alert.id,
      type: alert.priceDirection === 'below' ? 'price_drop' : 'price_alert',
      title:
        alert.priceDirection === 'below'
          ? 'Price Drop Alert'
          : 'Price Alert',
      message: `${alert.party.title} tickets ${alert.priceDirection === 'below' ? 'dropped to' : 'reached'} $${alert.targetPrice.toFixed(2)}`,
      timestamp: alert.notifiedAt || alert.createdAt,
      read: false,
    }))

    return NextResponse.json(notifications)
  } catch (error) {
    console.error('Error fetching notifications:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}







