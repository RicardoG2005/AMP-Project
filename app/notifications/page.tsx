'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Bell, TrendingDown, Users, Ticket, Megaphone, DollarSign, CheckCircle } from 'lucide-react'
import BottomNav from '@/components/ui/BottomNav'
import NeonButton from '@/components/ui/NeonButton'
import { Typography } from '@/components/ui/Typography'
import { toast } from 'sonner'

interface Notification {
  id: string
  type: 'price_drop' | 'waitlist' | 'event' | 'blast' | 'price_increase' | 'subscription'
  title: string
  message: string
  partyId?: string
  read: boolean
  createdAt: string
  actionUrl?: string
}

const filterTabs = ['All', 'Price Drops', 'Waitlist', 'Events', 'Blasts']

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [activeFilter, setActiveFilter] = useState('All')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      if (!token) {
        return
      }

      const response = await fetch('/api/notifications', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setNotifications(data)
      } else {
        // Mock data for development
        setNotifications([
          {
            id: '1',
            type: 'price_drop',
            title: 'Price Drop Alert',
            message: 'Electric Dreams GA tickets dropped to $40 (was $52)',
            partyId: '1',
            read: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: '2',
            type: 'waitlist',
            title: 'Spot Available!',
            message: 'A spot opened up for Midnight Pulse - VIP tier',
            partyId: '2',
            read: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: '3',
            type: 'event',
            title: 'Event Tomorrow',
            message: 'Electric Dreams starts at 10 PM tomorrow',
            partyId: '1',
            read: true,
            createdAt: new Date().toISOString(),
          },
        ])
      }
    } catch (error) {
      console.error('Error fetching notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id: string) => {
    try {
      const token = localStorage.getItem('token')
      await fetch(`/api/notifications/${id}/read`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      )
    } catch (error) {
      console.error('Error marking as read:', error)
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'price_drop':
        return <TrendingDown size={40} className="text-green-400" />
      case 'waitlist':
        return <Users size={40} className="text-amp-pink" />
      case 'event':
        return <Ticket size={40} className="text-amp-purple" />
      case 'blast':
        return <Megaphone size={40} className="text-amp-purple" />
      case 'price_increase':
        return <TrendingDown size={40} className="text-red-400" />
      case 'subscription':
        return <Bell size={40} className="text-amp-pink" />
      default:
        return <Bell size={40} className="text-amp-purple" />
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'price_drop':
        return 'from-green-500/20 to-green-600/20'
      case 'waitlist':
        return 'from-amp-pink/20 to-amp-purple/20'
      case 'event':
        return 'from-amp-purple/20 to-amp-pink/20'
      case 'blast':
        return 'from-amp-purple/20 to-amp-pink/20'
      default:
        return 'from-amp-purple/20 to-amp-pink/20'
    }
  }

  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === 'All') return true
    if (activeFilter === 'Price Drops') return n.type === 'price_drop' || n.type === 'price_increase'
    if (activeFilter === 'Waitlist') return n.type === 'waitlist'
    if (activeFilter === 'Events') return n.type === 'event'
    if (activeFilter === 'Blasts') return n.type === 'blast'
    return true
  })

  return (
    <div className="min-h-screen bg-amp-black pb-24 max-w-[430px] mx-auto">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 flex items-center justify-between">
        <Typography variant="h1">Notifications</Typography>
        <button
          onClick={() => toast.info('Mark all as read feature coming soon')}
          className="text-amp-purple font-urbanist text-[14px] hover:text-amp-pink"
        >
          Mark all read
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="px-6 mb-4 overflow-x-auto scrollbar-hide">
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

      {/* Notifications List */}
      <div className="px-6">
        {loading ? (
          <Typography variant="body" className="text-amp-text-tertiary text-center py-12">
            Loading notifications...
          </Typography>
        ) : filteredNotifications.length === 0 ? (
          <div className="text-center py-12">
            <Bell size={64} className="text-amp-text-label opacity-30 mx-auto mb-4" />
            <Typography variant="h3" className="text-[18px] mb-2">
              No notifications yet
            </Typography>
            <Typography variant="body" className="text-amp-text-tertiary text-[14px]">
              We&apos;ll notify you about price drops and events
            </Typography>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotifications.map((notification, index) => (
              <motion.div
                key={notification.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => !notification.read && markAsRead(notification.id)}
                className={`amp-card p-4 relative ${
                  notification.read ? 'bg-[rgba(255,255,255,0.02)]' : 'bg-amp-card'
                } ${!notification.read ? 'border-l-4 border-amp-purple' : ''}`}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div
                    className={`w-10 h-10 rounded-full bg-gradient-to-br ${getNotificationColor(
                      notification.type
                    )} flex items-center justify-center flex-shrink-0`}
                  >
                    {getNotificationIcon(notification.type)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <Typography variant="h3" className="text-[16px]">
                        {notification.title}
                      </Typography>
                      <Typography variant="label" className="text-[11px] whitespace-nowrap">
                        {new Date(notification.createdAt).toLocaleDateString()}
                      </Typography>
                    </div>
                    <Typography variant="body" className="text-amp-text-tertiary text-[14px] mb-3">
                      {notification.message}
                    </Typography>

                    {/* Action Button */}
                    {notification.actionUrl && (
                      <NeonButton
                        variant="primary"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          if (notification.partyId) {
                            window.location.href = `/parties/${notification.partyId}`
                          }
                        }}
                      >
                        {notification.type === 'price_drop' || notification.type === 'price_increase'
                          ? 'Get Ticket'
                          : notification.type === 'waitlist'
                          ? 'Claim Spot'
                          : notification.type === 'event'
                          ? 'View Ticket'
                          : 'View Offer'}
                      </NeonButton>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}






