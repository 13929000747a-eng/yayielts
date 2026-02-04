// 模拟 Supabase 客户端 - 用于测试UI功能
export const supabase = {
  auth: {
    resetPasswordForEmail: async (email: string, options?: any) => {
      console.log('🧪 模拟调用: resetPasswordForEmail', { email, options });
      
      // 模拟网络延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 模拟成功响应
      return { 
        data: {}, 
        error: null 
      };
    },
    
    signInWithPassword: async (credentials: any) => {
      console.log('🧪 模拟调用: signInWithPassword', credentials);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (credentials.email === 'demo@ragbot.com' && credentials.password === 'demo123') {
        return {
          data: {
            user: { id: 'demo-1', email: 'demo@ragbot.com' },
            session: { access_token: 'demo-token', refresh_token: 'demo-refresh' }
          },
          error: null
        };
      }
      
      return {
        data: null,
        error: { message: 'Invalid credentials' }
      };
    },
    
    signUp: async (credentials: any) => {
      console.log('🧪 模拟调用: signUp', credentials);
      await new Promise(resolve => setTimeout(resolve, 1000));
      return {
        data: {
          user: { id: 'new-user', email: credentials.email },
          session: { access_token: 'new-token', refresh_token: 'new-refresh' }
        },
        error: null
      };
    },
    
    getSession: async () => {
      return {
        data: { 
          session: localStorage.getItem('demo-session') ? {
            access_token: localStorage.getItem('sb-access-token') || 'demo-token',
            refresh_token: localStorage.getItem('sb-refresh-token') || 'demo-refresh'
          } : null
        },
        error: null
      };
    }
  }
};