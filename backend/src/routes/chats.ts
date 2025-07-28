import express from "express";
import Message from "../models/Message";
import Conversation from "../models/Conversation";
import User from "../models/Users";
import Connection from "../models/Connection";
import { cache } from "../utils/cache";
import { getCachedUser } from "../utils/userCache";
import { createRateLimiter } from "../middleware/rateLimiter";

const router = express.Router();

// Get all conversations for a user - RATE LIMITED
router.get("/conversations/:userId", createRateLimiter(10, 60000), async (req, res) => {
  try {
    const { userId } = req.params;

    // Check cache first
    const cacheKey = `conversations:${userId}`;
    const cachedConversations = cache.get(cacheKey);
    if (cachedConversations) {
      return res.json(cachedConversations);
    }

    // First get conversations to know which users we need
    const conversations = await Conversation.find({
      participants: userId
    })
    .sort({ lastMessageTimestamp: -1 })
    .lean();

    // Get last message IDs that exist
    const lastMessageIds = conversations
      .map(conv => conv.lastMessage)
      .filter(Boolean);

    // Batch fetch last messages if any exist
    const lastMessages = lastMessageIds.length > 0 
      ? await Message.find({ 
          _id: { $in: lastMessageIds }
        }).select('content timestamp').lean()
      : [];

    // Create last messages lookup map
    const lastMessagesMap = new Map(lastMessages.map(msg => [msg._id.toString(), msg]));

    // Get all other participant IDs for batch user lookup
    const otherParticipantIds = conversations
      .map(conv => conv.participants.find(p => p !== userId))
      .filter(Boolean);

    // Execute remaining queries in parallel
    const [otherUsers, unreadCounts] = await Promise.all([
      // Get only relevant users
      User.find({ 
        clerkId: { $in: otherParticipantIds } 
      }).select('clerkId firstName lastName imageUrl role').lean(),

      // Get unread counts for this user's conversations only
      Message.aggregate([
        {
          $match: {
            conversationId: { $in: conversations.map(conv => conv._id) },
            receiverId: userId,
            isRead: false
          }
        },
        {
          $group: {
            _id: "$conversationId",
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    // Create lookup maps for better performance
    const usersMap = new Map(otherUsers.map(user => [user.clerkId, user]));
    const unreadMap = new Map(unreadCounts.map(item => [item._id, item.count]));

    const conversationsWithDetails = conversations.map((conv) => {
      const otherParticipantId = conv.participants.find(p => p !== userId);
      const otherUser = otherParticipantId ? usersMap.get(otherParticipantId) : undefined;
      const unreadCount = unreadMap.get(conv._id?.toString()) || 0;
      const lastMessage = conv.lastMessage ? lastMessagesMap.get(conv.lastMessage.toString()) : null;

      return {
        id: conv._id?.toString() || '',
        participants: [{
          id: otherUser?.clerkId || otherParticipantId,
          name: `${otherUser?.firstName || ''} ${otherUser?.lastName || ''}`.trim() || 'Unknown User',
          avatar: otherUser?.imageUrl,
          title: otherUser?.role,
          isOnline: false, // TODO: implement online status
        }],
        lastMessage,
        unreadCount,
        isActive: false,
      };
    });

    // Cache conversations for 1 minute (they change frequently)
    cache.set(cacheKey, conversationsWithDetails, 60 * 1000);

    res.json(conversationsWithDetails);
  } catch (error) {
    console.error("Error fetching conversations:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get messages for a conversation - CACHED and OPTIMIZED
router.get("/conversations/:conversationId/messages/:userId", async (req, res) => {
  try {
    const { userId, conversationId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const skip = (page - 1) * limit;

    // Check cache for messages (for pagination)
    const cacheKey = `messages:${conversationId}:page:${page}:limit:${limit}`;
    const cachedMessages = cache.get(cacheKey);
    
    if (cachedMessages) {
      // Still mark as read even if cached
      Message.updateMany({
        conversationId,
        receiverId: userId,
        isRead: false
      }, {
        isRead: true
      }).exec(); // Don't await, run in background
      
      return res.json(cachedMessages);
    }

    // Verify user is part of the conversation
    const conversation = await Conversation.findById(conversationId).lean();
    if (!conversation || !conversation.participants.includes(userId)) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Get messages with pagination
    const messages = await Message.find({
      conversationId
    })
    .sort({ timestamp: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

    // Reverse for chronological order
    messages.reverse();

    // Cache messages for 2 minutes
    cache.set(cacheKey, messages, 2 * 60 * 1000);

    // Mark messages as read (in background)
    Message.updateMany({
      conversationId,
      receiverId: userId,
      isRead: false
    }, {
      isRead: true
    }).exec();

    res.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Send a message
router.post("/conversations/:conversationId/messages", async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { content, receiverId, senderId } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: "Message content is required" });
    }

    // Verify user is part of the conversation
    const conversation = await Conversation.findById(conversationId);
    if (!conversation || !conversation.participants.includes(senderId)) {
      return res.status(403).json({ error: "Access denied" });
    }

    const message = new Message({
      senderId,
      receiverId,
      content: content.trim(),
      conversationId,
      timestamp: new Date(),
      isRead: false,
    });

    await message.save();

    // Update conversation's last message
    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage: message._id,
      lastMessageTimestamp: message.timestamp,
    });

    res.status(201).json(message);
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Start a new conversation or get existing one
router.post("/conversations", async (req, res) => {
  try {
    const { userId, participantId } = req.body;

    if (!participantId || participantId === userId) {
      return res.status(400).json({ error: "Invalid participant" });
    }

    // Check if users are connected
    const connection = await Connection.findOne({
      $or: [
        { senderId: userId, receiverId: participantId, status: 'accepted' },
        { senderId: participantId, receiverId: userId, status: 'accepted' }
      ]
    });

    if (!connection) {
      return res.status(403).json({ error: "Users must be connected to start a conversation" });
    }

    // Check if conversation already exists
    let conversation = await Conversation.findOne({
      participants: { $all: [userId, participantId] }
    });

    if (!conversation) {
      // Create new conversation
      conversation = new Conversation({
        participants: [userId, participantId],
        lastMessageTimestamp: new Date(),
      });
      await conversation.save();
    }

    const otherUser = await getCachedUser(participantId);

    const conversationData = {
      id: conversation._id?.toString() || '',
      participants: [{
        id: otherUser?.clerkId || participantId,
        name: `${otherUser?.firstName || ''} ${otherUser?.lastName || ''}`.trim() || 'Unknown User',
        avatar: otherUser?.imageUrl,
        title: otherUser?.role,
        isOnline: false,
      }],
      lastMessage: null,
      unreadCount: 0,
      isActive: false,
    };

    res.status(201).json(conversationData);
  } catch (error) {
    console.error("Error creating conversation:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get connected users only (for starting new conversations) - CACHED
router.get("/users/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    // Check cache first
    const cacheKey = `connected-users:${userId}`;
    const cachedUsers = cache.get(cacheKey);
    if (cachedUsers) {
      return res.json(cachedUsers);
    }

    // Get all accepted connections for this user
    const acceptedConnections = await Connection.find({
      $or: [
        { senderId: userId, status: 'accepted' },
        { receiverId: userId, status: 'accepted' }
      ]
    }).lean();

    // Extract friend IDs
    const friendIds = acceptedConnections.map(conn => 
      conn.senderId === userId ? conn.receiverId : conn.senderId
    );

    // Get user details for friends
    const friends = await User.find({ 
      clerkId: { $in: friendIds }
    }).select('clerkId firstName lastName imageUrl role').lean();

    const formattedUsers = friends.map(user => ({
      id: user.clerkId,
      name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unknown User',
      avatar: user.imageUrl,
      title: user.role,
      isOnline: false, // This will be updated via WebSocket
    }));

    // Cache for 5 minutes (connections don't change frequently)
    cache.set(cacheKey, formattedUsers, 5 * 60 * 1000);

    res.json(formattedUsers);
  } catch (error) {
    console.error("Error fetching connected users:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;