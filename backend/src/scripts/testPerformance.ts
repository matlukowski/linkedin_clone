import mongoose from 'mongoose';
import connectDB from '../config/database';
import Post from '../models/Post';
import User from '../models/Users';
import Connection from '../models/Connection';

// Performance testing script
const testPerformance = async () => {
  try {
    console.log('🚀 Starting performance tests...');
    await connectDB();
    
    const startTime = Date.now();
    
    // Test 1: Posts aggregation query
    console.log('\n📊 Testing Posts aggregation query...');
    const postsStart = Date.now();
    
    const posts = await Post.aggregate([
      { $sort: { createdAt: -1 } },
      { $limit: 20 },
      {
        $lookup: {
          from: 'users',
          localField: 'author',
          foreignField: '_id',
          as: 'authorData',
          pipeline: [
            { $project: { firstName: 1, lastName: 1, imageUrl: 1, email: 1 } }
          ]
        }
      },
      {
        $match: {
          'authorData.0': { $exists: true }
        }
      },
      {
        $project: {
          content: 1,
          createdAt: 1,
          likesCount: { $size: { $ifNull: ['$likes', []] } },
          author: {
            name: {
              $trim: {
                input: {
                  $concat: [
                    { $ifNull: [{ $arrayElemAt: ['$authorData.firstName', 0] }, ''] },
                    ' ',
                    { $ifNull: [{ $arrayElemAt: ['$authorData.lastName', 0] }, ''] }
                  ]
                }
              }
            }
          }
        }
      }
    ]);
    
    const postsTime = Date.now() - postsStart;
    console.log(`✅ Posts query: ${postsTime}ms (${posts.length} results)`);
    
    // Test 2: User lookup with caching simulation
    console.log('\n👤 Testing User lookups...');
    const userStart = Date.now();
    
    const users = await User.find({})
      .select('clerkId firstName lastName email imageUrl role')
      .limit(50)
      .lean();
    
    const userTime = Date.now() - userStart;
    console.log(`✅ User lookup: ${userTime}ms (${users.length} results)`);
    
    // Test 3: Connections aggregation
    console.log('\n🔗 Testing Connections aggregation...');
    const connectionsStart = Date.now();
    
    if (users.length > 0) {
      const testUserId = users[0].clerkId;
      
      const potentialConnections = await User.aggregate([
        {
          $lookup: {
            from: 'userconnections',
            let: { userClerkId: '$clerkId' },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $or: [
                      { $and: [{ $eq: ['$senderId', testUserId] }, { $eq: ['$receiverId', '$$userClerkId'] }] },
                      { $and: [{ $eq: ['$senderId', '$$userClerkId'] }, { $eq: ['$receiverId', testUserId] }] }
                    ]
                  }
                }
              }
            ],
            as: 'connections'
          }
        },
        {
          $match: {
            clerkId: { $ne: testUserId },
            connections: { $size: 0 }
          }
        },
        { $limit: 20 },
        {
          $project: {
            _id: 0,
            id: '$clerkId',
            name: {
              $trim: {
                input: { $concat: [{ $ifNull: ['$firstName', ''] }, ' ', { $ifNull: ['$lastName', ''] }] }
              }
            }
          }
        }
      ]);
      
      const connectionsTime = Date.now() - connectionsStart;
      console.log(`✅ Connections query: ${connectionsTime}ms (${potentialConnections.length} results)`);
    }
    
    // Summary
    const totalTime = Date.now() - startTime;
    console.log(`\n🎯 Performance Test Summary:`);
    console.log(`📊 Posts aggregation: ${postsTime}ms`);
    console.log(`👤 User lookups: ${userTime}ms`);
    console.log(`🔗 Connections query: ${connectionsTime || 0}ms`);
    console.log(`⏱️  Total time: ${totalTime}ms`);
    
    // Performance recommendations
    console.log(`\n💡 Performance Status:`);
    if (postsTime < 100) {
      console.log(`✅ Posts query: EXCELLENT (${postsTime}ms)`);
    } else if (postsTime < 500) {
      console.log(`⚠️  Posts query: GOOD (${postsTime}ms)`);
    } else {
      console.log(`❌ Posts query: NEEDS OPTIMIZATION (${postsTime}ms)`);
    }
    
    if (userTime < 50) {
      console.log(`✅ User lookups: EXCELLENT (${userTime}ms)`);
    } else if (userTime < 200) {
      console.log(`⚠️  User lookups: GOOD (${userTime}ms)`);
    } else {
      console.log(`❌ User lookups: NEEDS OPTIMIZATION (${userTime}ms)`);
    }
    
  } catch (error) {
    console.error('❌ Performance test failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔒 Database connection closed');
    process.exit(0);
  }
};

// Export for potential use in other scripts
export { testPerformance };

// Run the script if called directly
if (require.main === module) {
  testPerformance();
}