import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useUser } from '@clerk/clerk-react';
import { connectionService } from '../services/connectionService';
import { chatService } from '../services/chatService';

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

  useEffect(() => {
    if (user?.id) {
      updateAllNotifications();
      
      // Base polling every 10 seconds (will be overridden by real-time hook)
      const interval = setInterval(updateAllNotifications, 10000);
      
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