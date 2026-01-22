import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromRequest } from '@/lib/auth'
import { trackPartyView } from '@/lib/pricing-engine'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const party = await prisma.party.findUnique({
      where: { id: params.id },
      include: {
        host: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            hostRating: true,
            totalParties: true,
          },
        },
        tickets: true,
        analytics: {
          orderBy: { date: 'desc' },
          take: 24,
        },
      },
    })

    if (!party) {
      return NextResponse.json({ error: 'Party not found' }, { status: 404 })
    }

    // Track view
    await trackPartyView(party.id)

    return NextResponse.json(party)
  } catch (error) {
    console.error('Error fetching party:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getUserFromRequest(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const party = await prisma.party.findUnique({
      where: { id: params.id },
    })

    if (!party) {
      return NextResponse.json({ error: 'Party not found' }, { status: 404 })
    }

    if (party.hostId !== user.id && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()

    const updatedParty = await prisma.party.update({
      where: { id: params.id },
      data: body,
    })

    return NextResponse.json(updatedParty)
  } catch (error) {
    console.error('Error updating party:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}









