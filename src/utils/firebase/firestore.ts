import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc,
  deleteDoc,
  collection, 
  query, 
  where, 
  orderBy, 
  limit,
  getDocs,
  addDoc,
  Timestamp,
  DocumentData
} from 'firebase/firestore';
import { db } from '../../firebase/config';

export interface UserProfile {
  name: string;
  age: string;
  gender: string;
  occupation: string;
  hometown: string;
  interests: string[];
  personality: string[];
  studyGoals: string;
  targetScore: string | number;
  avatarUrl?: string;
  email?: string;
  phone?: string;
  membershipLevel?: string;
  
  // Extended profile fields
  username?: string;
  full_name?: string;
  date_of_birth?: string;
  location?: string;
  bio?: string;
  english_level?: 'beginner' | 'intermediate' | 'advanced' | 'native';
  learning_style?: 'visual' | 'auditory' | 'kinesthetic' | 'reading_writing';
  study_frequency?: 'daily' | 'weekly' | 'monthly' | 'occasional';
  personality_traits?: string[];
  
  createdAt?: any;
  updatedAt?: any;
}

export interface ProgressStats {
  totalPracticeTime: number;
  totalSessions: number;
  averageScore: number;
  improvementRate: number;
  currentStreak: number;
  longestStreak: number;
  weaknessAreas: string[];
  strengthAreas: string[];
  bandScoreProgress: BandScoreData[];
}

export interface BandScoreData {
  date: string;
  fluency: number;
  lexical: number;
  grammar: number;
  pronunciation: number;
  overall: number;
}

export interface PracticeSession {
  id?: string;
  type: 'repetitive' | 'sentence-builder' | 'templates' | 'shadowing' | 'chat';
  score: number;
  timeSpent: number;
  date: string;
  feedback: string;
  questionId?: string;
  templateId?: string;
  contentId?: string;
}

export interface Goal {
  id?: string;
  type: 'band-score' | 'practice-time' | 'streak' | 'skill-focus';
  target: number;
  current: number;
  deadline: string;
  description: string;
  isCompleted: boolean;
}

export interface ActivityData {
  date: string;
  repetitivePractice: number;
  sentenceBuilder: number;
  templates: number;
  shadowing: number;
  chat: number;
}

export const firestoreService = {
  /**
   * 获取用户资料
   */
  getUserProfile: async (userId: string): Promise<UserProfile | null> => {
    try {
      const docRef = doc(db, 'users', userId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return docSnap.data() as UserProfile;
      }
      return null;
    } catch (error) {
      console.error('Error getting user profile:', error);
      throw error;
    }
  },
  
  /**
   * 创建或更新用户资料
   */
  setUserProfile: async (userId: string, profile: Partial<UserProfile>): Promise<void> => {
    try {
      const docRef = doc(db, 'users', userId);
      const timestamp = Timestamp.now();
      
      await setDoc(docRef, {
        ...profile,
        updatedAt: timestamp,
        createdAt: timestamp
      }, { merge: true });
    } catch (error) {
      console.error('Error setting user profile:', error);
      throw error;
    }
  },
  
  /**
   * 更新用户资料
   */
  updateUserProfile: async (userId: string, updates: Partial<UserProfile>): Promise<void> => {
    try {
      const docRef = doc(db, 'users', userId);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  },
  
  /**
   * 获取进度统计
   */
  getProgressStats: async (userId: string): Promise<ProgressStats | null> => {
    try {
      const docRef = doc(db, 'users', userId, 'progress', 'stats');
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return docSnap.data() as ProgressStats;
      }
      return null;
    } catch (error) {
      console.error('Error getting progress stats:', error);
      throw error;
    }
  },
  
  /**
   * 更新进度统计
   */
  updateProgressStats: async (userId: string, stats: Partial<ProgressStats>): Promise<void> => {
    try {
      const docRef = doc(db, 'users', userId, 'progress', 'stats');
      await setDoc(docRef, stats, { merge: true });
    } catch (error) {
      console.error('Error updating progress stats:', error);
      throw error;
    }
  },
  
  /**
   * 获取练习会话列表
   */
  getProgressSessions: async (userId: string, limitCount = 20): Promise<PracticeSession[]> => {
    try {
      const sessionsRef = collection(db, 'users', userId, 'sessions');
      const q = query(
        sessionsRef, 
        orderBy('date', 'desc'), 
        limit(limitCount)
      );
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      } as PracticeSession));
    } catch (error) {
      console.error('Error getting progress sessions:', error);
      throw error;
    }
  },
  
  /**
   * 添加练习会话
   */
  addProgressSession: async (userId: string, session: PracticeSession): Promise<string> => {
    try {
      const sessionsRef = collection(db, 'users', userId, 'sessions');
      const docRef = await addDoc(sessionsRef, {
        ...session,
        date: session.date || new Date().toISOString()
      });
      return docRef.id;
    } catch (error) {
      console.error('Error adding progress session:', error);
      throw error;
    }
  },
  
  /**
   * 获取学习目标列表
   */
  getGoals: async (userId: string): Promise<Goal[]> => {
    try {
      const goalsRef = collection(db, 'users', userId, 'goals');
      const q = query(goalsRef, orderBy('deadline', 'asc'));
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      } as Goal));
    } catch (error) {
      console.error('Error getting goals:', error);
      throw error;
    }
  },
  
  /**
   * 添加学习目标
   */
  addGoal: async (userId: string, goal: Goal): Promise<string> => {
    try {
      const goalsRef = collection(db, 'users', userId, 'goals');
      const docRef = await addDoc(goalsRef, goal);
      return docRef.id;
    } catch (error) {
      console.error('Error adding goal:', error);
      throw error;
    }
  },
  
  /**
   * 更新学习目标
   */
  updateGoal: async (userId: string, goalId: string, updates: Partial<Goal>): Promise<void> => {
    try {
      const docRef = doc(db, 'users', userId, 'goals', goalId);
      await updateDoc(docRef, updates);
    } catch (error) {
      console.error('Error updating goal:', error);
      throw error;
    }
  },
  
  /**
   * 删除学习目标
   */
  deleteGoal: async (userId: string, goalId: string): Promise<void> => {
    try {
      const docRef = doc(db, 'users', userId, 'goals', goalId);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Error deleting goal:', error);
      throw error;
    }
  },
  
  /**
   * 获取活动数据（按日期范围）
   */
  getActivityData: async (userId: string, startDate: string): Promise<ActivityData[]> => {
    try {
      const activityRef = collection(db, 'users', userId, 'activity');
      const q = query(
        activityRef,
        where('date', '>=', startDate),
        orderBy('date', 'asc')
      );
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => doc.data() as ActivityData);
    } catch (error) {
      console.error('Error getting activity data:', error);
      throw error;
    }
  }
};
