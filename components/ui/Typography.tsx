'use client'

import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface TypographyProps {
  children: ReactNode
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'label' | 'price'
  className?: string
  as?: keyof JSX.IntrinsicElements
}

export function Typography({
  children,
  variant = 'body',
  className,
  as,
}: TypographyProps) {
  const variants = {
    h1: 'font-poppins font-extrabold text-[36px] leading-[110%] tracking-[-0.02em]',
    h2: 'font-poppins font-bold text-[28px] leading-[115%] tracking-[-0.01em]',
    h3: 'font-poppins font-bold text-[22px] leading-[120%]',
    body: 'font-urbanist font-medium text-[14px] leading-[150%]',
    label: 'font-inter font-medium text-[11px] text-amp-text-label',
    price: 'font-orbitron font-bold tracking-[-0.02em]',
  }

  const Component = as || (variant === 'h1' ? 'h1' : variant === 'h2' ? 'h2' : variant === 'h3' ? 'h3' : 'p')

  return (
    <Component className={cn(variants[variant], className)}>
      {children}
    </Component>
  )
}






