'use client'

import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts'

interface Props {
  partyId: string
  onBack: () => void
}

interface AnalyticsData {
  analytics: Array<{
    date: string
    hour: number
    traffic: number
    impressions: number
    views: number
    conversions: number
    conversionRate: number
    avgPrice: number
    revenue: number
  }>
  pricingHistory: Array<{
    timestamp: string
    suggestedPrice: number
    actualPrice: number
    traffic: number
    conversionRate: number
  }>
  competitorAnalysis: Array<{
    date: string
    competitorTraffic: number
    competitorPrice: number
    suggestedAction: string
    suggestedPrice: number
    competitor: {
      title: string
    }
  }>
  summary: {
    totalRevenue: number
    totalConversions: number
    avgConversionRate: number
    totalTraffic: number
    currentTickets: number
    capacity: number
    conversionRate: number
  }
}

export default function AnalyticsDashboard({ partyId, onBack }: Props) {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
    // Refresh every 30 seconds
    const interval = setInterval(fetchAnalytics, 30000)
    return () => clearInterval(interval)
  }, [partyId])

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/analytics/${partyId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      setData(data)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Loading analytics...</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">No analytics data available</p>
      </div>
    )
  }

  // Prepare chart data
  const trafficData = data.analytics.map((a) => ({
    time: `${a.hour}:00`,
    traffic: a.traffic,
    conversions: a.conversions,
    revenue: a.revenue,
  }))

  const pricingData = data.pricingHistory.map((p) => ({
    time: new Date(p.timestamp).toLocaleTimeString(),
    suggested: p.suggestedPrice,
    actual: p.actualPrice,
  }))

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-primary-900">Analytics Dashboard</h2>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
        >
          Back to Parties
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Total Revenue</h3>
          <p className="text-2xl font-bold text-primary-600">${data.summary.totalRevenue.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Total Conversions</h3>
          <p className="text-2xl font-bold text-primary-600">{data.summary.totalConversions}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Conversion Rate</h3>
          <p className="text-2xl font-bold text-primary-600">{(data.summary.avgConversionRate * 100).toFixed(2)}%</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Total Traffic</h3>
          <p className="text-2xl font-bold text-primary-600">{data.summary.totalTraffic}</p>
        </div>
      </div>

      {/* Tickets Sold */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Tickets Sold</h3>
        <div className="flex items-center">
          <div className="flex-1">
            <div className="flex justify-between mb-2">
              <span className="text-sm text-gray-600">
                {data.summary.currentTickets} / {data.summary.capacity}
              </span>
              <span className="text-sm text-gray-600">
                {((data.summary.currentTickets / data.summary.capacity) * 100).toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="bg-primary-600 h-4 rounded-full"
                style={{ width: `${(data.summary.currentTickets / data.summary.capacity) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Traffic and Conversions Chart */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Traffic and Conversions</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={trafficData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="traffic" fill="#0ea5e9" name="Traffic" />
            <Bar dataKey="conversions" fill="#10b981" name="Conversions" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pricing History Chart */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Pricing History</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={pricingData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="suggested" stroke="#0ea5e9" name="Suggested Price" />
            <Line type="monotone" dataKey="actual" stroke="#10b981" name="Actual Price" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Competitor Analysis */}
      {data.competitorAnalysis.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Competitor Analysis</h3>
          <div className="space-y-4">
            {data.competitorAnalysis.map((analysis, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">{analysis.competitor.title}</p>
                    <p className="text-sm text-gray-600">
                      Traffic: {analysis.competitorTraffic} | Price: ${analysis.competitorPrice.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-primary-600">
                      Suggested: {analysis.suggestedAction}
                    </p>
                    <p className="text-sm text-gray-600">
                      ${analysis.suggestedPrice.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}









