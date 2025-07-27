import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import { connectionService, type ConnectionUser } from '../../services/connectionService';
import { chatService } from '../../services/chatService';

interface FriendsListProps {
  isOpen: boolean;
  onClose: () => void;
}

const FriendsList: React.FC<FriendsListProps> = ({ isOpen, onClose }) => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [friends, setFriends] = useState<ConnectionUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && user?.id) {
      loadFriends();
    }
  }, [isOpen, user?.id]);

  const loadFriends = async () => {
    if (!user?.id) return;
    
    setIsLoading(true);
    const friendsList = await connectionService.getFriends(user.id);
    setFriends(friendsList);
    setIsLoading(false);
  };

  const handleSendMessage = async (friendId: string) => {
    if (!user?.id) return;
    
    // Start or get existing conversation
    const conversation = await chatService.startConversation(user.id, friendId);
    if (conversation) {
      onClose(); // Close friends list
      navigate('/messages'); // Navigate to messages page
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Moja sieć ({friends.length})
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(80vh-120px)]">
          {isLoading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : friends.length === 0 ? (
            <div className="text-center py-8">
              <div className="mb-4">
                <svg className="w-16 h-16 mx-auto text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-2.025M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Brak kontaktów</h3>
              <p className="text-gray-500">Zacznij budować swoją sieć kontaktów w zakładce "Moja sieć"</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {friends.map((friend) => (
                <div key={friend.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="relative flex-shrink-0">
                    <img
                      src={friend.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(friend.name)}&background=0066cc&color=fff`}
                      alt={friend.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    {friend.isOnline && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 truncate">{friend.name}</h4>
                    {friend.title && (
                      <p className="text-sm text-gray-600 truncate">{friend.title}</p>
                    )}
                    {friend.connectedAt && (
                      <p className="text-xs text-gray-500">
                        Połączeni od {friend.connectedAt.toLocaleDateString('pl-PL')}
                      </p>
                    )}
                  </div>
                  
                  <button
                    onClick={() => handleSendMessage(friend.id)}
                    className="flex-shrink-0 p-2 text-gray-400 hover:text-blue-600 transition-colors"
                    title="Wyślij wiadomość"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FriendsList;