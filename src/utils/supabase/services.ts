import { supabase } from './client';

// User Profile Service
export const profileService = {
  async getProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error) throw error;
    return data;
  },

  async createProfile(userId: string, profileData: {
    username?: string;
    full_name?: string;
    target_score?: number;
    study_goals?: string;
  }) {
    const { data, error } = await supabase
      .from('profiles')
      .insert([
        {
          id: userId,
          ...profileData
        }
      ])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async updateProfile(userId: string, updates: any) {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
};

// Admin Authentication Service
export const adminService = {
  async verifyAdminKey(adminKey: string) {
    try {
      // Try to use Supabase Edge Function first
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        // Use Edge Function for secure verification
        const { data, error } = await supabase.functions.invoke('admin-verify', {
          body: { adminKey },
          headers: {
            Authorization: `Bearer ${session.access_token}`
          }
        });

        if (data?.success) {
          // Store admin session
          localStorage.setItem('psyduck_admin_session', JSON.stringify({
            isAdmin: true,
            adminToken: data.adminToken,
            timestamp: Date.now(),
            expiresAt: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
          }));
          
          return { success: true, isAdmin: true };
        } else if (error) {
          console.warn('Edge Function failed, falling back to client verification:', error);
        }
      }
    } catch (error) {
      console.warn('Edge Function not available, falling back to client verification:', error);
    }

    // Fallback to client-side verification (for development)
    const VALID_ADMIN_KEYS = ['duckielts2024'];
    
    if (VALID_ADMIN_KEYS.includes(adminKey)) {
      // Store admin session in localStorage
      localStorage.setItem('psyduck_admin_session', JSON.stringify({
        isAdmin: true,
        timestamp: Date.now(),
        expiresAt: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
      }));
      
      return { success: true, isAdmin: true };
    } else {
      return { success: false, error: 'Invalid admin key' };
    }
  },

  async checkAdminSession() {
    try {
      const session = localStorage.getItem('psyduck_admin_session');
      if (!session) {
        return { isAdmin: false };
      }

      const sessionData = JSON.parse(session);
      
      // Check if session is expired
      if (Date.now() > sessionData.expiresAt) {
        localStorage.removeItem('psyduck_admin_session');
        return { isAdmin: false };
      }

      return { isAdmin: sessionData.isAdmin };
    } catch (error) {
      console.error('Admin session check error:', error);
      return { isAdmin: false };
    }
  },

  async logoutAdmin() {
    localStorage.removeItem('psyduck_admin_session');
    return { success: true };
  }
};

