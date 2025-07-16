import axios from 'axios';

const NEWS_API_KEY = 'df8e5df411c6416e896d06b6eee1b6a4';
const NEWS_API_BASE_URL = 'https://newsapi.org/v2';

export interface NewsArticle {
  source: {
    id: string | null;
    name: string;
  };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
}

export interface NewsResponse {
  status: string;
  totalResults: number;
  articles: NewsArticle[];
}

const newsApi = axios.create({
  baseURL: NEWS_API_BASE_URL,
  headers: {
    'Authorization': `Bearer ${NEWS_API_KEY}`,
    'Content-Type': 'application/json',
  },
});

export class NewsService {
  static async getTopHeadlines(
    country: string = 'us',
    category?: string,
    pageSize: number = 10
  ): Promise<NewsArticle[]> {
    try {
      const params: any = {
        country,
        pageSize,
        apiKey: NEWS_API_KEY,
      };

      if (category) {
        params.category = category;
      }

      const response = await newsApi.get<NewsResponse>('/top-headlines', { params });
      
      if (response.data.status === 'ok') {
        return response.data.articles;
      } else {
        throw new Error('Failed to fetch news');
      }
    } catch (error) {
      console.error('Error fetching news:', error);
      throw error;
    }
  }

  static async searchNews(
    query: string,
    pageSize: number = 10,
    sortBy: string = 'publishedAt'
  ): Promise<NewsArticle[]> {
    try {
      const params = {
        q: query,
        pageSize,
        sortBy,
        apiKey: NEWS_API_KEY,
      };

      const response = await newsApi.get<NewsResponse>('/everything', { params });
      
      if (response.data.status === 'ok') {
        return response.data.articles;
      } else {
        throw new Error('Failed to search news');
      }
    } catch (error) {
      console.error('Error searching news:', error);
      throw error;
    }
  }

  static async getBusinessNews(pageSize: number = 10): Promise<NewsArticle[]> {
    return this.getTopHeadlines('us', 'business', pageSize);
  }

  static async getTechnologyNews(pageSize: number = 10): Promise<NewsArticle[]> {
    return this.getTopHeadlines('us', 'technology', pageSize);
  }

  static formatTimeAgo(publishedAt: string): string {
    const now = new Date();
    const publishedDate = new Date(publishedAt);
    const diffInMs = now.getTime() - publishedDate.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInDays > 0) {
      return `${diffInDays} ${diffInDays === 1 ? 'day' : 'days'} ago`;
    } else if (diffInHours > 0) {
      return `${diffInHours} ${diffInHours === 1 ? 'hour' : 'hours'} ago`;
    } else {
      return 'Just now';
    }
  }
}