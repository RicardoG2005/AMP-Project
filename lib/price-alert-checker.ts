import { prisma } from './prisma'
import { sendPriceAlertSMS } from './sms'
import { calculateDynamicPrice } from './pricing-engine'
import { TicketType } from '@prisma/client'

/**
 * Check and trigger price alerts
 * This should be called periodically (e.g., every minute via cron job or setInterval)
 */
export async function checkPriceAlerts(): Promise<void> {
  try {
    const activeAlerts = await prisma.priceAlert.findMany({
      where: { notified: false },
      include: {
        user: true,
        party: {
          include: {
            tickets: true,
          },
        },
      },
    })

    for (const alert of activeAlerts) {
      try {
        // Calculate current price for the ticket type
        const pricing = await calculateDynamicPrice(
          alert.partyId,
          alert.ticketType as TicketType
        )

        // Find the ticket
        const ticket = alert.party.tickets.find((t) => t.type === alert.ticketType)

        if (!ticket) {
          console.warn(`Ticket not found for alert ${alert.id}`)
          continue
        }

        // Check if alert condition is met
        const shouldNotify =
          (alert.priceDirection === 'below' && pricing.actualPrice <= alert.targetPrice) ||
          (alert.priceDirection === 'above' && pricing.actualPrice >= alert.targetPrice)

        if (shouldNotify && alert.user.phone) {
          // Send SMS notification
          const sent = await sendPriceAlertSMS(
            alert.user.phone,
            alert.party.title,
            alert.ticketType,
            pricing.actualPrice,
            alert.targetPrice
          )

          if (sent) {
            // Mark alert as notified
            await prisma.priceAlert.update({
              where: { id: alert.id },
              data: {
                notified: true,
                notifiedAt: new Date(),
              },
            })

            console.log(`Price alert notified: ${alert.id}`)
          }
        }
      } catch (error) {
        console.error(`Error processing alert ${alert.id}:`, error)
      }
    }
  } catch (error) {
    console.error('Error checking price alerts:', error)
  }
}

/**
 * Check budget settings and create alerts if prices are within budget
 */
export async function checkBudgetSettings(): Promise<void> {
  try {
    const activeBudgets = await prisma.budgetSetting.findMany({
      where: { active: true },
      include: {
        user: true,
        party: true,
      },
    })

    const now = new Date()
    const currentHour = now.getHours()

    for (const budget of activeBudgets) {
      try {
        // Skip if time-specific and not matching current hour
        if (budget.timeOfDay !== null && budget.timeOfDay !== currentHour) {
          continue
        }

        // If party-specific, check that party
        if (budget.partyId) {
          if (!budget.party) continue

          const pricing = await calculateDynamicPrice(
            budget.partyId,
            budget.ticketType as TicketType
          )

          // Check if price is within budget range
          if (
            pricing.actualPrice >= budget.minPrice &&
            pricing.actualPrice <= budget.maxPrice
          ) {
            // Check if alert already exists
            const existingAlert = await prisma.priceAlert.findFirst({
              where: {
                userId: budget.userId,
                partyId: budget.partyId,
                ticketType: budget.ticketType,
                notified: false,
              },
            })

            if (!existingAlert && budget.user.phone) {
              // Create a notification (could be SMS or in-app)
              console.log(
                `Budget match: User ${budget.userId}, Party ${budget.partyId}, Price $${pricing.actualPrice}`
              )
              // You could send a notification here
            }
          }
        }
      } catch (error) {
        console.error(`Error processing budget ${budget.id}:`, error)
      }
    }
  } catch (error) {
    console.error('Error checking budget settings:', error)
  }
}









