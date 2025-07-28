import { io, Socket } from 'socket.io-client';

class SocketManager {
  private socket: Socket | null = null;
  private token: string | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect(token: string) {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.token = token;
    
    this.socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
      auth: {
        token: token
      },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: this.maxReconnectAttempts
    });

    this.setupEventListeners();
    return this.socket;
  }

  private setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('✅ Connected to WebSocket server');
      this.reconnectAttempts = 0;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Disconnected from WebSocket server:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('🔌 WebSocket connection error:', error);
      this.reconnectAttempts++;
      
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('🔴 Max reconnection attempts reached');
      }
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  emit(event: string, data: any) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('⚠️ Socket not connected, cannot emit:', event);
    }
  }

  on(event: string, callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event: string, callback?: (data: any) => void) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  // Chat specific methods
  joinConversation(conversationId: string) {
    this.emit('join_conversation', conversationId);
  }

  leaveConversation(conversationId: string) {
    this.emit('leave_conversation', conversationId);
  }

  sendMessage(data: { conversationId: string; content: string; receiverId: string }) {
    this.emit('send_message', data);
  }

  markMessagesAsRead(conversationId: string) {
    this.emit('mark_messages_read', { conversationId });
  }

  startTyping(conversationId: string) {
    this.emit('typing_start', { conversationId });
  }

  stopTyping(conversationId: string) {
    this.emit('typing_stop', { conversationId });
  }

  getOnlineUsers() {
    this.emit('get_online_users', {});
  }

  isConnected() {
    return this.socket?.connected || false;
  }
}

// Create singleton instance
export const socketManager = new SocketManager();

// Export types for TypeScript
export interface ChatMessage {
  _id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
  conversationId: string;
}

export interface NewMessageNotification {
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: Date;
}

export interface TypingIndicator {
  userId: string;
  userName: string;
}

export default socketManager;