import React, { useState, useCallback, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  useUser,
} from "@clerk/clerk-react";
import Navbar from "./components/layout/Navbar";
import FeedComponent from "./components/feed/Feed";
import CreatePost from "./components/feed/CreatePost";
import ProfileSidebar from "./components/profile/ProfileSidebar";
import NewsWidget from "./components/news/NewsWidget";
import { ChatWindow, ConversationList, UsersList } from "./components/chat";
import { NetworkPage } from "./components/network";
import type { Message, ChatConversation, ChatState, ChatUser } from "./types/chat";
import { chatService } from "./services/chatService";
import { NotificationProvider } from "./contexts/NotificationContext";

const Home = () => {
  // No need for refreshKey with optimized pagination
  const handlePostCreated = useCallback(() => {
    // Post creation will be handled by the Feed component's state management
    // The new post will appear at the top automatically
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Lewa kolumna - Profil */}
        <div className="lg:col-span-3">
          <ProfileSidebar />
        </div>

        {/* Środkowa kolumna - Feed */}
        <div className="lg:col-span-6">
          <CreatePost onPostCreated={handlePostCreated} />
          <FeedComponent />
        </div>

        {/* Prawa kolumna - Newsy */}
        <div className="lg:col-span-3">
          <NewsWidget />
        </div>
      </div>
    </div>
  );
};

// Feed route just redirects to Home since that's where the actual feed is
const Feed = () => <Home />;

const Profile = () => (
  <div className="p-8">
    <h1 className="text-2xl font-bold">Profil użytkownika</h1>
    <p>Twój profil LinkedIn</p>
  </div>
);

const Login = () => (
  <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
    <div className="sm:mx-auto sm:w-full sm:max-w-md">
      <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
        Zaloguj się do LinkedIn
      </h2>
    </div>

    <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
      <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
        <div className="space-y-4">
          <SignInButton mode="modal">
            <button className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              Zaloguj się
            </button>
          </SignInButton>

          <SignUpButton mode="modal">
            <button className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              Zarejestruj się
            </button>
          </SignUpButton>
        </div>
      </div>
    </div>
  </div>
);

const Network = () => <NetworkPage />;

const Jobs = () => (
  <div className="p-8">
    <h1 className="text-2xl font-bold">Praca</h1>
    <p>Znajdź swoją wymarzoną pracę</p>
  </div>
);

