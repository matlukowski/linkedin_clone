import type { Job, JobFilters, JobFormData } from '../types/job';

const API_BASE_URL = 'http://localhost:5000/api';

// Extend window type for Clerk
declare global {
  interface Window {
    __clerk?: {
      session?: {
        getToken: () => Promise<string>;
      };
    };
  }
}

class JobService {
  private async getAuthHeaders() {
    // Get token from localStorage for simplicity
    // In a production app, you'd want to use Clerk's getToken() method
    const token = localStorage.getItem('__clerk_token') || '';
    
    return {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
    };
  }

  async getJobs(filters: JobFilters = {}, page = 1, limit = 20) {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v != null))
      });

      const response = await fetch(`${API_BASE_URL}/jobs?${params}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch jobs');
      }

      return data.data;
    } catch (error) {
      console.error('Error fetching jobs:', error);
      throw error;
    }
  }

  async getJobById(id: string): Promise<Job> {
    try {
      const response = await fetch(`${API_BASE_URL}/jobs/${id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch job');
      }

      return data.data;
    } catch (error) {
      console.error('Error fetching job:', error);
      throw error;
    }
  }

  async createJob(jobData: JobFormData): Promise<Job> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/jobs`, {
        method: 'POST',
        headers,
        body: JSON.stringify(jobData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create job');
      }

      return data.data;
    } catch (error) {
      console.error('Error creating job:', error);
      throw error;
    }
  }

  async updateJob(id: string, jobData: Partial<JobFormData>): Promise<Job> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/jobs/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(jobData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update job');
      }

      return data.data;
    } catch (error) {
      console.error('Error updating job:', error);
      throw error;
    }
  }

  async deleteJob(id: string): Promise<void> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/jobs/${id}`, {
        method: 'DELETE',
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete job');
      }
    } catch (error) {
      console.error('Error deleting job:', error);
      throw error;
    }
  }

  async applyToJob(id: string): Promise<void> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/jobs/${id}/apply`, {
        method: 'POST',
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to apply to job');
      }
    } catch (error) {
      console.error('Error applying to job:', error);
      throw error;
    }
  }

  async getMyJobPostings(page = 1, limit = 10) {
    try {
      const headers = await this.getAuthHeaders();
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      const response = await fetch(`${API_BASE_URL}/jobs/my/postings?${params}`, {
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch your job postings');
      }

      return data.data;
    } catch (error) {
      console.error('Error fetching user job postings:', error);
      throw error;
    }
  }
}

export const jobService = new JobService();