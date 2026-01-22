'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Lightbulb, Zap, TrendingUp } from 'lucide-react'
import NeonButton from '@/components/ui/NeonButton'
import { Typography } from '@/components/ui/Typography'
import { toast } from 'sonner'

export default function AIPricingLimitsPage() {
  const router = useRouter()
  const [smartPricing, setSmartPricing] = useState(true)
  const [gaMin, setGaMin] = useState(20)
  const [gaMax, setGaMax] = useState(50)
  const [vipMin, setVipMin] = useState(60)
  const [vipMax, setVipMax] = useState(120)
  const [activeTab, setActiveTab] = useState<'GA' | 'VIP'>('GA')

  const handleSave = () => {
    toast.success('Price limits saved successfully!')
    router.back()
  }

  return (
    <div className="min-h-screen bg-amp-black pb-24 max-w-[430px] mx-auto">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 flex items-center gap-4">
        <button onClick={() => router.back()} className="p-2 hover:bg-amp-card rounded-lg">
          <ArrowLeft size={24} className="text-amp-text-primary" />
        </button>
        <Typography variant="h1" className="text-[28px]">
          AI Pricing Limits
        </Typography>
      </div>

      {/* AI Recommendations Card */}
      <div className="px-6 mb-4">
        <div className="rounded-amp-card p-5 bg-gradient-card border border-[rgba(123,43,255,0.3)]">
          <div className="flex items-start gap-3 mb-3">
            <Lightbulb size={24} className="text-amp-purple flex-shrink-0" />
            <div className="flex-1">
              <Typography variant="h3" className="text-[18px] mb-2">
                AI Recommendations
              </Typography>
              <Typography variant="body" className="text-[14px] text-amp-text-tertiary mb-3">
                Based on current demand and competitor pricing, set limits for optimal revenue.
              </Typography>
              <div className="flex items-center gap-2">
                <TrendingUp size={16} className="text-amp-purple" />
                <Typography variant="body" className="text-[13px] text-amp-purple font-poppins font-semibold">
                  Demand is 87% higher than average
                </Typography>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Pricing AI Toggle */}
      <div className="px-6 mb-6">
        <div className="amp-card p-5 flex items-center justify-between">
          <div className="flex items-start gap-3 flex-1">
            <Zap size={24} className="text-amp-purple flex-shrink-0" />
            <div>
              <Typography variant="h3" className="text-[18px] mb-1">
                Dynamic Pricing AI
              </Typography>
              <Typography variant="body" className="text-[14px] text-amp-text-tertiary">
                Auto-adjusts within your limits.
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

      {/* Tab Selector */}
      <div className="px-6 mb-4">
        <div className="flex gap-2 bg-amp-card p-1 rounded-amp-button">
          <button
            onClick={() => setActiveTab('GA')}
            className={`flex-1 py-3 px-4 rounded-amp-button font-poppins font-semibold text-[16px] transition-all ${
              activeTab === 'GA'
                ? 'bg-gradient-primary text-white'
                : 'bg-transparent text-amp-text-label'
            }`}
          >
            General Admission
          </button>
          <button
            onClick={() => setActiveTab('VIP')}
            className={`flex-1 py-3 px-4 rounded-amp-button font-poppins font-semibold text-[16px] transition-all ${
              activeTab === 'VIP'
                ? 'bg-gradient-primary text-white'
                : 'bg-transparent text-amp-text-label'
            }`}
          >
            VIP
          </button>
        </div>
      </div>

      {/* General Admission Pricing */}
      {activeTab === 'GA' && (
        <div className="px-6 space-y-6">
          {/* AI Suggestion */}
          <div className="rounded-amp-card p-4 bg-[rgba(123,43,255,0.1)] border border-[rgba(123,43,255,0.3)]">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-amp-purple flex items-center justify-center flex-shrink-0">
                <span className="text-white text-[12px] font-bold">!</span>
              </div>
              <Typography variant="body" className="text-[14px] text-amp-purple">
                AI suggests: $25 min • $55 max
              </Typography>
            </div>
          </div>

          {/* Minimum Price */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <Typography variant="h3" className="text-[16px]">
                Minimum Price
              </Typography>
              <Typography variant="price" className="text-[36px] text-amp-pink neon-glow-pink">
                ${gaMin}
              </Typography>
            </div>
            <input
              type="range"
              min="15"
              max="40"
              step="5"
              value={gaMin}
              onChange={(e) => setGaMin(Number(e.target.value))}
              className="w-full h-2 bg-amp-border rounded-full appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, #7B2BFF 0%, #FF2ED1 ${((gaMin - 15) / 25) * 100}%, rgba(255,255,255,0.1) ${((gaMin - 15) / 25) * 100}%, rgba(255,255,255,0.1) 100%)`,
              }}
            />
            <div className="flex items-center justify-between mt-2">
              <Typography variant="label" className="text-[12px]">
                $15
              </Typography>
              <Typography variant="label" className="text-[12px]">
                $40
              </Typography>
            </div>
          </div>

          {/* Maximum Price */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <Typography variant="h3" className="text-[16px]">
                Maximum Price
              </Typography>
              <Typography variant="price" className="text-[36px] text-amp-pink neon-glow-pink">
                ${gaMax}
              </Typography>
            </div>
            <input
              type="range"
              min="30"
              max="80"
              step="5"
              value={gaMax}
              onChange={(e) => setGaMax(Number(e.target.value))}
              className="w-full h-2 bg-amp-border rounded-full appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, #7B2BFF 0%, #FF2ED1 ${((gaMax - 30) / 50) * 100}%, rgba(255,255,255,0.1) ${((gaMax - 30) / 50) * 100}%, rgba(255,255,255,0.1) 100%)`,
              }}
            />
            <div className="flex items-center justify-between mt-2">
              <Typography variant="label" className="text-[12px]">
                $30
              </Typography>
              <Typography variant="label" className="text-[12px]">
                $80
              </Typography>
            </div>
          </div>

          {/* Summary */}
          <div className="amp-card p-4">
            <Typography variant="body" className="text-[14px] mb-2">
              AI will price between:
            </Typography>
            <Typography variant="price" className="text-[28px] text-amp-pink neon-glow-pink">
              ${gaMin} - ${gaMax}
            </Typography>
          </div>
        </div>
      )}

      {/* VIP Pricing */}
      {activeTab === 'VIP' && (
        <div className="px-6 space-y-6">
          {/* AI Suggestion */}
          <div className="rounded-amp-card p-4 bg-[rgba(123,43,255,0.1)] border border-[rgba(123,43,255,0.3)]">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-amp-purple flex items-center justify-center flex-shrink-0">
                <span className="text-white text-[12px] font-bold">!</span>
              </div>
              <Typography variant="body" className="text-[14px] text-amp-purple">
                AI suggests: $65 min • $130 max
              </Typography>
            </div>
          </div>

          {/* Minimum Price */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <Typography variant="h3" className="text-[16px]">
                Minimum Price
              </Typography>
              <Typography variant="price" className="text-[36px] text-amp-pink neon-glow-pink">
                ${vipMin}
              </Typography>
            </div>
            <input
              type="range"
              min="50"
              max="100"
              step="5"
              value={vipMin}
              onChange={(e) => setVipMin(Number(e.target.value))}
              className="w-full h-2 bg-amp-border rounded-full appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, #7B2BFF 0%, #FF2ED1 ${((vipMin - 50) / 50) * 100}%, rgba(255,255,255,0.1) ${((vipMin - 50) / 50) * 100}%, rgba(255,255,255,0.1) 100%)`,
              }}
            />
            <div className="flex items-center justify-between mt-2">
              <Typography variant="label" className="text-[12px]">
                $50
              </Typography>
              <Typography variant="label" className="text-[12px]">
                $100
              </Typography>
            </div>
          </div>

          {/* Maximum Price */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <Typography variant="h3" className="text-[16px]">
                Maximum Price
              </Typography>
              <Typography variant="price" className="text-[36px] text-amp-pink neon-glow-pink">
                ${vipMax}
              </Typography>
            </div>
            <input
              type="range"
              min="80"
              max="200"
              step="5"
              value={vipMax}
              onChange={(e) => setVipMax(Number(e.target.value))}
              className="w-full h-2 bg-amp-border rounded-full appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, #7B2BFF 0%, #FF2ED1 ${((vipMax - 80) / 120) * 100}%, rgba(255,255,255,0.1) ${((vipMax - 80) / 120) * 100}%, rgba(255,255,255,0.1) 100%)`,
              }}
            />
            <div className="flex items-center justify-between mt-2">
              <Typography variant="label" className="text-[12px]">
                $80
              </Typography>
              <Typography variant="label" className="text-[12px]">
                $200
              </Typography>
            </div>
          </div>

          {/* Summary */}
          <div className="amp-card p-4">
            <Typography variant="body" className="text-[14px] mb-2">
              AI will price between:
            </Typography>
            <Typography variant="price" className="text-[28px] text-amp-pink neon-glow-pink">
              ${vipMin} - ${vipMax}
            </Typography>
          </div>

          {/* AI Explanation */}
          <div className="rounded-amp-card p-4 bg-[rgba(123,43,255,0.1)] border border-[rgba(123,43,255,0.3)]">
            <div className="flex items-start gap-3">
              <Lightbulb size={20} className="text-yellow-400 flex-shrink-0 mt-0.5" />
              <Typography variant="body" className="text-[13px] text-amp-text-tertiary">
                AI adjusts prices automatically based on demand, competition, and time—staying within your set limits.
              </Typography>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="px-6 mt-8 space-y-3">
        <NeonButton variant="primary" size="lg" fullWidth onClick={handleSave}>
          Save Price Limits
        </NeonButton>
        <NeonButton variant="secondary" size="lg" fullWidth onClick={() => router.back()}>
          Cancel
        </NeonButton>
      </div>
    </div>
  )
}

