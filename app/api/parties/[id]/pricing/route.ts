import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateDynamicPrice } from '@/lib/pricing-engine'
import { rateLimits } from '@/lib/rate-limit'
import { TicketType, Gender } from '@prisma/client'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Apply rate limiting
    const rateLimitCheck = rateLimits.pricing(request)
    if (!rateLimitCheck.allowed) {
      return rateLimitCheck.response!
    }

    const searchParams = request.nextUrl.searchParams
    const ticketType = searchParams.get('ticketType') as TicketType
    const gender = searchParams.get('gender') as Gender | null

    if (!ticketType) {
      return NextResponse.json({ error: 'Ticket type is required' }, { status: 400 })
    }

    const pricing = await calculateDynamicPrice(params.id, ticketType, gender || undefined)

    // Update ticket price if it exists
    const ticket = await prisma.ticket.findFirst({
      where: {
        partyId: params.id,
        type: ticketType,
        gender: gender || null,
      },
    })

    if (ticket) {
      await prisma.ticket.update({
        where: { id: ticket.id },
        data: { currentPrice: pricing.actualPrice },
      })

      // Save pricing history
      await prisma.ticketPricingHistory.create({
        data: {
          ticketId: ticket.id,
          price: pricing.actualPrice,
          traffic: 0, // Will be updated by analytics
          impressions: 0,
          conversionRate: 0,
        },
      })
    }

    return NextResponse.json(pricing)
  } catch (error) {
    console.error('Error calculating pricing:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

