import { prisma } from './prisma'
import { TicketType, Gender } from '@prisma/client'

export interface PricingFactors {
  traffic: number
  impressions: number
  views: number
  conversionRate: number
  timeOfDay: number // 0-23
  hostReputation: number // 0-5
  capacity: number
  sold: number
  basePrice: number
  minPrice: number
  maxPrice: number
  competitorTraffic?: number
  competitorPrice?: number
}

export interface PricingResult {
  suggestedPrice: number
  actualPrice: number
  confidence: number
  reasoning: string[]
  competitorAdjustment?: number
}

/**
 * Main pricing engine that calculates dynamic ticket prices
 */
export async function calculateDynamicPrice(
  partyId: string,
  ticketType: TicketType,
  gender?: Gender
): Promise<PricingResult> {
  // Get party data
  const party = await prisma.party.findUnique({
    where: { id: partyId },
    include: {
      host: true,
      tickets: true,
      analytics: {
        orderBy: { date: 'desc' },
        take: 24, // Last 24 hours
      },
    },
  })

  if (!party) {
    throw new Error('Party not found')
  }

  // Get current hour
  const now = new Date()
  const timeOfDay = now.getHours()

  // Calculate current metrics (last hour)
  const recentAnalytics = party.analytics.filter(
    (a) => a.hour === timeOfDay || a.hour === (timeOfDay - 1 + 24) % 24
  )

  const traffic = recentAnalytics.reduce((sum, a) => sum + a.traffic, 0) || 1
  const impressions = recentAnalytics.reduce((sum, a) => sum + a.impressions, 0) || 1
  const views = recentAnalytics.reduce((sum, a) => sum + a.views, 0) || party.totalViews || 1
  const conversionRate =
    recentAnalytics.reduce((sum, a) => sum + a.conversionRate, 0) / (recentAnalytics.length || 1) ||
    party.conversionRate ||
    0.02

  const hostReputation = party.host.hostRating || 3.0
  const capacity = party.capacity
  const sold = party.currentTickets
  const availability = (capacity - sold) / capacity

  // Get base price based on ticket type and gender
  let basePrice = party.basePrice
  if (ticketType === 'VIP' && party.vipPrice) {
    basePrice = party.vipPrice
  } else if (gender === 'MALE' && party.malePrice) {
    basePrice = party.malePrice
  } else if (gender === 'FEMALE' && party.femalePrice) {
    basePrice = party.femalePrice
  }

  const factors: PricingFactors = {
    traffic,
    impressions,
    views,
    conversionRate,
    timeOfDay,
    hostReputation,
    capacity,
    sold,
    basePrice,
    minPrice: party.minPrice,
    maxPrice: party.maxPrice,
  }

  // Calculate competitor adjustment
  const competitorAdjustment = await getCompetitorAdjustment(partyId, basePrice)
  if (competitorAdjustment) {
    factors.competitorTraffic = competitorAdjustment.traffic
    factors.competitorPrice = competitorAdjustment.price
  }

  return calculatePrice(factors, competitorAdjustment)
}

/**
 * Calculate price based on factors
 */
