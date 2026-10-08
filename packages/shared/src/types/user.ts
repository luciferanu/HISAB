export interface UserProfile {
  id: string;               // Google sub ID
  email: string;
  name: string;
  picture: string;
  driveConnected?: boolean;
}

export interface SessionData {
  userId: string;
  email: string;
  name: string;
  picture: string;
  createdAt: number;
  lastActiveAt: number;
}
