import mongoose, { Document } from 'mongoose';

export interface IJob extends Document {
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
  authorId: string; // Clerk user ID who posted the job
  isActive: boolean;
  applications: string[]; // Array of user IDs who applied
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date;
}

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  company: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  location: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  employmentType: {
    type: String,
    required: true,
    enum: ['full-time', 'part-time', 'contract', 'internship', 'freelance']
  },
  workplaceType: {
    type: String,
    required: true,
    enum: ['on-site', 'remote', 'hybrid']
  },
  description: {
    type: String,
    required: true,
    maxlength: 5000
  },
  requirements: [{
    type: String,
    trim: true,
    maxlength: 500
  }],
  responsibilities: [{
    type: String,
    trim: true,
    maxlength: 500
  }],
  salary: {
    min: {
      type: Number,
      min: 0
    },
    max: {
      type: Number,
      min: 0
    },
    currency: {
      type: String,
      default: 'PLN',
      maxlength: 3
    },
    period: {
      type: String,
      enum: ['monthly', 'yearly', 'hourly'],
      default: 'monthly'
    }
  },
  skills: [{
    type: String,
    trim: true,
    maxlength: 50
  }],
  experienceLevel: {
    type: String,
    required: true,
    enum: ['entry', 'mid', 'senior', 'executive']
  },
  authorId: {
    type: String,
    required: true,
    index: true
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  applications: [{
    type: String, // Clerk user IDs
    index: true
  }],
  expiresAt: {
    type: Date,
    index: true
  }
}, {
  timestamps: true
});

// Compound indexes for better query performance
jobSchema.index({ isActive: 1, createdAt: -1 });
jobSchema.index({ authorId: 1, createdAt: -1 });
jobSchema.index({ employmentType: 1, isActive: 1 });
jobSchema.index({ workplaceType: 1, isActive: 1 });
jobSchema.index({ location: 1, isActive: 1 });
jobSchema.index({ skills: 1, isActive: 1 });
jobSchema.index({ experienceLevel: 1, isActive: 1 });

// Text search index
jobSchema.index({
  title: 'text',
  company: 'text',
  description: 'text',
  location: 'text'
});

const Job = mongoose.model<IJob>('Job', jobSchema);

export default Job;