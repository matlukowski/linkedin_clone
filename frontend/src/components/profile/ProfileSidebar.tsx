import React, { useState, useEffect } from "react";
import { useUser, useAuth } from '@clerk/clerk-react';
import { useUserSync } from "../../hooks/useUserSync";
import { connectionService } from "../../services/connectionService";
import { ProfileViewService } from "../../services/profileViewService";
import ProfileDetail from "./ProfileDetail";
import ProfilePhotoModal from "./ProfilePhotoModal";
import FriendsList from "./FriendsList";

const ProfileSidebar: React.FC = () => {
  const { user } = useUser();
  const { getToken } = useAuth();
  const { mongoUser, loading, error, refreshUser } = useUserSync();
  const [showProfile, setShowProfile] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [showFriends, setShowFriends] = useState(false);
  const [friendsCount, setFriendsCount] = useState(0);
  const [profileViewCount, setProfileViewCount] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      if (user?.id) {
        // Load friends count
        const friends = await connectionService.getFriends(user.id);
        setFriendsCount(friends.length);
        
        // Load profile view count
        const viewCount = await ProfileViewService.getProfileViewCount(user.id);
        setProfileViewCount(viewCount);
      }
    };
    loadData();
  }, [user?.id]);

  const handleProfileClick = async () => {
    if (user?.id) {
      // Record profile view (this is a self-view, but the backend will ignore it)
      try {
        const token = await getToken();
        if (token) {
          await ProfileViewService.recordProfileView(user.id, token);
        }
      } catch (error) {
        console.error('Error recording profile view:', error);
      }
    }
    setShowProfile(true);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-4">
        <div className="animate-pulse">
          <div className="h-20 bg-gray-200 rounded-t-lg"></div>
          <div className="pt-10 pb-4 text-center">
            <div className="h-4 bg-gray-200 rounded w-32 mx-auto mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-48 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-4">
        <div className="text-red-600 text-sm">
          Error loading profile: {error}
        </div>
      </div>
    );
  }

  const displayName = mongoUser
    ? `${mongoUser.firstName} ${mongoUser.lastName}`.trim() || "User"
    : "User";

  const avatarUrl = mongoUser?.imageUrl ?
    (mongoUser.imageUrl.startsWith('data:') ? mongoUser.imageUrl : `${mongoUser.imageUrl}?t=${Date.now()}`) :
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      displayName
    )}&background=0066cc&color=fff&size=80`;

  return (
    <>
      <div className="bg-white rounded-lg shadow">
        {/* Header z tłem i zdjęciem profilowym */}
        <div className="relative">
          <div className="h-20 bg-gradient-to-r from-blue-400 to-blue-600 rounded-t-lg"></div>
          <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2">
            <div className="relative group">
              <img
                src={avatarUrl}
                alt="Profil"
                className="w-16 h-16 rounded-full border-4 border-white cursor-pointer hover:opacity-80 transition-opacity"
                onClick={handleProfileClick}
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowPhotoModal(true);
                }}
                className="absolute -bottom-1 -right-1 bg-blue-600 text-white rounded-full p-1 hover:bg-blue-700 transition-colors opacity-0 group-hover:opacity-100"
                title="Zmień zdjęcie profilowe"
              >
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Informacje profilu */}
        <div className="pt-10 pb-4 text-center">
          <h3 className="font-semibold text-gray-900">{displayName}</h3>
          <p className="text-sm text-gray-600 px-4 mt-1">
            {mongoUser?.role ||
              "SaaS Developer | Buduję aplikacje, które rozwiązują realne problemy"}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Wrocław, Woj. Dolnośląskie
          </p>
        </div>

        {/* Statystyki */}
        <div className="border-t border-gray-200 py-3">
          <div className="flex justify-between items-center px-4 py-1 hover:bg-gray-50 cursor-pointer">
            <span className="text-sm text-gray-600">Wyświetlający profil</span>
            <span className="text-sm font-semibold text-blue-600">{profileViewCount}</span>
          </div>
          <div 
            className="flex justify-between items-center px-4 py-1 hover:bg-gray-50 cursor-pointer"
            onClick={() => setShowFriends(true)}
          >
            <span className="text-sm text-gray-600">Kontakty w sieci</span>
            <span className="text-sm font-semibold text-blue-600">{friendsCount}</span>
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

      {showProfile && (
        <ProfileDetail user={mongoUser} onClose={() => setShowProfile(false)} />
      )}
      
      {showPhotoModal && (
        <ProfilePhotoModal
          isOpen={showPhotoModal}
          onClose={() => setShowPhotoModal(false)}
          currentPhoto={mongoUser?.imageUrl}
          onPhotoUpdate={refreshUser}
        />
      )}

      <FriendsList
        isOpen={showFriends}
        onClose={() => setShowFriends(false)}
      />
    </>
  );
};

export default ProfileSidebar;
