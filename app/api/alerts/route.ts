import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromRequest } from '@/lib/auth'
import { z } from 'zod'
import { TicketType } from '@prisma/client'

const createAlertSchema = z.object({
  partyId: z.string(),
  ticketType: z.nativeEnum(TicketType),
  targetPrice: z.number().min(0),
  priceDirection: z.enum(['below', 'above']),
})

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const alerts = await prisma.priceAlert.findMany({
      where: { userId: user.id },
      include: {
        party: {
          select: {
            id: true,
            title: true,
            startDate: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(alerts)
  } catch (error) {
    console.error('Error fetching alerts:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!user.phone) {
      return NextResponse.json({ error: 'Phone number required for alerts' }, { status: 400 })
    }

    const body = await request.json()
    const data = createAlertSchema.parse(body)

    // Check if alert already exists
    const existing = await prisma.priceAlert.findFirst({
      where: {
        userId: user.id,
        partyId: data.partyId,
        ticketType: data.ticketType,
        notified: false,
      },
    })

    if (existing) {
      return NextResponse.json({ error: 'Alert already exists' }, { status: 400 })
    }

    // Create alert
    const alert = await prisma.priceAlert.create({
      data: {
        userId: user.id,
        partyId: data.partyId,
        ticketType: data.ticketType,
        targetPrice: data.targetPrice,
        priceDirection: data.priceDirection,
      },
    })

    return NextResponse.json(alert, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Error creating alert:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

