'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Zap, TrendingUp, Ticket } from 'lucide-react'
import NeonButton from '@/components/ui/NeonButton'
import { Typography } from '@/components/ui/Typography'

const features = [
  {
    icon: Zap,
    title: 'Dynamic Pricing',
    description: 'Real-time surge pricing based on demand',
  },
  {
    icon: TrendingUp,
    title: 'Live Analytics',
    description: 'Track sales, trends, and revenue in real-time',
  },
  {
    icon: Ticket,
    title: 'Instant Tickets',
    description: 'Frictionless mobile ticketing with QR codes',
  },
]

export default function OnboardingPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-background flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, type: 'spring' }}
        className="text-center mb-12 z-10"
      >
        <motion.h1
          className="font-poppins font-extrabold text-[48px] text-amp-text-primary mb-3"
          animate={{
            textShadow: [
              '0 0 20px rgba(123, 43, 255, 0.5)',
              '0 0 30px rgba(123, 43, 255, 0.8)',
              '0 0 20px rgba(123, 43, 255, 0.5)',
            ],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          AMP
        </motion.h1>
        <Typography variant="body" className="text-[18px] text-amp-text-tertiary">
          Discover. Host. Vibe.
        </Typography>
      </motion.div>

      {/* Feature Cards */}
      <div className="w-full max-w-sm space-y-4 mb-12 z-10">
        {features.map((feature, index) => {
          const Icon = feature.icon
          return (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: 0.1 * (index + 1),
              }}
              whileHover={{ scale: 1.02 }}
              className="amp-card p-5 flex items-start gap-4"
            >
              <div className="min-w-[48px] h-12 rounded-full bg-gradient-primary flex items-center justify-center flex-shrink-0">
                <Icon size={24} className="text-white" />
              </div>
              <div className="flex-1">
                <Typography variant="h3" className="text-[20px] mb-1">
                  {feature.title}
                </Typography>
                <Typography variant="body" className="text-amp-text-secondary text-[14px]">
                  {feature.description}
                </Typography>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* CTA Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.5 }}
        className="w-full max-w-sm space-y-3 z-10"
      >
        <NeonButton
          variant="primary"
          size="lg"
          fullWidth
          onClick={() => router.push('/auth/register')}
          className="shadow-[0_0_30px_rgba(123,43,255,0.6)] hover:shadow-[0_0_40px_rgba(123,43,255,0.8)]"
        >
          Get Started
        </NeonButton>
        <NeonButton
          variant="secondary"
          size="lg"
          fullWidth
          onClick={() => router.push('/auth/register?role=host')}
        >
          I&apos;m a Host
        </NeonButton>
      </motion.div>
    </div>
  )
}






