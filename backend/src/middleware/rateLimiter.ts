import { Request, Response, NextFunction } from 'express';

// Simple in-memory rate limiter
const requestCounts = new Map<string, { count: number; resetTime: number }>();

export const createRateLimiter = (maxRequests: number, windowMs: number) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip}-${req.originalUrl}`;
    const now = Date.now();
    
    // Get or create request count for this key
    let requestData = requestCounts.get(key);
    
    if (!requestData || now > requestData.resetTime) {
      // Reset window
      requestData = {
        count: 1,
        resetTime: now + windowMs
      };
      requestCounts.set(key, requestData);
      return next();
    }
    
    if (requestData.count >= maxRequests) {
      // Log only first few times to avoid spam
      if (requestData.count <= maxRequests + 2) {
        console.warn(`🚨 Rate limit exceeded for ${key} - ${requestData.count} requests (silencing further logs)`);
      }
      return res.status(429).json({
        error: 'Too many requests',
        retryAfter: Math.ceil((requestData.resetTime - now) / 1000)
      });
    }
    
    requestData.count++;
    next();
  };
};

// Clean up old entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, data] of requestCounts.entries()) {
    if (now > data.resetTime) {
      requestCounts.delete(key);
    }
  }
}, 60000); // Clean every minute