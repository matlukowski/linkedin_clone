import axios from 'axios';

// Local types for Experience
export interface ExperienceItem {
  _id: string;
  userId: string;
  position: string;
  company: string;
  location: string;
  startDate: string;
  endDate?: string;
  description: string;
  logo?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateExperienceInput {
  position: string;
  company: string;
  location: string;
  startDate: string;
  endDate?: string;
  description: string;
  logo?: string;
}

export interface UpdateExperienceInput extends Partial<CreateExperienceInput> {}

export interface ExperienceFilters {
  company?: string;
  position?: string;
  page?: number;
  limit?: number;
}

export interface ExperienceStats {
  totalExperiences: number;
  totalCompanies: number;
  averageExperienceLength: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(async (config) => {
  // Get token from Clerk's session
  if (typeof window !== 'undefined') {
    try {
      const clerkToken = await window.Clerk?.session?.getToken();
      if (clerkToken) {
        config.headers.Authorization = `Bearer ${clerkToken}`;
      }
    } catch (error) {
      console.log('No Clerk token available');
    }
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      console.log('Authentication error - user needs to sign in');
      // Let the error bubble up to be handled by components
    }
    return Promise.reject(error);
  }
);

export class ExperienceService {
  static async getExperiences(filters: ExperienceFilters = {}): Promise<ExperienceItem[]> {
    try {
      const params = new URLSearchParams();
      
      if (filters.company) params.append('company', filters.company);
      if (filters.position) params.append('position', filters.position);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());

      const response = await api.get<ApiResponse<ExperienceItem[]>>(
        `/experiences?${params.toString()}`
      );
      
      if (!response.data.success) {
        throw new Error(response.data.error || 'Failed to fetch experiences');
      }
      
      return response.data.data || [];
    } catch (error) {
      console.error('Error fetching experiences:', error);
      // Return empty array instead of throwing error to show "no experiences" message
      return [];
    }
  }

  static async createExperience(experience: CreateExperienceInput): Promise<ExperienceItem> {
    const response = await api.post<ApiResponse<ExperienceItem>>('/experiences', experience);
    
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to create experience');
    }
    
    return response.data.data!;
  }

  static async updateExperience(id: string, experience: UpdateExperienceInput): Promise<ExperienceItem> {
    const response = await api.put<ApiResponse<ExperienceItem>>(`/experiences/${id}`, experience);
    
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to update experience');
    }
    
    return response.data.data!;
  }

  static async deleteExperience(id: string): Promise<void> {
    const response = await api.delete<ApiResponse<{ message: string }>>(`/experiences/${id}`);
    
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to delete experience');
    }
  }

  static async getExperienceStats(): Promise<ExperienceStats> {
    const response = await api.get<ApiResponse<ExperienceStats>>('/experiences/stats');
    
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to fetch experience statistics');
    }
    
    return response.data.data!;
  }
}