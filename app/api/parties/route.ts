import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromRequest } from '@/lib/auth'
import { trackPartyView } from '@/lib/pricing-engine'
import { z } from 'zod'

const createPartySchema = z
  .object({
    title: z.string().min(1).max(200),
    description: z.string().min(10).max(5000),
    venue: z.string().min(1).max(200),
    address: z.string().min(1).max(200),
    city: z.string().min(1).max(100),
    state: z.string().min(2).max(2), // US state codes
    zipCode: z.string().regex(/^\d{5}(-\d{4})?$/), // US zip code format
    startDate: z.string().datetime(),
    endDate: z.string().datetime(),
    capacity: z.number().min(1).max(100000),
    basePrice: z.number().min(0).max(10000),
    minPrice: z.number().min(0).max(10000),
    maxPrice: z.number().min(0).max(10000),
    vipPrice: z.number().min(0).max(10000).optional(),
    malePrice: z.number().min(0).max(10000).optional(),
    femalePrice: z.number().min(0).max(10000).optional(),
    imageUrl: z.string().url().max(500).optional(),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: 'End date must be after start date',
    path: ['endDate'],
  })
  .refine((data) => data.minPrice <= data.maxPrice, {
    message: 'Min price must be less than or equal to max price',
    path: ['minPrice'],
  })
  .refine((data) => data.basePrice >= data.minPrice && data.basePrice <= data.maxPrice, {
    message: 'Base price must be between min and max price',
    path: ['basePrice'],
  })
  .refine(
    (data) => !data.vipPrice || data.vipPrice >= data.basePrice,
    {
      message: 'VIP price must be greater than or equal to base price',
      path: ['vipPrice'],
    }
  )
  .refine(
    (data) => {
      const totalTicketCapacity = Math.floor(data.capacity / 3) * 3 + (data.vipPrice ? Math.floor(data.capacity * 0.1) : 0)
      return totalTicketCapacity <= data.capacity
    },
    {
      message: 'Total ticket capacity exceeds party capacity',
      path: ['capacity'],
    }
  )

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const city = searchParams.get('city')
    const status = searchParams.get('status')
    const hostIdParam = searchParams.get('hostId')

    const where: any = {}
    if (city) where.city = city
    if (status) where.status = status
    
    // Handle "current" hostId by getting the authenticated user
    if (hostIdParam === 'current') {
      const user = await getUserFromRequest(request)
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      where.hostId = user.id
    } else if (hostIdParam) {
      where.hostId = hostIdParam
    }

    const parties = await prisma.party.findMany({
      where,
      include: {
        host: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            hostRating: true,
          },
        },
        tickets: true,
        _count: {
          select: {
            transactions: true,
          },
        },
      },
      orderBy: {
        startDate: 'asc',
      },
    })

    return NextResponse.json(parties)
  } catch (error) {
    console.error('Error fetching parties:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)

    if (!user || user.role !== 'HOST') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const data = createPartySchema.parse(body)

    // Create party
    const party = await prisma.party.create({
      data: {
        hostId: user.id,
        title: data.title,
        description: data.description,
        venue: data.venue,
        address: data.address,
        city: data.city,
        state: data.state,
        zipCode: data.zipCode,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        capacity: data.capacity,
        basePrice: data.basePrice,
        minPrice: data.minPrice,
        maxPrice: data.maxPrice,
        vipPrice: data.vipPrice,
        malePrice: data.malePrice,
        femalePrice: data.femalePrice,
        imageUrl: data.imageUrl,
        status: 'DRAFT',
      },
    })

    // Create default tickets in a transaction to ensure all or nothing
    await prisma.$transaction(async (tx) => {
      const ticketTypes = ['GA1', 'GA2', 'GA3'] as const
      const ticketsPerType = Math.floor(data.capacity / 3)
      const remaining = data.capacity - ticketsPerType * 3
      const vipCapacity = data.vipPrice ? Math.floor(data.capacity * 0.1) : 0
      const gaCapacity = data.capacity - vipCapacity

      // Distribute GA capacity across 3 ticket types
      const gaTicketsPerType = Math.floor(gaCapacity / 3)
      const gaRemaining = gaCapacity - gaTicketsPerType * 3

      for (let i = 0; i < ticketTypes.length; i++) {
        const type = ticketTypes[i]
        // Distribute remaining tickets to first ticket types
        const available = gaTicketsPerType + (i < gaRemaining ? 1 : 0)

        await tx.ticket.create({
          data: {
            partyId: party.id,
            type,
            currentPrice: data.basePrice,
            originalPrice: data.basePrice,
            available,
          },
        })
      }

      // Create VIP ticket if vipPrice is set
      if (data.vipPrice && vipCapacity > 0) {
        await tx.ticket.create({
          data: {
            partyId: party.id,
            type: 'VIP',
            currentPrice: data.vipPrice,
            originalPrice: data.vipPrice,
            available: vipCapacity,
          },
        })
      }
    })

    return NextResponse.json(party, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Error creating party:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

