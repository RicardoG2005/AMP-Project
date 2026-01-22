import type { Metadata } from 'next'
import { Poppins, Orbitron, Urbanist, Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'sonner'

const poppins = Poppins({ 
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-poppins'
})

const orbitron = Orbitron({ 
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-orbitron'
})

const urbanist = Urbanist({ 
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-urbanist'
})

const inter = Inter({ 
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-inter'
})

export const metadata: Metadata = {
  title: 'AMP - Discover. Host. Vibe.',
  description: 'Mobile-first nightlife platform with dynamic surge pricing',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&family=Orbitron:wght@600;700&family=Urbanist:wght@500&family=Inter:wght@500&display=swap" rel="stylesheet" />
      </head>
      <body className={`${poppins.variable} ${orbitron.variable} ${urbanist.variable} ${inter.variable}`}>
        {children}
        <Toaster 
          position="top-center"
          toastOptions={{
            style: {
              background: '#0A0A0A',
              border: '1px solid rgba(123, 43, 255, 0.3)',
              color: '#FFFFFF',
            },
          }}
        />
      </body>
    </html>
  )
}

