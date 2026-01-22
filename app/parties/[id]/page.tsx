'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Bell, MapPin, Clock, Users, TrendingUp, Star, ArrowUp } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Dot } from 'recharts'
import BottomNav from '@/components/ui/BottomNav'
import NeonButton from '@/components/ui/NeonButton'
import { Typography } from '@/components/ui/Typography'
import { toast } from 'sonner'
import CheckoutModal from '@/components/CheckoutModal'

interface Party {
  id: string
  name: string
  title: string
  description: string
  theme?: string
  venue: string
  address?: string
  city: string
  date: string
  startDate: string
  endDate: string
  time: string
  location: string
  capacity: number
  currentTickets: number
  status: string
  imageUrl?: string
  basePrice: number
  currentPrice: number
  rating?: number
  reviewCount?: number
  tickets: Array<{
    id: string
    type: string
    currentPrice: number
    basePrice: number
    available: number
    sold: number
    total: number
    demand: string
    priceChange?: number
  }>
  host: {
    id: string
    firstName: string
    lastName: string
    hostRating: number | null
    venueName?: string
  }
  priceHistory?: Array<{ time: string; price: number }>
}

export default function PartyDetailPage() {
  const params = useParams()
  const router = useRouter()
  const partyId = params.id as string
  
  const [party, setParty] = useState<Party | null>(null)
  const [loading, setLoading] = useState(true)
  const [subscribed, setSubscribed] = useState(false)
  const [selectedTicketTab, setSelectedTicketTab] = useState<'GA' | 'VIP'>('GA')
  const [showCheckout, setShowCheckout] = useState(false)
  const [waitlistStatus, setWaitlistStatus] = useState<{
    onWaitlist: boolean
    position?: number
    targetPrice?: number
  } | null>(null)

  useEffect(() => {
    fetchParty()
    fetchWaitlistStatus()
  }, [partyId])

  const fetchWaitlistStatus = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        return
      }

      const response = await fetch(`/api/parties/${partyId}/waitlist`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.onWaitlist) {
          setWaitlistStatus({
            onWaitlist: true,
            position: data.position,
            targetPrice: data.targetPrice,
          })
        }
      }
    } catch (error) {
      // Silently fail - user might not be logged in
      console.error('Error fetching waitlist status:', error)
    }
  }

  // Party data mapping - unique data for each party
  const getPartyData = (id: string): Party | null => {
    const partiesData: Record<string, Party> = {
      '1': {
        id: '1',
        name: 'Electric Dreams',
        title: 'Electric Dreams',
        description: 'Neon lights, retro synth vibes, and electric energy. Immerse yourself in a visual spectacle of UV reactive decor and laser shows.',
        theme: 'Neon lights, retro synth vibes, and electric energy. Immerse yourself in a visual spectacle of UV reactive decor and laser shows.',
        venue: 'The Warehouse SF',
        city: 'San Francisco',
        location: 'Downtown',
        date: 'Fri, Dec 20',
        startDate: '2024-12-20T22:00:00',
        endDate: '2024-12-21T03:00:00',
        time: '10 PM - 3 AM',
        capacity: 400,
        currentTickets: 350,
        status: 'ACTIVE',
        imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400',
        basePrice: 25,
        currentPrice: 35,
        rating: 4.8,
        reviewCount: 124,
        priceHistory: [
          { time: '6PM', price: 18 },
          { time: '7PM', price: 20 },
          { time: '8PM', price: 24 },
          { time: '9PM', price: 28 },
          { time: '10PM', price: 32 },
          { time: '12AM', price: 35 },
        ],
        tickets: [
          {
            id: '1',
            type: 'General Admission',
            currentPrice: 35,
            basePrice: 25,
            available: 0,
            sold: 350,
            total: 350,
            demand: 'High Demand',
            priceChange: 40,
          },
          {
            id: '2',
            type: 'VIP',
            currentPrice: 85,
            basePrice: 75,
            available: 22,
            sold: 28,
            total: 50,
            demand: 'Medium Demand',
            priceChange: 13,
          },
        ],
        host: {
          id: '1',
          firstName: 'Club',
          lastName: 'Voltage',
          hostRating: 4.9,
          venueName: 'Club Voltage',
        },
      },
      '2': {
        id: '2',
        name: 'Neon Nights',
        title: 'Neon Nights',
        description: 'Experience the ultimate neon-lit nightlife adventure. Dance under vibrant LED displays with cutting-edge sound systems and immersive visual effects that transform the space into a futuristic wonderland.',
        theme: 'Experience the ultimate neon-lit nightlife adventure. Dance under vibrant LED displays with cutting-edge sound systems and immersive visual effects that transform the space into a futuristic wonderland.',
        venue: 'Club Voltage',
        city: 'San Francisco',
        location: 'Midtown',
        date: 'Sat, Dec 21',
        startDate: '2024-12-21T23:00:00',
        endDate: '2024-12-22T04:00:00',
        time: '11 PM - 4 AM',
        capacity: 300,
        currentTickets: 216,
        status: 'ACTIVE',
        imageUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400',
        basePrice: 28,
        currentPrice: 38,
        rating: 4.6,
        reviewCount: 89,
        priceHistory: [
          { time: '6PM', price: 25 },
          { time: '7PM', price: 27 },
          { time: '8PM', price: 30 },
          { time: '9PM', price: 33 },
          { time: '10PM', price: 36 },
          { time: '12AM', price: 38 },
        ],
        tickets: [
          {
            id: '1',
            type: 'General Admission',
            currentPrice: 38,
            basePrice: 28,
            available: 84,
            sold: 216,
            total: 300,
            demand: 'Moderate',
            priceChange: 36,
          },
          {
            id: '2',
            type: 'VIP',
            currentPrice: 75,
            basePrice: 65,
            available: 15,
            sold: 25,
            total: 40,
            demand: 'Low',
            priceChange: 15,
          },
        ],
        host: {
          id: '2',
          firstName: 'Neon',
          lastName: 'Collective',
          hostRating: 4.7,
          venueName: 'Club Voltage',
        },
      },
      '3': {
        id: '3',
        name: 'Midnight Pulse',
        title: 'Midnight Pulse',
        description: 'Deep bass vibrations and hypnotic rhythms await. Underground electronic music experience with state-of-the-art sound engineering and immersive lighting that pulses with every beat.',
        theme: 'Deep bass vibrations and hypnotic rhythms await. Underground electronic music experience with state-of-the-art sound engineering and immersive lighting that pulses with every beat.',
        venue: 'The Underground',
        city: 'San Francisco',
        location: 'Downtown',
        date: 'Fri, Dec 20',
        startDate: '2024-12-20T21:00:00',
        endDate: '2024-12-21T02:00:00',
        time: '9 PM - 2 AM',
        capacity: 500,
        currentTickets: 455,
        status: 'ACTIVE',
        imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400',
        basePrice: 35,
        currentPrice: 52,
        rating: 4.9,
        reviewCount: 203,
        priceHistory: [
          { time: '6PM', price: 35 },
          { time: '7PM', price: 40 },
          { time: '8PM', price: 45 },
          { time: '9PM', price: 48 },
          { time: '10PM', price: 50 },
          { time: '12AM', price: 52 },
        ],
        tickets: [
          {
            id: '1',
            type: 'General Admission',
            currentPrice: 52,
            basePrice: 35,
            available: 45,
            sold: 455,
            total: 500,
            demand: 'High Demand',
            priceChange: 49,
          },
          {
            id: '2',
            type: 'VIP',
            currentPrice: 120,
            basePrice: 95,
            available: 8,
            sold: 42,
            total: 50,
            demand: 'High Demand',
            priceChange: 26,
          },
        ],
        host: {
          id: '3',
          firstName: 'Underground',
          lastName: 'Events',
          hostRating: 4.9,
          venueName: 'The Underground',
        },
      },
      '4': {
        id: '4',
        name: 'Bass Temple',
        title: 'Bass Temple',
        description: 'Worship at the altar of bass. Heavy drops, powerful subwoofers, and an energy that shakes your soul. Join the bass music community for an unforgettable night of low-end frequencies.',
        theme: 'Worship at the altar of bass. Heavy drops, powerful subwoofers, and an energy that shakes your soul. Join the bass music community for an unforgettable night of low-end frequencies.',
        venue: 'Echo Lounge',
        city: 'San Francisco',
        location: 'Uptown',
        date: 'Sat, Dec 21',
        startDate: '2024-12-21T22:00:00',
        endDate: '2024-12-22T03:00:00',
        time: '10 PM - 3 AM',
        capacity: 250,
        currentTickets: 145,
        status: 'ACTIVE',
        imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400',
        basePrice: 20,
        currentPrice: 32,
        rating: 4.5,
        reviewCount: 67,
        priceHistory: [
          { time: '6PM', price: 20 },
          { time: '7PM', price: 24 },
          { time: '8PM', price: 28 },
          { time: '9PM', price: 30 },
          { time: '10PM', price: 31 },
          { time: '12AM', price: 32 },
        ],
        tickets: [
          {
            id: '1',
            type: 'General Admission',
            currentPrice: 32,
            basePrice: 20,
            available: 105,
            sold: 145,
            total: 250,
            demand: 'Moderate',
            priceChange: 60,
          },
          {
            id: '2',
            type: 'VIP',
            currentPrice: 65,
            basePrice: 55,
            available: 18,
            sold: 12,
            total: 30,
            demand: 'Low',
            priceChange: 18,
          },
        ],
        host: {
          id: '4',
          firstName: 'Bass',
          lastName: 'Collective',
          hostRating: 4.6,
          venueName: 'Echo Lounge',
        },
      },
      '5': {
        id: '5',
        name: 'Synthwave Sunset',
        title: 'Synthwave Sunset',
        description: 'Step into the 1980s with a modern twist. Retro-futuristic vibes, nostalgic synthwave beats, and neon aesthetics create an immersive time-travel experience through sound and light.',
        theme: 'Step into the 1980s with a modern twist. Retro-futuristic vibes, nostalgic synthwave beats, and neon aesthetics create an immersive time-travel experience through sound and light.',
        venue: 'Retro Arcade',
        city: 'San Francisco',
        location: 'Downtown',
        date: 'Sun, Dec 22',
        startDate: '2024-12-22T20:00:00',
        endDate: '2024-12-23T01:00:00',
        time: '8 PM - 1 AM',
        capacity: 200,
        currentTickets: 90,
        status: 'ACTIVE',
        imageUrl: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a82c?w=400',
        basePrice: 25,
        currentPrice: 28,
        rating: 4.4,
        reviewCount: 45,
        priceHistory: [
          { time: '6PM', price: 25 },
          { time: '7PM', price: 26 },
          { time: '8PM', price: 27 },
          { time: '9PM', price: 27 },
          { time: '10PM', price: 28 },
          { time: '12AM', price: 28 },
        ],
        tickets: [
          {
            id: '1',
            type: 'General Admission',
            currentPrice: 28,
            basePrice: 25,
            available: 110,
            sold: 90,
            total: 200,
            demand: 'Low',
            priceChange: 12,
          },
          {
            id: '2',
            type: 'VIP',
            currentPrice: 60,
            basePrice: 55,
            available: 12,
            sold: 8,
            total: 20,
            demand: 'Low',
            priceChange: 9,
          },
        ],
        host: {
          id: '5',
          firstName: 'Retro',
          lastName: 'Vibes',
          hostRating: 4.5,
          venueName: 'Retro Arcade',
        },
      },
      '6': {
        id: '6',
        name: 'Voltage Club',
        title: 'Voltage Club',
        description: 'High-energy electronic dance music with world-class DJs and production. Experience cutting-edge visuals, crystal-clear sound, and a crowd that lives for the music.',
        theme: 'High-energy electronic dance music with world-class DJs and production. Experience cutting-edge visuals, crystal-clear sound, and a crowd that lives for the music.',
        venue: 'The Grid',
        city: 'San Francisco',
        location: 'Midtown',
        date: 'Fri, Dec 20',
        startDate: '2024-12-20T22:00:00',
        endDate: '2024-12-21T03:00:00',
        time: '10 PM - 3 AM',
        capacity: 350,
        currentTickets: 273,
        status: 'ACTIVE',
        imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400',
        basePrice: 30,
        currentPrice: 42,
        rating: 4.7,
        reviewCount: 156,
        priceHistory: [
          { time: '6PM', price: 30 },
          { time: '7PM', price: 34 },
          { time: '8PM', price: 37 },
          { time: '9PM', price: 39 },
          { time: '10PM', price: 41 },
          { time: '12AM', price: 42 },
        ],
        tickets: [
          {
            id: '1',
            type: 'General Admission',
            currentPrice: 42,
            basePrice: 30,
            available: 77,
            sold: 273,
            total: 350,
            demand: 'High Demand',
            priceChange: 40,
          },
          {
            id: '2',
            type: 'VIP',
            currentPrice: 95,
            basePrice: 80,
            available: 12,
            sold: 28,
            total: 40,
            demand: 'Medium Demand',
            priceChange: 19,
          },
        ],
        host: {
          id: '6',
          firstName: 'Grid',
          lastName: 'Events',
          hostRating: 4.8,
          venueName: 'The Grid',
        },
      },
      '7': {
        id: '7',
        name: 'Cyber Rave',
        title: 'Cyber Rave',
        description: 'Futuristic techno meets cyberpunk aesthetics. Industrial beats, holographic displays, and a post-apocalyptic vibe that transports you to a digital dystopia.',
        theme: 'Futuristic techno meets cyberpunk aesthetics. Industrial beats, holographic displays, and a post-apocalyptic vibe that transports you to a digital dystopia.',
        venue: 'Neon Den',
        city: 'San Francisco',
        location: 'Downtown',
        date: 'Sat, Dec 21',
        startDate: '2024-12-21T23:00:00',
        endDate: '2024-12-22T04:00:00',
        time: '11 PM - 4 AM',
        capacity: 280,
        currentTickets: 185,
        status: 'ACTIVE',
        imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400',
        basePrice: 28,
        currentPrice: 35,
        rating: 4.6,
        reviewCount: 98,
        priceHistory: [
          { time: '6PM', price: 28 },
          { time: '7PM', price: 30 },
          { time: '8PM', price: 32 },
          { time: '9PM', price: 33 },
          { time: '10PM', price: 34 },
          { time: '12AM', price: 35 },
        ],
        tickets: [
          {
            id: '1',
            type: 'General Admission',
            currentPrice: 35,
            basePrice: 28,
            available: 95,
            sold: 185,
            total: 280,
            demand: 'Moderate',
            priceChange: 25,
          },
          {
            id: '2',
            type: 'VIP',
            currentPrice: 70,
            basePrice: 65,
            available: 8,
            sold: 12,
            total: 20,
            demand: 'Low',
            priceChange: 8,
          },
        ],
        host: {
          id: '7',
          firstName: 'Cyber',
          lastName: 'Collective',
          hostRating: 4.7,
          venueName: 'Neon Den',
        },
      },
      '8': {
        id: '8',
        name: 'Electric Euphoria',
        title: 'Electric Euphoria',
        description: 'Pure euphoric energy meets electronic perfection. Uplifting melodies, progressive house beats, and an atmosphere of pure joy and connection on the dance floor.',
        theme: 'Pure euphoric energy meets electronic perfection. Uplifting melodies, progressive house beats, and an atmosphere of pure joy and connection on the dance floor.',
        venue: 'The Warehouse SF',
        city: 'San Francisco',
        location: 'Downtown',
        date: 'Sun, Dec 22',
        startDate: '2024-12-22T21:00:00',
        endDate: '2024-12-23T02:00:00',
        time: '9 PM - 2 AM',
        capacity: 400,
        currentTickets: 328,
        status: 'ACTIVE',
        imageUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400',
        basePrice: 35,
        currentPrice: 48,
        rating: 4.8,
        reviewCount: 187,
        priceHistory: [
          { time: '6PM', price: 35 },
          { time: '7PM', price: 38 },
          { time: '8PM', price: 42 },
          { time: '9PM', price: 45 },
          { time: '10PM', price: 46 },
          { time: '12AM', price: 48 },
        ],
        tickets: [
          {
            id: '1',
            type: 'General Admission',
            currentPrice: 48,
            basePrice: 35,
            available: 72,
            sold: 328,
            total: 400,
            demand: 'High Demand',
            priceChange: 37,
          },
          {
            id: '2',
            type: 'VIP',
            currentPrice: 110,
            basePrice: 95,
            available: 15,
            sold: 35,
            total: 50,
            demand: 'Medium Demand',
            priceChange: 16,
          },
        ],
        host: {
          id: '8',
          firstName: 'Euphoria',
          lastName: 'Events',
          hostRating: 4.9,
          venueName: 'The Warehouse SF',
        },
      },
    }

    return partiesData[id] || null
  }

  const fetchParty = async () => {
    try {
      setLoading(true)
      
      // Try to fetch from API first
      try {
        const response = await fetch(`/api/parties/${partyId}`)
        if (response.ok) {
          const data = await response.json()
          const partyData = getPartyData(partyId)
          
          // Merge API data with mock data (use mock for missing fields)
          if (partyData) {
            setParty({
              ...partyData,
              ...data,
              name: data.title || data.name || partyData.name,
              theme: data.theme || data.description || partyData.theme,
            })
            setLoading(false)
            return
          }
        }
      } catch {
        // API failed, use mock data
      }
      
      // Use mock data for presentation
      const partyData = getPartyData(partyId)
      
      if (!partyData) {
        // Fallback to first party if ID not found
        const fallback = getPartyData('1')
        setParty(fallback)
      } else {
        setParty(partyData)
      }
    } catch (error) {
      console.error('Error fetching party:', error)
      // Use mock data on error
      const partyData = getPartyData(partyId) || getPartyData('1')
      setParty(partyData)
    } finally {
      setLoading(false)
    }
  }

  const toggleSubscription = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        toast.error('Please log in to subscribe')
        return
      }

      try {
        const response = await fetch('/api/subscriptions/toggle', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ party_id: partyId }),
        })

        if (response.ok) {
          setSubscribed(!subscribed)
          toast.success(subscribed ? 'Unsubscribed' : 'Subscribed to updates')
        }
      } catch {
        // For demo, just toggle locally
        setSubscribed(!subscribed)
        toast.success(subscribed ? 'Unsubscribed' : 'Subscribed to updates')
      }
    } catch (error) {
      toast.error('Failed to update subscription')
    }
  }

  const handleGetTicket = () => {
    const selectedTicket = party?.tickets.find((t) =>
      selectedTicketTab === 'GA' ? t.type === 'General Admission' : t.type === 'VIP'
    )
    
    if (!selectedTicket) {
      toast.error('Ticket type not available')
      return
    }
    
    if (selectedTicket.available === 0) {
      toast.info('This ticket is sold out. Join the waitlist!')
      return
    }
    
    setShowCheckout(true)
  }

  const handleJoinWaitlist = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        toast.error('Please log in to join the waitlist')
        router.push('/auth/login')
        return
      }

      const selectedTicket = party?.tickets.find((t) =>
        selectedTicketTab === 'GA' ? t.type === 'General Admission' : t.type === 'VIP'
      )

      if (!selectedTicket) {
        toast.error('Ticket type not available')
        return
      }

      // Prompt user for target price
      const targetPriceInput = prompt(
        `Enter the maximum amount you're willing to pay for ${selectedTicket.type}:\n\nCurrent price: $${selectedTicket.currentPrice}\nBase price: $${selectedTicket.basePrice}`,
        selectedTicket.currentPrice.toString()
      )

      if (!targetPriceInput) {
        return // User cancelled
      }

      const targetPrice = parseFloat(targetPriceInput)

      if (isNaN(targetPrice) || targetPrice <= 0) {
        toast.error('Please enter a valid price')
        return
      }

      // Call API to join waitlist
      const response = await fetch(`/api/parties/${partyId}/waitlist`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          targetPrice,
          ticketType: selectedTicket.type,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        toast.error(error.error || 'Failed to join waitlist')
        return
      }

      const data = await response.json()
      setWaitlistStatus({
        onWaitlist: true,
        position: data.position,
        targetPrice: data.targetPrice,
      })

      toast.success(
        `You've joined the waitlist! Your position: #${data.position}\nTarget price: $${data.targetPrice}`,
        { duration: 5000 }
      )
    } catch (error) {
      console.error('Error joining waitlist:', error)
      toast.error('Failed to join waitlist. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-amp-black flex items-center justify-center">
        <Typography variant="body" className="text-amp-text-tertiary">
          Loading party details...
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

  const gaTicket = party.tickets.find((t) => t.type === 'General Admission')
  const vipTicket = party.tickets.find((t) => t.type === 'VIP')
  const selectedTicket = selectedTicketTab === 'GA' ? gaTicket : vipTicket

  return (
    <div className="min-h-screen bg-amp-black pb-24 max-w-[430px] mx-auto">
      {/* Hero Image Section */}
      <div className="relative h-[280px] w-full">
        {party.imageUrl ? (
          <img
            src={party.imageUrl}
            alt={party.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full bg-gradient-primary" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-amp-black to-transparent" />
        
        {/* Header Elements */}
        <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-10">
          <button
            onClick={() => router.back()}
            className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center"
          >
            <ArrowLeft size={24} className="text-white" />
          </button>
          <button
            onClick={toggleSubscription}
            className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center"
          >
            <Bell
              size={24}
              className={subscribed ? 'text-amp-pink fill-amp-pink' : 'text-white'}
              style={subscribed ? { filter: 'drop-shadow(0 0 12px rgba(255, 46, 209, 0.6))' } : {}}
            />
          </button>
        </div>
      </div>

      {/* Content Section */}
      <div className="px-6 -mt-6 relative z-10">
        {/* Party Name */}
        <Typography variant="h1" className="text-[40px] mb-4 text-amp-text-primary text-center">
          {party.name}
        </Typography>

        {/* Theme/Description Box */}
        <div className="mb-4 p-4 rounded-amp-button bg-gradient-card border border-[rgba(123,43,255,0.2)]">
          <Typography variant="body" className="text-[14px] leading-[150%] text-amp-text-primary">
            {party.theme || party.description}
          </Typography>
        </div>

        {/* Rating Section */}
        <div className="flex items-center gap-2 mb-6">
          <Star size={16} className="text-amp-pink fill-amp-pink" />
          <Typography variant="price" className="text-[16px] text-amp-text-primary">
            {party.rating}
          </Typography>
          <Typography variant="label" className="text-[13px]">
            ({party.reviewCount} reviews)
          </Typography>
        </div>

        {/* Quick Info Grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="amp-card p-3 flex items-center gap-2">
            <MapPin size={16} className="text-amp-pink" />
            <Typography variant="label" className="text-[12px]">
              {party.location || party.city}
            </Typography>
          </div>
          <div className="amp-card p-3 flex items-center gap-2">
            <Clock size={16} className="text-amp-pink" />
            <Typography variant="label" className="text-[12px]">
              {party.time || '10 PM - 3 AM'}
            </Typography>
          </div>
          <div className="amp-card p-3 flex items-center gap-2">
            <Users size={16} className="text-amp-pink" />
            <Typography variant="label" className="text-[12px]">
              {party.capacity} Capacity
            </Typography>
          </div>
          <div className="amp-card p-3 flex items-center gap-2">
            <TrendingUp size={16} className="text-amp-pink" />
            <Typography variant="label" className="text-[12px]">
              High Demand
            </Typography>
          </div>
        </div>

        {/* Live Pricing Trend */}
        {party.priceHistory && party.priceHistory.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Typography variant="h3" className="text-[18px]">
                  Live Pricing Trend
                </Typography>
                <ArrowUp size={16} className="text-amp-pink" />
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-amp-pink" />
                <Typography variant="label" className="text-[12px]">
                  Live
                </Typography>
              </div>
            </div>
            <div className="amp-card p-4">
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={party.priceHistory}>
                  <XAxis
                    dataKey="time"
                    stroke="rgba(245, 245, 245, 0.5)"
                    style={{ fontSize: '11px' }}
                  />
                  <YAxis
                    stroke="rgba(245, 245, 245, 0.5)"
                    style={{ fontSize: '11px' }}
                    domain={[0, 36]}
                  />
                  <Line
                    type="monotone"
                    dataKey="price"
                    stroke="#FF2ED1"
                    strokeWidth={3}
                    dot={{ fill: '#FF2ED1', r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
              <Typography variant="body" className="text-[13px] text-amp-text-tertiary mt-2">
                Prices increase as demand grows
              </Typography>
            </div>
          </div>
        )}

        {/* Tickets Section */}
        <div className="mb-6">
          <Typography variant="h3" className="text-[18px] mb-4">
            Tickets • Dynamic Pricing
          </Typography>

          {/* Tab Selector */}
          <div className="flex gap-2 mb-4 bg-amp-card p-1 rounded-amp-button">
            <button
              onClick={() => setSelectedTicketTab('GA')}
              className={`flex-1 py-3 px-4 rounded-amp-button font-poppins font-semibold text-[16px] transition-all ${
                selectedTicketTab === 'GA'
                  ? 'bg-gradient-primary text-white'
                  : 'bg-transparent text-amp-text-label'
              }`}
            >
              General Admission
            </button>
            <button
              onClick={() => setSelectedTicketTab('VIP')}
              className={`flex-1 py-3 px-4 rounded-amp-button font-poppins font-semibold text-[16px] transition-all ${
                selectedTicketTab === 'VIP'
                  ? 'bg-gradient-primary text-white'
                  : 'bg-transparent text-amp-text-label'
              }`}
            >
              VIP
            </button>
          </div>

          {/* Ticket Details Card */}
          {selectedTicket && (
            <div className="amp-card p-5 rounded-amp-card">
              <div className="flex items-start justify-between mb-4">
                <Typography variant="h3" className="text-[20px]">
                  {selectedTicket.type}
                </Typography>
                <div className="text-right">
                  <Typography
                    variant="price"
                    className="text-[40px] text-amp-pink neon-glow-pink mb-1"
                  >
                    ${selectedTicket.currentPrice}
                  </Typography>
                  <Typography variant="body" className="text-[14px] text-amp-text-tertiary line-through">
                    ${selectedTicket.basePrice}
                  </Typography>
                </div>
              </div>

              {/* Demand Badges */}
              <div className="flex items-center gap-2 mb-4">
                <span className="px-3 py-1 rounded-full bg-amp-purple/20 border border-amp-purple/50">
                  <Typography variant="label" className="text-[11px] font-poppins font-semibold text-white">
                    {selectedTicket.demand}
                  </Typography>
                </span>
                {selectedTicket.priceChange && (
                  <span className="px-3 py-1 rounded-full bg-amp-pink/20 border border-amp-pink/50 flex items-center gap-1">
                    <ArrowUp size={12} className="text-amp-pink" />
                    <Typography variant="label" className="text-[11px] font-poppins font-semibold text-amp-pink">
                      +{selectedTicket.priceChange}%
                    </Typography>
                  </span>
                )}
              </div>

              {/* Availability */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <Typography variant="body" className="text-[14px] font-poppins font-semibold">
                    Availability
                  </Typography>
                  <Typography variant="price" className="text-[16px] text-amp-pink">
                    {selectedTicket.sold} / {selectedTicket.total} sold
                  </Typography>
                </div>
                <div className="h-2 bg-amp-border rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-primary"
                    style={{ width: `${(selectedTicket.sold / selectedTicket.total) * 100}%` }}
                  />
                </div>
              </div>

              {/* Action Button */}
              {selectedTicket.available === 0 ? (
                <NeonButton
                  variant="secondary"
                  size="lg"
                  fullWidth
                  onClick={handleJoinWaitlist}
                >
                  {waitlistStatus?.onWaitlist
                    ? `On Waitlist (#${waitlistStatus.position})`
                    : 'Join Waitlist'}
                </NeonButton>
              ) : (
                <NeonButton variant="primary" size="lg" fullWidth onClick={handleGetTicket}>
                  Get Ticket
                </NeonButton>
              )}

              {/* Waitlist Info */}
              {waitlistStatus?.onWaitlist && selectedTicket.available === 0 && (
                <div className="mt-3 p-3 rounded-lg bg-amp-purple/10 border border-amp-purple/30">
                  <Typography variant="label" className="text-[12px] text-amp-purple">
                    ✓ You're on the waitlist
                  </Typography>
                  <Typography variant="body" className="text-[11px] text-amp-text-tertiary mt-1">
                    Position: #{waitlistStatus.position} • Max price: ${waitlistStatus.targetPrice}
                  </Typography>
                </div>
              )}

              <Typography variant="label" className="text-[11px] mt-3 block text-center">
                • Price updates in real-time based on demand
              </Typography>
            </div>
          )}
        </div>

        {/* Host Information */}
        <div className="amp-card p-5 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <Typography variant="label" className="text-[12px] mb-1">
                Hosted by
              </Typography>
              <Typography variant="body" className="text-[16px] font-poppins font-semibold">
                {party.host.venueName || `${party.host.firstName} ${party.host.lastName}`}
              </Typography>
            </div>
            <div className="text-right">
              <Typography variant="label" className="text-[12px] mb-1">
                Conversion Rate
              </Typography>
              <div className="flex items-center gap-1">
                <Typography variant="price" className="text-[24px] text-amp-pink neon-glow-pink">
                  87%
                </Typography>
                <ArrowUp size={16} className="text-amp-pink" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <BottomNav />

      {/* Checkout Modal */}
      {showCheckout && selectedTicket && (
        <CheckoutModal
          isOpen={showCheckout}
          onClose={() => setShowCheckout(false)}
          party={{
            id: party.id,
            name: party.name,
            venue: party.venue,
            date: party.date || party.startDate,
          }}
          ticket={{
            id: selectedTicket.id,
            type: selectedTicket.type,
            price: selectedTicket.currentPrice,
          }}
        />
      )}
    </div>
  )
}
