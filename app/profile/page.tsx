'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import BottomNavigation from '@/components/BottomNavigation'
import { formatDistanceToNow } from 'date-fns'

interface Notification {
  id: string
  type: string
  title: string
  message: string
  timestamp: string
  read: boolean
}

interface NotificationSettings {
  budgetAlerts: boolean
  vipAlerts: boolean
  competitorSurgeAlerts: boolean
  priceDropNotifications: boolean
  waitlistNotifications: boolean
}

export default function ProfilePage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'recent' | 'settings'>('recent')
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [settings, setSettings] = useState<NotificationSettings>({
    budgetAlerts: true,
    vipAlerts: true,
    competitorSurgeAlerts: false,
    priceDropNotifications: true,
    waitlistNotifications: true,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/auth/login')
      return
    }
    fetchNotifications()
  }, [router])

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/notifications', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (response.ok) {
        const data = await response.json()
        setNotifications(data)
      }
    } catch (error) {
      console.error('Error fetching notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleSetting = (key: keyof NotificationSettings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }))
    // In a real app, you'd save this to the backend
  }

  const formatTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp)
      const now = new Date()
      const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / 60000)

      if (diffInMinutes < 1) return 'Just now'
      if (diffInMinutes < 60) return `${diffInMinutes} min ago`
      if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hour${Math.floor(diffInMinutes / 60) > 1 ? 's' : ''} ago`
      return formatDistanceToNow(date, { addSuffix: true })
    } catch {
      return 'Recently'
    }
  }

  const notificationConfig = [
    {
      key: 'budgetAlerts' as const,
      title: 'Budget Alerts',
      description: 'Get notified when tickets hit your price range',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.67v-1.93c-1.71-.36-3.16-1.46-3.27-3.4h1.96c.1 1.05.82 1.87 2.32 1.87 1.78 0 2.37-1.19 2.37-1.98 0-.84-.56-1.81-2.94-2.4-2.25-.59-3.77-1.5-3.77-3.25 0-1.78 1.64-3.08 4.24-3.45V4h2.67v1.95c1.86.45 2.79 1.86 2.85 3.39H14.3c-.05-1.11-.64-1.87-2.22-1.87-1.5 0-2.4.68-2.4 1.64 0 .84.65 1.81 2.75 2.28 2.95.77 4.35 1.99 4.35 3.95-.01 1.83-1.53 3.38-4.52 3.86z"
            fill="currentColor"
          />
        </svg>
      ),
    },
    {
      key: 'vipAlerts' as const,
      title: 'VIP Alerts',
      description: 'Exclusive offers and early access to premium events',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
            fill="currentColor"
          />
        </svg>
      ),
    },
    {
      key: 'competitorSurgeAlerts' as const,
      title: 'Competitor Surge Alerts',
      description: 'Track pricing changes at nearby venues',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z"
            fill="currentColor"
          />
        </svg>
      ),
    },
    {
      key: 'priceDropNotifications' as const,
      title: 'Price Drop Notifications',
      description: 'Be first to know when prices decrease',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"
            fill="currentColor"
          />
        </svg>
      ),
    },
    {
      key: 'waitlistNotifications' as const,
      title: 'Waitlist Notifications',
      description: 'Get notified when you get off the waitlist',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"
            fill="currentColor"
          />
        </svg>
      ),
    },
  ]

  return (
    <div className="min-h-screen bg-dark-bg pb-20">
      {/* Header */}
      <header className="px-4 py-6">
        <h1 className="text-3xl font-bold text-white mb-4">Profile</h1>
        
        {/* Tabs */}
        <div className="flex gap-4 border-b border-gray-800">
          <button
            onClick={() => setActiveTab('recent')}
            className={`pb-2 px-2 font-semibold ${
              activeTab === 'recent'
                ? 'text-white border-b-2 border-pink-500'
                : 'text-gray-400'
            }`}
          >
            Recent
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`pb-2 px-2 font-semibold ${
              activeTab === 'settings'
                ? 'text-white border-b-2 border-pink-500'
                : 'text-gray-400'
            }`}
          >
            Settings
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="px-4">
        {activeTab === 'recent' ? (
          /* Recent Notifications */
          <div className="space-y-3">
            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-400">Loading notifications...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-400">No notifications yet</p>
              </div>
            ) : (
              notifications.map((notif, idx) => (
                <div
                  key={notif.id}
                  className={`rounded-xl p-4 ${
                    idx < 3
                      ? 'bg-gradient-to-br from-purple-900/30 to-pink-900/30 border border-purple-500/20'
                      : 'bg-dark-card'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-white font-bold text-lg">{notif.title}</h3>
                    <span className="text-gray-400 text-xs">{formatTime(notif.timestamp)}</span>
                  </div>
                  <p className="text-gray-300 text-sm">{notif.message}</p>
                </div>
              ))
            )}
          </div>
        ) : (
          /* Notification Settings */
          <div className="space-y-3">
            {notificationConfig.map((config) => (
              <div
                key={config.key}
                className="bg-dark-card rounded-xl p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-12 h-12 bg-primary-500/20 rounded-full flex items-center justify-center text-primary-400">
                    {config.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-semibold mb-1">{config.title}</h3>
                    <p className="text-gray-400 text-sm">{config.description}</p>
                  </div>
                </div>
                <button
                  onClick={() => toggleSetting(config.key)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings[config.key] ? 'bg-gradient-purple-pink' : 'bg-gray-700'
                  }`}
                >
                  <div
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      settings[config.key] ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      <BottomNavigation />
    </div>
  )
}







