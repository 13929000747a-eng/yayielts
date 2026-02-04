// 测试 Supabase 连接和密码重置功能
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6aHdlZnFuYXB4YW13eXlhc2psIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMwMjU0ODcsImV4cCI6MjA3ODYwMTQ4N30.rIBniVEbfbLLSgLwny7uZsq3OiMq9LJE_afiR9Uy4IM'

console.log('🔗 测试 Supabase 连接...')
console.log('URL:', supabaseUrl)

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testConnection() {
  try {
    // 测试基本连接
    const { data, error } = await supabase.from('_test_connection').select('*').limit(1)
    
    if (error && error.code !== 'PGRST116') {
      console.error('❌ 连接失败:', error.message)
      return false
    }
    
    console.log('✅ Supabase 连接成功')
    return true
  } catch (err) {
    console.error('❌ 连接异常:', err.message)
    return false
  }
}

async function testPasswordReset() {
  const testEmail = 'test@example.com'
  
  console.log('\n📧 测试密码重置功能...')
  console.log('测试邮箱:', testEmail)
  
  try {
    const { data, error } = await supabase.auth.resetPasswordForEmail(testEmail, {
      redirectTo: 'http://localhost:3000/reset-password'
    })
    
    if (error) {
      console.error('❌ 密码重置失败:', error.message)
      return false
    }
    
    console.log('✅ 密码重置邮件发送成功')
    console.log('📝 注意: 如果该邮箱未注册，Supabase 可能不会发送邮件')
    return true
  } catch (err) {
    console.error('❌ 密码重置异常:', err.message)
    return false
  }
}

async function main() {
  const connectionOk = await testConnection()
  
  if (connectionOk) {
    await testPasswordReset()
  }
  
  console.log('\n🎯 测试完成')
  console.log('💡 提示: 如果连接成功但收不到邮件，请检查:')
  console.log('   1. 邮箱地址是否已在 Supabase 中注册')
  console.log('   2. Supabase 项目的邮件服务配置')
  console.log('   3. 垃圾邮件文件夹')
}

main().catch(console.error)