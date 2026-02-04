import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updatePassword,
  updateEmail,
  onAuthStateChanged,
  User,
  UserCredential,
  verifyPasswordResetCode,
  confirmPasswordReset
} from 'firebase/auth';
import { auth } from '../../firebase/config';

export interface AuthError {
  code: string;
  message: string;
}

export const authService = {
  /**
   * 用户登录
   */
  signIn: async (email: string, password: string): Promise<UserCredential> => {
    try {
      return await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      throw {
        code: error.code,
        message: error.message
      } as AuthError;
    }
  },
  
  /**
   * 用户注册
   */
  signUp: async (email: string, password: string): Promise<UserCredential> => {
    try {
      return await createUserWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      throw {
        code: error.code,
        message: error.message
      } as AuthError;
    }
  },
  
  /**
   * 用户登出
   */
  signOut: async (): Promise<void> => {
    try {
      await firebaseSignOut(auth);
    } catch (error: any) {
      throw {
        code: error.code,
        message: error.message
      } as AuthError;
    }
  },
  
  /**
   * 发送密码重置邮件
   */
  resetPassword: async (email: string): Promise<void> => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      throw {
        code: error.code,
        message: error.message
      } as AuthError;
    }
  },

  /**
   * 验证重置代码
   */
  verifyPasswordResetCode: async (code: string): Promise<string> => {
    try {
      const email = await verifyPasswordResetCode(auth, code);
      return email;
    } catch (error: any) {
      throw {
        code: error.code,
        message: error.message
      } as AuthError;
    }
  },

  /**
   * 确认重置密码
   */
  confirmPasswordReset: async (code: string, newPassword: string): Promise<void> => {
    try {
      await confirmPasswordReset(auth, code, newPassword);
    } catch (error: any) {
      throw {
        code: error.code,
        message: error.message
      } as AuthError;
    }
  },
  
  /**
   * 更新密码
   */
  updatePassword: async (newPassword: string): Promise<void> => {
    const user = auth.currentUser;
    if (!user) {
      throw { code: 'auth/no-user', message: 'No user logged in' } as AuthError;
    }
    
    try {
      await updatePassword(user, newPassword);
    } catch (error: any) {
      throw {
        code: error.code,
        message: error.message
      } as AuthError;
    }
  },
  
  /**
   * 更新邮箱
   */
  updateEmail: async (newEmail: string): Promise<void> => {
    const user = auth.currentUser;
    if (!user) {
      throw { code: 'auth/no-user', message: 'No user logged in' } as AuthError;
    }
    
    try {
      await updateEmail(user, newEmail);
    } catch (error: any) {
      throw {
        code: error.code,
        message: error.message
      } as AuthError;
    }
  },
  
  /**
   * 监听认证状态变化
   */
  onAuthChange: (callback: (user: User | null) => void) => {
    return onAuthStateChanged(auth, callback);
  },
  
  /**
   * 获取当前用户
   */
  getCurrentUser: (): User | null => {
    return auth.currentUser;
  },
  
  /**
   * 获取当前用户的 ID Token
   */
  getIdToken: async (): Promise<string | null> => {
    const user = auth.currentUser;
    if (!user) return null;
    
    try {
      return await user.getIdToken();
    } catch (error) {
      console.error('Failed to get ID token:', error);
      return null;
    }
  }
};