function calculatePrice(
  factors: PricingFactors,
  competitorAdjustment?: { traffic: number; price: number; adjustment: number }
): PricingResult {
  const reasoning: string[] = []
  let price = factors.basePrice
  let confidence = 0.5

  // 1. Traffic adjustment (more traffic = higher price, up to a point)
  const trafficMultiplier = Math.min(1 + Math.log10(factors.traffic + 1) * 0.1, 1.5)
  price *= trafficMultiplier
  if (trafficMultiplier > 1.2) {
    reasoning.push(`High traffic (+${Math.round((trafficMultiplier - 1) * 100)}%)`)
  }

  // 2. Conversion rate adjustment (low conversion = lower price)
  const conversionMultiplier = Math.max(0.7, Math.min(1.3, factors.conversionRate * 10))
  price *= conversionMultiplier
  if (conversionMultiplier < 1) {
    reasoning.push(`Low conversion rate (${(factors.conversionRate * 100).toFixed(1)}%)`)
  } else if (conversionMultiplier > 1.1) {
    reasoning.push(`High conversion rate (${(factors.conversionRate * 100).toFixed(1)}%)`)
  }

  // 3. Time of day adjustment (peak hours = higher price)
  const timeMultiplier = getTimeOfDayMultiplier(factors.timeOfDay)
  price *= timeMultiplier
  if (timeMultiplier > 1.1) {
    reasoning.push(`Peak hours (${factors.timeOfDay}:00)`)
  }

  // 4. Host reputation adjustment (higher rating = higher price)
  const reputationMultiplier = 0.9 + (factors.hostReputation / 5) * 0.2
  price *= reputationMultiplier
  if (factors.hostReputation > 4) {
    reasoning.push(`High host rating (${factors.hostReputation.toFixed(1)}/5)`)
  }

  // 5. Availability adjustment (low availability = higher price)
  const availability = (factors.capacity - factors.sold) / factors.capacity
  const availabilityMultiplier = availability < 0.2 ? 1.3 : availability < 0.5 ? 1.1 : 1.0
  price *= availabilityMultiplier
  if (availability < 0.2) {
    reasoning.push(`Low availability (${Math.round(availability * 100)}% remaining)`)
  }

  // 6. Competitor adjustment
  if (competitorAdjustment) {
    price += competitorAdjustment.adjustment
    if (competitorAdjustment.adjustment < 0) {
      reasoning.push(
        `Competitor has higher traffic: suggested price reduction of $${Math.abs(competitorAdjustment.adjustment).toFixed(2)}`
      )
    }
    confidence += 0.2
  }

  // 7. Clamp to min/max
  price = Math.max(factors.minPrice, Math.min(factors.maxPrice, price))

  // Calculate confidence based on data quality
  if (factors.traffic > 100 && factors.impressions > 50) {
    confidence = 0.8
  } else if (factors.traffic > 50) {
    confidence = 0.6
  }

  return {
    suggestedPrice: Math.round(price * 100) / 100,
    actualPrice: Math.round(price * 100) / 100,
    confidence,
    reasoning,
    competitorAdjustment: competitorAdjustment?.adjustment,
  }
}

/**
 * Get time of day multiplier based on historical patterns
 * Peak hours: 8PM-12AM (20-23)
 * Off-peak: 2AM-6AM (2-6)
 */
function getTimeOfDayMultiplier(hour: number): number {
  // Peak hours (evening/night)
  if (hour >= 20 || hour <= 2) {
    return 1.2
  }
  // Mid-day
  if (hour >= 12 && hour < 20) {
    return 1.1
  }
  // Off-peak (early morning)
  if (hour >= 2 && hour < 8) {
    return 0.9
  }
  // Morning
  return 1.0
}

/**
 * Get competitor adjustment based on similar parties
 */
