import mongoose, { Schema, Document } from 'mongoose';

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

export interface ExperienceDocument extends Omit<ExperienceItem, '_id'>, Document {}

const experienceSchema = new Schema<ExperienceDocument>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    position: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    company: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      index: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    startDate: {
      type: String,
      required: true,
    },
    endDate: {
      type: String,
      default: null,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    logo: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'experiences',
  }
);

// Indexes for better query performance
experienceSchema.index({ userId: 1, createdAt: -1 });
experienceSchema.index({ company: 1 });
experienceSchema.index({ position: 1 });

// Virtual for auto-generating logo if not provided
experienceSchema.virtual('autoLogo').get(function(this: ExperienceDocument) {
  if (this.logo) return this.logo;
  
  const companyInitials = this.company
    .split(' ')
    .map((word: string) => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);
  
  const colors = ['0066cc', '16a34a', 'dc2626', '7c3aed', 'ea580c', '0891b2'];
  const colorIndex = this.company.length % colors.length;
  const color = colors[colorIndex];
  
  return `https://ui-avatars.com/api/?name=${companyInitials}&background=${color}&color=fff&size=48`;
});

// Ensure virtual fields are included in JSON output
experienceSchema.set('toJSON', { virtuals: true });
experienceSchema.set('toObject', { virtuals: true });

export const Experience = mongoose.model<ExperienceDocument>('Experience', experienceSchema);