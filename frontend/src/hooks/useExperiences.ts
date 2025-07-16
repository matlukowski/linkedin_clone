import { useState, useEffect, useCallback } from 'react';
import { ExperienceService } from '../services/experienceService';
import type { 
  ExperienceItem, 
  CreateExperienceInput, 
  UpdateExperienceInput, 
  ExperienceFilters,
  ExperienceStats 
} from '../services/experienceService';

interface UseExperiencesState {
  experiences: ExperienceItem[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface UseExperiencesActions {
  fetchExperiences: (filters?: ExperienceFilters) => Promise<void>;
  createExperience: (experience: CreateExperienceInput) => Promise<ExperienceItem>;
  updateExperience: (id: string, experience: UpdateExperienceInput) => Promise<ExperienceItem>;
  deleteExperience: (id: string) => Promise<void>;
  refetch: () => Promise<void>;
}

export const useExperiences = (initialFilters: ExperienceFilters = {}) => {
  const [state, setState] = useState<UseExperiencesState>({
    experiences: [],
    loading: false,
    error: null,
    totalCount: 0,
    currentPage: 1,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [filters, setFilters] = useState<ExperienceFilters>(initialFilters);

  const fetchExperiences = useCallback(async (newFilters?: ExperienceFilters) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const filtersToUse = newFilters || filters;
      const response = await ExperienceService.getExperiences(filtersToUse);
      
      setState(prev => ({
        ...prev,
        experiences: response,
        totalCount: response.length,
        currentPage: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
        loading: false,
        error: null,
      }));
      
      if (newFilters) {
        setFilters(newFilters);
      }
    } catch (error) {
      console.error('Hook error:', error);
      setState(prev => ({
        ...prev,
        experiences: [],
        loading: false,
        error: null, // Don't show error, just show empty state
      }));
    }
  }, [filters]);

  const createExperience = useCallback(async (experience: CreateExperienceInput): Promise<ExperienceItem> => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const newExperience = await ExperienceService.createExperience(experience);
      
      // Optimistic update
      setState(prev => ({
        ...prev,
        experiences: [newExperience, ...prev.experiences],
        totalCount: prev.totalCount + 1,
        loading: false,
      }));
      
      return newExperience;
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to create experience',
      }));
      throw error;
    }
  }, []);

  const updateExperience = useCallback(async (id: string, experience: UpdateExperienceInput): Promise<ExperienceItem> => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const updatedExperience = await ExperienceService.updateExperience(id, experience);
      
      // Optimistic update
      setState(prev => ({
        ...prev,
        experiences: prev.experiences.map(exp => 
          exp._id === id ? updatedExperience : exp
        ),
        loading: false,
      }));
      
      return updatedExperience;
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to update experience',
      }));
      throw error;
    }
  }, []);

  const deleteExperience = useCallback(async (id: string): Promise<void> => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      await ExperienceService.deleteExperience(id);
      
      // Optimistic update
      setState(prev => ({
        ...prev,
        experiences: prev.experiences.filter(exp => exp._id !== id),
        totalCount: prev.totalCount - 1,
        loading: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to delete experience',
      }));
      throw error;
    }
  }, []);

  const refetch = useCallback(() => fetchExperiences(), [fetchExperiences]);

  useEffect(() => {
    fetchExperiences();
  }, []);

  const actions: UseExperiencesActions = {
    fetchExperiences,
    createExperience,
    updateExperience,
    deleteExperience,
    refetch,
  };

  return {
    ...state,
    ...actions,
  };
};

// Hook for experience statistics
export const useExperienceStats = () => {
  const [stats, setStats] = useState<ExperienceStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await ExperienceService.getExperienceStats();
      setStats(data);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    loading,
    error,
    refetch: fetchStats,
  };
};