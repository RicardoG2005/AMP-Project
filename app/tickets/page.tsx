'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar, Clock, MapPin, CheckCircle, QrCode, Bell, X, Sun } from 'lucide-react'
import BottomNav from '@/components/ui/BottomNav'
import NeonButton from '@/components/ui/NeonButton'
import { Typography } from '@/components/ui/Typography'
import { toast } from 'sonner'

interface Ticket {
  id: string
  partyName: string
  ticketType: string
  venue: string
  date: string
  time: string
  location: string
  price: number
  status: 'active' | 'used' | 'waitlist'
  qrCode?: string
  ticketId?: string
}

interface WaitlistEntry {
  id: string
  partyName: string
  ticketType: string
  position: number
  totalWaitlist: number
  targetPrice: number
  venue: string
  date: string
  time: string
}

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
  const [showQR, setShowQR] = useState(false)

  useEffect(() => {
    fetchTickets()
  }, [])

  const fetchTickets = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      if (!token) {
        return
      }

      const response = await fetch('/api/tickets/my-tickets', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      // For presentation: Always use mock data to ensure consistent experience
      // In production, you would use the API response here
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Comprehensive mock data for presentation
        setTickets([
          {
            id: '1',
            partyName: 'Electric Dreams',
            ticketType: 'VIP',
            venue: 'The Warehouse SF',
            date: 'Fri, Dec 20',
            time: '10 PM - 3 AM',
            location: 'Downtown',
            price: 75,
            status: 'active',
            qrCode: 'AMP-2024-12345',
            ticketId: 'AMP-2024-12345',
          },
          {
            id: '2',
            partyName: 'Neon Nights',
            ticketType: 'General Admission',
            venue: 'Club Voltage',
            date: 'Sat, Dec 21',
            time: '11 PM - 4 AM',
            location: 'Midtown',
            price: 38,
            status: 'active',
            qrCode: 'AMP-2024-23456',
            ticketId: 'AMP-2024-23456',
          },
          {
            id: '3',
            partyName: 'Bass Temple',
            ticketType: 'General Admission',
            venue: 'Echo Lounge',
            date: 'Sat, Dec 21',
            time: '10 PM - 3 AM',
            location: 'Uptown',
            price: 32,
            status: 'active',
            qrCode: 'AMP-2024-34567',
            ticketId: 'AMP-2024-34567',
          },
          {
            id: '4',
            partyName: 'Synthwave Sunset',
            ticketType: 'VIP',
            venue: 'Retro Arcade',
            date: 'Sun, Dec 22',
            time: '8 PM - 1 AM',
            location: 'Downtown',
            price: 65,
            status: 'active',
            qrCode: 'AMP-2024-45678',
            ticketId: 'AMP-2024-45678',
          },
          {
            id: '5',
            partyName: 'Cyber Rave',
            ticketType: 'General Admission',
            venue: 'Neon Den',
            date: 'Sat, Dec 21',
            time: '11 PM - 4 AM',
            location: 'Downtown',
            price: 35,
            status: 'used',
            qrCode: 'AMP-2024-56789',
            ticketId: 'AMP-2024-56789',
          },
          {
            id: '6',
            partyName: 'Electric Euphoria',
            ticketType: 'General Admission',
            venue: 'The Warehouse SF',
            date: 'Sun, Dec 15',
            time: '9 PM - 2 AM',
            location: 'Downtown',
            price: 45,
            status: 'used',
            qrCode: 'AMP-2024-67890',
            ticketId: 'AMP-2024-67890',
          },
        ])
        setWaitlist([
          {
            id: '1',
            partyName: 'Midnight Pulse',
            ticketType: 'General Admission',
            position: 8,
            totalWaitlist: 50,
            targetPrice: 40,
            venue: 'The Underground',
            date: 'Fri, Dec 20',
            time: '9 PM - 2 AM',
          },
          {
            id: '2',
            partyName: 'Voltage Club',
            ticketType: 'VIP',
            position: 3,
            totalWaitlist: 25,
            targetPrice: 60,
            venue: 'The Grid',
            date: 'Fri, Dec 20',
            time: '10 PM - 3 AM',
          },
        ])
    } catch (error) {
      console.error('Error loading tickets:', error)
      // Fallback to empty arrays if something goes wrong
      setTickets([])
      setWaitlist([])
    } finally {
      setLoading(false)
    }
  }

  const activeTickets = tickets.filter((t) => t.status === 'active')
  const pastTickets = tickets.filter((t) => t.status === 'used')

  return (
    <div className="min-h-screen bg-amp-black pb-24 max-w-[430px] mx-auto">
      {/* Header */}
      <div className="px-6 pt-6 pb-4">
        <Typography variant="h1" className="mb-2">
          My Tickets
        </Typography>
        <Typography variant="label" className="text-[14px]">
          {activeTickets.length} upcoming events
        </Typography>
      </div>

      {/* Active Tickets */}
      {loading ? (
        <div className="px-6">
          <Typography variant="body" className="text-amp-text-tertiary text-center py-12">
            Loading tickets...
          </Typography>
        </div>
      ) : activeTickets.length === 0 && waitlist.length === 0 ? (
        <div className="px-6 text-center py-12">
          <QrCode size={64} className="text-amp-text-label opacity-30 mx-auto mb-4" />
          <Typography variant="body" className="text-amp-text-tertiary text-[14px] mb-4">
            No tickets yet
          </Typography>
          <NeonButton variant="primary" onClick={() => (window.location.href = '/discover')}>
            Browse Parties
          </NeonButton>
        </div>
      ) : (
        <div className="px-6 space-y-4">
          {activeTickets.map((ticket, index) => (
            <motion.div
              key={ticket.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="amp-card p-6 relative overflow-hidden"
              whileHover={{ scale: 1.02 }}
            >
              {/* Animated Top Border */}
              <motion.div
                className="absolute top-0 left-0 right-0 h-1 bg-gradient-primary"
                animate={{
                  background: [
                    'linear-gradient(90deg, #7B2BFF, #FF2ED1, #7B2BFF)',
                    'linear-gradient(90deg, #FF2ED1, #7B2BFF, #FF2ED1)',
                    'linear-gradient(90deg, #7B2BFF, #FF2ED1, #7B2BFF)',
                  ],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />

              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <Typography variant="h2" className="text-[22px] mb-1">
                    {ticket.partyName}
                  </Typography>
                  <Typography variant="body" className="text-amp-text-tertiary text-[14px]">
                    {ticket.venue}
                  </Typography>
                </div>
                <span className="px-3 py-1 rounded-full bg-gradient-primary/20 border border-[rgba(160,32,240,0.3)]">
                  <Typography variant="label" className="text-[11px] font-poppins font-semibold text-white">
                    {ticket.ticketType}
                  </Typography>
                </span>
              </div>

              {/* Event Details Grid */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-amp-pink" />
                  <Typography variant="label" className="text-[13px]">
                    {ticket.date}
                  </Typography>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-amp-pink" />
                  <Typography variant="label" className="text-[13px]">
                    {ticket.time}
                  </Typography>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-amp-pink" />
                  <Typography variant="label" className="text-[13px]">
                    {ticket.location}
                  </Typography>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-400" />
                  <Typography variant="label" className="text-[13px] text-green-400">
                    Active
                  </Typography>
                </div>
              </div>

              {/* Price Section */}
              <div className="border-t border-amp-border pt-4 mt-4 flex items-center justify-between">
                <div>
                  <Typography variant="label" className="text-[11px] mb-1">
                    Total Paid
                  </Typography>
                  <Typography
                    variant="price"
                    className="text-[36px] text-amp-text-primary neon-glow-purple"
                  >
                    ${ticket.price}
                  </Typography>
                </div>
                <NeonButton
                  variant="primary"
                  size="md"
                  icon={<QrCode size={18} />}
                  onClick={() => {
                    setSelectedTicket(ticket)
                    setShowQR(true)
                  }}
                >
                  Show QR
                </NeonButton>
              </div>
            </motion.div>
          ))}

          {/* Waitlist Section */}
          {waitlist.length > 0 && (
            <>
              <div className="flex items-center gap-2 mt-8 mb-4">
                <Bell size={20} className="text-amp-pink" />
                <Typography variant="h3" className="text-[18px]">
                  On Waitlist
                </Typography>
              </div>

              {waitlist.map((entry, index) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: (activeTickets.length + index) * 0.1 }}
                  className="amp-card p-5 bg-gradient-card border border-[rgba(255,46,209,0.3)] relative overflow-hidden"
                >
                  {/* Animated Pulse Border */}
                  <motion.div
                    className="absolute top-0 left-0 right-0 h-1 bg-gradient-primary"
                    animate={{
                      opacity: [0.5, 1, 0.5],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />

                  <div className="flex items-start justify-between mb-4">
                    <Typography variant="h2" className="text-[22px]">
                      {entry.partyName}
                    </Typography>
                    <span className="px-3 py-1 rounded-full bg-[rgba(255,46,209,0.2)] border border-[rgba(255,46,209,0.4)]">
                      <Bell size={12} className="inline text-amp-pink mr-1" />
                      <Typography variant="label" className="text-[11px] font-poppins font-semibold text-white">
                        Waitlist
                      </Typography>
                    </span>
                  </div>

                  {/* Position Info */}
                  <div className="amp-card p-3 mb-4">
                    <Typography variant="label" className="text-[12px] mb-1">
                      Your Position
                    </Typography>
                    <Typography
                      variant="price"
                      className="text-[32px] text-amp-text-primary neon-glow-purple"
                    >
                      #{entry.position}
                    </Typography>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 h-2 bg-amp-border rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-primary"
                          style={{ width: `${(entry.position / entry.totalWaitlist) * 100}%` }}
                        />
                      </div>
                      <Typography variant="price" className="text-[12px]">
                        {Math.round((entry.position / entry.totalWaitlist) * 100)}%
                      </Typography>
                    </div>
                  </div>

                  {/* Event Details */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-amp-pink" />
                      <Typography variant="label" className="text-[13px]">
                        {entry.date}
                      </Typography>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-amp-pink" />
                      <Typography variant="label" className="text-[13px]">
                        {entry.time}
                      </Typography>
                    </div>
                  </div>

                  {/* Target Price */}
                  <div className="flex items-center justify-between pt-4 border-t border-amp-border">
                    <div>
                      <Typography variant="label" className="text-[11px] mb-1">
                        Target Price
                      </Typography>
                      <Typography variant="price" className="text-[28px] text-amp-text-primary">
                        ≤ ${entry.targetPrice}
                      </Typography>
                    </div>
                    <NeonButton
                      variant="secondary"
                      size="sm"
                      onClick={() => toast.info('Leave waitlist feature coming soon')}
                    >
                      Leave Waitlist
                    </NeonButton>
                  </div>
                </motion.div>
              ))}
            </>
          )}

          {/* Past Events */}
          {pastTickets.length > 0 && (
            <>
              <div className="mt-8 mb-4">
                <Typography variant="h3" className="text-[18px] opacity-50">
                  Past Events
                </Typography>
              </div>
              {pastTickets.map((ticket) => (
                <div key={ticket.id} className="amp-card p-6 opacity-30 relative">
                  <div className="absolute top-4 right-4 w-20 h-20 border-2 border-amp-border rounded-full flex items-center justify-center transform rotate-12">
                    <Typography variant="label" className="text-[12px] font-poppins font-bold">
                      USED
                    </Typography>
                  </div>
                  <Typography variant="h2" className="text-[22px] mb-2">
                    {ticket.partyName}
                  </Typography>
                  <Typography variant="body" className="text-amp-text-tertiary text-[14px]">
                    {ticket.venue}
                  </Typography>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {/* QR Code Modal */}
      <AnimatePresence>
        {showQR && selectedTicket && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50"
              onClick={() => setShowQR(false)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-6 max-w-[430px] mx-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="amp-card p-8 w-full text-center">
                <button
                  onClick={() => setShowQR(false)}
                  className="absolute top-4 right-4 p-2 hover:bg-amp-card rounded-lg"
                >
                  <X size={24} className="text-amp-text-primary" />
                </button>

                <Typography variant="h2" className="mb-2">
                  {selectedTicket.partyName}
                </Typography>
                <Typography variant="body" className="text-amp-text-tertiary text-[14px] mb-6">
                  {selectedTicket.ticketType} · {selectedTicket.date}
                </Typography>

                {/* QR Code Placeholder */}
                <div className="w-[280px] h-[280px] mx-auto mb-6 bg-white p-4 rounded-lg border-4 border-amp-purple relative">
                  <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                    <QrCode size={200} className="text-gray-400" />
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-48 h-48 border-2 border-amp-pink" />
                  </div>
                </div>

                <Typography variant="price" className="text-[20px] mb-2 font-mono">
                  {selectedTicket.ticketId || 'AMP-2024-XXXXX'}
                </Typography>
                <Typography variant="label" className="text-[13px] mb-4">
                  Show this QR code at entry
                </Typography>

                <div className="flex items-center justify-center gap-2 text-amp-text-label text-[11px]">
                  <Sun size={14} />
                  <Typography variant="label" className="text-[11px]">
                    Screen brightness auto-increased
                  </Typography>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  )
}
