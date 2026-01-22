'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token')
    if (token) {
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      if (user.role === 'HOST') {
        router.push('/host')
      } else {
        router.push('/discover')
      }
    } else {
      // Redirect to onboarding if not logged in
      router.push('/onboarding')
    }
  }, [router])

  // Show loading state while redirecting
  return (
    <div className="min-h-screen bg-amp-black flex items-center justify-center">
      <div className="text-amp-text-primary">Loading...</div>
    </div>
  )
}