const Messages = () => {
  const { user } = useUser();
  const [chatState, setChatState] = useState<ChatState>({
    conversations: [],
    activeConversationId: null,
    messages: {},
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showUsersList, setShowUsersList] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<ChatUser[]>([]);

  // Load conversations on component mount
  useEffect(() => {
    const loadConversations = async () => {
      if (user?.id) {
        const conversations = await chatService.getConversations(user.id);
        setChatState((prev) => ({ ...prev, conversations }));
      }
    };
    loadConversations();
  }, [user?.id]);

  const handleConversationSelect = useCallback(async (conversationId: string) => {
    if (!user?.id) return;
    
    setIsLoading(true);

    try {
      // Update active conversation
      setChatState((prev) => ({
        ...prev,
        activeConversationId: conversationId,
        conversations: prev.conversations.map((conv) => ({
          ...conv,
          isActive: conv.id === conversationId,
          unreadCount: conv.id === conversationId ? 0 : conv.unreadCount,
        })),
      }));

      // Load messages for this conversation if not already loaded
      if (!chatState.messages[conversationId]) {
        const messages = await chatService.getMessages(conversationId, user.id);
        setChatState((prev) => ({
          ...prev,
          messages: {
            ...prev.messages,
            [conversationId]: messages,
          },
        }));
      }
    } catch (error) {
      console.error('Error loading conversation:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, chatState.messages]);

  const handleSendMessage = useCallback(async (content: string) => {
    const { activeConversationId } = chatState;
    if (!activeConversationId || !user?.id) return;

    const activeConversation = chatState.conversations.find(
      (c) => c.id === activeConversationId
    );
    if (!activeConversation || !activeConversation.participants[0]) return;

    const receiverId = activeConversation.participants[0].id;

    setIsLoading(true);
    try {
      const newMessage = await chatService.sendMessage(
        activeConversationId,
        content,
        receiverId,
        user.id
      );

      if (newMessage) {
        setChatState((prev) => ({
          ...prev,
          messages: {
            ...prev.messages,
            [activeConversationId]: [
              ...(prev.messages[activeConversationId] || []),
              newMessage,
            ],
          },
          conversations: prev.conversations.map((conv) =>
            conv.id === activeConversationId
              ? { ...conv, lastMessage: newMessage }
              : conv
          ),
        }));
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsLoading(false);
    }
  }, [chatState, user?.id]);

  const handleStartNewConversation = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      if (availableUsers.length === 0) {
        const users = await chatService.getUsers(user.id);
        setAvailableUsers(users);
      }
      setShowUsersList(true);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  }, [user?.id, availableUsers.length]);

  const handleUserSelect = useCallback(async (participantId: string) => {
    if (!user?.id) return;

    try {
      const newConversation = await chatService.startConversation(
        user.id,
        participantId
      );
      if (newConversation) {
        setChatState((prev) => ({
          ...prev,
          conversations: [newConversation, ...prev.conversations],
          activeConversationId: newConversation.id,
        }));
      }
    } catch (error) {
      console.error('Error starting conversation:', error);
    } finally {
      setShowUsersList(false);
    }
  }, [user?.id]);

  const activeConversation = chatState.conversations.find(
    (conv) => conv.id === chatState.activeConversationId
  );
  const activeUser = activeConversation?.participants[0] || null;
  const activeMessages = chatState.activeConversationId
    ? chatState.messages[chatState.activeConversationId] || []
    : [];

  return (
    <div className="h-[calc(100vh-64px)] bg-gray-50">
      <div className="max-w-7xl mx-auto h-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 h-full">
          <div className="lg:col-span-2 border-r border-gray-200">
            <ChatWindow
              messages={activeMessages}
              currentUser={activeUser}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              currentUserId={user?.id}
            />
          </div>
          <div className="lg:col-span-1">
            {showUsersList ? (
              <div className="h-full bg-white border-l border-gray-200">
                <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Nowa konwersacja
                  </h2>
                  <button
                    onClick={() => setShowUsersList(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
                <UsersList
                  users={availableUsers}
                  onUserSelect={handleUserSelect}
                  isLoading={isLoading}
                />
              </div>
            ) : (
              <div className="h-full bg-white border-l border-gray-200">
                <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Rozmowy
                  </h2>
                  <button
                    onClick={handleStartNewConversation}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Rozpocznij nową rozmowę"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                      />
                    </svg>
                  </button>
                </div>
                <div className="overflow-y-auto h-full">
                  {chatState.conversations.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      <div className="mb-4">
                        <svg
                          className="w-12 h-12 mx-auto text-gray-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                          />
                        </svg>
                      </div>
                      <p>Brak rozmów</p>
                      <p className="text-sm">
                        Kliknij + aby rozpocząć nową rozmowę!
                      </p>
                    </div>
                  ) : (
                    chatState.conversations.map((conversation) => {
                      const user = conversation.participants[0];
                      const isActive =
                        conversation.id === chatState.activeConversationId;

                      return (
                        <div
                          key={conversation.id}
                          onClick={() =>
                            handleConversationSelect(conversation.id)
                          }
                          className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                            isActive
                              ? "bg-blue-50 border-l-4 border-l-blue-500"
                              : ""
                          }`}
                        >
                          <div className="flex items-start space-x-3">
                            <div className="relative flex-shrink-0">
                              <img
                                src={
                                  user.avatar ||
                                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                    user.name
                                  )}&background=0066cc&color=fff`
                                }
                                alt={user.name}
                                className="w-12 h-12 rounded-full object-cover"
                              />
                              {user.isOnline && (
                                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <h3
                                  className={`text-sm font-medium truncate ${
                                    isActive ? "text-blue-700" : "text-gray-900"
                                  }`}
                                >
                                  {user.name}
                                </h3>
                                {conversation.lastMessage && (
                                  <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                                    {/* formatTime implementation would go here */}
                                  </span>
                                )}
                              </div>

                              {user.title && (
                                <p className="text-xs text-gray-500 truncate">
                                  {user.title}
                                </p>
                              )}

                              {conversation.lastMessage && (
                                <p
                                  className={`text-sm mt-1 truncate ${
                                    conversation.unreadCount > 0
                                      ? "font-medium text-gray-900"
                                      : "text-gray-600"
                                  }`}
                                >
                                  {typeof conversation.lastMessage === 'string' 
                                    ? conversation.lastMessage 
                                    : conversation.lastMessage.content || 'Nowa wiadomość'
                                  }
                                </p>
                              )}
                            </div>

                            {conversation.unreadCount > 0 && (
                              <div className="flex-shrink-0">
                                <div className="w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center">
                                  {conversation.unreadCount > 9
                                    ? "9+"
                                    : conversation.unreadCount}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const Notifications = () => (
  <div className="p-8">
    <h1 className="text-2xl font-bold">Powiadomienia</h1>
    <p>Najnowsze aktywności</p>
  </div>
);

const Premium = () => (
  <div className="p-8">
    <h1 className="text-2xl font-bold">Premium</h1>
    <p>Ulepsz swoje doświadczenie LinkedIn</p>
  </div>
);

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <SignedOut>
          <Login />
        </SignedOut>
        <SignedIn>
          <NotificationProvider>
            <Navbar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/feed" element={<Feed />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/network" element={<Network />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/premium" element={<Premium />} />
            </Routes>
          </NotificationProvider>
        </SignedIn>
      </div>
    </Router>
  );
}

export default App;
