import { NextRequest, NextResponse } from 'next/server'

// Simple in-memory rate limiter (use Redis in production)
interface RateLimitStore {
  [key: string]: {
    count: number
    resetTime: number
  }
}

const store: RateLimitStore = {}
const CLEANUP_INTERVAL = 60 * 1000 // Clean up every minute

// Clean up expired entries
setInterval(() => {
  const now = Date.now()
  for (const key in store) {
    if (store[key].resetTime < now) {
      delete store[key]
    }
  }
}, CLEANUP_INTERVAL)

export interface RateLimitOptions {
  windowMs: number // Time window in milliseconds
  maxRequests: number // Maximum requests per window
  message?: string // Custom error message
}

/**
 * Rate limit middleware
 */
export function rateLimit(options: RateLimitOptions) {
  const { windowMs, maxRequests, message = 'Too many requests, please try again later.' } = options

  return (request: NextRequest): { allowed: boolean; response?: NextResponse } => {
    // Get identifier (IP address or user ID)
    const identifier = getIdentifier(request)

    const now = Date.now()
    const record = store[identifier]

    if (!record || record.resetTime < now) {
      // Create new record
      store[identifier] = {
        count: 1,
        resetTime: now + windowMs,
      }
      return { allowed: true }
    }

    if (record.count >= maxRequests) {
      // Rate limit exceeded
      const resetTime = new Date(record.resetTime).toISOString()
      return {
        allowed: false,
        response: NextResponse.json(
          {
            error: message,
            resetTime,
          },
          {
            status: 429,
            headers: {
              'X-RateLimit-Limit': maxRequests.toString(),
              'X-RateLimit-Remaining': '0',
              'X-RateLimit-Reset': resetTime,
              'Retry-After': Math.ceil((record.resetTime - now) / 1000).toString(),
            },
          }
        ),
      }
    }

    // Increment count
    record.count++
    return {
      allowed: true,
    }
  }
}

/**
 * Get identifier for rate limiting (IP address or user ID)
 */
function getIdentifier(request: NextRequest): string {
  // Try to get IP address
  const forwarded = request.headers.get('x-forwarded-for')
  const realIp = request.headers.get('x-real-ip')
  const ip = forwarded?.split(',')[0] || realIp || 'unknown'

  // Try to get user ID from auth token
  const authHeader = request.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) {
    try {
      const token = authHeader.substring(7)
      // Decode JWT to get user ID (without verification for rate limiting)
      const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString())
      if (payload.id) {
        return `user:${payload.id}`
      }
    } catch (error) {
      // Ignore errors, fall back to IP
    }
  }

  return `ip:${ip}`
}

/**
 * Common rate limit configurations
 */
export const rateLimits = {
  auth: rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5, // 5 requests per 15 minutes
    message: 'Too many login attempts. Please try again later.',
  }),
  api: rateLimit({
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 60, // 60 requests per minute
    message: 'API rate limit exceeded.',
  }),
  purchase: rateLimit({
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 10, // 10 purchases per minute
    message: 'Too many purchase attempts. Please try again later.',
  }),
  pricing: rateLimit({
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 100, // 100 pricing requests per minute
    message: 'Too many pricing requests.',
  }),
}









