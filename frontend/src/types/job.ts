export interface Job {
  _id: string;
  title: string;
  company: string;
  location: string;
  employmentType: 'full-time' | 'part-time' | 'contract' | 'internship' | 'freelance';
  workplaceType: 'on-site' | 'remote' | 'hybrid';
  description: string;
  requirements?: string[];
  responsibilities?: string[];
  salary?: {
    min?: number;
    max?: number;
    currency: string;
    period: 'monthly' | 'yearly' | 'hourly';
  };
  skills: string[];
  experienceLevel: 'entry' | 'mid' | 'senior' | 'executive';
  authorId: string;
  applicationsCount: number;
  createdAt: string;
  author?: {
    name: string;
    avatar?: string;
    role?: string;
  };
}

export interface JobFilters {
  search?: string;
  employmentType?: string;
  workplaceType?: string;
  experienceLevel?: string;
  location?: string;
  skills?: string;
}

export interface JobFormData {
  title: string;
  company: string;
  location: string;
  employmentType: 'full-time' | 'part-time' | 'contract' | 'internship' | 'freelance';
  workplaceType: 'on-site' | 'remote' | 'hybrid';
  description: string;
  requirements: string[];
  responsibilities: string[];
  salary?: {
    min?: number;
    max?: number;
    currency: string;
    period: 'monthly' | 'yearly' | 'hourly';
  };
  skills: string[];
  experienceLevel: 'entry' | 'mid' | 'senior' | 'executive';
  expiresAt?: string;
}