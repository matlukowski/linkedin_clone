import React, { useState } from "react";
import axios from "axios";
import { useAuth, useUser } from "@clerk/clerk-react";
import { X } from "lucide-react";
import ImageUploadModal from "./ImageUploadModal";

const CreatePost: React.FC<{ onPostCreated: () => void }> = ({
  onPostCreated,
}) => {
  const [postContent, setPostContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const { getToken } = useAuth();
  const { user } = useUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((postContent.trim() || selectedImage) && !isSubmitting) {
      setIsSubmitting(true);
      try {
        const token = await getToken();
        
        // Convert image to base64 if present
        let imageData = null;
        if (selectedImage) {
          const reader = new FileReader();
          imageData = await new Promise((resolve) => {
            reader.onload = () => resolve(reader.result);
            reader.readAsDataURL(selectedImage);
          });
        }

        await axios.post(
          "/api/posts",
          { 
            content: postContent,
            image: imageData 
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        
        setPostContent("");
        setSelectedImage(null);
        setImagePreview(null);
        onPostCreated(); // powiadom rodzica, że jest nowy post
      } catch (err) {
        console.error("Błąd podczas publikacji posta:", err);
        alert("Błąd podczas publikacji posta");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleImageSelect = (file: File, preview: string) => {
    setSelectedImage(file);
    setImagePreview(preview);
    setShowImageModal(false);
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
  };

  // Pobierz dane użytkownika z Clerk
  const userDisplayName = user
    ? `${user.firstName} ${user.lastName}`.trim() ||
      user.emailAddresses[0]?.emailAddress
    : "Użytkownik";
  const userImageUrl =
    user?.imageUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      userDisplayName
    )}&background=0066cc&color=fff&size=48`;

  return (
    <div className="bg-white rounded-lg shadow mb-4">
      <div className="p-4">
        <div className="flex items-center space-x-3">
          <img
            src={userImageUrl}
            alt="Twój profil"
            className="w-12 h-12 rounded-full"
          />
          <button
            className="flex-1 text-left px-4 py-3 border border-gray-300 rounded-full text-gray-500 hover:bg-gray-50 transition-colors"
            onClick={() => document.getElementById("post-input")?.focus()}
          >
            Zacznij publikację
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4">
          <textarea
            id="post-input"
            value={postContent}
            onChange={(e) => setPostContent(e.target.value)}
            placeholder="O czym chcesz napisać?"
            className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={3}
            disabled={isSubmitting}
          />

          {/* Image Preview */}
          {imagePreview && (
            <div className="mt-4 relative">
              <img
                src={imagePreview}
                alt="Podgląd zdjęcia"
                className="w-full max-h-96 object-contain rounded-lg border"
              />
              <button
                onClick={removeImage}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {(postContent || imagePreview) && (
            <div className="flex justify-end mt-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Publikowanie..." : "Publikuj"}
              </button>
            </div>
          )}
        </form>
      </div>

      <div className="border-t border-gray-200 flex items-center justify-around py-2">
        <button className="flex items-center px-4 py-2 text-gray-600 hover:bg-gray-50 rounded transition-colors">
          <span className="mr-2">🎥</span>
          Wideo
        </button>
        <button 
          onClick={() => setShowImageModal(true)}
          className="flex items-center px-4 py-2 text-gray-600 hover:bg-blue-50 hover:text-blue-600 rounded transition-all duration-200 transform hover:scale-105 hover:shadow-sm"
        >
          <span className="mr-2 transition-transform duration-200 hover:scale-110">📷</span>
          Zdjęcie
        </button>
        <button className="flex items-center px-4 py-2 text-gray-600 hover:bg-gray-50 rounded transition-colors">
          <span className="mr-2">📝</span>
          Napisz artykuł
        </button>
      </div>

      {/* Image Upload Modal */}
      <ImageUploadModal
        isOpen={showImageModal}
        onClose={() => setShowImageModal(false)}
        onImageSelect={handleImageSelect}
      />
    </div>
  );
};

export default CreatePost;
