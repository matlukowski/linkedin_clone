import React from 'react';
import { simulateNewMessage, simulateNewConnectionRequest } from '../../utils/notifications';

const NotificationTest: React.FC = () => {
  // Only show in development
  if (process.env.NODE_ENV !== 'development') return null;

  return (
    <div className="fixed bottom-4 right-4 bg-white border border-gray-300 rounded-lg shadow-lg p-4 z-50">
      <h4 className="text-sm font-semibold mb-2">🧪 Test Powiadomień</h4>
      <div className="space-y-2">
        <button
          onClick={simulateNewMessage}
          className="w-full px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
        >
          📧 Symuluj nową wiadomość
        </button>
        <button
          onClick={simulateNewConnectionRequest}
          className="w-full px-3 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600"
        >
          👥 Symuluj zaproszenie
        </button>
      </div>
    </div>
  );
};

export default NotificationTest;