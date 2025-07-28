import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';

interface PerformanceMetrics {
  route: string;
  method: string;
  responseTime: number;
  timestamp: Date;
  dbQueryCount?: number;
  memoryUsage?: NodeJS.MemoryUsage;
}

// Store metrics in memory (use Redis in production)
const metricsStore: PerformanceMetrics[] = [];
const MAX_METRICS_STORED = 1000;

// Track database queries
let queryCount = 0;

// Hook into Mongoose to count queries (only in development for debugging)
const originalQuery = mongoose.Query.prototype.exec;
let queryCountingEnabled = process.env.NODE_ENV !== 'production';

mongoose.Query.prototype.exec = function () {
  if (queryCountingEnabled) {
    queryCount++;
    // Log detailed query info for debugging
    if (process.env.NODE_ENV === 'development') {
      const collection = this.getQuery ? JSON.stringify(this.getQuery()) : 'unknown';
      const operation = (this as any).op || 'unknown';
      console.log(`🔍 DB Query #${queryCount}: ${operation} on ${this.model?.collection?.name || 'unknown'} - ${collection}`);
    }
  }
  return originalQuery.call(this);
};

export const performanceMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  const startQueryCount = queryCount;

  // Override res.end to capture metrics
  const originalEnd = res.end.bind(res);
  
  res.end = ((chunk?: any, encoding?: any, cb?: () => void) => {
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    const dbQueryCount = queryCount - startQueryCount;

    // Log slow queries (> 500ms)
    if (responseTime > 500) {
      console.warn(`🐌 Slow query detected: ${req.method} ${req.originalUrl} - ${responseTime}ms (${dbQueryCount} DB queries)`);
    }

    // Store metrics
    const metrics: PerformanceMetrics = {
      route: req.originalUrl,
      method: req.method,
      responseTime,
      timestamp: new Date(),
      dbQueryCount,
      memoryUsage: process.memoryUsage(),
    };

    // Add to store and maintain size limit
    metricsStore.push(metrics);
    if (metricsStore.length > MAX_METRICS_STORED) {
      metricsStore.shift();
    }

    // Call original end with proper arguments
    return originalEnd(chunk, encoding, cb);
  }) as typeof res.end;

  next();
};

export const getMetrics = () => {
  const now = Date.now();
  const oneHourAgo = now - 60 * 60 * 1000;

  const recentMetrics = metricsStore.filter(
    metric => metric.timestamp.getTime() > oneHourAgo
  );

  // Calculate averages
  const avgResponseTime = recentMetrics.length > 0
    ? recentMetrics.reduce((sum, metric) => sum + metric.responseTime, 0) / recentMetrics.length
    : 0;

  const avgDbQueries = recentMetrics.length > 0
    ? recentMetrics.reduce((sum, metric) => sum + (metric.dbQueryCount || 0), 0) / recentMetrics.length
    : 0;

  // Find slowest routes
  const routeStats = recentMetrics.reduce((acc, metric) => {
    const key = `${metric.method} ${metric.route}`;
    if (!acc[key]) {
      acc[key] = { count: 0, totalTime: 0, maxTime: 0, totalQueries: 0 };
    }
    acc[key].count++;
    acc[key].totalTime += metric.responseTime;
    acc[key].maxTime = Math.max(acc[key].maxTime, metric.responseTime);
    acc[key].totalQueries += metric.dbQueryCount || 0;
    return acc;
  }, {} as Record<string, { count: number; totalTime: number; maxTime: number; totalQueries: number }>);

  const slowestRoutes = Object.entries(routeStats)
    .map(([route, stats]) => ({
      route,
      avgTime: stats.totalTime / stats.count,
      maxTime: stats.maxTime,
      count: stats.count,
      avgQueries: stats.totalQueries / stats.count,
    }))
    .sort((a, b) => b.avgTime - a.avgTime)
    .slice(0, 10);

  return {
    totalRequests: recentMetrics.length,
    avgResponseTime: Math.round(avgResponseTime),
    avgDbQueries: Math.round(avgDbQueries * 10) / 10,
    slowestRoutes,
    memoryUsage: process.memoryUsage(),
    uptime: process.uptime(),
  };
};

export const resetMetrics = () => {
  metricsStore.length = 0;
  queryCount = 0;
};