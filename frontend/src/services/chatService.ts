import type { ChatConversation, Message, ChatUser } from '../types/chat';
import { triggerNewMessageNotification } from '../utils/notifications';

const API_BASE_URL = 'http://localhost:5000/api';

const getHeaders = () => {
  return {
    'Content-Type': 'application/json',
  };
};

export const chatService = {
  // Get all conversations for the current user
  async getConversations(userId: string): Promise<ChatConversation[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/chats/conversations/${userId}`, {
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch conversations');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching conversations:', error);
      return [];
    }
  },

  // Get messages for a specific conversation
  async getMessages(conversationId: string, userId: string): Promise<Message[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/chats/conversations/${conversationId}/messages/${userId}`, {
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch messages');
      }
      
      const messages = await response.json();
      return messages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      }));
    } catch (error) {
      console.error('Error fetching messages:', error);
      return [];
    }
  },

  // Send a message
  async sendMessage(conversationId: string, content: string, receiverId: string, senderId: string): Promise<Message | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/chats/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ content, receiverId, senderId }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to send message');
      }
      
      const message = await response.json();
      
      // Trigger notification update immediately
      setTimeout(() => triggerNewMessageNotification(), 100);
      
      return {
        ...message,
        timestamp: new Date(message.timestamp),
      };
    } catch (error) {
      console.error('Error sending message:', error);
      return null;
    }
  },

  // Start a new conversation or get existing one
  async startConversation(userId: string, participantId: string): Promise<ChatConversation | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/chats/conversations`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ userId, participantId }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to start conversation');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error starting conversation:', error);
      return null;
    }
  },

  // Get all users (for starting new conversations)
  async getUsers(userId: string): Promise<ChatUser[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/chats/users/${userId}`, {
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching users:', error);
      return [];
    }
  },
};