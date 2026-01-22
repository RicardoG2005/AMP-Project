'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Zap } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Legend } from 'recharts'
import NeonButton from '@/components/ui/NeonButton'
import { Typography } from '@/components/ui/Typography'
import { toast } from 'sonner'

interface Party {
  id: string
  title: string
  name: string
  tickets: Array<{
    id: string
    type: string
    basePrice: number
    currentPrice: number
    smartPricingEnabled: boolean
  }>
}

export default function PricingAdjustmentPage() {
  const params = useParams()
  const router = useRouter()
  const partyId = params.id as string

  const [party, setParty] = useState<Party | null>(null)
  const [selectedTicketType, setSelectedTicketType] = useState<'GA' | 'VIP'>('GA')
  const [smartPricing, setSmartPricing] = useState(true)
  const [manualPrice, setManualPrice] = useState(45)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchParty()
  }, [partyId])

  const fetchParty = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/parties/${partyId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setParty(data)
        const gaTicket = data.tickets?.find((t: any) => t.type === 'General Admission')
        if (gaTicket) {
          setManualPrice(gaTicket.currentPrice || gaTicket.basePrice)
          setSmartPricing(gaTicket.smartPricingEnabled !== false)
        }
      }
    } catch (error) {
      console.error('Error fetching party:', error)
      toast.error('Failed to load party')
    } finally {
      setLoading(false)
    }
  }

  const priceHistory = [
    { time: '8PM', GA: 30, VIP: 60 },
    { time: '9PM', GA: 35, VIP: 65 },
    { time: '10PM', GA: 38, VIP: 70 },
    { time: '11PM', GA: 42, VIP: 75 },
    { time: '12AM', GA: 43, VIP: 78 },
    { time: '1AM', GA: 45, VIP: 80 },
  ]

  const recommendations = [
    { label: 'Low Demand', price: 35, color: 'blue' },
    { label: 'Optimal', price: 45, color: 'purple', highlighted: true },
    { label: 'High Demand', price: 60, color: 'red' },
  ]

  const handleApplyPrice = async () => {
    try {
      const token = localStorage.getItem('token')
      const ticket = party?.tickets?.find((t) =>
        selectedTicketType === 'GA' ? t.type === 'General Admission' : t.type === 'VIP'
      )

      if (!ticket) {
        toast.error('Ticket type not found')
        return
      }

      const response = await fetch(`/api/parties/${partyId}/pricing`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ticket_type_id: ticket.id,
          new_price: smartPricing ? null : manualPrice,
          smart_pricing_enabled: smartPricing,
        }),
      })

      if (response.ok) {
        toast.success('Price updated successfully')
        router.back()
      } else {
        toast.error('Failed to update price')
      }
    } catch (error) {
      toast.error('Failed to update price')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-amp-black flex items-center justify-center">
        <Typography variant="body" className="text-amp-text-tertiary">
          Loading...
        </Typography>
      </div>
    )
  }

  if (!party) {
    return (
      <div className="min-h-screen bg-amp-black flex items-center justify-center">
        <Typography variant="body" className="text-amp-text-tertiary">
          Party not found
        </Typography>
      </div>
    )
  }

  const currentTicket = party.tickets?.find((t) =>
    selectedTicketType === 'GA' ? t.type === 'General Admission' : t.type === 'VIP'
  )
  const currentPrice = currentTicket?.currentPrice || manualPrice
  const basePrice = currentTicket?.basePrice || 35

  return (
    <div className="min-h-screen bg-amp-black pb-24 max-w-[430px] mx-auto">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 flex items-center gap-4">
        <button onClick={() => router.back()} className="p-2 hover:bg-amp-card rounded-lg">
          <ArrowLeft size={24} className="text-amp-text-primary" />
        </button>
        <div>
          <Typography variant="h1" className="text-[32px]">
            Pricing Controls
          </Typography>
          <Typography variant="body" className="text-amp-text-tertiary text-[16px]">
            {party.title || party.name}
          </Typography>
        </div>
      </div>

      {/* Current Price Display */}
      <div className="px-6 mb-6">
        <motion.div
          className="rounded-amp-card p-8 text-center bg-gradient-card border-2 border-[rgba(123,43,255,0.4)]"
          animate={{
            boxShadow: [
              '0 0 30px rgba(123, 43, 255, 0.3)',
              '0 0 40px rgba(123, 43, 255, 0.4)',
              '0 0 30px rgba(123, 43, 255, 0.3)',
            ],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <Typography variant="label" className="text-[14px] mb-2">
            Current Price
          </Typography>
          <Typography
            variant="price"
            className="text-[72px] text-amp-pink neon-glow-pink-lg mb-2"
          >
            ${currentPrice}
          </Typography>
          {currentPrice > basePrice && (
            <Typography variant="body" className="text-green-400 text-[12px]">
              +${currentPrice - basePrice} from base
            </Typography>
          )}
        </motion.div>
      </div>

      {/* Ticket Type Selector */}
      <div className="px-6 mb-6">
        <div className="flex gap-2 bg-amp-card p-1 rounded-amp-button">
          <button
            onClick={() => setSelectedTicketType('GA')}
            className={`flex-1 py-3 px-8 rounded-amp-button font-poppins font-semibold text-[16px] transition-all ${
              selectedTicketType === 'GA'
                ? 'bg-gradient-primary text-white'
                : 'bg-transparent text-amp-text-label'
            }`}
          >
            GA
          </button>
          <button
            onClick={() => setSelectedTicketType('VIP')}
            className={`flex-1 py-3 px-8 rounded-amp-button font-poppins font-semibold text-[16px] transition-all ${
              selectedTicketType === 'VIP'
                ? 'bg-gradient-primary text-white'
                : 'bg-transparent text-amp-text-label'
            }`}
          >
            VIP
          </button>
        </div>
      </div>

      {/* Smart Pricing Toggle */}
      <div className="px-6 mb-6">
        <div className="amp-card p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[rgba(123,43,255,0.2)] flex items-center justify-center">
              <Zap size={24} className="text-amp-purple" />
            </div>
            <div>
              <Typography variant="h3" className="text-[18px] mb-1">
                Smart Pricing
              </Typography>
              <Typography variant="body" className="text-[14px] text-amp-text-tertiary">
                Let AI optimize prices based on demand
              </Typography>
            </div>
          </div>
          <button
            onClick={() => setSmartPricing(!smartPricing)}
            className={`relative w-14 h-8 rounded-full transition-colors ${
              smartPricing ? 'bg-amp-purple' : 'bg-gray-600'
            }`}
          >
            <motion.div
              className="absolute top-1 left-1 w-6 h-6 bg-white rounded-full"
              animate={{ x: smartPricing ? 24 : 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            />
          </button>
        </div>
      </div>

      {/* Manual Price Adjustment */}
      {!smartPricing && (
        <div className="px-6 mb-6">
          <Typography variant="h3" className="text-[16px] mb-4 text-center">
            Set Price
          </Typography>
          <Typography
            variant="price"
            className="text-[40px] text-amp-pink neon-glow-pink text-center mb-6"
          >
            ${manualPrice}
          </Typography>

          {/* Slider */}
          <input
            type="range"
            min="20"
            max="100"
            step="5"
            value={manualPrice}
            onChange={(e) => setManualPrice(Number(e.target.value))}
            className="w-full h-2 bg-amp-border rounded-full appearance-none cursor-pointer slider"
            style={{
              background: `linear-gradient(to right, #7B2BFF 0%, #FF2ED1 ${((manualPrice - 20) / 80) * 100}%, rgba(255,255,255,0.1) ${((manualPrice - 20) / 80) * 100}%, rgba(255,255,255,0.1) 100%)`,
            }}
          />

          {/* Price Recommendations */}
          <div className="flex gap-2 mt-6 justify-center">
            {recommendations.map((rec) => (
              <button
                key={rec.label}
                onClick={() => setManualPrice(rec.price)}
                className={`px-4 py-2 rounded-xl border font-poppins font-semibold text-[13px] transition-all ${
                  rec.highlighted
                    ? 'border-amp-purple bg-[rgba(123,43,255,0.1)] text-amp-purple'
                    : rec.color === 'blue'
                    ? 'border-blue-400 text-blue-400'
                    : 'border-red-400 text-red-400'
                }`}
              >
                {rec.label}: ${rec.price}
              </button>
            ))}
          </div>

          {/* Impact Prediction */}
          {manualPrice !== currentPrice && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="amp-card p-5 mt-6 bg-[rgba(123,43,255,0.1)]"
            >
              <Typography variant="h3" className="text-[16px] mb-4">
                Predicted Impact
              </Typography>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Typography variant="body" className="text-[14px]">
                    Ticket Sales
                  </Typography>
                  <Typography variant="price" className="text-[18px] text-green-400">
                    {manualPrice < currentPrice ? '+' : '-'}
                    {Math.abs(manualPrice - currentPrice) * 2}%
                  </Typography>
                </div>
                <div className="flex items-center justify-between">
                  <Typography variant="body" className="text-[14px]">
                    Revenue
                  </Typography>
                  <Typography variant="price" className="text-[18px] text-amp-pink">
                    {manualPrice > currentPrice ? '+' : '-'}$
                    {Math.abs(manualPrice - currentPrice) * 10}
                  </Typography>
                </div>
                <div className="flex items-center justify-between">
                  <Typography variant="body" className="text-[14px]">
                    Sell-Out Time
                  </Typography>
                  <Typography variant="price" className="text-[18px] text-amp-text-primary">
                    {manualPrice < currentPrice ? '3.5h faster' : '2h slower'}
                  </Typography>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* Price History */}
      <div className="px-6 mb-6">
        <Typography variant="h3" className="mb-4">
          Price History
        </Typography>
        <div className="amp-card p-4">
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={priceHistory}>
              <XAxis
                dataKey="time"
                stroke="rgba(245, 245, 245, 0.5)"
                style={{ fontSize: '11px' }}
              />
              <YAxis
                stroke="rgba(245, 245, 245, 0.5)"
                style={{ fontSize: '11px' }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="GA"
                stroke="#7B2BFF"
                strokeWidth={2}
                dot={{ fill: '#7B2BFF', r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="VIP"
                stroke="#FF2ED1"
                strokeWidth={2}
                dot={{ fill: '#FF2ED1', r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Apply Button */}
      <div className="fixed bottom-24 left-0 right-0 px-6 max-w-[430px] mx-auto z-40">
        <NeonButton
          variant="primary"
          size="lg"
          fullWidth
          onClick={handleApplyPrice}
          className="shadow-[0_-4px_24px_rgba(123,43,255,0.3)]"
        >
          Apply New Price
        </NeonButton>
      </div>
    </div>
  )
}