async function getCompetitorAdjustment(
  partyId: string,
  basePrice: number
): Promise<{ traffic: number; price: number; adjustment: number } | null> {
  const party = await prisma.party.findUnique({
    where: { id: partyId },
  })

  if (!party) return null

  // Find competing parties (same city, similar time)
  const startDate = new Date(party.startDate)
  const dayStart = new Date(startDate)
  dayStart.setHours(0, 0, 0, 0)
  const dayEnd = new Date(dayStart)
  dayEnd.setDate(dayEnd.getDate() + 1)

  const competitors = await prisma.party.findMany({
    where: {
      id: { not: partyId },
      city: party.city,
      startDate: {
        gte: dayStart,
        lt: dayEnd,
      },
      status: 'ACTIVE',
    },
    include: {
      analytics: {
        orderBy: { date: 'desc' },
        take: 1,
      },
    },
    take: 5,
  })

  if (competitors.length === 0) return null

  // Calculate average competitor metrics
  let totalTraffic = 0
  let totalPrice = 0
  let count = 0

  for (const competitor of competitors) {
    const recentAnalytics = competitor.analytics[0]
    if (recentAnalytics) {
      totalTraffic += recentAnalytics.traffic
      totalPrice += competitor.basePrice
      count++
    }
  }

  if (count === 0) return null

  const avgCompetitorTraffic = totalTraffic / count
  const avgCompetitorPrice = totalPrice / count

  // Get our traffic
  const ourAnalytics = await prisma.partyAnalytics.findFirst({
    where: { partyId },
    orderBy: { date: 'desc' },
  })

  const ourTraffic = ourAnalytics?.traffic || 0

  // If competitor has significantly more traffic, suggest price reduction
  let adjustment = 0
  if (avgCompetitorTraffic > ourTraffic * 1.5) {
    // Competitor has 50% more traffic - suggest 5-10% price reduction
    adjustment = -(basePrice * 0.07)
  } else if (avgCompetitorTraffic < ourTraffic * 0.7 && avgCompetitorPrice > basePrice * 1.1) {
    // We have more traffic but competitor charges more - can raise slightly
    adjustment = basePrice * 0.03
  }

  return {
    traffic: avgCompetitorTraffic,
    price: avgCompetitorPrice,
    adjustment,
  }
}

/**
 * Track analytics for a party view
 */
export async function trackPartyView(partyId: string): Promise<void> {
  const now = new Date()
  const hour = now.getHours()

  // Update party total views
  await prisma.party.update({
    where: { id: partyId },
    data: {
      totalViews: { increment: 1 },
      totalImpressions: { increment: 1 },
    },
  })

  // Create or update hourly analytics
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  const existing = await prisma.partyAnalytics.findFirst({
    where: {
      partyId,
      date: {
        gte: today,
        lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
      },
      hour,
    },
  })

  if (existing) {
    await prisma.partyAnalytics.update({
      where: { id: existing.id },
      data: {
        views: { increment: 1 },
        impressions: { increment: 1 },
        traffic: { increment: 1 },
      },
    })
  } else {
    await prisma.partyAnalytics.create({
      data: {
        partyId,
        date: today,
        hour,
        traffic: 1,
        impressions: 1,
        views: 1,
        conversions: 0,
        conversionRate: 0,
        avgPrice: 0,
        revenue: 0,
      },
    })
  }
}

/**
 * Track conversion (ticket purchase)
 */
export async function trackConversion(partyId: string, ticketPrice: number, quantity: number): Promise<void> {
  const now = new Date()
  const hour = now.getHours()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  // Update party conversion rate
  const party = await prisma.party.findUnique({
    where: { id: partyId },
    include: {
      analytics: {
        where: {
          date: {
            gte: today,
            lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
          },
        },
      },
    },
  })

  if (!party) return

  const totalViews = party.totalViews || 1
  const totalConversions = party.currentTickets + quantity
  const conversionRate = totalConversions / totalViews

  await prisma.party.update({
    where: { id: partyId },
    data: {
      conversionRate,
      currentTickets: { increment: quantity },
    },
  })

  // Update hourly analytics
  const existing = await prisma.partyAnalytics.findFirst({
    where: {
      partyId,
      date: {
        gte: today,
        lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
      },
      hour,
    },
  })

  const revenue = ticketPrice * quantity

  if (existing) {
    const newConversions = existing.conversions + quantity
    const newViews = existing.views + 1
    const newConversionRate = newConversions / newViews
    const totalRevenue = existing.revenue + revenue
    const avgPrice = totalRevenue / newConversions

    await prisma.partyAnalytics.update({
      where: { id: existing.id },
      data: {
        conversions: { increment: quantity },
        conversionRate: newConversionRate,
        revenue: { increment: revenue },
        avgPrice,
      },
    })
  } else {
    await prisma.partyAnalytics.create({
      data: {
        partyId,
        date: today,
        hour,
        traffic: 0,
        impressions: 0,
        views: 1,
        conversions: quantity,
        conversionRate: quantity,
        avgPrice: ticketPrice,
        revenue,
      },
    })
  }
}









