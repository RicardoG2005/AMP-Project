'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Compass, BarChart3, Ticket, Bell } from 'lucide-react'
import { motion } from 'framer-motion'

interface NavItem {
  icon: typeof Compass
  label: string
  screen: string
  href: string
}

const navItems: NavItem[] = [
  { icon: Compass, label: 'Discover', screen: 'discover', href: '/discover' },
  { icon: BarChart3, label: 'Host', screen: 'host', href: '/host' },
  { icon: Ticket, label: 'Tickets', screen: 'wallet', href: '/tickets' },
  { icon: Bell, label: 'Alerts', screen: 'notifications', href: '/notifications' },
]

export default function BottomNav() {
  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href === '/discover') {
      return pathname === '/discover' || pathname === '/consumer' || pathname === '/'
    }
    return pathname?.startsWith(href)
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-20 bg-[rgba(10,10,10,0.95)] backdrop-blur-[10px] border-t border-amp-border z-50 max-w-[430px] mx-auto">
      <div className="flex justify-around items-center h-full px-2">
        {navItems.map((item) => {
          const active = isActive(item.href)
          const Icon = item.icon
          
          return (
            <Link
              key={item.screen}
              href={item.href}
              className="flex flex-col items-center justify-center flex-1 h-full"
            >
              <motion.div
                className="flex flex-col items-center justify-center gap-1"
                whileTap={{ scale: 0.95 }}
              >
                <Icon
                  size={24}
                  className={active ? 'text-amp-pink' : 'text-amp-text-label'}
                  style={
                    active
                      ? {
                          filter: 'drop-shadow(0 0 12px rgba(255, 46, 209, 0.6))',
                        }
                      : {}
                  }
                />
                <span
                  className={`text-[11px] font-inter ${
                    active ? 'text-amp-text-primary font-semibold' : 'text-amp-text-label'
                  }`}
                >
                  {item.label}
                </span>
              </motion.div>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}






