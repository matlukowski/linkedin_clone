import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "@clerk/clerk-react";
import Post from "./Post";
import type { Post as PostType } from "../../types/post";
import axios from "axios";

interface PostsResponse {
  posts: PostType[];
  pagination: {
    currentPage: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  queryTime: number;
}

const Feed: React.FC = () => {
  const [posts, setPosts] = useState<PostType[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const { getToken, isSignedIn } = useAuth();

  const fetchPosts = useCallback(async (page = 1, append = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    
    try {
      const headers: any = {};
      if (isSignedIn) {
        const token = await getToken();
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }
      }

      const response = await axios.get<PostsResponse>(`/api/posts?page=${page}&limit=10`, { headers });
      const { posts: newPosts, pagination: paginationData } = response.data;
      
      if (append) {
        setPosts(prevPosts => [...prevPosts, ...newPosts]);
      } else {
        setPosts(newPosts);
      }
      
      setPagination(paginationData);
      
      // Log performance info in development
      if (response.data.queryTime) {
        console.log(`Posts loaded in ${response.data.queryTime}ms`);
      }
    } catch (error) {
      console.error("Błąd podczas pobierania postów:", error);
      if (!append) {
        setPosts([]);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [getToken, isSignedIn]);

  const handlePostDelete = useCallback((postId: string) => {
    setPosts(prevPosts => prevPosts.filter(post => post._id !== postId));
  }, []);

  const handleLikeToggle = useCallback((postId: string, newLikesCount: number, isLiked: boolean) => {
    // Optimistic update instead of refetching all posts
    setPosts(prevPosts => 
      prevPosts.map(post => 
        post._id === postId 
          ? { ...post, likesCount: newLikesCount, isLiked }
          : post
      )
    );
  }, []);

  const loadMorePosts = useCallback(() => {
    if (pagination.hasNextPage && !loadingMore) {
      fetchPosts(pagination.currentPage + 1, true);
    }
  }, [fetchPosts, pagination.hasNextPage, pagination.currentPage, loadingMore]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  if (loading) return <div>Ładowanie...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Aktualności</h2>
      {posts.length === 0 && <div>Brak postów.</div>}
      {posts.map((post) => (
        <Post 
          key={post._id} 
          post={post} 
          onLikeToggle={handleLikeToggle}
          onPostDelete={handlePostDelete}
        />
      ))}
      
      {pagination.hasNextPage && (
        <div className="mt-4 text-center">
          <button
            onClick={loadMorePosts}
            disabled={loadingMore}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {loadingMore ? "Ładowanie..." : "Załaduj więcej"}
          </button>
        </div>
      )}
    </div>
  );
};

export default Feed;
