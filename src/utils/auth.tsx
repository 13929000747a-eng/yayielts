// This file is deprecated - use /utils/auth.ts instead
// Re-exporting from the main auth module to maintain compatibility
import { 
  User,
  signUp, 
  signIn, 
  signOut, 
  getCurrentSession,
  onAuthStateChange,
  resetPassword,
  updatePassword,
  updateProfile
} from './auth'

export { 
  User,
  signUp, 
  signIn, 
  signOut, 
  getCurrentSession,
  onAuthStateChange,
  resetPassword,
  updatePassword,
  updateProfile
}

export interface AuthState {
  user: User | null
  isLoading: boolean
  accessToken: string | null
}