import mongoose, { Schema, Document } from 'mongoose';

export interface IProfileView extends Document {
  viewerId: string; // clerkId of the user who viewed the profile
  profileOwnerId: string; // clerkId of the profile owner
  viewedAt: Date;
}

const ProfileViewSchema: Schema = new Schema(
  {
    viewerId: {
      type: String,
      required: true,
      index: true,
    },
    profileOwnerId: {
      type: String,
      required: true,
      index: true,
    },
    viewedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient queries
ProfileViewSchema.index({ profileOwnerId: 1, viewedAt: -1 });
ProfileViewSchema.index({ viewerId: 1, profileOwnerId: 1 }, { unique: true }); // Prevent duplicate views from same user

export default mongoose.model<IProfileView>('ProfileView', ProfileViewSchema);