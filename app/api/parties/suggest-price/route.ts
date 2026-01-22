import { NextRequest, NextResponse } from 'next/server'
import { calculateSuggestedBasePrice } from '@/lib/price-suggestion'
import { z } from 'zod'

const suggestPriceSchema = z.object({
  venue: z.string(),
  city: z.string(),
  capacity: z.number().min(1),
  startDate: z.string(),
  partyType: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = suggestPriceSchema.parse(body)

    const suggestion = await calculateSuggestedBasePrice(
      data.venue,
      data.city,
      data.capacity,
      new Date(data.startDate),
      data.partyType
    )

    return NextResponse.json(suggestion)
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessage = error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')
      return NextResponse.json({ error: errorMessage }, { status: 400 })
    }
    console.error('Error suggesting price:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}







