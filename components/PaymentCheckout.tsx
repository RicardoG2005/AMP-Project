'use client'

import { useState, useEffect } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '')

interface PaymentCheckoutProps {
  amount: number
  ticketId: string
  quantity: number
  partyId: string
  onSuccess: () => void
  onError: (error: string) => void
}

function CheckoutForm({ amount, ticketId, quantity, partyId, onSuccess, onError }: PaymentCheckoutProps) {
  const stripe = useStripe()
  const elements = useElements()
  const [loading, setLoading] = useState(false)
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null)

  useEffect(() => {
    // Create payment intent when component mounts
    const createIntent = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await fetch('/api/payments/create-intent', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ticketId,
            quantity,
          }),
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Failed to create payment intent')
        }

        if (data.paymentIntentId === 'dev-mode') {
          // Development mode - skip Stripe
          setPaymentIntentId('dev-mode')
          return
        }

        setPaymentIntentId(data.paymentIntentId)
      } catch (error) {
        onError(error instanceof Error ? error.message : 'Failed to initialize payment')
      }
    }

    createIntent()
  }, [ticketId, quantity, onError])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!stripe || !elements) {
      return
    }

    setLoading(true)

    try {
      // If in dev mode, proceed without Stripe
      if (paymentIntentId === 'dev-mode') {
        const token = localStorage.getItem('token')
        const response = await fetch('/api/tickets/purchase', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            partyId,
            ticketId,
            quantity,
            paymentIntentId: 'dev-mode',
          }),
        })

        if (response.ok) {
          onSuccess()
        } else {
          const data = await response.json()
          onError(data.error || 'Purchase failed')
        }
        setLoading(false)
        return
      }

      const cardElement = elements.getElement(CardElement)

      if (!cardElement || !paymentIntentId) {
        throw new Error('Payment not initialized')
      }

      // Confirm payment with Stripe
      const { error: confirmError, paymentIntent } = await stripe.confirmCardPayment(
        (await fetch('/api/payments/create-intent', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({ ticketId, quantity }),
        }).then((r) => r.json())).clientSecret,
        {
          payment_method: {
            card: cardElement,
          },
        }
      )

      if (confirmError) {
        onError(confirmError.message || 'Payment failed')
        setLoading(false)
        return
      }

      if (paymentIntent?.status === 'succeeded') {
        // Complete the purchase
        const token = localStorage.getItem('token')
        const response = await fetch('/api/tickets/purchase', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            partyId,
            ticketId,
            quantity,
            paymentIntentId: paymentIntent.id,
          }),
        })

        if (response.ok) {
          onSuccess()
        } else {
          const data = await response.json()
          onError(data.error || 'Purchase failed')
        }
      } else {
        onError('Payment not completed')
      }
    } catch (error) {
      onError(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4',
        },
      },
      invalid: {
        color: '#9e2146',
      },
    },
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-4 border border-gray-300 rounded-lg">
        <CardElement options={cardElementOptions} />
      </div>

      {paymentIntentId === 'dev-mode' && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
          Development mode: Payment will be simulated
        </div>
      )}

      <button
        type="submit"
        disabled={!stripe || loading || !paymentIntentId}
        className="w-full px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {loading ? 'Processing...' : `Pay $${amount.toFixed(2)}`}
      </button>
    </form>
  )
}

export default function PaymentCheckout(props: PaymentCheckoutProps) {
  // If Stripe is not configured, use simplified checkout
  if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
    return <SimplifiedCheckout {...props} />
  }

  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm {...props} />
    </Elements>
  )
}

// Simplified checkout for development (no Stripe)
function SimplifiedCheckout({ amount, ticketId, quantity, partyId, onSuccess, onError }: PaymentCheckoutProps) {
  const [loading, setLoading] = useState(false)

  const handlePurchase = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/tickets/purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          partyId,
          ticketId,
          quantity,
          paymentIntentId: 'dev-mode',
        }),
      })

      if (response.ok) {
        onSuccess()
      } else {
        const data = await response.json()
        onError(data.error || 'Purchase failed')
      }
    } catch (error) {
      onError(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          Development mode: No payment processing. Click below to simulate purchase.
        </p>
      </div>
      <button
        onClick={handlePurchase}
        disabled={loading}
        className="w-full px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-400"
      >
        {loading ? 'Processing...' : `Complete Purchase - $${amount.toFixed(2)}`}
      </button>
    </div>
  )
}

