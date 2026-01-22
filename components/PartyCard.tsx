'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { MapPin, Clock, Users, TrendingUp } from 'lucide-react'
import { Typography } from '@/components/ui/Typography'
import NeonButton from '@/components/ui/NeonButton'

interface PartyCardProps {
  id: string
  name: string
  venue: string
  date: string
  time: string
  location: string
  capacity: string
  demand: string
  currentPrice: number
  imageUrl?: string
  priceHistory?: number[]
  tags?: string[]
}

export default function PartyCard({
  id,
  name,
  venue,
  date,
  time,
  location,
  capacity,
  demand,
  currentPrice,
  imageUrl,
  priceHistory = [],
  tags = [],
}: PartyCardProps) {
  const capacityPercentage = parseInt(capacity.replace('%', '').replace(' Full', ''))
  const capacityColor = capacityPercentage >= 80 ? '#FF2ED1' : capacityPercentage >= 50 ? '#7B2BFF' : '#FFFFFF'

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="mb-4 overflow-hidden rounded-amp-card bg-gradient-to-b from-amp-card to-[rgba(255,255,255,0.02)] border border-amp-border shadow-[0_4px_24px_rgba(0,0,0,0.4)]"
    >
      {/* Card Image */}
      <div className="relative h-[200px] w-full">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="h-full w-full object-cover rounded-t-[24px]"
          />
        ) : (
          <div className="h-full w-full bg-gradient-primary" />
        )}
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-amp-black/80 to-transparent" />
        
        {/* Badges */}
        {tags.includes('High Demand') && (
          <div className="absolute top-3 left-3 bg-[rgba(255,46,209,0.9)] px-3 py-1.5 rounded-xl">
            <Typography variant="label" className="text-[11px] font-poppins font-semibold text-white">
              High Demand
            </Typography>
          </div>
        )}
        {tags.includes('VIP Available') && (
          <div className="absolute top-3 left-3 bg-[rgba(123,43,255,0.9)] px-3 py-1.5 rounded-xl">
            <Typography variant="label" className="text-[11px] font-poppins font-semibold text-white">
              VIP Available
            </Typography>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5">
        {/* Party Name */}
        <Typography variant="h2" className="text-[28px] mb-2 text-amp-text-primary">
          {name}
        </Typography>
        
        {/* Venue Name */}
        <Typography variant="body" className="text-amp-text-tertiary mb-3">
          {venue}
        </Typography>

        {/* Info Row Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-amp-pink" />
            <Typography variant="label" className="text-[12px] text-amp-text-secondary">
              {location}
            </Typography>
          </div>
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-amp-pink" />
            <Typography variant="label" className="text-[12px] text-amp-text-secondary">
              {time}
            </Typography>
          </div>
          <div className="flex items-center gap-2">
            <Users size={16} className="text-amp-pink" />
            <Typography variant="label" className="text-[12px]" style={{ color: capacityColor }}>
              {capacity}
            </Typography>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp size={16} className="text-amp-pink" />
            <Typography variant="label" className="text-[12px] text-amp-text-secondary">
              {demand}
            </Typography>
          </div>
        </div>

        {/* Price Section */}
        <div className="border-t border-amp-border pt-4 mt-4 flex items-center justify-between">
          <div>
            <Typography variant="label" className="text-[11px] mb-1">
              From
            </Typography>
            <Typography
              variant="price"
              className="text-[36px] text-amp-pink"
              style={{
                textShadow: '0 0 20px rgba(255, 46, 209, 0.5)',
              }}
            >
              ${currentPrice}
            </Typography>
          </div>
          <Link href={`/parties/${id}`}>
            <NeonButton variant="primary" size="md">
              Get Ticket
            </NeonButton>
          </Link>
        </div>
      </div>
    </motion.div>
  )
}
