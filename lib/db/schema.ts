export interface UserDoc {
  id: string;
  email: string;
  displayName: string;
  avatar?: string;
  createdAt: number;
  lastActiveAt: number;
  preferences: {
    theme: 'light' | 'dark';
    language: 'fr' | 'en';
    dailyReminderTime: string;
    notificationsEnabled: boolean;
  };
  subscription: {
    plan: 'free' | 'premium';
    startedAt?: number;
    expiresAt?: number;
  };
}

export interface PrayerRequest {
  id?: string;
  userId: string;
  title: string;
  intention: string;
  category: 'Famille' | 'Santé' | 'Travail' | 'Monde' | 'Personnel';
  createdAt: number;
  prayedCount: number;
  answered: boolean;
  answeredAt?: number;
  isPublic: boolean;
}
