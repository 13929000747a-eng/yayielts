// 测试正确的 Supabase 密码重置流程
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6aHdlZnFuYXB4YW13eXlhc2psIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMwMjU0ODcsImV4cCI6MjA3ODYwMTQ4N30.rIBniVEbfbLLSgLwny7uZsq3OiMq9LJE_afiR9Uy4IM'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testCorrectResetFlow() {
  console.log('🔗 测试正确的 Supabase 密码重置流程...')
  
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
    console.log('')
    console.log('📧 正确的 Supabase 密码重置流程:')
    console.log('1. 用户请求重置密码 ✅')
    console.log('2. Supabase 发送邮件给用户 ✅')
    console.log('3. 邮件包含类似这样的链接:')
    console.log('   http://localhost:3000/reset-password#access_token=...&refresh_token=...&type=recovery')
    console.log('')
    console.log('4. 用户点击链接:')
    console.log('   - Supabase 自动从 URL hash 中提取 token')
    console.log('   - Supabase 自动设置用户会话')
    console.log('   - 用户只需输入新密码')
    console.log('')
    console.log('5. 用户提交新密码:')
    console.log('   - 直接调用 supabase.auth.updateUser({ password })')
    console.log('   - 不需要手动处理 token')
    console.log('')
    console.log('🔍 关键点:')
    console.log('- 链接使用 # (hash) 而不是 ? (query params)')
    console.log('- Supabase 自动处理会话恢复')
    console.log('- 页面只需要检查会话状态')
    
  } catch (err) {
    console.error('❌ 异常:', err.message)
  }
}

testCorrectResetFlow()