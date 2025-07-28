import express from "express";
import Message from "../models/Message";
import Conversation from "../models/Conversation";
import User from "../models/Users";
import Connection from "../models/Connection";

const router = express.Router();

// Get all conversations for a user
router.get("/conversations/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const conversations = await Conversation.find({
      participants: userId
    })
    .populate('lastMessage', 'content timestamp')
    .sort({ lastMessageTimestamp: -1 })
    .lean();

    // Get all other participant IDs for batch user lookup
    const otherParticipantIds = conversations.map(conv => 
      conv.participants.find(p => p !== userId)
    ).filter(Boolean);

    const otherUsers = await User.find({ 
      clerkId: { $in: otherParticipantIds } 
    }).select('clerkId firstName lastName imageUrl role').lean();

    // Create lookup map
    const usersMap = new Map(otherUsers.map(user => [user.clerkId, user]));

    // Get unread counts in batch
    const conversationIds = conversations.map(conv => conv._id?.toString()).filter(Boolean);
    const unreadCounts = await Message.aggregate([
      {
        $match: {
          conversationId: { $in: conversationIds },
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
    ]);

    const unreadMap = new Map(unreadCounts.map(item => [item._id, item.count]));

    const conversationsWithDetails = conversations.map((conv) => {
      const otherParticipantId = conv.participants.find(p => p !== userId);
      const otherUser = otherParticipantId ? usersMap.get(otherParticipantId) : undefined;
      const unreadCount = unreadMap.get(conv._id?.toString()) || 0;

      return {
        id: conv._id?.toString() || '',
        participants: [{
          id: otherUser?.clerkId || otherParticipantId,
          name: `${otherUser?.firstName || ''} ${otherUser?.lastName || ''}`.trim() || 'Unknown User',
          avatar: otherUser?.imageUrl,
          title: otherUser?.role,
          isOnline: false, // TODO: implement online status
        }],
        lastMessage: conv.lastMessage,
        unreadCount,
        isActive: false,
      };
    });

    res.json(conversationsWithDetails);
  } catch (error) {
    console.error("Error fetching conversations:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get messages for a conversation
router.get("/conversations/:conversationId/messages/:userId", async (req, res) => {
  try {
    const { userId, conversationId } = req.params;

    // Verify user is part of the conversation
    const conversation = await Conversation.findById(conversationId);
    if (!conversation || !conversation.participants.includes(userId)) {
      return res.status(403).json({ error: "Access denied" });
    }

    const messages = await Message.find({
      conversationId
    }).sort({ timestamp: 1 });

    // Mark messages as read
    await Message.updateMany({
      conversationId,
      receiverId: userId,
      isRead: false
    }, {
      isRead: true
    });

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

    const otherUser = await User.findOne({ clerkId: participantId });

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

// Get connected users only (for starting new conversations)
router.get("/users/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    // Get all accepted connections for this user
    const acceptedConnections = await Connection.find({
      $or: [
        { senderId: userId, status: 'accepted' },
        { receiverId: userId, status: 'accepted' }
      ]
    });

    // Extract friend IDs
    const friendIds = acceptedConnections.map(conn => 
      conn.senderId === userId ? conn.receiverId : conn.senderId
    );

    // Get user details for friends
    const friends = await User.find({ 
      clerkId: { $in: friendIds }
    }).select('clerkId firstName lastName imageUrl role');

    const formattedUsers = friends.map(user => ({
      id: user.clerkId,
      name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unknown User',
      avatar: user.imageUrl,
      title: user.role,
      isOnline: false,
    }));

    res.json(formattedUsers);
  } catch (error) {
    console.error("Error fetching connected users:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;