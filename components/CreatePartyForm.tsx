'use client'

import { useState, useEffect } from 'react'

interface Props {
  onSuccess: () => void
}

interface PriceSuggestion {
  suggestedBasePrice: number
  minPrice: number
  maxPrice: number
  confidence: number
  reasoning: string[]
}

export default function CreatePartyForm({ onSuccess }: Props) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    venue: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    startDate: '',
    endDate: '',
    capacity: '',
    imageUrl: '',
  })
  const [priceSuggestion, setPriceSuggestion] = useState<PriceSuggestion | null>(null)
  const [loadingSuggestion, setLoadingSuggestion] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Fetch AI price suggestion when venue, city, capacity, or startDate changes
  useEffect(() => {
    const fetchPriceSuggestion = async () => {
      if (formData.venue && formData.city && formData.capacity && formData.startDate) {
        setLoadingSuggestion(true)
        try {
          const response = await fetch('/api/parties/suggest-price', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              venue: formData.venue,
              city: formData.city,
              capacity: parseInt(formData.capacity) || 100,
              startDate: formData.startDate,
            }),
          })
          if (response.ok) {
            const data = await response.json()
            setPriceSuggestion(data)
          }
        } catch (err) {
          console.error('Error fetching price suggestion:', err)
        } finally {
          setLoadingSuggestion(false)
        }
      }
    }

    // Debounce the API call
    const timeoutId = setTimeout(fetchPriceSuggestion, 500)
    return () => clearTimeout(timeoutId)
  }, [formData.venue, formData.city, formData.capacity, formData.startDate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/parties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          capacity: parseInt(formData.capacity),
          basePrice: priceSuggestion?.suggestedBasePrice || 25,
          minPrice: priceSuggestion?.minPrice || 15,
          maxPrice: priceSuggestion?.maxPrice || 50,
          imageUrl: formData.imageUrl || undefined,
          startDate: new Date(formData.startDate).toISOString(),
          endDate: new Date(formData.endDate).toISOString(),
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to create party')
      }

      onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-dark-card rounded-xl shadow-lg p-6 border border-gray-800">
      <h2 className="text-2xl font-bold text-white mb-6">Create New Party</h2>

      {error && (
        <div className="mb-4 p-4 bg-red-900/20 border border-red-500/50 text-red-400 rounded-lg">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 bg-dark-bg border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Venue *
            </label>
            <input
              type="text"
              value={formData.venue}
              onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
              className="w-full px-3 py-2 bg-dark-bg border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Description *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 bg-dark-bg border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            rows={3}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Address *
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 bg-dark-bg border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              City *
            </label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              className="w-full px-3 py-2 bg-dark-bg border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              State *
            </label>
            <input
              type="text"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              className="w-full px-3 py-2 bg-dark-bg border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Zip Code *
            </label>
            <input
              type="text"
              value={formData.zipCode}
              onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
              className="w-full px-3 py-2 bg-dark-bg border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Start Date & Time *
            </label>
            <input
              type="datetime-local"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              className="w-full px-3 py-2 bg-dark-bg border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              End Date & Time *
            </label>
            <input
              type="datetime-local"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              className="w-full px-3 py-2 bg-dark-bg border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Capacity *
            </label>
            <input
              type="number"
              min="1"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
              className="w-full px-3 py-2 bg-dark-bg border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Image URL
            </label>
            <input
              type="url"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              className="w-full px-3 py-2 bg-dark-bg border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* AI Price Suggestion */}
        {formData.venue && formData.city && formData.capacity && formData.startDate && (
          <div className="bg-gradient-to-br from-purple-900/20 to-pink-900/20 border border-purple-500/30 rounded-xl p-4 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-purple-400">
                <path
                  d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <h3 className="text-lg font-bold text-white">AI Price Suggestion</h3>
              {loadingSuggestion && (
                <span className="text-sm text-gray-400">Calculating...</span>
              )}
          </div>
            {priceSuggestion && !loadingSuggestion && (
              <div className="space-y-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-white">
                    ${priceSuggestion.suggestedBasePrice}
                  </span>
                  <span className="text-sm text-gray-400">suggested base price</span>
                  <span className="ml-auto px-2 py-1 bg-purple-500/20 text-purple-300 rounded text-xs">
                    {Math.round(priceSuggestion.confidence * 100)}% confidence
                  </span>
          </div>
                <div className="text-sm text-gray-300">
                  Range: ${priceSuggestion.minPrice} - ${priceSuggestion.maxPrice}
          </div>
                {priceSuggestion.reasoning.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-purple-500/20">
                    <p className="text-xs font-semibold text-gray-400 mb-1">Reasoning:</p>
                    <ul className="text-xs text-gray-300 space-y-1">
                      {priceSuggestion.reasoning.map((reason, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-purple-400">•</span>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
        </div>
                )}
                <p className="text-xs text-gray-400 mt-2">
                  💡 Prices will adjust automatically based on demand (with your approval)
                </p>
          </div>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-2 bg-gradient-purple-pink text-white rounded-lg hover:opacity-90 disabled:bg-gray-700 disabled:opacity-50 font-semibold"
        >
          {loading ? 'Creating...' : 'Create Party'}
        </button>
      </form>
    </div>
  )
}

