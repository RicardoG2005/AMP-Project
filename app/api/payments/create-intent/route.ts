import { NextRequest, NextResponse } from 'next/server'
import { getUserFromRequest } from '@/lib/auth'
import { createPaymentIntent } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createIntentSchema = z.object({
  ticketId: z.string(),
  quantity: z.number().min(1).max(10),
})

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const data = createIntentSchema.parse(body)

    // Get ticket to verify price and availability
    const ticket = await prisma.ticket.findUnique({
      where: { id: data.ticketId },
      include: { party: true },
    })

    if (!ticket) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })
    }

    if (ticket.party.status !== 'ACTIVE') {
      return NextResponse.json({ error: 'Party is not active' }, { status: 400 })
    }

    if (ticket.available < data.quantity) {
      return NextResponse.json(
        { error: `Not enough tickets available. Only ${ticket.available} left.` },
        { status: 400 }
      )
    }

    // Calculate total price
    const totalPrice = ticket.currentPrice * data.quantity

    // Create payment intent
    const paymentIntent = await createPaymentIntent(totalPrice, 'usd', {
      userId: user.id,
      ticketId: data.ticketId,
      partyId: ticket.partyId,
      quantity: data.quantity.toString(),
      ticketType: ticket.type,
    })

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input', details: error.errors }, { status: 400 })
    }

    if (error instanceof Error && error.message.includes('Stripe is not configured')) {
      // In development, allow purchases without Stripe
      return NextResponse.json(
        {
          clientSecret: null,
          paymentIntentId: 'dev-mode',
          warning: 'Stripe not configured. Payment will be simulated.',
        },
        { status: 200 }
      )
    }

    console.error('Error creating payment intent:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}









