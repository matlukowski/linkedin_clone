import { cache } from './cache';
import User, { IUser } from '../models/Users';

// Cache user data for frequent lookups
export const getCachedUser = async (clerkId: string): Promise<IUser | null> => {
  const cacheKey = `user:${clerkId}`;
  
  // Try to get from cache first
  let user = cache.get(cacheKey);
  if (user) {
    return user;
  }

  // If not in cache, fetch from database
  user = await User.findOne({ clerkId }).lean();
  if (user) {
    // Cache for 10 minutes
    cache.set(cacheKey, user, 10 * 60 * 1000);
  }

  return user;
};

// Cache user ID lookups specifically
export const getCachedUserId = async (clerkId: string): Promise<string | null> => {
  const cacheKey = `userId:${clerkId}`;
  
  let userId = cache.get(cacheKey);
  if (userId) {
    return userId;
  }

  const user = await User.findOne({ clerkId }).select('_id').lean();
  if (user) {
    userId = user._id.toString();
    // Cache for 30 minutes (user IDs don't change)
    cache.set(cacheKey, userId, 30 * 60 * 1000);
  }

  return userId;
};

// Invalidate user cache when user data changes
export const invalidateUserCache = (clerkId: string) => {
  cache.delete(`user:${clerkId}`);
  cache.delete(`userId:${clerkId}`);
};