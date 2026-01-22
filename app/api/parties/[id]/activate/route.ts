import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromRequest } from '@/lib/auth'

export async function POST(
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

    // Activate party
    const updatedParty = await prisma.party.update({
      where: { id: params.id },
      data: { status: 'ACTIVE' },
    })

    // Update host's party count
    await prisma.user.update({
      where: { id: user.id },
      data: { totalParties: { increment: 1 } },
    })

    return NextResponse.json(updatedParty)
  } catch (error) {
    console.error('Error activating party:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}









