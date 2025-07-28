import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useUser } from '@clerk/clerk-react';
import { connectionService } from '../services/connectionService';
import { chatService } from '../services/chatService';
import { useWebSocket } from '../hooks/useWebSocket';

interface NotificationCounts {
  messages: number;
  connections: number;
}

interface NotificationContextType {
  counts: NotificationCounts;
  updateMessageNotifications: () => Promise<void>;
  updateConnectionNotifications: () => Promise<void>;
  updateAllNotifications: () => Promise<void>;
  clearMessageNotifications: () => void;
  clearConnectionNotifications: () => void;
  incrementMessageNotifications: () => void;
  incrementConnectionNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const { user } = useUser();
  const { socket, isConnected } = useWebSocket();
  const [counts, setCounts] = useState<NotificationCounts>({
    messages: 0,
    connections: 0,
  });

  const updateMessageNotifications = async () => {
    if (!user?.id) return;
    
    try {
      const conversations = await chatService.getConversations(user.id);
      const unreadConversations = conversations.filter(conv => conv.unreadCount > 0);
      setCounts(prev => ({ ...prev, messages: unreadConversations.length }));
    } catch (error) {
      console.error('Error updating message notifications:', error);
    }
  };

  const updateConnectionNotifications = async () => {
    if (!user?.id) return;
    
    try {
      const pendingRequests = await connectionService.getPendingRequests(user.id);
      setCounts(prev => ({ ...prev, connections: pendingRequests.length }));
    } catch (error) {
      console.error('Error updating connection notifications:', error);
    }
  };

  const updateAllNotifications = async () => {
    await Promise.all([
      updateMessageNotifications(),
      updateConnectionNotifications(),
    ]);
  };

  const clearMessageNotifications = () => {
    setCounts(prev => ({ ...prev, messages: 0 }));
  };

  const clearConnectionNotifications = () => {
    setCounts(prev => ({ ...prev, connections: 0 }));
  };

  const incrementMessageNotifications = () => {
    setCounts(prev => ({ ...prev, messages: prev.messages + 1 }));
  };

  const incrementConnectionNotifications = () => {
    setCounts(prev => ({ ...prev, connections: prev.connections + 1 }));
  };

  // Setup WebSocket listeners for real-time notifications
  useEffect(() => {
    if (!isConnected || !user?.id) return;

    // Listen for new message notifications
    socket.on('new_message_notification', () => {
      updateMessageNotifications();
    });

    // Listen for new post notifications (when implemented)
    socket.on('new_post', () => {
      // Could update post notifications here
    });

    return () => {
      socket.off('new_message_notification');
      socket.off('new_post');
    };
  }, [isConnected, user?.id, socket]);

  // Initial load - only once when user logs in
  useEffect(() => {
    if (user?.id) {
      updateAllNotifications();
      
      // Much less frequent polling as fallback (every 5 minutes)
      const interval = setInterval(updateAllNotifications, 5 * 60 * 1000);
      
      return () => clearInterval(interval);
    }
  }, [user?.id]);

  // Listen for window focus to update notifications immediately when user returns
  useEffect(() => {
    const handleFocus = () => {
      if (user?.id) {
        updateAllNotifications();
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [user?.id]);

  // Listen for custom events to trigger immediate updates
  useEffect(() => {
    const handleNewMessage = () => updateMessageNotifications();
    const handleNewConnection = () => updateConnectionNotifications();

    window.addEventListener('newMessage', handleNewMessage);
    window.addEventListener('newConnectionRequest', handleNewConnection);

    return () => {
      window.removeEventListener('newMessage', handleNewMessage);
      window.removeEventListener('newConnectionRequest', handleNewConnection);
    };
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        counts,
        updateMessageNotifications,
        updateConnectionNotifications,
        updateAllNotifications,
        clearMessageNotifications,
        clearConnectionNotifications,
        incrementMessageNotifications,
        incrementConnectionNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};