import express from 'express';
import { getMetrics, resetMetrics } from '../middleware/performance';
import { getConnectionStatus } from '../config/database';
import mongoose from 'mongoose';

const router = express.Router();

// Get performance metrics
router.get('/performance', (req, res) => {
  try {
    const metrics = getMetrics();
    const dbStatus = getConnectionStatus();
    
    res.json({
      ...metrics,
      database: {
        status: dbStatus,
        connectionState: mongoose.connection.readyState,
        host: mongoose.connection.host,
        collections: mongoose.connection.db?.collections?.length || 0,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get metrics' });
  }
});

// Reset metrics (useful for tests)
router.post('/performance/reset', (req, res) => {
  try {
    resetMetrics();
    res.json({ message: 'Metrics reset successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reset metrics' });
  }
});

// Database health check
router.get('/health', async (req, res) => {
  try {
    // Test database connection
    const dbStatus = getConnectionStatus();
    
    // Simple query to test responsiveness
    const startTime = Date.now();
    await mongoose.connection.db?.admin().ping();
    const pingTime = Date.now() - startTime;
    
    // Get collection stats
    const db = mongoose.connection.db;
    let stats: Array<{ name: string; count: number | string }> = [];
    
    if (db) {
      try {
        const collections = await db.listCollections().toArray();
        stats = await Promise.all(
          collections.map(async (collectionInfo) => {
            try {
              const collection = db.collection(collectionInfo.name);
              const count = await collection.countDocuments();
              return { name: collectionInfo.name, count };
            } catch {
              return { name: collectionInfo.name, count: 'error' };
            }
          })
        );
      } catch {
        stats = [{ name: 'error', count: 'Unable to fetch collections' }];
      }
    }
    
    res.json({
      status: 'healthy',
      database: {
        status: dbStatus,
        pingTime: `${pingTime}ms`,
        collections: stats,
      },
      server: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        nodeVersion: process.version,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      error: 'Database connection failed',
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;