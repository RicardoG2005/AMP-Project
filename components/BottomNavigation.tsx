'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface NavItem {
  name: string
  href: string
  icon: React.ReactNode
}

export default function BottomNavigation() {
  const pathname = usePathname()

  const navItems: NavItem[] = [
    {
      name: 'Discover',
      href: '/discover',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          />
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" fill="none" />
        </svg>
      ),
    },
    {
      name: 'Tickets',
      href: '/tickets',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="6" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="2" fill="none" />
          <path d="M8 6V4M16 6V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M8 12h8M8 16h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      name: 'Host',
      href: '/host',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M3 3v8h8V3H3zm0 10v8h8v-8H3zm10-10v8h8V3h-8zm0 10v8h8v-8h-8z"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          />
        </svg>
      ),
    },
    {
      name: 'Profile',
      href: '/profile',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="8" r="3" stroke="currentColor" strokeWidth="2" fill="none" />
          <path
            d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          />
        </svg>
      ),
    },
  ]

  const isActive = (href: string) => {
    if (href === '/discover') {
      return pathname === '/discover' || pathname === '/consumer' || pathname === '/'
    }
    return pathname?.startsWith(href)
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-dark-card border-t border-gray-800 z-50">
      <div className="flex justify-around items-center h-16 px-2">
        {navItems.map((item) => {
          const active = isActive(item.href)
          return (
            <Link
              key={item.name}
              href={item.href}
              className="flex flex-col items-center justify-center flex-1 h-full transition-colors"
            >
              <div
                className={`flex flex-col items-center justify-center px-3 py-1 rounded-lg transition-all ${
                  active ? 'bg-gradient-purple-pink' : ''
                }`}
              >
                <div className={active ? 'text-white' : 'text-gray-400'}>{item.icon}</div>
                <span className={`text-xs mt-1 ${active ? 'text-white font-medium' : 'text-gray-400'}`}>
                  {item.name}
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

