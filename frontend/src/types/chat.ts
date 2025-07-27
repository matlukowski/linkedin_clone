export interface ChatUser {
  id: string;
  name: string;
  avatar?: string;
  title?: string;
  isOnline: boolean;
  lastSeen?: Date;
}

export interface Message {
  id: string;
  content: string;
  senderId: string;
  receiverId: string;
  timestamp: Date;
  isRead: boolean;
}

export interface ChatConversation {
  id: string;
  participants: ChatUser[];
  lastMessage?: Message;
  unreadCount: number;
  isActive: boolean;
}

export interface ChatState {
  conversations: ChatConversation[];
  activeConversationId: string | null;
  messages: { [conversationId: string]: Message[] };
}