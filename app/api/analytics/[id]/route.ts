import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromRequest } from '@/lib/auth'

export async function GET(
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

    // Get analytics
    const analytics = await prisma.partyAnalytics.findMany({
      where: { partyId: params.id },
      orderBy: { date: 'desc' },
      take: 168, // Last 7 days (24 hours * 7)
    })

    // Get pricing history
    const pricingHistory = await prisma.pricingHistory.findMany({
      where: { partyId: params.id },
      orderBy: { timestamp: 'desc' },
      take: 100,
    })

    // Get competitor analysis
    const competitorAnalysis = await prisma.competitorAnalysis.findMany({
      where: { partyId: params.id },
      include: {
        competitor: {
          select: {
            id: true,
            title: true,
            basePrice: true,
          },
        },
      },
      orderBy: { date: 'desc' },
      take: 10,
    })

    // Calculate summary stats
    const totalRevenue = analytics.reduce((sum, a) => sum + a.revenue, 0)
    const totalConversions = analytics.reduce((sum, a) => sum + a.conversions, 0)
    const avgConversionRate =
      analytics.reduce((sum, a) => sum + a.conversionRate, 0) / (analytics.length || 1)
    const totalTraffic = analytics.reduce((sum, a) => sum + a.traffic, 0)

    return NextResponse.json({
      analytics,
      pricingHistory,
      competitorAnalysis,
      summary: {
        totalRevenue,
        totalConversions,
        avgConversionRate,
        totalTraffic,
        currentTickets: party.currentTickets,
        capacity: party.capacity,
        conversionRate: party.conversionRate,
      },
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}









