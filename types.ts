
export type SkillLevel = 'Beginner' | '2.5' | '3.0' | '3.5' | '4.0' | '4.5' | '5.0+';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // Lucide icon name mapping
  xpReward: number;
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  skillLevel: SkillLevel;
  bio?: string;
  // Gamification
  xp: number;
  level: number;
  unlockedBadgeIds: string[];
  // Daily Rewards
  lastDailyChestClaim: string | null; // ISO Date string
  freeBookingTokens: number;
}

export interface Game {
  id: string;
  hostId: string;
  courtId?: string; // Link to specific court
  location: string;
  date: string;
  time: string;
  skillLevel: SkillLevel;
  description: string;
  status: 'open' | 'matched' | 'completed';
  applicants: string[]; // User IDs
  matchedUserId?: string;
}

export interface Message {
  id: string;
  senderId: string; // 'user_me' or partnerId
  text: string;
  timestamp: string;
}

export interface Court {
  id: string;
  name: string;
  image: string;
  location: string;
  surface: 'Hard' | 'Clay' | 'Grass' | 'Carpet';
  pricePerHour: number;
  rating: number;
  availableSlots: string[];
}

export interface Booking {
  id: string;
  courtId: string;
  date: string; // e.g. "Mon, 12th"
  time: string;
  duration: number; // in hours, e.g. 1, 1.5, 2
  price: number;
  status: 'confirmed' | 'cancelled' | 'pending_invite';
  paymentStatus?: 'paid' | 'pending' | 'declined'; 
  splitWith: string[]; // User IDs
  invitedBy?: string; // If this was a split request from someone else
}

export type View = 'home' | 'matches' | 'game-details' | 'swipe' | 'inbox' | 'chat' | 'courts' | 'profile';

export interface MatchContext {
    gameId: string;
}
