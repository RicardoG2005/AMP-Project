'use client'

import { useState, useEffect } from 'react'
import { TicketType } from '@prisma/client'

interface BudgetSetting {
  id: string
  partyId: string | null
  ticketType: TicketType
  timeOfDay: number | null
  minPrice: number
  maxPrice: number
  active: boolean
  party?: {
    id: string
    title: string
  }
}

interface Props {
  onClose: () => void
}

export default function BudgetSettings({ onClose }: Props) {
  const [budgets, setBudgets] = useState<BudgetSetting[]>([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    partyId: '',
    ticketType: 'GA1' as TicketType,
    timeOfDay: '',
    minPrice: '',
    maxPrice: '',
  })

  useEffect(() => {
    fetchBudgets()
  }, [])

  const fetchBudgets = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/budget', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      setBudgets(data)
    } catch (error) {
      console.error('Error fetching budgets:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/budget', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          partyId: formData.partyId || undefined,
          ticketType: formData.ticketType,
          timeOfDay: formData.timeOfDay ? parseInt(formData.timeOfDay) : undefined,
          minPrice: parseFloat(formData.minPrice),
          maxPrice: parseFloat(formData.maxPrice),
        }),
      })

      if (response.ok) {
        setShowForm(false)
        setFormData({
          partyId: '',
          ticketType: 'GA1',
          timeOfDay: '',
          minPrice: '',
          maxPrice: '',
        })
        fetchBudgets()
      }
    } catch (error) {
      console.error('Error creating budget:', error)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const token = localStorage.getItem('token')
      await fetch(`/api/budget?id=${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      fetchBudgets()
    } catch (error) {
      console.error('Error deleting budget:', error)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-primary-900">Budget Settings</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            {showForm ? 'Cancel' : 'Add Budget'}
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
                Time of Day (0-23, optional)
              </label>
              <input
                type="number"
                min="0"
                max="23"
                value={formData.timeOfDay}
                onChange={(e) => setFormData({ ...formData, timeOfDay: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="All day"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Min Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.minPrice}
                onChange={(e) => setFormData({ ...formData, minPrice: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.maxPrice}
                onChange={(e) => setFormData({ ...formData, maxPrice: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Save Budget
          </button>
        </form>
      )}

      <div className="space-y-4">
        {budgets.length === 0 ? (
          <p className="text-gray-600">No budget settings found</p>
        ) : (
          budgets.map((budget) => (
            <div key={budget.id} className="p-4 border border-gray-200 rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold">
                    {budget.ticketType} - {budget.party?.title || 'All Parties'}
                  </p>
                  <p className="text-sm text-gray-600">
                    ${budget.minPrice.toFixed(2)} - ${budget.maxPrice.toFixed(2)}
                  </p>
                  {budget.timeOfDay !== null && (
                    <p className="text-sm text-gray-500">
                      Time: {budget.timeOfDay}:00
                    </p>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(budget.id)}
                  className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}









