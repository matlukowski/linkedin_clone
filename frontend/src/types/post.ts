export interface Post {
  _id: string;
  author: {
    _id: string;
    name: string;
    avatarUrl?: string;
  };
  content: string;
  image?: string;
  createdAt: string;
  likesCount: number;
  isLiked: boolean;
  isOwner: boolean;
}
