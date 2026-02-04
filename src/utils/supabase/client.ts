/**
 * Supabase 兼容层 - 用于迁移期间提供向后兼容
 * 
 * 警告：此文件仅用于迁移过渡期，不应用于新代码。
 * 所有新代码应直接使用 Firebase 服务：
 * import { authService, firestoreService, storageService } from '../firebase';
 */

import { authService, firestoreService } from '../firebase';

// Mock Supabase client that delegates to Firebase
export const supabase = {
  auth: {
    getSession: async () => {
      const user = authService.getCurrentUser();
      if (user) {
        const token = await authService.getIdToken();
        return {
          data: {
            session: {
              access_token: token,
              user: {
                id: user.uid,
                email: user.email,
                user_metadata: {
                  name: user.displayName
                }
              }
            }
          },
          error: null
        };
      }
      return { data: { session: null }, error: null };
    },
    
    getUser: async () => {
      const user = authService.getCurrentUser();
      if (user) {
        return {
          data: {
            user: {
              id: user.uid,
              email: user.email,
              user_metadata: {
                name: user.displayName
              }
            }
          },
          error: null
        };
      }
      return { data: { user: null }, error: null };
    },
    
    signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
      try {
        const result = await authService.signIn(email, password);
        return {
          data: {
            user: {
              id: result.user.uid,
              email: result.user.email,
              user_metadata: {
                name: result.user.displayName
              }
            },
            session: {
              access_token: await result.user.getIdToken(),
              user: {
                id: result.user.uid,
                email: result.user.email
              }
            }
          },
          error: null
        };
      } catch (error: any) {
        return { data: { user: null, session: null }, error };
      }
    },
    
    signUp: async ({ email, password }: { email: string; password: string }) => {
      try {
        const result = await authService.signUp(email, password);
        return {
          data: {
            user: {
              id: result.user.uid,
              email: result.user.email
            },
            session: null
          },
          error: null
        };
      } catch (error: any) {
        return { data: { user: null, session: null }, error };
      }
    },
    
    signOut: async () => {
      try {
        await authService.signOut();
        return { error: null };
      } catch (error) {
        return { error };
      }
    },
    
    resetPasswordForEmail: async (email: string) => {
      try {
        await authService.resetPassword(email);
        return { data: {}, error: null };
      } catch (error) {
        return { data: null, error };
      }
    },
    
    updateUser: async (updates: { password?: string; email?: string }) => {
      try {
        if (updates.password) {
          await authService.updatePassword(updates.password);
        }
        if (updates.email) {
          await authService.updateEmail(updates.email);
        }
        return { data: { user: authService.getCurrentUser() }, error: null };
      } catch (error) {
        return { data: null, error };
      }
    },
    
    onAuthStateChange: (callback: (event: string, session: any) => void) => {
      const unsubscribe = authService.onAuthChange(async (user) => {
        if (user) {
          const token = await user.getIdToken();
          callback('SIGNED_IN', {
            access_token: token,
            user: {
              id: user.uid,
              email: user.email,
              user_metadata: { name: user.displayName }
            }
          });
        } else {
          callback('SIGNED_OUT', null);
        }
      });
      return { data: { subscription: { unsubscribe } } };
    }
  },
  
  from: (table: string) => ({
    select: (columns?: string) => ({
      eq: (column: string, value: any) => ({
        single: async () => {
          // Delegate to Firestore
          try {
            if (table === 'profiles') {
              const profile = await firestoreService.getUserProfile(value);
              return { data: profile, error: null };
            }
            return { data: null, error: { code: 'PGRST116', message: 'Not found' } };
          } catch (error) {
            return { data: null, error };
          }
        },
        order: () => ({
          limit: () => ({
            then: async (resolve: any) => resolve({ data: [], error: null })
          })
        })
      }),
      order: () => ({
        limit: () => ({
          then: async (resolve: any) => resolve({ data: [], error: null })
        })
      })
    }),
    insert: (data: any) => ({
      select: () => ({
        single: async () => {
          try {
            if (table === 'profiles' && data.id) {
              await firestoreService.setUserProfile(data.id, data);
              return { data, error: null };
            }
            return { data: null, error: { message: 'Insert not supported' } };
          } catch (error) {
            return { data: null, error };
          }
        }
      })
    }),
    upsert: (data: any, options?: any) => ({
      select: () => ({
        single: async () => {
          try {
            if (table === 'profiles' && data.id) {
              await firestoreService.setUserProfile(data.id, data);
              return { data, error: null };
            }
            return { data: null, error: { message: 'Upsert not supported' } };
          } catch (error) {
            return { data: null, error };
          }
        }
      })
    }),
    update: (data: any) => ({
      eq: (column: string, value: any) => ({
        select: () => ({
          single: async () => {
            try {
              if (table === 'profiles') {
                await firestoreService.updateUserProfile(value, data);
                return { data, error: null };
              }
              return { data: null, error: { message: 'Update not supported' } };
            } catch (error) {
              return { data: null, error };
            }
          }
        })
      })
    }),
    delete: () => ({
      eq: async (column: string, value: any) => {
        // Not implemented for now
        return { error: null };
      }
    })
  }),
  
  storage: {
    from: (bucket: string) => ({
      upload: async (path: string, file: File) => {
        // TODO: Implement with Firebase Storage
        console.warn('Storage upload not yet migrated to Firebase');
        return { data: { path }, error: null };
      },
      getPublicUrl: (path: string) => {
        // TODO: Implement with Firebase Storage
        return { data: { publicUrl: '' } };
      },
      remove: async (paths: string[]) => {
        // TODO: Implement with Firebase Storage
        return { error: null };
      }
    })
  },
  
  // For Edge Functions compatibility
  functions: {
    invoke: async (functionName: string, options?: any) => {
      console.warn(`Edge function ${functionName} not yet migrated to Cloud Functions`);
      return { data: null, error: { message: 'Not implemented' } };
    }
  }
};