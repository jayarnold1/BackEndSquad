// src/types/community.ts
export interface Community {
  id: string;
  name: string;
  category: string;
  description: string;
  members: number;
  icon: string; // nama icon atau URL
  color: string;
  bg: string;
  image?: string;
  createdAt: string;
}

export interface Post {
  id: string;
  author: string;
  authorId: string;
  authorRole: 'user' | 'admin' | 'doctor';
  content: string;
  timestamp: string;
  likes: number;
  replies: Reply[];
}

export interface Reply {
  id: string;
  author: string;
  authorId: string;
  authorRole: 'user' | 'admin' | 'doctor';
  content: string;
  timestamp: string;
}