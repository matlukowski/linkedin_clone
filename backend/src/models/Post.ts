import mongoose, { Schema, Document } from "mongoose";

export interface IPost extends Document {
  content: string;
  author: mongoose.Types.ObjectId;
  likes: mongoose.Types.ObjectId[];
  image?: string;
  video?: string;
  createdAt: Date;
  updatedAt: Date;
}

const postSchema = new Schema(
  {
    content: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    likes: {
      type: [Schema.Types.ObjectId],
      ref: "User",
      default: [],
    },
    image: {
      type: String,
      required: false,
    },
    video: {
      type: String,
      required: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model<IPost>("Post", postSchema);
