import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";
import { MoreHorizontal, Trash2 } from "lucide-react";
import type { Post as PostType } from "../../types/post";
import DeleteConfirmModal from "./DeleteConfirmModal";

interface PostProps {
  post: PostType;
  onLikeToggle?: (postId: string, newLikesCount: number, isLiked: boolean) => void;
  onPostDelete?: (postId: string) => void;
}

const Post: React.FC<PostProps> = ({ post, onLikeToggle, onPostDelete }) => {
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [isLiked, setIsLiked] = useState(post.isLiked);
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const { getToken, isSignedIn } = useAuth();

  const handleLikeToggle = async () => {
    if (!isSignedIn) {
      alert("Musisz być zalogowany, żeby polubić post");
      return;
    }

    if (isLoading) return;

    // Optimistic update
    const newIsLiked = !isLiked;
    const newLikesCount = newIsLiked ? likesCount + 1 : likesCount - 1;
    
    setIsLiked(newIsLiked);
    setLikesCount(newLikesCount);
    
    // Notify parent immediately
    if (onLikeToggle) {
      onLikeToggle(post._id, newLikesCount, newIsLiked);
    }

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

      // Update with server response in case there were conflicts
      setLikesCount(response.data.likesCount);
      setIsLiked(response.data.isLiked);

      // Update parent with final values
      if (onLikeToggle) {
        onLikeToggle(post._id, response.data.likesCount, response.data.isLiked);
      }
    } catch (error) {
      // Revert optimistic update on error
      setIsLiked(!newIsLiked);
      setLikesCount(likesCount);
      
      if (onLikeToggle) {
        onLikeToggle(post._id, likesCount, !newIsLiked);
      }
      console.error("Błąd podczas lajkowania posta:", error);
      alert("Błąd podczas lajkowania posta");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!isSignedIn) {
      alert("Musisz być zalogowany, żeby usunąć post");
      return;
    }

    setIsDeleting(true);
    try {
      const token = await getToken();
      await axios.delete(`/api/posts/${post._id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (onPostDelete) {
        onPostDelete(post._id);
      }
      setShowDeleteModal(false);
    } catch (error) {
      console.error("Błąd podczas usuwania posta:", error);
      alert("Błąd podczas usuwania posta");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="bg-white rounded shadow p-4 mb-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center">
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

        {/* Delete button - only show for post owner */}
        {post.isOwner && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-all duration-200"
            >
              <MoreHorizontal size={20} />
            </button>

            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border z-10">
                <button
                  onClick={() => {
                    setShowDeleteModal(true);
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center px-4 py-2 text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={16} className="mr-2" />
                  Usuń post
                </button>
              </div>
            )}
          </div>
        )}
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

      {/* Display video if present */}
      {post.video && (
        <div className="mb-3">
          <video
            src={post.video}
            controls
            className="w-full max-h-96 rounded-lg border bg-black"
            preload="metadata"
          >
            Twoja przeglądarka nie obsługuje odtwarzacza wideo.
          </video>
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

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
};

export default Post;
