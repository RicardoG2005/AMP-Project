import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromRequest } from '@/lib/auth'
import { z } from 'zod'
import { TicketType } from '@prisma/client'

const createBudgetSchema = z.object({
  partyId: z.string().optional(),
  ticketType: z.nativeEnum(TicketType),
  timeOfDay: z.number().min(0).max(23).optional(),
  minPrice: z.number().min(0),
  maxPrice: z.number().min(0),
})

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const budgets = await prisma.budgetSetting.findMany({
      where: { userId: user.id, active: true },
      include: {
        party: {
          select: {
            id: true,
            title: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(budgets)
  } catch (error) {
    console.error('Error fetching budgets:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const data = createBudgetSchema.parse(body)

    if (data.maxPrice < data.minPrice) {
      return NextResponse.json({ error: 'Max price must be greater than min price' }, { status: 400 })
    }

    const budget = await prisma.budgetSetting.create({
      data: {
        userId: user.id,
        partyId: data.partyId,
        ticketType: data.ticketType,
        timeOfDay: data.timeOfDay,
        minPrice: data.minPrice,
        maxPrice: data.maxPrice,
      },
    })

    return NextResponse.json(budget, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error('Error creating budget:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { id, ...updateData } = body

    const budget = await prisma.budgetSetting.findUnique({
      where: { id },
    })

    if (!budget || budget.userId !== user.id) {
      return NextResponse.json({ error: 'Budget not found' }, { status: 404 })
    }

    const updated = await prisma.budgetSetting.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error updating budget:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Budget ID is required' }, { status: 400 })
    }

    const budget = await prisma.budgetSetting.findUnique({
      where: { id },
    })

    if (!budget || budget.userId !== user.id) {
      return NextResponse.json({ error: 'Budget not found' }, { status: 404 })
    }

    await prisma.budgetSetting.update({
      where: { id },
      data: { active: false },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting budget:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}









