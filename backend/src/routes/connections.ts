import express from "express";
import Connection from "../models/Connection";
import User from "../models/Users";

const router = express.Router();

// Get all users that current user can invite (not connected yet)
router.get("/potential/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    // Get all existing connections for this user
    const existingConnections = await Connection.find({
      $or: [
        { senderId: userId },
        { receiverId: userId }
      ]
    });

    // Extract user IDs that are already connected or have pending invitations
    const connectedUserIds = new Set([userId]); // Include self
    existingConnections.forEach(conn => {
      connectedUserIds.add(conn.senderId);
      connectedUserIds.add(conn.receiverId);
    });

    // Find all users excluding already connected ones
    const potentialConnections = await User.find({
      clerkId: { $nin: Array.from(connectedUserIds) }
    }).select('clerkId firstName lastName imageUrl role');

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
    });

    const connectionsWithDetails = await Promise.all(
      pendingConnections.map(async (conn) => {
        const sender = await User.findOne({ clerkId: conn.senderId });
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
      })
    );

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
    });

    const friendsWithDetails = await Promise.all(
      acceptedConnections.map(async (conn) => {
        // Get the other user in the connection
        const friendId = conn.senderId === userId ? conn.receiverId : conn.senderId;
        const friend = await User.findOne({ clerkId: friendId });
        
        return {
          id: friend?.clerkId || friendId,
          name: `${friend?.firstName || ''} ${friend?.lastName || ''}`.trim() || 'Unknown User',
          avatar: friend?.imageUrl,
          title: friend?.role,
          isOnline: false, // TODO: implement online status
          connectedAt: conn.updatedAt, // When connection was accepted
        };
      })
    );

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