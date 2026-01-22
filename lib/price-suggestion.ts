import { prisma } from './prisma'

export interface BasePriceSuggestion {
  suggestedBasePrice: number
  minPrice: number
  maxPrice: number
  confidence: number
  reasoning: string[]
}

/**
 * Calculate AI-suggested base price for a new party
 * Based on: venue history, party type, capacity, time of day, city trends
 */
export async function calculateSuggestedBasePrice(
  venue: string,
  city: string,
  capacity: number,
  startDate: Date,
  partyType?: string
): Promise<BasePriceSuggestion> {
  const reasoning: string[] = []
  let suggestedPrice = 25 // Default starting price
  let confidence = 0.5

  // 1. Check historical data for this venue
  const venueParties = await prisma.party.findMany({
    where: {
      venue: { contains: venue, mode: 'insensitive' },
      status: { in: ['COMPLETED', 'ACTIVE'] },
    },
    include: {
      analytics: {
        orderBy: { date: 'desc' },
        take: 10,
      },
    },
    take: 20,
  })

  if (venueParties.length > 0) {
    // Calculate average base price for this venue
    const avgVenuePrice =
      venueParties.reduce((sum, p) => sum + p.basePrice, 0) / venueParties.length
    suggestedPrice = avgVenuePrice
    confidence += 0.2
    reasoning.push(`Based on ${venueParties.length} previous events at this venue (avg: $${avgVenuePrice.toFixed(2)})`)
  } else {
    reasoning.push('No previous events at this venue - using city average')
  }

  // 2. Check city-wide trends
  const cityParties = await prisma.party.findMany({
    where: {
      city: { contains: city, mode: 'insensitive' },
      status: { in: ['COMPLETED', 'ACTIVE'] },
      startDate: {
        gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // Last 90 days
      },
    },
    take: 50,
  })

  if (cityParties.length > 0) {
    const avgCityPrice = cityParties.reduce((sum, p) => sum + p.basePrice, 0) / cityParties.length
    // Blend venue and city data (70% venue if available, 30% city)
    if (venueParties.length > 0) {
      suggestedPrice = suggestedPrice * 0.7 + avgCityPrice * 0.3
    } else {
      suggestedPrice = avgCityPrice
      confidence += 0.15
    }
    reasoning.push(`City average: $${avgCityPrice.toFixed(2)}`)
  }

  // 3. Capacity adjustment (larger events typically have lower per-ticket prices)
  if (capacity > 500) {
    suggestedPrice *= 0.85 // Large events: 15% discount
    reasoning.push(`Large capacity (${capacity}) - adjusted down 15%`)
  } else if (capacity < 100) {
    suggestedPrice *= 1.15 // Small events: 15% premium
    reasoning.push(`Small capacity (${capacity}) - adjusted up 15%`)
    confidence += 0.1
  }

  // 4. Time of day adjustment (evening/night events are premium)
  const hour = startDate.getHours()
  if (hour >= 20 || hour <= 2) {
    suggestedPrice *= 1.2 // Peak hours: 20% premium
    reasoning.push(`Peak time event (${hour}:00) - adjusted up 20%`)
  } else if (hour >= 10 && hour < 18) {
    suggestedPrice *= 0.9 // Daytime: 10% discount
    reasoning.push(`Daytime event (${hour}:00) - adjusted down 10%`)
  }

  // 5. Day of week adjustment (weekends are premium)
  const dayOfWeek = startDate.getDay()
  if (dayOfWeek === 5 || dayOfWeek === 6) {
    // Friday or Saturday
    suggestedPrice *= 1.15
    reasoning.push('Weekend event - adjusted up 15%')
  } else if (dayOfWeek === 0 || dayOfWeek === 1) {
    // Sunday or Monday
    suggestedPrice *= 0.95
    reasoning.push('Weekday event - adjusted down 5%')
  }

  // Calculate min/max price range (±40% from base)
  const minPrice = Math.max(5, suggestedPrice * 0.6) // At least $5, or 60% of base
  const maxPrice = suggestedPrice * 1.4 // 140% of base

  // Round to nearest dollar
  suggestedPrice = Math.round(suggestedPrice)
  const roundedMin = Math.round(minPrice)
  const roundedMax = Math.round(maxPrice)

  return {
    suggestedBasePrice: suggestedPrice,
    minPrice: roundedMin,
    maxPrice: roundedMax,
    confidence: Math.min(0.95, confidence),
    reasoning,
  }
}







