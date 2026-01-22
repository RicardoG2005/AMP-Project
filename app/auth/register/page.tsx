'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
    role: 'CONSUMER' as 'CONSUMER' | 'HOST',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      // Check if response is JSON
      const contentType = response.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text()
        console.error('Non-JSON response:', text)
        throw new Error('Server error: Please check your database connection and ensure Prisma client is generated.')
      }

      const data = await response.json()

      if (!response.ok) {
        // Handle error - could be string, object, or array
        let errorMessage = 'Registration failed'
        if (typeof data.error === 'string') {
          errorMessage = data.error
        } else if (Array.isArray(data.error)) {
          errorMessage = data.error.map((e: any) => e.message || JSON.stringify(e)).join(', ')
        } else if (data.error && typeof data.error === 'object') {
          errorMessage = JSON.stringify(data.error)
        }
        throw new Error(errorMessage)
      }

      // Store token
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      // Redirect based on role
      if (data.user.role === 'HOST') {
        router.push('/host')
      } else {
        router.push('/discover')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-amp-black flex items-center justify-center px-6 py-8 max-w-[430px] mx-auto">
      <div className="amp-card rounded-amp-card shadow-lg p-8 w-full border border-amp-border">
        <h1 className="text-3xl font-poppins font-extrabold text-amp-text-primary mb-6 text-center">Register</h1>

        {error && (
          <div className="mb-4 p-4 bg-red-900/20 border border-red-500/50 text-red-400 rounded-amp-button">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-poppins font-semibold text-amp-text-secondary mb-2">
                First Name
              </label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-4 py-3 bg-amp-card border border-amp-border rounded-amp-input text-amp-text-primary font-urbanist text-[16px] focus:outline-none focus:border-amp-purple placeholder:text-amp-text-label"
                placeholder="John"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-poppins font-semibold text-amp-text-secondary mb-2">
                Last Name
              </label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-4 py-3 bg-amp-card border border-amp-border rounded-amp-input text-amp-text-primary font-urbanist text-[16px] focus:outline-none focus:border-amp-purple placeholder:text-amp-text-label"
                placeholder="Doe"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-poppins font-semibold text-amp-text-secondary mb-2">
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 bg-amp-card border border-amp-border rounded-amp-input text-amp-text-primary font-urbanist text-[16px] focus:outline-none focus:border-amp-purple placeholder:text-amp-text-label"
              placeholder="john@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-poppins font-semibold text-amp-text-secondary mb-2">
              Password
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 bg-amp-card border border-amp-border rounded-amp-input text-amp-text-primary font-urbanist text-[16px] focus:outline-none focus:border-amp-purple placeholder:text-amp-text-label"
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>

          <div>
            <label className="block text-sm font-poppins font-semibold text-amp-text-secondary mb-2">
              Phone (optional, for SMS alerts)
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-3 bg-amp-card border border-amp-border rounded-amp-input text-amp-text-primary font-urbanist text-[16px] focus:outline-none focus:border-amp-purple placeholder:text-amp-text-label"
              placeholder="(555) 123-4567"
            />
          </div>

          <div>
            <label className="block text-sm font-poppins font-semibold text-amp-text-secondary mb-2">
              Role
            </label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as 'CONSUMER' | 'HOST' })}
              className="w-full px-4 py-3 bg-amp-card border border-amp-border rounded-amp-input text-amp-text-primary font-urbanist text-[16px] focus:outline-none focus:border-amp-purple"
            >
              <option value="CONSUMER" className="bg-amp-card text-amp-text-primary">Consumer</option>
              <option value="HOST" className="bg-amp-card text-amp-text-primary">Host</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-3 bg-gradient-primary text-amp-text-primary rounded-amp-button hover:opacity-90 disabled:opacity-50 font-poppins font-semibold text-[16px] shadow-neon-purple"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <p className="mt-4 text-center text-amp-text-tertiary">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-amp-pink hover:text-amp-purple font-semibold">
            Login
          </Link>
        </p>
      </div>
    </div>
  )
}



