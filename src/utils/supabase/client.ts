import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key'

// 检查是否使用模拟模式
const useMockClient = import.meta.env.VITE_SUPABASE_ANON_KEY === 'your-anon-key-here' || 
                      import.meta.env.VITE_SUPABASE_ANON_KEY === 'your-anon-key' ||
                      import.meta.env.VITE_USE_MOCK_SUPABASE === 'true'

// 创建一个简单的模拟客户端，避免动态导入问题
const createMockClient = () => ({
  auth: {
    resetPasswordForEmail: async () => ({ error: null }),
    updateUser: async () => ({ error: null }),
    signInWithPassword: async () => ({ data: { user: null }, error: null }),
    signUp: async () => ({ data: { user: null }, error: null }),
    signOut: async () => ({ error: null }),
    getSession: async () => ({ data: { session: null }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: null } }),
    admin: {
      listUsers: async () => ({ 
        data: { users: [] }, 
        error: { message: 'Mock mode: Admin functions not available' } 
      }),
      getUserById: async () => ({ 
        data: { user: null }, 
        error: { message: 'Mock mode: Admin functions not available' } 
      }),
      deleteUser: async () => ({ 
        error: { message: 'Mock mode: Admin functions not available' } 
      })
    }
  },
  from: () => ({
    select: () => ({
      eq: () => ({
        single: async () => ({ data: null, error: { message: 'Mock mode' } })
      }),
      order: async () => ({ data: [], error: null })
    }),
    order: async () => ({ data: [], error: null })
  })
})

export const supabase = useMockClient ? 
  createMockClient() : 
  createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  })