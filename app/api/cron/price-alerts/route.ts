import { NextRequest, NextResponse } from 'next/server'
import { checkPriceAlerts, checkBudgetSettings } from '@/lib/price-alert-checker'
import { updatePartyStatuses } from '@/lib/party-status-updater'

/**
 * Cron job endpoint to check price alerts and update party statuses
 * Can be called by a cron service like Vercel Cron, or set up as a scheduled task
 */
export async function GET(request: NextRequest) {
  try {
    // Verify it's a legitimate cron request (add your own auth logic)
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    // For Vercel Cron, the authorization header will be set automatically
    // For other services, you can use a secret
    if (cronSecret) {
      const vercelCronHeader = request.headers.get('x-vercel-cron')
      if (!vercelCronHeader && authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
    }

    // Update party statuses
    await updatePartyStatuses()

    // Check price alerts
    await checkPriceAlerts()

    // Check budget settings
    await checkBudgetSettings()

    return NextResponse.json({ success: true, message: 'Cron job completed' })
  } catch (error) {
    console.error('Error in cron job:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Also support POST for cron services that use POST
export async function POST(request: NextRequest) {
  return GET(request)
}

