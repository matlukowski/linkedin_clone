import React from 'react';
import type { ChatUser } from '../../types/chat';

interface UsersListProps {
  users: ChatUser[];
  onUserSelect: (userId: string) => void;
  isLoading?: boolean;
}

const UsersList: React.FC<UsersListProps> = ({
  users,
  onUserSelect,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="p-4 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-500">Ładowanie użytkowników...</p>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        <div className="mb-4">
          <svg className="w-12 h-12 mx-auto text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-2.025M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        </div>
        <p>Brak dostępnych użytkowników</p>
      </div>
    );
  }

  return (
    <div className="overflow-y-auto">
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Rozpocznij nową rozmowę</h3>
      </div>
      
      {users.map((user) => (
        <div
          key={user.id}
          onClick={() => onUserSelect(user.id)}
          className="p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center space-x-3">
            <div className="relative flex-shrink-0">
              <img
                src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=0066cc&color=fff`}
                alt={user.name}
                className="w-10 h-10 rounded-full object-cover"
              />
              {user.isOnline && (
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-gray-900 truncate">
                {user.name}
              </h4>
              {user.title && (
                <p className="text-xs text-gray-500 truncate">{user.title}</p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default UsersList;