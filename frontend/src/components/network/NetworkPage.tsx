import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/clerk-react';
import { connectionService, type ConnectionUser, type ConnectionRequest } from '../../services/connectionService';
import { useNotifications } from '../../contexts/NotificationContext';

const NetworkPage: React.FC = () => {
  const { user } = useUser();
  const { updateConnectionNotifications } = useNotifications();
  const [activeTab, setActiveTab] = useState<'discover' | 'pending'>('discover');
  const [potentialConnections, setPotentialConnections] = useState<ConnectionUser[]>([]);
  const [pendingRequests, setPendingRequests] = useState<ConnectionRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sentRequests, setSentRequests] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (user?.id) {
      loadData();
    }
  }, [user?.id, activeTab]);

  const loadData = async () => {
    if (!user?.id) return;
    
    setIsLoading(true);
    
    if (activeTab === 'discover') {
      const potential = await connectionService.getPotentialConnections(user.id);
      setPotentialConnections(potential);
    } else {
      const pending = await connectionService.getPendingRequests(user.id);
      setPendingRequests(pending);
    }
    
    setIsLoading(false);
  };

  const handleSendRequest = async (receiverId: string) => {
    if (!user?.id) return;
    
    const success = await connectionService.sendConnectionRequest(user.id, receiverId);
    if (success) {
      setSentRequests(prev => new Set([...prev, receiverId]));
      // Remove from potential connections
      setPotentialConnections(prev => prev.filter(conn => conn.id !== receiverId));
    }
  };

  const handleRespondToRequest = async (connectionId: string, status: 'accepted' | 'rejected') => {
    if (!user?.id) return;
    
    const success = await connectionService.respondToRequest(connectionId, status, user.id);
    if (success) {
      // Remove from pending requests
      setPendingRequests(prev => prev.filter(req => req.id !== connectionId));
      // Update connection notifications
      await updateConnectionNotifications();
    }
  };

  const renderUserCard = (connectionUser: ConnectionUser, showInviteButton = true) => (
    <div key={connectionUser.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex flex-col items-center text-center">
        <div className="relative mb-4">
          <img
            src={connectionUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(connectionUser.name)}&background=0066cc&color=fff`}
            alt={connectionUser.name}
            className="w-16 h-16 rounded-full object-cover"
          />
          {connectionUser.isOnline && (
            <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
          )}
        </div>
        
        <h3 className="font-semibold text-gray-900 mb-1">{connectionUser.name}</h3>
        {connectionUser.title && (
          <p className="text-sm text-gray-600 mb-4">{connectionUser.title}</p>
        )}
        
        {showInviteButton && (
          <button
            onClick={() => handleSendRequest(connectionUser.id)}
            disabled={sentRequests.has(connectionUser.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              sentRequests.has(connectionUser.id)
                ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {sentRequests.has(connectionUser.id) ? 'Zaproszenie wysłane' : 'Zaproś do sieci'}
          </button>
        )}
      </div>
    </div>
  );

  const renderPendingRequest = (request: ConnectionRequest) => (
    <div key={request.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center space-x-4">
        <div className="relative flex-shrink-0">
          <img
            src={request.sender.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(request.sender.name)}&background=0066cc&color=fff`}
            alt={request.sender.name}
            className="w-12 h-12 rounded-full object-cover"
          />
        </div>
        
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">{request.sender.name}</h3>
          {request.sender.title && (
            <p className="text-sm text-gray-600">{request.sender.title}</p>
          )}
          <p className="text-xs text-gray-500 mt-1">
            Wysłano {request.createdAt.toLocaleDateString('pl-PL')}
          </p>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={() => handleRespondToRequest(request.id, 'accepted')}
            className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
          >
            Akceptuj
          </button>
          <button
            onClick={() => handleRespondToRequest(request.id, 'rejected')}
            className="px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-300 transition-colors"
          >
            Odrzuć
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Moja sieć</h1>
        
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('discover')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'discover'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Odkryj ludzi
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'pending'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Zaproszenia ({pendingRequests.length})
            </button>
          </nav>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="space-y-6">
          {activeTab === 'discover' ? (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Ludzie, których możesz znać
              </h2>
              
              {potentialConnections.length === 0 ? (
                <div className="text-center py-12">
                  <div className="mb-4">
                    <svg className="w-16 h-16 mx-auto text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-2.025M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Brak nowych osób do dodania</h3>
                  <p className="text-gray-500">Wszystkie dostępne osoby są już w Twojej sieci lub mają oczekujące zaproszenia.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {potentialConnections.map(user => renderUserCard(user))}
                </div>
              )}
            </div>
          ) : (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Zaproszenia do sieci
              </h2>
              
              {pendingRequests.length === 0 ? (
                <div className="text-center py-12">
                  <div className="mb-4">
                    <svg className="w-16 h-16 mx-auto text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2 2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Brak zaproszeń</h3>
                  <p className="text-gray-500">Nie masz żadnych oczekujących zaproszeń do sieci.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingRequests.map(request => renderPendingRequest(request))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NetworkPage;