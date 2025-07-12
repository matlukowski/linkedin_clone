import React from "react";
import type { Post as PostType } from "../../types/post";

interface PostProps {
  post: PostType;
}

const Post: React.FC<PostProps> = ({ post }) => (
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
    <div className="mb-2">{post.content}</div>
    <div className="text-sm text-gray-600">👍 {post.likes ?? 0} polubień</div>
  </div>
);

export default Post;
