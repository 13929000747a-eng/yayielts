// MVP Authentication System - Simplified for demo

interface User {
  id: string;
  email: string;
  name?: string;
  token: string;
}

interface AuthResponse {
  user: User | null;
  error: string | null;
}

// Mock sign up function
export async function signUp(email: string, password: string, name?: string): Promise<AuthResponse> {
  try {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock validation
    if (!email || !password) {
      return { user: null, error: 'Email and password are required' };
    }
    
    if (password.length < 6) {
      return { user: null, error: 'Password must be at least 6 characters' };
    }
    
    const user: User = {
      id: Date.now().toString(),
      email,
      name: name || email.split('@')[0],
      token: `demo-token-${Date.now()}`
    };
    
    return { user, error: null };
  } catch (error: any) {
    return { user: null, error: error.message };
  }
}

// Mock sign in function
export async function signIn(email: string, password: string): Promise<AuthResponse> {
  try {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Demo account
    if (email === 'demo@ragbot.com' && password === 'demo123') {
      const user: User = {
        id: '1',
        email: 'demo@ragbot.com',
        name: 'Demo User',
        token: 'demo-token-123'
      };
      return { user, error: null };
    }
    
    // Mock validation for other users
    if (!email || !password) {
      return { user: null, error: 'Email and password are required' };
    }
    
    // For any other credentials, create a new user
    const user: User = {
      id: Date.now().toString(),
      email,
      name: email.split('@')[0],
      token: `demo-token-${Date.now()}`
    };
    
    return { user, error: null };
  } catch (error: any) {
    return { user: null, error: error.message };
  }
}

// Mock sign out function
export async function signOut(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 500));
}

// Mock get current session
export async function getCurrentSession(): Promise<User | null> {
  const savedUser = localStorage.getItem('ragbot_user');
  if (savedUser) {
    return JSON.parse(savedUser);
  }
  return null;
}

// Mock auth state change
export function onAuthStateChange(callback: (user: User | null) => void): () => void {
  // Simple implementation for MVP
  const checkAuth = () => {
    const savedUser = localStorage.getItem('ragbot_user');
    callback(savedUser ? JSON.parse(savedUser) : null);
  };
  
  // Check auth state every second
  const interval = setInterval(checkAuth, 1000);
  
  // Return unsubscribe function
  return () => clearInterval(interval);
}