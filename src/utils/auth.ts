import { supabase } from './supabase/client';

export interface User {
  id: string;
  email: string;
  name?: string;
  avatar_url?: string;
  created_at: string;
  user_metadata?: any;
}

export interface AuthResponse {
  user: User | null;
  session: any | null;
  error: string | null;
}

// Sign up with email and password
export async function signUp(email: string, password: string, name?: string): Promise<AuthResponse> {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name || email.split('@')[0]
        }
      }
    });

    if (error) {
      return { user: null, session: null, error: error.message };
    }

    return {
      user: data.user ? {
        id: data.user.id,
        email: data.user.email!,
        name: data.user.user_metadata?.name,
        avatar_url: data.user.user_metadata?.avatar_url,
        created_at: data.user.created_at!,
        user_metadata: data.user.user_metadata
      } : null,
      session: data.session,
      error: null
    };
  } catch (error: any) {
    return { user: null, session: null, error: error.message };
  }
}

// Sign in with email and password
export async function signIn(email: string, password: string): Promise<AuthResponse> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      return { user: null, session: null, error: error.message };
    }

    return {
      user: data.user ? {
        id: data.user.id,
        email: data.user.email!,
        name: data.user.user_metadata?.name,
        avatar_url: data.user.user_metadata?.avatar_url,
        created_at: data.user.created_at!,
        user_metadata: data.user.user_metadata
      } : null,
      session: data.session,
      error: null
    };
  } catch (error: any) {
    return { user: null, session: null, error: error.message };
  }
}

// Sign out
export async function signOut(): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase.auth.signOut();
    return { error: error?.message || null };
  } catch (error: any) {
    return { error: error.message };
  }
}

// Get current session
export async function getCurrentSession(): Promise<{ user: User | null; session: any | null; accessToken: string | null }> {
  try {
    const { data: session, error } = await supabase.auth.getSession();
    
    if (error || !session) {
      return { user: null, session: null, accessToken: null };
    }

    return {
      user: {
        id: session.user.id,
        email: session.user.email!,
        name: session.user.user_metadata?.name,
        avatar_url: session.user.user_metadata?.avatar_url,
        created_at: session.user.created_at!,
        user_metadata: session.user.user_metadata
      },
      session,
      accessToken: session.access_token
    };
  } catch (error: any) {
    return { user: null, session: null, accessToken: null };
  }
}

// Listen for auth state changes
export function onAuthStateChange(callback: (user: User | null, session: any | null) => void) {
  return supabase.auth.onAuthStateChange((event, session) => {
    const user = session?.user ? {
      id: session.user.id,
      email: session.user.email!,
      name: session.user.user_metadata?.name,
      avatar_url: session.user.user_metadata?.avatar_url,
      created_at: session.user.created_at!,
      user_metadata: session.user.user_metadata
    } : null;

    callback(user, session);
  });
}

// Reset password
export async function resetPassword(email: string): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    });
    return { error: error?.message || null };
  } catch (error: any) {
    return { error: error.message };
  }
}

// Update password
export async function updatePassword(newPassword: string): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });
    return { error: error?.message || null };
  } catch (error: any) {
    return { error: error.message };
  }
}

// Update user profile
export async function updateProfile(updates: { name?: string; avatar_url?: string }): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase.auth.updateUser({
      data: updates
    });
    return { error: error?.message || null };
  } catch (error: any) {
    return { error: error.message };
  }
}