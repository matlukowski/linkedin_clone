import React, { useEffect, useState, useCallback } from "react";
import Post from "./Post";
import type { Post as PostType } from "../../types/post";
import axios from "axios";
import CreatePost from "./CreatePost";

const Feed: React.FC = () => {
  const [posts, setPosts] = useState<PostType[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = useCallback(() => {
    setLoading(true);
    axios
      .get("/api/posts")
      .then((res) => setPosts(res.data))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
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
        <Post key={post._id} post={post} />
      ))}
    </div>
  );
};

export default Feed;
