'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Login failed')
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
    <div className="min-h-screen bg-amp-black flex items-center justify-center px-6 max-w-[430px] mx-auto">
      <div className="amp-card rounded-amp-card shadow-lg p-8 w-full border border-amp-border">
        <h1 className="text-3xl font-poppins font-extrabold text-amp-text-primary mb-6 text-center">Login</h1>

        {error && (
          <div className="mb-4 p-4 bg-red-900/20 border border-red-500/50 text-red-400 rounded-amp-button">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-3 bg-gradient-primary text-amp-text-primary rounded-amp-button hover:opacity-90 disabled:opacity-50 font-poppins font-semibold text-[16px] shadow-neon-purple"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="mt-4 text-center text-amp-text-tertiary">
          Don&apos;t have an account?{' '}
          <Link href="/auth/register" className="text-amp-pink hover:text-amp-purple font-semibold">
            Register
          </Link>
        </p>
      </div>
    </div>
  )
}



