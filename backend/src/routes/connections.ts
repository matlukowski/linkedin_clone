import express from "express";
import Connection from "../models/Connection";
import User from "../models/Users";

const router = express.Router();

// Get all users that current user can invite (not connected yet) - OPTIMIZED
router.get("/potential/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    // Get all existing connections for this user - optimized with lean()
    const existingConnections = await Connection.find({
      $or: [
        { senderId: userId },
        { receiverId: userId }
      ]
    }).select('senderId receiverId').lean();

    // Extract user IDs that are already connected or have pending invitations
    const connectedUserIds = new Set([userId]); // Include self
    existingConnections.forEach(conn => {
      connectedUserIds.add(conn.senderId);
      connectedUserIds.add(conn.receiverId);
    });

    // Find all users excluding already connected ones - with optimized query
    const potentialConnections = await User.find({
      clerkId: { $nin: Array.from(connectedUserIds) }
    })
    .select('clerkId firstName lastName imageUrl role')
    .limit(50) // Limit for better performance
    .lean();

    const formattedUsers = potentialConnections.map(user => ({
      id: user.clerkId,
      name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unknown User',
      avatar: user.imageUrl,
      title: user.role,
      isOnline: false, // TODO: implement online status
    }));

    res.json(formattedUsers);
  } catch (error) {
    console.error("Error fetching potential connections:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Send connection invitation
router.post("/invite", async (req, res) => {
  try {
    const { senderId, receiverId } = req.body;

    if (!senderId || !receiverId) {
      return res.status(400).json({ error: "SenderId and receiverId are required" });
    }

    if (senderId === receiverId) {
      return res.status(400).json({ error: "Cannot connect to yourself" });
    }

    // Check if connection already exists
    const existingConnection = await Connection.findOne({
      $or: [
        { senderId, receiverId },
        { senderId: receiverId, receiverId: senderId }
      ]
    });

    if (existingConnection) {
      return res.status(400).json({ error: "Connection request already exists" });
    }

    const connection = new Connection({
      senderId,
      receiverId,
      status: 'pending',
    });

    await connection.save();
    res.status(201).json({ message: "Connection request sent", connection });
  } catch (error) {
    console.error("Error sending connection request:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get pending connection requests for a user
router.get("/pending/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const pendingConnections = await Connection.find({
      receiverId: userId,
      status: 'pending'
    }).lean();

    // Get all sender IDs and fetch users in one query (eliminating N+1)
    const senderIds = pendingConnections.map(conn => conn.senderId);
    const senders = await User.find({ 
      clerkId: { $in: senderIds } 
    }).select('clerkId firstName lastName imageUrl role').lean();

    // Create a map for quick lookup
    const sendersMap = new Map(senders.map(sender => [sender.clerkId, sender]));

    const connectionsWithDetails = pendingConnections.map((conn) => {
      const sender = sendersMap.get(conn.senderId);
      return {
        id: conn._id?.toString(),
        sender: {
          id: sender?.clerkId || conn.senderId,
          name: `${sender?.firstName || ''} ${sender?.lastName || ''}`.trim() || 'Unknown User',
          avatar: sender?.imageUrl,
          title: sender?.role,
        },
        createdAt: conn.createdAt,
      };
    });

    res.json(connectionsWithDetails);
  } catch (error) {
    console.error("Error fetching pending connections:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Accept or reject connection request
router.put("/respond/:connectionId", async (req, res) => {
  try {
    const { connectionId } = req.params;
    const { status, userId } = req.body; // status: 'accepted' or 'rejected'

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ error: "Invalid status. Must be 'accepted' or 'rejected'" });
    }

    const connection = await Connection.findById(connectionId);
    if (!connection) {
      return res.status(404).json({ error: "Connection request not found" });
    }

    // Verify that the user responding is the receiver
    if (connection.receiverId !== userId) {
      return res.status(403).json({ error: "Not authorized to respond to this request" });
    }

    if (connection.status !== 'pending') {
      return res.status(400).json({ error: "Connection request already responded to" });
    }

    connection.status = status;
    await connection.save();

    res.json({ message: `Connection request ${status}`, connection });
  } catch (error) {
    console.error("Error responding to connection request:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all accepted connections for a user (friends list)
router.get("/friends/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const acceptedConnections = await Connection.find({
      $or: [
        { senderId: userId, status: 'accepted' },
        { receiverId: userId, status: 'accepted' }
      ]
    }).lean();

    // Extract friend IDs and fetch in one query
    const friendIds = acceptedConnections.map(conn => 
      conn.senderId === userId ? conn.receiverId : conn.senderId
    );

    const friends = await User.find({ 
      clerkId: { $in: friendIds } 
    }).select('clerkId firstName lastName imageUrl role').lean();

    // Create lookup map
    const friendsMap = new Map(friends.map(friend => [friend.clerkId, friend]));

    const friendsWithDetails = acceptedConnections.map((conn) => {
      const friendId = conn.senderId === userId ? conn.receiverId : conn.senderId;
      const friend = friendsMap.get(friendId);
      
      return {
        id: friend?.clerkId || friendId,
        name: `${friend?.firstName || ''} ${friend?.lastName || ''}`.trim() || 'Unknown User',
        avatar: friend?.imageUrl,
        title: friend?.role,
        isOnline: false, // TODO: implement online status
        connectedAt: conn.updatedAt, // When connection was accepted
      };
    });

    res.json(friendsWithDetails);
  } catch (error) {
    console.error("Error fetching friends:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Check if two users are connected
router.get("/status/:userId/:targetUserId", async (req, res) => {
  try {
    const { userId, targetUserId } = req.params;

    const connection = await Connection.findOne({
      $or: [
        { senderId: userId, receiverId: targetUserId },
        { senderId: targetUserId, receiverId: userId }
      ]
    });

    if (!connection) {
      return res.json({ status: 'none' });
    }

    const response = {
      status: connection.status,
      isSender: connection.senderId === userId,
      connectionId: connection._id?.toString(),
    };

    res.json(response);
  } catch (error) {
    console.error("Error checking connection status:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;