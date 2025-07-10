import React from "react";

const ProfileSidebar: React.FC = () => {
  return (
    <div className="bg-white rounded-lg shadow">
      {/* Header z tłem i zdjęciem profilowym */}
      <div className="relative">
        <div className="h-20 bg-gradient-to-r from-blue-400 to-blue-600 rounded-t-lg"></div>
        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2">
          <img
            src="https://ui-avatars.com/api/?name=Mateusz+Łukowski&background=0066cc&color=fff&size=80"
            alt="Profil"
            className="w-16 h-16 rounded-full border-4 border-white"
          />
        </div>
      </div>

      {/* Informacje profilu */}
      <div className="pt-10 pb-4 text-center">
        <h3 className="font-semibold text-gray-900">Mateusz Łukowski</h3>
        <p className="text-sm text-gray-600 px-4 mt-1">
          SaaS Developer | Buduję aplikacje, które rozwiązują realne problemy
        </p>
        <p className="text-xs text-gray-500 mt-1">Wrocław, Woj. Dolnośląskie</p>
      </div>

      {/* Statystyki */}
      <div className="border-t border-gray-200 py-3">
        <div className="flex justify-between items-center px-4 py-1 hover:bg-gray-50 cursor-pointer">
          <span className="text-sm text-gray-600">Wyświetlający profil</span>
          <span className="text-sm font-semibold text-blue-600">25</span>
        </div>
        <div className="flex justify-between items-center px-4 py-1 hover:bg-gray-50 cursor-pointer">
          <span className="text-sm text-gray-600">Wyświetlenia publikacji</span>
          <span className="text-sm font-semibold text-blue-600">159</span>
        </div>
      </div>

      {/* Premium */}
      <div className="border-t border-gray-200 p-4">
        <p className="text-xs text-gray-600 mb-2">
          Osiągnij swoje cele zawodowe dzięki Premium
        </p>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-yellow-400 rounded mr-2"></div>
          <span className="text-sm font-semibold">Wzrów za 0 PLN</span>
        </div>
      </div>

      {/* Menu */}
      <div className="border-t border-gray-200">
        <div className="p-4 hover:bg-gray-50 cursor-pointer">
          <div className="flex items-center text-sm text-gray-600">
            <span className="mr-2">📌</span>
            Zapisane
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSidebar;