// User Management Service for Admin
export const userManagementService = {
  async getAllUsers() {
    // First try to get profiles with user emails
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (profilesError) throw profilesError;
    
    // Try to get user emails separately (this might fail due to permissions)
    const { data: users, error: usersError } = await supabase.auth.admin.listUsers();
    
    if (usersError) {
      console.warn('Could not fetch user emails:', usersError);
      // Return profiles without emails
      return profiles || [];
    }
    
    // Merge profiles with user data
    const mergedData = (profiles || []).map(profile => {
      const userData = users.users.find(user => user.id === profile.id);
      return {
        ...profile,
        email: userData?.email,
        created_at: userData?.created_at || profile.created_at,
        last_sign_in_at: userData?.last_sign_in_at
      };
    });
    
    return mergedData;
  },

  async getUserById(userId: string) {
    // Get profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (profileError) throw profileError;
    
    // Try to get user email
    const { data: userData, error: userError } = await supabase.auth.admin.getUserById(userId);
    
    if (userError) {
      console.warn('Could not fetch user email:', userError);
      return profile;
    }
    
    return {
      ...profile,
      email: userData.user.email,
      created_at: userData.user.created_at || profile.created_at,
      last_sign_in_at: userData.user.last_sign_in_at
    };
  },

  async updateUser(userId: string, updates: any) {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async deleteUser(userId: string) {
    // First delete from profiles table
    const { error: profileError } = await supabase
      .from('profiles')
      .delete()
      .eq('id', userId);
    
    if (profileError) throw profileError;
    
    // Then delete from auth.users (requires admin privileges)
    try {
      const { error: authError } = await supabase.auth.admin.deleteUser(userId);
      if (authError) {
        console.warn('Could not delete from auth.users, but profile was deleted:', authError);
      }
    } catch (error) {
      console.warn('Could not delete from auth.users, but profile was deleted:', error);
    }
    
    return true;
  },

  async searchUsers(query: string) {
    // Get profiles matching the search
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .or(`full_name.ilike.%${query}%,username.ilike.%${query}%,location.ilike.%${query}%,occupation.ilike.%${query}%,hometown.ilike.%${query}%`)
      .order('created_at', { ascending: false });
    
    if (profilesError) throw profilesError;
    
    // Try to get user emails
    const { data: users, error: usersError } = await supabase.auth.admin.listUsers();
    
    if (usersError) {
      console.warn('Could not fetch user emails:', usersError);
      return profiles || [];
    }
    
    // Merge profiles with user data
    const mergedData = (profiles || []).map(profile => {
      const userData = users.users.find(user => user.id === profile.id);
      return {
        ...profile,
        email: userData?.email,
        created_at: userData?.created_at || profile.created_at,
        last_sign_in_at: userData?.last_sign_in_at
      };
    });
    
    return mergedData;
  }
};

// IELTS Questions Service
export const questionService = {
  async getQuestions(filters?: {
    part?: string;
    difficulty?: string;
    topic?: string;
  }) {
    let query = supabase
      .from('ielts_questions')
      .select('*');

    if (filters?.part) {
      query = query.eq('part', filters.part);
    }
    
    if (filters?.difficulty && filters.difficulty !== 'all') {
      query = query.eq('difficulty', filters.difficulty);
    }
    
    if (filters?.topic) {
      query = query.ilike('topic', `%${filters.topic}%`);
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  async getQuestionById(id: string) {
    const { data, error } = await supabase
      .from('ielts_questions')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  async searchQuestions(query: string) {
    const { data, error } = await supabase
      .from('ielts_questions')
      .select('*')
      .or(`topic.ilike.%${query}%,question.ilike.%${query}%,keywords.cs.{${query}}`)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  }
};

// Practice Sessions Service
export const sessionService = {
  async createSession(sessionData: {
    user_id: string;
    question_id: string;
    user_answer?: string;
    ai_feedback?: string;
    score?: number;
    duration_seconds?: number;
    session_type?: string;
  }) {
    const { data, error } = await supabase
      .from('practice_sessions')
      .insert([sessionData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getUserSessions(userId: string, limit = 50) {
    const { data, error } = await supabase
      .from('practice_sessions')
      .select(`
        *,
        ielts_questions (
          topic,
          question,
          difficulty
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return data || [];
  },

  async getSessionStats(userId: string) {
    const { data, error } = await supabase
      .from('practice_sessions')
      .select('score, duration_seconds, session_type')
      .eq('user_id', userId);
    
    if (error) throw error;
    
    const stats = {
      totalSessions: data?.length || 0,
      averageScore: data && data.length > 0 
        ? data.reduce((sum, session) => sum + (session.score || 0), 0) / data.length 
        : 0,
      totalPracticeTime: data?.reduce((sum, session) => sum + (session.duration_seconds || 0), 0) || 0
    };
    
    return stats;
  }
};

// Chat Messages Service
export const chatService = {
  async addMessage(messageData: {
    session_id: string;
    role: 'user' | 'assistant';
    content: string;
    metadata?: any;
  }) {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert([messageData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getSessionMessages(sessionId: string) {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return data || [];
  },

  async subscribeToMessages(sessionId: string, callback: (message: any) => void) {
    return supabase
      .channel('chat-messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `session_id=eq.${sessionId}`
        },
        (payload) => {
          callback(payload.new);
        }
      )
      .subscribe();
  }
};

// User Progress Service
export const progressService = {
  async getProgress(userId: string) {
    const { data, error } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (error && error.code !== 'PGRST116') { // PGRST116 means no rows found
      throw error;
    }
    
    return data || {
      user_id: userId,
      total_sessions: 0,
      average_score: 0,
      streak_days: 0,
      last_practice_date: null
    };
  },

  async updateProgress(userId: string, updates: Partial<{
    total_sessions: number;
    average_score: number;
    streak_days: number;
    last_practice_date: string;
  }>) {
    const existing = await this.getProgress(userId);
    
    if (existing.user_id) {
      // Update existing
      const { data, error } = await supabase
        .from('user_progress')
        .update(updates)
        .eq('user_id', userId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } else {
      // Create new
      const { data, error } = await supabase
        .from('user_progress')
        .insert([{ user_id: userId, ...updates }])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    }
  }
};