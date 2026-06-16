export interface User {
  id: number;
  email: string;
  username: string;
}

export interface Project {
  title: string;
  description: string;
}

export interface Site {
  id: string;
  userId: number;
  title: string;
  theme: 'minimal' | 'tech' | 'warm';
  fullName: string;
  jobTitle: string;
  bio: string;
  skills: string[];
  projects: Project[];
  profileImage: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  loading: boolean;
  error: string | null;
}
