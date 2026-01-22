'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import PartyCard from '@/components/PartyCard'
import BudgetSettings from '@/components/BudgetSettings'
import PriceAlerts from '@/components/PriceAlerts'

interface Party {
  id: string
  title: string
  description: string
  venue: string
  city: string
  state: string
  startDate: string
  endDate: string
  basePrice: number
  minPrice: number
  maxPrice: number
  imageUrl?: string
  status: string
  tickets: Array<{
    id: string
    type: string
    currentPrice: number
    available: number
  }>
  host: {
    firstName: string
    lastName: string
    hostRating: number | null
  }
}

export default function ConsumerPage() {
  const [parties, setParties] = useState<Party[]>([])
  const [loading, setLoading] = useState(true)
  const [city, setCity] = useState('')
  const [showBudgetSettings, setShowBudgetSettings] = useState(false)
  const [showAlerts, setShowAlerts] = useState(false)

  useEffect(() => {
    fetchParties()
  }, [city])

  const fetchParties = async () => {
    try {
      setLoading(true)
      const url = city ? `/api/parties?city=${encodeURIComponent(city)}&status=ACTIVE` : '/api/parties?status=ACTIVE'
      const response = await fetch(url)
      const data = await response.json()
      setParties(data)
    } catch (error) {
      console.error('Error fetching parties:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100">
      <nav className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <Link href="/" className="text-2xl font-bold text-primary-600">
              Party Platform
            </Link>
            <div className="flex gap-4">
              <button
                onClick={() => setShowBudgetSettings(!showBudgetSettings)}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Budget Settings
              </button>
              <button
                onClick={() => setShowAlerts(!showAlerts)}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Price Alerts
              </button>
              <Link
                href="/auth/login"
                className="px-4 py-2 text-primary-600 hover:text-primary-700"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-primary-900 mb-4">
            Browse Parties
          </h1>
          <div className="flex gap-4 items-center">
            <input
              type="text"
              placeholder="Search by city..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button
              onClick={fetchParties}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Search
            </button>
          </div>
        </div>

        {showBudgetSettings && (
          <div className="mb-8">
            <BudgetSettings onClose={() => setShowBudgetSettings(false)} />
          </div>
        )}

        {showAlerts && (
          <div className="mb-8">
            <PriceAlerts onClose={() => setShowAlerts(false)} />
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading parties...</p>
          </div>
        ) : parties.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No parties found</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {parties.map((party) => (
              <PartyCard key={party.id} party={party} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}









