import React, { useState } from "react";
import { X } from "lucide-react";
import Experience from "./Experience";
import ProfilePhotoModal from "./ProfilePhotoModal";
import { useUserSync } from "../../hooks/useUserSync";

interface MongoUser {
  clerkId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  imageUrl?: string;
  role?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ProfileDetailProps {
  user: MongoUser | null;
  onClose: () => void;
}

const ProfileDetail: React.FC<ProfileDetailProps> = ({ user, onClose }) => {
  const { refreshUser } = useUserSync();
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  
  if (!user) return null;

  const displayName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || "User";
  const avatarUrl = user.imageUrl ? 
    (user.imageUrl.startsWith('data:') ? user.imageUrl : `${user.imageUrl}?t=${Date.now()}`) : 
    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=0066cc&color=fff&size=120`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="relative">
          <div className="h-32 bg-gradient-to-r from-blue-400 to-blue-600 rounded-t-lg"></div>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white hover:text-gray-200 transition-colors"
          >
            <X size={24} />
          </button>
          <div className="absolute -bottom-16 left-8">
            <div className="relative group">
              <img
                src={avatarUrl}
                alt="Profile"
                className="w-32 h-32 rounded-full border-4 border-white"
              />
              <button
                onClick={() => setShowPhotoModal(true)}
                className="absolute -bottom-2 -right-2 bg-blue-600 text-white rounded-full p-2 hover:bg-blue-700 transition-colors opacity-0 group-hover:opacity-100"
                title="Zmień zdjęcie profilowe"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Profile Content */}
        <div className="pt-20 px-8 pb-8">
          {/* Basic Info */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{displayName}</h1>
            <p className="text-lg text-gray-600 mb-4">
              {user.role || "SaaS Developer | Buduję aplikacje, które rozwiązują realne problemy"}
            </p>
            <p className="text-sm text-gray-500 mb-6">Wrocław, Woj. Dolnośląskie</p>
          </div>

          {/* Contact Info */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Informacje kontaktowe</h2>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center mb-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                  <span className="text-blue-600">📧</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Email</p>
                  <p className="text-gray-600">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3">
                  <span className="text-green-600">💼</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Stanowisko</p>
                  <p className="text-gray-600">{user.role || "SaaS Developer"}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Experience Section */}
          <Experience />

          {/* Member Since */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Członek od: {user.createdAt ? new Date(user.createdAt).toLocaleDateString('pl-PL') : 'Nieznane'}
            </p>
          </div>
        </div>
      </div>
      
      {showPhotoModal && (
        <ProfilePhotoModal
          isOpen={showPhotoModal}
          onClose={() => setShowPhotoModal(false)}
          currentPhoto={user?.imageUrl}
          onPhotoUpdate={refreshUser}
        />
      )}
    </div>
  );
};

export default ProfileDetail;