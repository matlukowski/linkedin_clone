import React, { useState } from "react";
import axios from "axios";
import { useAuth, useUser } from "@clerk/clerk-react";

const CreatePost: React.FC<{ onPostCreated: () => void }> = ({
  onPostCreated,
}) => {
  const [postContent, setPostContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { getToken } = useAuth();
  const { user } = useUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (postContent.trim() && !isSubmitting) {
      setIsSubmitting(true);
      try {
        const token = await getToken();
        await axios.post(
          "/api/posts",
          { content: postContent },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setPostContent("");
        onPostCreated(); // powiadom rodzica, że jest nowy post
      } catch (err) {
        console.error("Błąd podczas publikacji posta:", err);
        alert("Błąd podczas publikacji posta");
      } finally {
        setIsSubmitting(false);
      }
    }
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

          {postContent && (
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
        <button className="flex items-center px-4 py-2 text-gray-600 hover:bg-gray-50 rounded transition-colors">
          <span className="mr-2">📷</span>
          Zdjęcie
        </button>
        <button className="flex items-center px-4 py-2 text-gray-600 hover:bg-gray-50 rounded transition-colors">
          <span className="mr-2">📝</span>
          Napisz artykuł
        </button>
      </div>
    </div>
  );
};

export default CreatePost;
