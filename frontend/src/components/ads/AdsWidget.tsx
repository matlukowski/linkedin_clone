import React from "react";

const AdsWidget: React.FC = () => {
  return (
    <div className="bg-white rounded-lg shadow mt-4">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">Reklama</span>
          <span className="text-gray-400">⋯</span>
        </div>
      </div>

      <div className="p-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-yellow-400 rounded-full mx-auto mb-3 flex items-center justify-center">
            <span className="text-2xl">👑</span>
          </div>
          <h4 className="font-semibold text-gray-900 mb-1">Premium</h4>
          <p className="text-sm text-gray-600 mb-3">
            Mateusz, enhance your profile and get noticed
          </p>
          <button className="w-full py-2 border-2 border-blue-600 text-blue-600 rounded-full font-medium hover:bg-blue-50 transition-colors">
            Retry for free
          </button>
        </div>
      </div>

      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>
            Premium subscribers have 13x more profile views on average
          </span>
        </div>
      </div>

      {/* Druga reklama */}
      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center">
          <img
            src="https://ui-avatars.com/api/?name=M&background=0066cc&color=fff&size=40"
            alt="Wiadomości"
            className="w-10 h-10 rounded-full mr-3"
          />
          <div className="flex-1">
            <h5 className="text-sm font-medium text-gray-900">Wiadomości</h5>
            <p className="text-xs text-gray-600">
              Sprawdź najnowsze wiadomości
            </p>
          </div>
          <button className="text-gray-400 hover:text-gray-600">⋯</button>
        </div>
      </div>
    </div>
  );
};

export default AdsWidget;
