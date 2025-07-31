import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/database';

// Load environment variables
dotenv.config();

// Import models to ensure schemas are registered
import Post from '../models/Post';
import User from '../models/Users';
import Connection from '../models/Connection';
import { Experience } from '../models/Experience';
import Message from '../models/Message';
import Conversation from '../models/Conversation';
import ProfileView from '../models/ProfileView';
import Job from '../models/Job';

const createOptimalIndexes = async () => {
  try {
    console.log('🔗 Connecting to database...');
    await connectDB();
    
    console.log('📊 Creating optimal database indexes...');
    
    // Get database instance
    const db = mongoose.connection.db;
    
    // Posts collection indexes - OPTIMIZED
    console.log('Creating Post indexes...');
    await db?.collection('posts').createIndex({ createdAt: -1 }); // Main sorting index
    await db?.collection('posts').createIndex({ author: 1, createdAt: -1 }); // User posts
    await db?.collection('posts').createIndex({ 'likes': 1 }); // For like operations
    await db?.collection('posts').createIndex({ author: 1, 'likes': 1 }); // User likes lookup
    console.log('✅ Post indexes created');
    
    // Users collection indexes - OPTIMIZED
    console.log('Creating User indexes...');
    await db?.collection('users').createIndex({ clerkId: 1 }, { unique: true });
    await db?.collection('users').createIndex({ email: 1 }, { unique: true });
    await db?.collection('users').createIndex({ firstName: 1, lastName: 1 }); // Name searches
    await db?.collection('users').createIndex({ role: 1 }); // Role filtering
    console.log('✅ User indexes created');
    
    // Connections collection indexes
    console.log('Creating Connection indexes...');
    await db?.collection('userconnections').createIndex({ senderId: 1, receiverId: 1 }, { unique: true });
    await db?.collection('userconnections').createIndex({ senderId: 1, status: 1 });
    await db?.collection('userconnections').createIndex({ receiverId: 1, status: 1 });
    console.log('✅ Connection indexes created');
    
    // Experiences collection indexes
    console.log('Creating Experience indexes...');
    await db?.collection('experiences').createIndex({ userId: 1 });
    await db?.collection('experiences').createIndex({ userId: 1, createdAt: -1 });
    await db?.collection('experiences').createIndex({ company: 1 });
    console.log('✅ Experience indexes created');
    
    // Messages collection indexes
    console.log('Creating Message indexes...');
    await db?.collection('messages').createIndex({ conversationId: 1, timestamp: -1 });
    await db?.collection('messages').createIndex({ senderId: 1, receiverId: 1 });
    await db?.collection('messages').createIndex({ receiverId: 1, isRead: 1 });
    console.log('✅ Message indexes created');
    
    // Conversations collection indexes
    console.log('Creating Conversation indexes...');
    await db?.collection('conversations').createIndex({ participants: 1 });
    await db?.collection('conversations').createIndex({ lastMessageTimestamp: -1 });
    console.log('✅ Conversation indexes created');
    
    // ProfileViews collection indexes
    console.log('Creating ProfileView indexes...');
    await db?.collection('profileviews').createIndex({ viewerId: 1 });
    await db?.collection('profileviews').createIndex({ profileOwnerId: 1 });
    await db?.collection('profileviews').createIndex({ profileOwnerId: 1, viewedAt: -1 });
    await db?.collection('profileviews').createIndex({ viewerId: 1, profileOwnerId: 1 }, { unique: true });
    console.log('✅ ProfileView indexes created');
    
    // Jobs collection indexes - OPTIMIZED
    console.log('Creating Job indexes...');
    await db?.collection('jobs').createIndex({ isActive: 1, createdAt: -1 }); // Main listing
    await db?.collection('jobs').createIndex({ authorId: 1, createdAt: -1 }); // User's jobs
    await db?.collection('jobs').createIndex({ employmentType: 1, isActive: 1 }); // Filter by type
    await db?.collection('jobs').createIndex({ workplaceType: 1, isActive: 1 }); // Filter by workplace
    await db?.collection('jobs').createIndex({ location: 1, isActive: 1 }); // Filter by location
    await db?.collection('jobs').createIndex({ experienceLevel: 1, isActive: 1 }); // Filter by level
    await db?.collection('jobs').createIndex({ skills: 1, isActive: 1 }); // Filter by skills
    await db?.collection('jobs').createIndex({ applications: 1 }); // User applications
    await db?.collection('jobs').createIndex({ expiresAt: 1 }); // Expiration cleanup
    // Text search index for jobs
    await db?.collection('jobs').createIndex({ 
      title: 'text', 
      company: 'text', 
      description: 'text', 
      location: 'text' 
    });
    console.log('✅ Job indexes created');
    
    // List all indexes for verification
    console.log('\n📋 Verifying indexes:');
    const collections = ['posts', 'users', 'userconnections', 'experiences', 'messages', 'conversations', 'profileviews', 'jobs'];
    
    for (const collectionName of collections) {
      const collection = db?.collection(collectionName);
      const indexes = await collection?.listIndexes().toArray();
      console.log(`\n${collectionName}:`);
      indexes?.forEach(index => {
        console.log(`  - ${JSON.stringify(index.key)} ${index.unique ? '(unique)' : ''}`);
      });
    }
    
    console.log('\n🎉 All indexes created successfully!');
    console.log('\n💡 Performance benefits:');
    console.log('  • Faster post queries with author population');
    console.log('  • Optimized connection lookups');
    console.log('  • Improved chat message retrieval');
    console.log('  • Better experience filtering by user');
    console.log('  • Faster user authentication queries');
    console.log('  • Efficient profile view tracking and counting');
    
  } catch (error) {
    console.error('❌ Error creating indexes:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔒 Database connection closed');
    process.exit(0);
  }
};

// Run the script
createOptimalIndexes();