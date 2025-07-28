import express from 'express';
import ProfileView from '../models/ProfileView';
import User from '../models/Users';
import { requireAuth } from '../middleware/auth';

const router = express.Router();

// Record a profile view
router.post('/', requireAuth, async (req, res) => {
  try {
    const { profileOwnerId } = req.body;
    const viewerId = req.userId;

    if (!profileOwnerId || typeof profileOwnerId !== 'string') {
      return res.status(400).json({ error: 'Valid profile owner ID is required' });
    }

    if (!viewerId) {
      return res.status(401).json({ error: 'Viewer ID is required' });
    }

    // Don't record self-views
    if (viewerId === profileOwnerId) {
      return res.json({ message: 'Self-view not recorded' });
    }

    // Validate that both users exist
    const [viewer, profileOwner] = await Promise.all([
      User.findOne({ clerkId: viewerId }).select('_id').lean(),
      User.findOne({ clerkId: profileOwnerId }).select('_id').lean()
    ]);

    if (!viewer) {
      return res.status(404).json({ error: 'Viewer not found' });
    }

    if (!profileOwner) {
      return res.status(404).json({ error: 'Profile owner not found' });
    }

    // Use upsert to update existing view or create new one
    const profileView = await ProfileView.findOneAndUpdate(
      { viewerId, profileOwnerId },
      { 
        viewerId, 
        profileOwnerId, 
        viewedAt: new Date() 
      },
      { 
        upsert: true, 
        new: true, 
        setDefaultsOnInsert: true 
      }
    );

    res.json({ 
      message: 'Profile view recorded',
      profileView: {
        id: profileView._id,
        viewerId: profileView.viewerId,
        profileOwnerId: profileView.profileOwnerId,
        viewedAt: profileView.viewedAt
      }
    });
  } catch (error: any) {
    console.error('Error recording profile view:', error);
    
    // Handle duplicate key error more gracefully
    if (error?.code === 11000) {
      return res.json({ message: 'Profile view already recorded' });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get profile views count for a user
router.get('/count/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Validate that the user exists
    const userExists = await User.findOne({ clerkId: userId }).select('_id').lean();
    if (!userExists) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Count unique viewers (exclude self-views)
    const viewCount = await ProfileView.countDocuments({
      profileOwnerId: userId,
      viewerId: { $ne: userId }
    });

    res.json({ 
      userId,
      viewCount,
      message: `Profile has been viewed by ${viewCount} unique users`
    });
  } catch (error: any) {
    console.error('Error getting profile view count:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get recent profile viewers for a user
router.get('/recent/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Validate limit parameter
    if (isNaN(limit) || limit < 1) {
      return res.status(400).json({ error: 'Invalid limit parameter' });
    }

    // Validate that the user exists
    const userExists = await User.findOne({ clerkId: userId }).select('_id').lean();
    if (!userExists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const recentViews = await ProfileView.find({
      profileOwnerId: userId,
      viewerId: { $ne: userId }
    })
    .sort({ viewedAt: -1 })
    .limit(limit)
    .lean();

    // Early return if no views
    if (recentViews.length === 0) {
      return res.json({
        userId,
        totalViews: 0,
        recentViewers: []
      });
    }

    // Get viewer details
    const viewerIds = recentViews.map(view => view.viewerId).filter(Boolean);
    
    if (viewerIds.length === 0) {
      return res.json({
        userId,
        totalViews: 0,
        recentViewers: []
      });
    }

    const viewers = await User.find({ 
      clerkId: { $in: viewerIds } 
    }).select('clerkId firstName lastName imageUrl role').lean();

    // Type the viewers properly
    interface ViewerType {
      clerkId: string;
      firstName?: string;
      lastName?: string;
      imageUrl?: string;
      role?: string;
    }

    const viewersMap = new Map(viewers.map((viewer: ViewerType) => [viewer.clerkId, viewer]));

    const recentViewersWithDetails = recentViews.map(view => {
      const viewer = viewersMap.get(view.viewerId);
      return {
        viewedAt: view.viewedAt,
        viewer: viewer ? {
          id: viewer.clerkId,
          name: `${viewer.firstName || ''} ${viewer.lastName || ''}`.trim() || 'Unknown User',
          avatar: viewer.imageUrl || null,
          title: viewer.role || null,
        } : {
          id: view.viewerId,
          name: 'Unknown User',
          avatar: null,
          title: null,
        }
      };
    }).filter(viewerDetail => viewerDetail.viewer !== null);

    // Get total view count (more accurate than just recent views length)
    const totalViewCount = await ProfileView.countDocuments({
      profileOwnerId: userId,
      viewerId: { $ne: userId }
    });

    res.json({
      userId,
      totalViews: totalViewCount,
      recentViewers: recentViewersWithDetails
    });
  } catch (error: any) {
    console.error('Error getting recent profile viewers:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;