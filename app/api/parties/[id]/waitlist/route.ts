import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromRequest } from '@/lib/auth'
import { z } from 'zod'

const joinWaitlistSchema = z.object({
  targetPrice: z.number().min(0).max(10000),
  ticketType: z.string().optional(),
})

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getUserFromRequest(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify party exists
    const party = await prisma.party.findUnique({
      where: { id: params.id },
    })

    if (!party) {
      return NextResponse.json({ error: 'Party not found' }, { status: 404 })
    }

    // Parse and validate request body
    const body = await request.json()
    const validatedData = joinWaitlistSchema.parse(body)

    // Check if user is already on waitlist for this party and ticket type
    const existingWaitlist = await prisma.waitlist.findFirst({
      where: {
        userId: user.id,
        partyId: params.id,
        ticketType: validatedData.ticketType || null,
        status: {
          in: ['PENDING', 'NOTIFIED'],
        },
      },
    })

    if (existingWaitlist) {
      return NextResponse.json(
        { error: 'You are already on the waitlist for this party' },
        { status: 400 }
      )
    }

    // Get current waitlist count for this party and ticket type to determine position
    const waitlistCount = await prisma.waitlist.count({
      where: {
        partyId: params.id,
        ticketType: validatedData.ticketType || null,
        status: {
          in: ['PENDING', 'NOTIFIED'],
        },
      },
    })

    // Generate random position for demo purposes
    // Position will be between waitlistCount + 1 and waitlistCount + 30
    // This simulates a realistic waitlist position for demonstration
    const randomOffset = Math.floor(Math.random() * 30) + 1
    const randomPosition = waitlistCount + randomOffset

    // Create waitlist entry
    const waitlistEntry = await prisma.waitlist.create({
      data: {
        userId: user.id,
        partyId: params.id,
        targetPrice: validatedData.targetPrice,
        ticketType: validatedData.ticketType || null,
        position: randomPosition,
        status: 'PENDING',
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        party: {
          select: {
            id: true,
            title: true,
            venue: true,
          },
        },
      },
    })

    return NextResponse.json(
      {
        id: waitlistEntry.id,
        position: waitlistEntry.position,
        targetPrice: waitlistEntry.targetPrice,
        ticketType: waitlistEntry.ticketType,
        status: waitlistEntry.status,
        createdAt: waitlistEntry.createdAt,
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    // Handle unique constraint violation (already on waitlist)
    if (error instanceof Error && error.message.includes('Unique constraint')) {
      return NextResponse.json(
        { error: 'You are already on the waitlist for this party' },
        { status: 400 }
      )
    }

    console.error('Error joining waitlist:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// GET endpoint to check user's waitlist status
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getUserFromRequest(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is on waitlist for this party
    const waitlistEntry = await prisma.waitlist.findFirst({
      where: {
        userId: user.id,
        partyId: params.id,
        status: {
          in: ['PENDING', 'NOTIFIED'],
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    if (!waitlistEntry) {
      return NextResponse.json({ onWaitlist: false })
    }

    return NextResponse.json({
      onWaitlist: true,
      position: waitlistEntry.position,
      targetPrice: waitlistEntry.targetPrice,
      ticketType: waitlistEntry.ticketType,
      status: waitlistEntry.status,
    })
  } catch (error) {
    console.error('Error checking waitlist status:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

