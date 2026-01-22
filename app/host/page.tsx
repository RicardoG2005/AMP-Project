'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Send, Sparkles, Activity, TrendingUp, DollarSign, Users, Zap, ArrowUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts'
import BottomNav from '@/components/ui/BottomNav'
import NeonButton from '@/components/ui/NeonButton'
import { Typography } from '@/components/ui/Typography'
import TicketBlastModal from '@/components/TicketBlastModal'

const liveTrafficData = [
  { time: '6PM', traffic: 5 },
  { time: '7PM', traffic: 12 },
  { time: '8PM', traffic: 25 },
  { time: '9PM', traffic: 45 },
  { time: '10PM', traffic: 70 },
  { time: '11PM', traffic: 85 },
  { time: '12AM', traffic: 95 },
]

export default function HostDashboard() {
  const router = useRouter()
  const [showBlastModal, setShowBlastModal] = useState(false)
  const activeParty = 'Electric Dreams'

  return (
    <div className="min-h-screen bg-amp-black pb-24 max-w-[430px] mx-auto">
      {/* Header */}
      <div className="px-6 pt-6 pb-4">
        <Typography variant="h1" className="mb-2">
          Host Dashboard
        </Typography>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-amp-pink" />
          <Typography variant="body" className="text-amp-text-primary text-[14px] font-poppins font-semibold">
            {activeParty}
          </Typography>
          <span className="w-1.5 h-1.5 rounded-full bg-amp-pink" />
          <span className="px-2 py-0.5 rounded-full bg-green-500/20 border border-green-500/50">
            <Typography variant="label" className="text-[11px] text-green-400 font-poppins font-semibold">
              Live
            </Typography>
          </span>
        </div>
      </div>

      {/* Send Ticket Blast Card */}
      <div className="px-6 mb-4">
        <motion.div
          className="rounded-amp-card p-6 bg-gradient-primary relative overflow-hidden"
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
              <Send size={24} className="text-white" />
            </div>
            <div className="flex-1">
              <Typography variant="h2" className="text-white mb-1">
                Send Ticket Blast
              </Typography>
              <Typography variant="body" className="text-white/80 text-[14px]">
                Reach 15K+ people instantly with promotional messages
              </Typography>
            </div>
          </div>

          <div className="flex items-center gap-6 mb-6">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-white" />
              <Typography variant="body" className="text-white font-poppins font-semibold text-[14px]">
                15,420 users
              </Typography>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-white" />
              <Typography variant="body" className="text-white font-poppins font-semibold text-[14px]">
                ~12% CVR
              </Typography>
            </div>
          </div>

          <NeonButton
            variant="primary"
            size="lg"
            fullWidth
            icon={<Send size={18} />}
            onClick={() => setShowBlastModal(true)}
            className="bg-white text-amp-purple hover:bg-white/90"
          >
            Create Blast
          </NeonButton>
        </motion.div>
      </div>

      {/* Create New Party Card */}
      <div className="px-6 mb-6">
        <div className="amp-card rounded-amp-card p-6">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-[rgba(123,43,255,0.2)] flex items-center justify-center flex-shrink-0">
              <Sparkles size={24} className="text-amp-purple" />
            </div>
            <div className="flex-1">
              <Typography variant="h2" className="mb-1">
                Create New Party
              </Typography>
              <Typography variant="body" className="text-amp-text-tertiary text-[14px]">
                Let AI help you optimize pricing, timing, and strategy
              </Typography>
            </div>
          </div>

          <NeonButton
            variant="secondary"
            size="lg"
            fullWidth
            icon={<Sparkles size={18} />}
            onClick={() => router.push('/host/create')}
          >
            Start with AI Assistant
          </NeonButton>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="px-6 mb-6 grid grid-cols-2 gap-3">
        {/* Live Traffic */}
        <div className="amp-card p-4">
          <Activity size={20} className="text-amp-pink mb-2" />
          <Typography variant="price" className="text-[32px] text-amp-text-primary neon-glow-purple mb-1">
            342
          </Typography>
          <Typography variant="label" className="text-[12px] mb-2">
            Live Traffic
          </Typography>
          <span className="px-2 py-0.5 rounded-full bg-amp-pink/20 border border-amp-pink/50 inline-block">
            <Typography variant="label" className="text-[10px] text-amp-pink font-poppins font-semibold">
              +24%
            </Typography>
          </span>
        </div>

        {/* Conversion */}
        <div className="amp-card p-4">
          <TrendingUp size={20} className="text-amp-pink mb-2" />
          <Typography variant="price" className="text-[32px] text-amp-text-primary neon-glow-purple mb-1">
            87%
          </Typography>
          <Typography variant="label" className="text-[12px] mb-2">
            Conversion
          </Typography>
          <span className="px-2 py-0.5 rounded-full bg-amp-pink/20 border border-amp-pink/50 inline-block">
            <Typography variant="label" className="text-[10px] text-amp-pink font-poppins font-semibold">
              +5%
            </Typography>
          </span>
        </div>

        {/* Revenue */}
        <div className="amp-card p-4">
          <DollarSign size={20} className="text-amp-pink mb-2" />
          <Typography variant="price" className="text-[32px] text-amp-text-primary neon-glow-purple mb-1">
            $8.2K
          </Typography>
          <Typography variant="label" className="text-[12px] mb-2">
            Revenue
          </Typography>
          <span className="px-2 py-0.5 rounded-full bg-amp-pink/20 border border-amp-pink/50 inline-block">
            <Typography variant="label" className="text-[10px] text-amp-pink font-poppins font-semibold">
              +12%
            </Typography>
          </span>
        </div>

        {/* Tickets Sold */}
        <div className="amp-card p-4">
          <Users size={20} className="text-amp-pink mb-2" />
          <Typography variant="price" className="text-[32px] text-amp-text-primary neon-glow-purple mb-1">
            210
          </Typography>
          <Typography variant="label" className="text-[12px] mb-2">
            Tickets Sold
          </Typography>
          <span className="px-2 py-0.5 rounded-full bg-amp-border border border-amp-border inline-block">
            <Typography variant="label" className="text-[10px] text-amp-text-label font-poppins font-semibold">
              68%
            </Typography>
          </span>
        </div>
      </div>

      {/* Live Traffic Chart */}
      <div className="px-6 mb-6">
        <div className="amp-card p-5">
          <div className="flex items-center justify-between mb-4">
            <Typography variant="h3" className="text-[18px]">
              Live Traffic
            </Typography>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-amp-pink" />
              <Typography variant="label" className="text-[12px]">
                Real-time
              </Typography>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={liveTrafficData}>
              <XAxis
                dataKey="time"
                stroke="rgba(245, 245, 245, 0.5)"
                style={{ fontSize: '11px' }}
              />
              <YAxis
                stroke="rgba(245, 245, 245, 0.5)"
                style={{ fontSize: '11px' }}
                domain={[0, 100]}
              />
              <Bar dataKey="traffic" radius={[8, 8, 0, 0]}>
                {liveTrafficData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={`url(#colorGradient${index})`}
                  />
                ))}
              </Bar>
              <defs>
                {liveTrafficData.map((_, index) => (
                  <linearGradient key={index} id={`colorGradient${index}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FF2ED1" />
                    <stop offset="100%" stopColor="#7B2BFF" />
                  </linearGradient>
                ))}
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Ticket Sales vs Capacity */}
      <div className="px-6 mb-6">
        <Typography variant="h3" className="text-[18px] mb-4">
          Ticket Sales vs Capacity
        </Typography>
        <div className="space-y-4">
          {/* General Admission */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Typography variant="body" className="text-[14px] font-poppins font-semibold">
                General Admission
              </Typography>
              <Typography variant="price" className="text-[16px] text-amp-pink">
                210 / 350
              </Typography>
            </div>
            <div className="h-3 bg-amp-border rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-primary"
                style={{ width: '60%' }}
              />
            </div>
          </div>

          {/* VIP */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Typography variant="body" className="text-[14px] font-poppins font-semibold">
                VIP
              </Typography>
              <Typography variant="price" className="text-[16px] text-amp-pink">
                28 / 50
              </Typography>
            </div>
            <div className="h-3 bg-amp-border rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-primary"
                style={{ width: '56%' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Competitor Activity */}
      <div className="px-6 mb-6">
        <Typography variant="h3" className="text-[18px] mb-4">
          Competitor Activity Nearby
        </Typography>
        <div className="space-y-3">
          {/* Neon Nights */}
          <div className="amp-card p-4 flex items-center justify-between">
            <div>
              <Typography variant="body" className="text-[14px] font-poppins font-semibold mb-1">
                Neon Nights
              </Typography>
              <Typography variant="label" className="text-[12px]">
                1.2 mi
              </Typography>
            </div>
            <div className="flex items-center gap-3">
              <Typography variant="price" className="text-[16px] text-amp-pink">
                $35
              </Typography>
              <ArrowUp size={16} className="text-amp-pink" />
            </div>
          </div>

          {/* Bass Temple */}
          <div className="amp-card p-4 flex items-center justify-between">
            <div>
              <Typography variant="body" className="text-[14px] font-poppins font-semibold mb-1">
                Bass Temple
              </Typography>
              <Typography variant="label" className="text-[12px]">
                2.1 mi
              </Typography>
            </div>
            <div className="flex items-center gap-3">
              <Typography variant="price" className="text-[16px] text-amp-pink">
                $20
              </Typography>
              <Activity size={16} className="text-amp-pink" />
            </div>
          </div>

          {/* Voltage Club */}
          <div className="amp-card p-4 flex items-center justify-between">
            <div>
              <Typography variant="body" className="text-[14px] font-poppins font-semibold mb-1">
                Voltage Club
              </Typography>
              <Typography variant="label" className="text-[12px]">
                0.8 mi
              </Typography>
            </div>
            <div className="flex items-center gap-3">
              <Typography variant="price" className="text-[16px] text-amp-pink">
                $40
              </Typography>
              <ArrowUp size={16} className="text-amp-pink" />
            </div>
          </div>
        </div>
      </div>

      {/* Adjust Pricing Strategy Button */}
      <div className="px-6 mb-6">
        <NeonButton
          variant="primary"
          size="lg"
          fullWidth
          icon={<Zap size={20} />}
          onClick={() => router.push('/host/pricing/ai-limits')}
        >
          Adjust Pricing Strategy
        </NeonButton>
      </div>

      <BottomNav />

      {/* Ticket Blast Modal */}
      <TicketBlastModal
        isOpen={showBlastModal}
        onClose={() => setShowBlastModal(false)}
      />
    </div>
  )
}
