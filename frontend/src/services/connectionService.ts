import { triggerNewConnectionRequestNotification } from '../utils/notifications';

export interface ConnectionUser {
  id: string;
  name: string;
  avatar?: string;
  title?: string;
  isOnline: boolean;
  connectedAt?: Date;
}

export interface ConnectionRequest {
  id: string;
  sender: ConnectionUser;
  createdAt: Date;
}

export interface ConnectionStatus {
  status: 'none' | 'pending' | 'accepted' | 'rejected';
  isSender: boolean;
  connectionId?: string;
}

const API_BASE_URL = 'http://localhost:5000/api';

const getHeaders = () => {
  return {
    'Content-Type': 'application/json',
  };
};

export const connectionService = {
  // Get users that can be invited to network
  async getPotentialConnections(userId: string): Promise<ConnectionUser[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/connections/potential/${userId}`, {
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch potential connections');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching potential connections:', error);
      return [];
    }
  },

  // Send connection invitation
  async sendConnectionRequest(senderId: string, receiverId: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/connections/invite`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ senderId, receiverId }),
      });
      
      if (response.ok) {
        // Trigger notification update for the receiver (simulated)
        setTimeout(() => triggerNewConnectionRequestNotification(), 100);
      }
      
      return response.ok;
    } catch (error) {
      console.error('Error sending connection request:', error);
      return false;
    }
  },

  // Get pending connection requests
  async getPendingRequests(userId: string): Promise<ConnectionRequest[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/connections/pending/${userId}`, {
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch pending requests');
      }
      
      const requests = await response.json();
      return requests.map((req: any) => ({
        ...req,
        createdAt: new Date(req.createdAt),
      }));
    } catch (error) {
      console.error('Error fetching pending requests:', error);
      return [];
    }
  },

  // Respond to connection request
  async respondToRequest(connectionId: string, status: 'accepted' | 'rejected', userId: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/connections/respond/${connectionId}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ status, userId }),
      });
      
      return response.ok;
    } catch (error) {
      console.error('Error responding to connection request:', error);
      return false;
    }
  },

  // Get list of friends/connections
  async getFriends(userId: string): Promise<ConnectionUser[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/connections/friends/${userId}`, {
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch friends');
      }
      
      const friends = await response.json();
      return friends.map((friend: any) => ({
        ...friend,
        connectedAt: friend.connectedAt ? new Date(friend.connectedAt) : undefined,
      }));
    } catch (error) {
      console.error('Error fetching friends:', error);
      return [];
    }
  },

  // Check connection status between two users
  async getConnectionStatus(userId: string, targetUserId: string): Promise<ConnectionStatus> {
    try {
      const response = await fetch(`${API_BASE_URL}/connections/status/${userId}/${targetUserId}`, {
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch connection status');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching connection status:', error);
      return { status: 'none', isSender: false };
    }
  },
};