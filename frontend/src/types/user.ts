// src/types/user.ts
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  headline?: string;
  profileImage?: string;
  connections: string[];
  createdAt: Date;
}
