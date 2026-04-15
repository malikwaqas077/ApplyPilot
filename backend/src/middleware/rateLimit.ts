import { Request, Response, NextFunction } from 'express'

// Simple in-memory token-bucket-ish rate limiter.
// Not suitable for multi-process deployments, but sufficient to deter abuse
// on the public POST endpoints while the service runs as a single Railway dyno.

interface Bucket {
  count: number
  resetAt: number
}

const store = new Map<string, Bucket>()

export function rateLimit(opts: { windowMs: number; max: number; key?: string }) {
  const { windowMs, max, key: scope = 'global' } = opts

  return (req: Request, res: Response, next: NextFunction) => {
    const ip =
      (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() ||
      req.socket.remoteAddress ||
      'unknown'
    const bucketKey = `${scope}:${ip}`
    const now = Date.now()

    let bucket = store.get(bucketKey)
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs }
      store.set(bucketKey, bucket)
    }
    bucket.count += 1

    if (bucket.count > max) {
      const retryAfter = Math.ceil((bucket.resetAt - now) / 1000)
      res.setHeader('Retry-After', String(retryAfter))
      return res.status(429).json({
        ok: false,
        error: 'Too many requests',
        retryAfter
      })
    }
    return next()
  }
}

// Opportunistic cleanup to keep the map from growing unbounded.
setInterval(() => {
  const now = Date.now()
  for (const [k, v] of store.entries()) {
    if (v.resetAt <= now) store.delete(k)
  }
}, 10 * 60 * 1000).unref()
