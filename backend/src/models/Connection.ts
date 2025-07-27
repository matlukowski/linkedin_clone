import mongoose, { Schema, Document } from "mongoose";

export interface IConnection extends Document {
  senderId: string; // clerkId of user who sent invitation
  receiverId: string; // clerkId of user who received invitation
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

const ConnectionSchema: Schema = new Schema(
  {
    senderId: {
      type: String,
      required: true,
      index: true,
    },
    receiverId: {
      type: String,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure unique connection between two users
ConnectionSchema.index({ senderId: 1, receiverId: 1 }, { unique: true });

// Index for finding all connections for a user
ConnectionSchema.index({ senderId: 1, status: 1 });
ConnectionSchema.index({ receiverId: 1, status: 1 });

export default mongoose.model<IConnection>("UserConnection", ConnectionSchema);