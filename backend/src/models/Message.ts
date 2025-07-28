import mongoose, { Schema, Document } from "mongoose";

export interface IMessage extends Document {
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
  conversationId: string;
}

const MessageSchema: Schema = new Schema(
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
    content: {
      type: String,
      required: true,
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    conversationId: {
      type: String,
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for optimal query performance
MessageSchema.index({ conversationId: 1, timestamp: -1 }); // For getting messages in a conversation
MessageSchema.index({ senderId: 1, receiverId: 1 }); // For direct message queries
MessageSchema.index({ receiverId: 1, isRead: 1, conversationId: 1 }); // For unread message counts
MessageSchema.index({ conversationId: 1, receiverId: 1, isRead: 1 }); // For marking messages as read

export default mongoose.model<IMessage>("Message", MessageSchema);