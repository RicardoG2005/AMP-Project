import twilio from 'twilio'

const accountSid = process.env.TWILIO_ACCOUNT_SID
const authToken = process.env.TWILIO_AUTH_TOKEN
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER

let client: twilio.Twilio | null = null

if (accountSid && authToken) {
  client = twilio(accountSid, authToken)
}

/**
 * Send SMS notification for price alerts
 */
export async function sendPriceAlertSMS(
  phoneNumber: string,
  partyTitle: string,
  ticketType: string,
  currentPrice: number,
  targetPrice: number
): Promise<boolean> {
  if (!client || !twilioPhoneNumber) {
    console.warn('Twilio not configured. SMS will not be sent.')
    return false
  }

  try {
    const message = `🎉 Price Alert! ${partyTitle}\n\n${ticketType} tickets are now $${currentPrice.toFixed(2)} (your target: $${targetPrice.toFixed(2)})\n\nGet your tickets now!`

    await client.messages.create({
      body: message,
      from: twilioPhoneNumber,
      to: phoneNumber,
    })

    return true
  } catch (error) {
    console.error('Error sending SMS:', error)
    return false
  }
}

/**
 * Send generic notification SMS
 */
export async function sendSMS(phoneNumber: string, message: string): Promise<boolean> {
  if (!client || !twilioPhoneNumber) {
    console.warn('Twilio not configured. SMS will not be sent.')
    return false
  }

  try {
    await client.messages.create({
      body: message,
      from: twilioPhoneNumber,
      to: phoneNumber,
    })

    return true
  } catch (error) {
    console.error('Error sending SMS:', error)
    return false
  }
}









