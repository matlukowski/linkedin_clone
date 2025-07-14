import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";
import type { Post as PostType } from "../../types/post";

interface PostProps {
  post: PostType;
  onLikeToggle?: () => void;
}

const Post: React.FC<PostProps> = ({ post, onLikeToggle }) => {
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [isLiked, setIsLiked] = useState(post.isLiked);
  const [isLoading, setIsLoading] = useState(false);
  const { getToken, isSignedIn } = useAuth();

  const handleLikeToggle = async () => {
    if (!isSignedIn) {
      alert("Musisz być zalogowany, żeby polubić post");
      return;
    }

    if (isLoading) return;

    setIsLoading(true);
    try {
      const token = await getToken();
      const response = await axios.post(
        `/api/posts/${post._id}/like`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setLikesCount(response.data.likesCount);
      setIsLiked(response.data.isLiked);

      if (onLikeToggle) {
        onLikeToggle();
      }
    } catch (error) {
      console.error("Błąd podczas lajkowania posta:", error);
      alert("Błąd podczas lajkowania posta");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded shadow p-4 mb-4">
      <div className="flex items-center mb-2">
        <img
          src={
            post.author?.avatarUrl
              ? post.author.avatarUrl
              : "https://ui-avatars.com/api/?name=Anonim"
          }
          alt="Avatar"
          className="w-10 h-10 rounded-full mr-3"
        />
        <div>
          <div className="font-bold">{post.author?.name || "Anonim"}</div>
          <div className="text-xs text-gray-500">
            {new Date(post.createdAt).toLocaleString()}
          </div>
        </div>
      </div>
      <div className="mb-3">{post.content}</div>
      
      {/* Display image if present */}
      {post.image && (
        <div className="mb-3">
          <img
            src={post.image}
            alt="Post image"
            className="w-full max-h-96 object-cover rounded-lg border"
          />
        </div>
      )}

      <div className="border-t pt-3">
        <button
          onClick={handleLikeToggle}
          disabled={isLoading}
          className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
            isLiked
              ? "bg-blue-50 text-blue-600 hover:bg-blue-100"
              : "text-gray-600 hover:bg-gray-50"
          } ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          <span className="text-lg">{isLiked ? "👍" : "👍"}</span>
          <span className="text-sm font-medium">
            {isLiked ? "Polubione" : "Polub"}
          </span>
          <span className="text-sm text-gray-500">({likesCount})</span>
        </button>
      </div>
    </div>
  );
};

export default Post;
