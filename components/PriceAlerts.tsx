'use client'

import { useState, useEffect } from 'react'
import { TicketType } from '@prisma/client'

interface PriceAlert {
  id: string
  partyId: string
  ticketType: TicketType
  targetPrice: number
  priceDirection: string
  notified: boolean
  party: {
    id: string
    title: string
    startDate: string
  }
}

interface Props {
  onClose: () => void
}

export default function PriceAlerts({ onClose }: Props) {
  const [alerts, setAlerts] = useState<PriceAlert[]>([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    partyId: '',
    ticketType: 'GA1' as TicketType,
    targetPrice: '',
    priceDirection: 'below' as 'below' | 'above',
  })

  useEffect(() => {
    fetchAlerts()
  }, [])

  const fetchAlerts = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/alerts', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      setAlerts(data)
    } catch (error) {
      console.error('Error fetching alerts:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/alerts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          partyId: formData.partyId,
          ticketType: formData.ticketType,
          targetPrice: parseFloat(formData.targetPrice),
          priceDirection: formData.priceDirection,
        }),
      })

      if (response.ok) {
        setShowForm(false)
        setFormData({
          partyId: '',
          ticketType: 'GA1',
          targetPrice: '',
          priceDirection: 'below',
        })
        fetchAlerts()
      }
    } catch (error) {
      console.error('Error creating alert:', error)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-primary-900">Price Alerts</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            {showForm ? 'Cancel' : 'New Alert'}
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
          >
            Close
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Party ID
              </label>
              <input
                type="text"
                value={formData.partyId}
                onChange={(e) => setFormData({ ...formData, partyId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ticket Type
              </label>
              <select
                value={formData.ticketType}
                onChange={(e) => setFormData({ ...formData, ticketType: e.target.value as TicketType })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="GA1">GA1</option>
                <option value="GA2">GA2</option>
                <option value="GA3">GA3</option>
                <option value="VIP">VIP</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Target Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.targetPrice}
                onChange={(e) => setFormData({ ...formData, targetPrice: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Direction
              </label>
              <select
                value={formData.priceDirection}
                onChange={(e) => setFormData({ ...formData, priceDirection: e.target.value as 'below' | 'above' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="below">Below</option>
                <option value="above">Above</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Create Alert
          </button>
        </form>
      )}

      <div className="space-y-4">
        {alerts.length === 0 ? (
          <p className="text-gray-600">No price alerts found</p>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 border rounded-lg ${
                alert.notified ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold">{alert.party.title}</p>
                  <p className="text-sm text-gray-600">
                    {alert.ticketType} - Alert when price goes {alert.priceDirection} ${alert.targetPrice.toFixed(2)}
                  </p>
                  {alert.notified && (
                    <p className="text-sm text-green-600">✓ Notified</p>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}









