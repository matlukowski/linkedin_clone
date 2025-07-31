import { cache } from './cache';
import User, { IUser } from '../models/Users';

// Cache user data for frequent lookups - OPTIMIZED
export const getCachedUser = async (clerkId: string): Promise<IUser | null> => {
  const cacheKey = `user:${clerkId}`;
  
  // Try to get from cache first
  let user = cache.get(cacheKey);
  if (user) {
    return user;
  }

  // If not in cache, fetch from database with specific fields only
  user = await User.findOne({ clerkId })
    .select('_id clerkId firstName lastName email imageUrl role createdAt updatedAt')
    .lean();
    
  if (user) {
    // Cache for 15 minutes (longer cache for user data)
    cache.set(cacheKey, user, 15 * 60 * 1000);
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

// BATCH OPERATIONS for better performance
export const getCachedUsersBatch = async (clerkIds: string[]): Promise<{ [key: string]: IUser }> => {
  const result: { [key: string]: IUser } = {};
  const uncachedIds: string[] = [];

  // Check cache for all users first
  for (const clerkId of clerkIds) {
    const cacheKey = `user:${clerkId}`;
    const cachedUser = cache.get(cacheKey);
    if (cachedUser) {
      result[clerkId] = cachedUser;
    } else {
      uncachedIds.push(clerkId);
    }
  }

  // Fetch uncached users in single query
  if (uncachedIds.length > 0) {
    const users = await User.find({ clerkId: { $in: uncachedIds } })
      .select('_id clerkId firstName lastName email imageUrl role createdAt updatedAt')
      .lean();

    for (const user of users) {
      const cacheKey = `user:${user.clerkId}`;
      cache.set(cacheKey, user, 15 * 60 * 1000);
      result[user.clerkId] = user;
    }
  }

  return result;
};