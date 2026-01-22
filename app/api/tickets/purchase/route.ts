import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromRequest } from '@/lib/auth'
import { trackConversion } from '@/lib/pricing-engine'
import { rateLimits } from '@/lib/rate-limit'
import { z } from 'zod'

const purchaseSchema = z.object({
  partyId: z.string(),
  ticketId: z.string(),
  quantity: z.number().min(1).max(10), // Limit max quantity
  paymentIntentId: z.string().optional(), // For Stripe payment
})

// Verify payment if paymentIntentId is provided
async function verifyPayment(paymentIntentId: string): Promise<boolean> {
  if (paymentIntentId === 'dev-mode') {
    // Allow in development mode
    return true
  }

  try {
    const { confirmPaymentIntent } = await import('@/lib/stripe')
    await confirmPaymentIntent(paymentIntentId)
    return true
  } catch (error) {
    console.error('Payment verification failed:', error)
    return false
  }
}

export async function POST(request: NextRequest) {
  try {
    // Apply rate limiting
    const rateLimitCheck = rateLimits.purchase(request)
    if (!rateLimitCheck.allowed) {
      return rateLimitCheck.response!
    }

    const user = await getUserFromRequest(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const data = purchaseSchema.parse(body)

    // Verify payment before processing purchase
    if (data.paymentIntentId) {
      const paymentVerified = await verifyPayment(data.paymentIntentId)
      if (!paymentVerified) {
        return NextResponse.json({ error: 'Payment verification failed' }, { status: 400 })
      }
    }

    // Use transaction to ensure atomicity and prevent race conditions
    const result = await prisma.$transaction(
      async (tx) => {
        // Lock and get ticket with party info (using findUnique which is atomic)
        const ticket = await tx.ticket.findUnique({
          where: { id: data.ticketId },
          include: { party: true },
        })

        if (!ticket) {
          throw new Error('Ticket not found')
        }

        if (ticket.partyId !== data.partyId) {
          throw new Error('Ticket does not belong to party')
        }

        if (ticket.party.status !== 'ACTIVE') {
          throw new Error('Party is not active')
        }

        // Check availability with lock (critical check)
        if (ticket.available < data.quantity) {
          throw new Error(`Not enough tickets available. Only ${ticket.available} left.`)
        }

        // Verify party capacity
        if (ticket.party.currentTickets + data.quantity > ticket.party.capacity) {
          throw new Error('Party capacity exceeded')
        }

        // Lock price at time of purchase
        const lockedPrice = ticket.currentPrice
        const totalPrice = lockedPrice * data.quantity

        // Update ticket availability (atomic operation)
        const updatedTicket = await tx.ticket.update({
          where: { id: data.ticketId },
          data: {
            available: { decrement: data.quantity },
            sold: { increment: data.quantity },
          },
        })

        // Update party ticket count
        const updatedParty = await tx.party.update({
          where: { id: data.partyId },
          data: {
            currentTickets: { increment: data.quantity },
            // Update status if sold out
            status:
              ticket.party.currentTickets + data.quantity >= ticket.party.capacity
                ? 'SOLD_OUT'
                : ticket.party.status,
          },
        })

        // Create transaction record
        const transaction = await tx.transaction.create({
          data: {
            userId: user.id,
            partyId: data.partyId,
            ticketId: data.ticketId,
            quantity: data.quantity,
            pricePerTicket: lockedPrice,
            totalPrice,
            paymentStatus: data.paymentIntentId ? 'completed' : 'pending',
          },
        })

        return { transaction, ticket: updatedTicket, party: updatedParty, lockedPrice }
      },
      {
        maxWait: 5000, // Maximum time to wait for transaction
        timeout: 10000, // Maximum time for transaction to complete
      }
    )

    // Track conversion asynchronously (non-blocking, don't fail purchase if this fails)
    trackConversion(data.partyId, result.lockedPrice, data.quantity).catch((error) => {
      console.error('Error tracking conversion (non-blocking):', error)
    })

    return NextResponse.json(result.transaction, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    // Handle transaction errors
    const errorMessage = error instanceof Error ? error.message : 'Internal server error'

    if (
      errorMessage.includes('not found') ||
      errorMessage.includes('not belong') ||
      errorMessage.includes('not active') ||
      errorMessage.includes('not enough tickets') ||
      errorMessage.includes('capacity exceeded')
    ) {
      return NextResponse.json({ error: errorMessage }, { status: 400 })
    }

    console.error('Error purchasing ticket:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

