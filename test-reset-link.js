// 测试密码重置链接格式
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6aHdlZnFuYXB4YW13eXlhc2psIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMwMjU0ODcsImV4cCI6MjA3ODYwMTQ4N30.rIBniVEbfbLLSgLwny7uZsq3OiMq9LJE_afiR9Uy4IM'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testPasswordResetFlow() {
  console.log('🔗 测试密码重置流程...')
  
  try {
    // 发送密码重置邮件
    const { data, error } = await supabase.auth.resetPasswordForEmail('demo@ragbot.com', {
      redirectTo: 'http://localhost:3000/reset-password'
    })
    
    if (error) {
      console.error('❌ 发送重置邮件失败:', error.message)
      return
    }
    
    console.log('✅ 密码重置邮件发送成功')
    console.log('📧 检查 demo@ragbot.com 邮箱')
    console.log('')
    console.log('🔍 Supabase 密码重置链接格式:')
    console.log('http://localhost:3000/reset-password?access_token=...&refresh_token=...&type=recovery')
    console.log('')
    console.log('💡 注意:')
    console.log('1. 链接包含 access_token 和 refresh_token 参数')
    console.log('2. 不是简单的 "token" 参数')
    console.log('3. 需要先设置会话，然后更新密码')
    
  } catch (err) {
    console.error('❌ 异常:', err.message)
  }
}

testPasswordResetFlow()