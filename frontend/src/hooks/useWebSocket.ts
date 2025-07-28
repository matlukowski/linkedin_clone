import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { socketManager } from '../lib/socket';
import type { ChatMessage, NewMessageNotification } from '../lib/socket';

export const useWebSocket = () => {
  const { getToken } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    const connectWebSocket = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        const socket = socketManager.connect(token);
        setIsConnected(true);

        // Setup event listeners
        socket.on('connect', () => {
          console.log('✅ WebSocket connected');
          setIsConnected(true);
        });

        socket.on('disconnect', () => {
          console.log('❌ WebSocket disconnected');
          setIsConnected(false);
        });

        socket.on('connect_error', (error) => {
          console.error('🔌 WebSocket connection error:', error);
          setIsConnected(false);
          
          // Retry connection after 5 seconds
          reconnectTimeoutRef.current = setTimeout(() => {
            connectWebSocket();
          }, 5000);
        });

        return socket;
      } catch (error) {
        console.error('Failed to connect WebSocket:', error);
        setIsConnected(false);
      }
    };

    connectWebSocket();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      socketManager.disconnect();
      setIsConnected(false);
    };
  }, [getToken]);

  return {
    isConnected,
    socket: socketManager,
  };
};

// Hook for chat-specific WebSocket functionality
export const useChatWebSocket = (
  onNewMessage?: (message: ChatMessage) => void,
  onMessageNotification?: (notification: NewMessageNotification) => void,
  onMessagesRead?: (data: { conversationId: string; readBy: string }) => void
) => {
  const { socket, isConnected } = useWebSocket();

  useEffect(() => {
    if (!isConnected) return;

    // Setup chat event listeners
    if (onNewMessage) {
      socket.on('new_message', onNewMessage);
    }

    if (onMessageNotification) {
      socket.on('new_message_notification', onMessageNotification);
    }

    if (onMessagesRead) {
      socket.on('messages_read', onMessagesRead);
    }

    // Cleanup
    return () => {
      socket.off('new_message');
      socket.off('new_message_notification');
      socket.off('messages_read');
    };
  }, [isConnected, onNewMessage, onMessageNotification, onMessagesRead, socket]);

  const sendMessage = (data: { conversationId: string; content: string; receiverId: string }) => {
    if (isConnected) {
      socket.sendMessage(data);
    }
  };

  const joinConversation = (conversationId: string) => {
    if (isConnected) {
      socket.joinConversation(conversationId);
    }
  };

  const leaveConversation = (conversationId: string) => {
    if (isConnected) {
      socket.leaveConversation(conversationId);
    }
  };

  const markMessagesAsRead = (conversationId: string) => {
    if (isConnected) {
      socket.markMessagesAsRead(conversationId);
    }
  };

  return {
    isConnected,
    sendMessage,
    joinConversation,
    leaveConversation,
    markMessagesAsRead,
  };
};