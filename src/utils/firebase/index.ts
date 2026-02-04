// Firebase Services
export { authService } from './auth';
export { firestoreService } from './firestore';
export { storageService } from './storage';

// Re-export types
export type { AuthError } from './auth';
export type { 
  UserProfile, 
  ProgressStats, 
  BandScoreData,
  PracticeSession,
  Goal,
  ActivityData
} from './firestore';
export type { UploadProgress } from './storage';
