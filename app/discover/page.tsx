'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Filter } from 'lucide-react'
import BottomNav from '@/components/ui/BottomNav'
import PartyCard from '@/components/PartyCard'
import { Typography } from '@/components/ui/Typography'

interface Party {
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

const filterTabs = ['All', 'Tonight', 'This Week', 'VIP Only', 'Trending']

export default function DiscoverPage() {
  const [parties, setParties] = useState<Party[]>([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState('All')
  const [showFilterModal, setShowFilterModal] = useState(false)

  useEffect(() => {
    fetchParties()
  }, [])

  const fetchParties = async () => {
    try {
      setLoading(true)
      // For presentation: Always use mock data to ensure consistent experience
      // In production, you would fetch from API here
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Comprehensive mock data for presentation
      setParties([
        {
          id: '1',
          name: 'Electric Dreams',
          venue: 'The Warehouse SF',
          date: 'Fri, Dec 20',
          time: '10 PM - 3 AM',
          location: 'Downtown',
          capacity: '85% Full',
          demand: 'High Demand',
          currentPrice: 45,
          imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400',
          priceHistory: [30, 35, 38, 42, 43, 45],
          tags: ['High Demand'],
        },
        {
          id: '2',
          name: 'Neon Nights',
          venue: 'Club Voltage',
          date: 'Sat, Dec 21',
          time: '11 PM - 4 AM',
          location: 'Midtown',
          capacity: '72% Full',
          demand: 'Moderate',
          currentPrice: 38,
          imageUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400',
          priceHistory: [25, 28, 32, 35, 36, 38],
          tags: ['VIP Available'],
        },
        {
          id: '3',
          name: 'Midnight Pulse',
          venue: 'The Underground',
          date: 'Fri, Dec 20',
          time: '9 PM - 2 AM',
          location: 'Downtown',
          capacity: '91% Full',
          demand: 'High Demand',
          currentPrice: 52,
          imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400',
          priceHistory: [35, 40, 45, 48, 50, 52],
          tags: ['High Demand'],
        },
        {
          id: '4',
          name: 'Bass Temple',
          venue: 'Echo Lounge',
          date: 'Sat, Dec 21',
          time: '10 PM - 3 AM',
          location: 'Uptown',
          capacity: '58% Full',
          demand: 'Moderate',
          currentPrice: 32,
          imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400',
          priceHistory: [20, 24, 28, 30, 31, 32],
          tags: [],
        },
        {
          id: '5',
          name: 'Synthwave Sunset',
          venue: 'Retro Arcade',
          date: 'Sun, Dec 22',
          time: '8 PM - 1 AM',
          location: 'Downtown',
          capacity: '45% Full',
          demand: 'Low',
          currentPrice: 28,
          imageUrl: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a82c?w=400',
          priceHistory: [25, 26, 27, 27, 28, 28],
          tags: [],
        },
        {
          id: '6',
          name: 'Voltage Club',
          venue: 'The Grid',
          date: 'Fri, Dec 20',
          time: '10 PM - 3 AM',
          location: 'Midtown',
          capacity: '78% Full',
          demand: 'High Demand',
          currentPrice: 42,
          imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400',
          priceHistory: [30, 34, 37, 39, 41, 42],
          tags: ['VIP Available'],
        },
        {
          id: '7',
          name: 'Cyber Rave',
          venue: 'Neon Den',
          date: 'Sat, Dec 21',
          time: '11 PM - 4 AM',
          location: 'Downtown',
          capacity: '66% Full',
          demand: 'Moderate',
          currentPrice: 35,
          imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400',
          priceHistory: [28, 30, 32, 33, 34, 35],
          tags: [],
        },
        {
          id: '8',
          name: 'Electric Euphoria',
          venue: 'The Warehouse SF',
          date: 'Sun, Dec 22',
          time: '9 PM - 2 AM',
          location: 'Downtown',
          capacity: '82% Full',
          demand: 'High Demand',
          currentPrice: 48,
          imageUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400',
          priceHistory: [35, 38, 42, 45, 46, 48],
          tags: ['High Demand'],
        },
      ])
    } catch (error) {
      console.error('Error loading parties:', error)
      // Fallback to empty array if something goes wrong
      setParties([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-amp-black pb-24 max-w-[430px] mx-auto">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-gradient-to-b from-amp-black to-transparent backdrop-blur-sm">
        <div className="px-6 pt-6 pb-2">
          <div className="flex items-center justify-between mb-2">
            <Typography variant="h1" className="text-[36px]">
              Discover
            </Typography>
            <button
              onClick={() => setShowFilterModal(true)}
              className="p-2 hover:bg-amp-card rounded-lg transition-colors"
            >
              <Filter size={24} className="text-amp-text-primary" />
            </button>
          </div>
          <Typography variant="label" className="text-[14px] mb-4">
            {parties.length || 12} parties tonight
          </Typography>
        </div>
      </header>

      {/* Filter Tabs */}
      <div className="px-6 mb-4 mt-2 overflow-x-auto scrollbar-hide">
        <div className="flex gap-3">
          {filterTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={`px-5 py-3 rounded-full font-poppins font-semibold text-[14px] whitespace-nowrap transition-all ${
                activeFilter === tab
                  ? 'bg-gradient-primary text-white'
                  : 'bg-transparent text-amp-text-label'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Party Cards */}
      <main className="px-6">
        {loading ? (
          <div className="text-center py-12">
            <Typography variant="body" className="text-amp-text-tertiary">
              Loading parties...
            </Typography>
          </div>
        ) : parties.length === 0 ? (
          <div className="text-center py-12">
            <Typography variant="body" className="text-amp-text-tertiary">
              No parties found
            </Typography>
          </div>
        ) : (
          <div>
            {parties.map((party, index) => (
              <motion.div
                key={party.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <PartyCard {...party} />
              </motion.div>
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
