'use client'

'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface NeonButtonProps {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
  disabled?: boolean
  icon?: ReactNode
  type?: 'button' | 'submit' | 'reset'
  className?: string
}

export default function NeonButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  icon,
  type = 'button',
  className,
}: NeonButtonProps) {
  const baseStyles = 'font-poppins font-semibold rounded-amp-button transition-all duration-300 flex items-center justify-center gap-2 relative overflow-hidden'
  
  const variantStyles = {
    primary: 'bg-gradient-primary text-white shadow-neon-purple hover:shadow-neon-purple-lg',
    secondary: 'bg-transparent border-2 border-amp-purple text-amp-purple hover:bg-[rgba(123,43,255,0.1)]',
    ghost: 'bg-transparent text-amp-text-secondary hover:bg-amp-card',
  }
  
  const sizeStyles = {
    sm: 'h-10 px-5 text-sm',
    md: 'h-12 px-6 text-base',
    lg: 'h-14 px-7 text-base',
  }
  
  const disabledStyles = disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
  const widthStyles = fullWidth ? 'w-full' : ''
  
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        disabledStyles,
        widthStyles,
        className
      )}
      whileHover={!disabled ? { scale: 1.02 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
    >
      {icon && <span>{icon}</span>}
      {children}
    </motion.button>
  )
}

