import { useState, useEffect, useCallback } from "react";
import { NewsService, type NewsArticle } from "../services/newsService";

interface UseNewsState {
  articles: NewsArticle[];
  loading: boolean;
  error: string | null;
}

export const useNews = (category?: string) => {
  const [state, setState] = useState<UseNewsState>({
    articles: [],
    loading: false,
    error: null,
  });

  const fetchNews = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      let articles: NewsArticle[];

      if (category === "business") {
        articles = await NewsService.getBusinessNews(8);
      } else if (category === "technology") {
        articles = await NewsService.getTechnologyNews(8);
      } else {
        articles = await NewsService.getTopHeadlines("us", undefined, 8);
      }

      setState((prev) => ({
        ...prev,
        articles,
        loading: false,
      }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : "Failed to fetch news",
      }));
    }
  }, [category]);

  const refetch = useCallback(() => {
    fetchNews();
  }, [fetchNews]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  return {
    ...state,
    refetch,
  };
};
