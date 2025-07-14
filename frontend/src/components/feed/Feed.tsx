import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "@clerk/clerk-react";
import Post from "./Post";
import type { Post as PostType } from "../../types/post";
import axios from "axios";

const Feed: React.FC = () => {
  const [posts, setPosts] = useState<PostType[]>([]);
  const [loading, setLoading] = useState(true);
  const { getToken, isSignedIn } = useAuth();

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const headers: any = {};
      if (isSignedIn) {
        const token = await getToken();
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }
      }

      const response = await axios.get("/api/posts", { headers });
      setPosts(response.data);
    } catch (error) {
      console.error("Błąd podczas pobierania postów:", error);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [getToken, isSignedIn]);

  const handlePostDelete = useCallback((postId: string) => {
    setPosts(prevPosts => prevPosts.filter(post => post._id !== postId));
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  if (loading) return <div>Ładowanie...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Aktualności</h2>
      {loading && <div>Ładowanie...</div>}
      {posts.length === 0 && <div>Brak postów.</div>}
      {posts.map((post) => (
        <Post 
          key={post._id} 
          post={post} 
          onLikeToggle={fetchPosts} 
          onPostDelete={handlePostDelete}
        />
      ))}
    </div>
  );
};

export default Feed;
