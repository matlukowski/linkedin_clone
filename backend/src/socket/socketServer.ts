import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import { clerkClient } from '@clerk/clerk-sdk-node';
import User from '../models/Users';
import Message from '../models/Message';
import Conversation from '../models/Conversation';

// Store active connections
const activeUsers = new Map<string, string>(); // userId -> socketId
const userSockets = new Map<string, string>(); // socketId -> userId

export const initializeSocket = (httpServer: HttpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.NODE_ENV === 'production' 
        ? process.env.FRONTEND_URL 
        : "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  // Authentication middleware for socket connections
  io.use(async (socket: any, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const session = await clerkClient.verifyToken(token);
      const user = await User.findOne({ clerkId: session.sub }).lean();
      
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = session.sub;
      socket.user = user;
      next();
    } catch (error) {
      console.error('Socket authentication error:', error);
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket: any) => {
    const userId = socket.userId;
    console.log(`✅ User ${userId} connected via WebSocket`);

    // Store user connection
    activeUsers.set(userId, socket.id);
    userSockets.set(socket.id, userId);

    // Join user to their personal room for notifications
    socket.join(`user:${userId}`);

    // Handle joining conversation rooms
    socket.on('join_conversation', (conversationId: string) => {
      socket.join(`conversation:${conversationId}`);
      console.log(`User ${userId} joined conversation ${conversationId}`);
    });

    // Handle leaving conversation rooms  
    socket.on('leave_conversation', (conversationId: string) => {
      socket.leave(`conversation:${conversationId}`);
      console.log(`User ${userId} left conversation ${conversationId}`);
    });

    // Handle new message
    socket.on('send_message', async (data: {
      conversationId: string;
      content: string;
      receiverId: string;
    }) => {
      try {
        const { conversationId, content, receiverId } = data;

        // Verify user is part of conversation
        const conversation = await Conversation.findById(conversationId);
        if (!conversation || !conversation.participants.includes(userId)) {
          socket.emit('error', { message: 'Access denied to conversation' });
          return;
        }

        // Create and save message
        const message = new Message({
          senderId: userId,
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

        // Emit message to all participants in the conversation
        io.to(`conversation:${conversationId}`).emit('new_message', {
          _id: message._id,
          senderId: userId,
          receiverId,
          content: message.content,
          timestamp: message.timestamp,
          isRead: false,
          conversationId
        });

        // Send notification to receiver if they're online but not in this conversation
        const receiverSocketId = activeUsers.get(receiverId);
        if (receiverSocketId) {
          const receiverSocket = io.sockets.sockets.get(receiverSocketId);
          if (receiverSocket && !receiverSocket.rooms.has(`conversation:${conversationId}`)) {
            receiverSocket.emit('new_message_notification', {
              conversationId,
              senderId: userId,
              senderName: `${socket.user.firstName} ${socket.user.lastName}`.trim(),
              content: message.content,
              timestamp: message.timestamp
            });
          }
        }

      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle marking messages as read
    socket.on('mark_messages_read', async (data: {
      conversationId: string;
    }) => {
      try {
        const { conversationId } = data;

        // Verify user is part of conversation
        const conversation = await Conversation.findById(conversationId);
        if (!conversation || !conversation.participants.includes(userId)) {
          return;
        }

        // Mark messages as read
        await Message.updateMany({
          conversationId,
          receiverId: userId,
          isRead: false
        }, {
          isRead: true
        });

        // Notify other participants that messages were read
        socket.to(`conversation:${conversationId}`).emit('messages_read', {
          conversationId,
          readBy: userId
        });

      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    });

    // Handle user typing indicators
    socket.on('typing_start', (data: { conversationId: string }) => {
      socket.to(`conversation:${data.conversationId}`).emit('user_typing', {
        userId,
        userName: `${socket.user.firstName} ${socket.user.lastName}`.trim()
      });
    });

    socket.on('typing_stop', (data: { conversationId: string }) => {
      socket.to(`conversation:${data.conversationId}`).emit('user_stopped_typing', {
        userId
      });
    });

    // Handle getting online users
    socket.on('get_online_users', () => {
      const onlineUserIds = Array.from(activeUsers.keys());
      socket.emit('online_users', onlineUserIds);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`❌ User ${userId} disconnected`);
      activeUsers.delete(userId);
      userSockets.delete(socket.id);
      
      // Broadcast that user went offline
      socket.broadcast.emit('user_offline', userId);
    });
  });

  return io;
};

// Export function to get active users (for use in other modules)
export const getActiveUsers = () => Array.from(activeUsers.keys());
export const isUserOnline = (userId: string) => activeUsers.has(userId);
export const getSocketByUserId = (userId: string) => activeUsers.get(userId);