import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromRequest } from '@/lib/auth'
import { updateHostRating } from '@/lib/host-rating'
import { z } from 'zod'

const ratingSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().max(1000).optional(),
})

/**
 * Submit a rating for a party (after it's completed)
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getUserFromRequest(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const data = ratingSchema.parse(body)

    // Verify user purchased tickets for this party
    const purchase = await prisma.transaction.findFirst({
      where: {
        userId: user.id,
        partyId: params.id,
        paymentStatus: 'completed',
      },
    })

    if (!purchase) {
      return NextResponse.json(
        { error: 'You must purchase tickets to rate this party' },
        { status: 403 }
      )
    }

    // Check if party is completed
    const party = await prisma.party.findUnique({
      where: { id: params.id },
    })

    if (!party) {
      return NextResponse.json({ error: 'Party not found' }, { status: 404 })
    }

    if (party.status !== 'COMPLETED') {
      return NextResponse.json(
        { error: 'You can only rate completed parties' },
        { status: 400 }
      )
    }

    // Check if user already rated this party
    const existingRating = await prisma.partyRating.findFirst({
      where: {
        userId: user.id,
        partyId: params.id,
      },
    })

    if (existingRating) {
      // Update existing rating
      await prisma.partyRating.update({
        where: { id: existingRating.id },
        data: {
          rating: data.rating,
          comment: data.comment,
        },
      })
    } else {
      // Create new rating
      await prisma.partyRating.create({
        data: {
          userId: user.id,
          partyId: params.id,
          rating: data.rating,
          comment: data.comment,
        },
      })
    }

    // Update host rating (average of all party ratings) - do this asynchronously
    updateHostRating(party.hostId).catch((error) => {
      console.error('Error updating host rating (non-blocking):', error)
    })

    return NextResponse.json({ success: true, rating: data.rating })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 })
    }
    console.error('Error submitting rating:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * Get ratings for a party
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const ratings = await prisma.partyRating.findMany({
      where: { partyId: params.id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    const avgRating =
      ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
        : 0

    return NextResponse.json({
      ratings,
      averageRating: avgRating,
      totalRatings: ratings.length,
    })
  } catch (error) {
    console.error('Error fetching ratings:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

