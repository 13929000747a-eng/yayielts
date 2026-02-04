const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6aHdlZnFuYXB4YW13eXlhc2psIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzAyNTQ4NywiZXhwIjoyMDc4NjAxNDg3fQ.87WXtiWPBKWbHjp25tef9rXuL9_aY1KKuMc9xJx8kFc';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkRLSPolicies() {
  console.log('🔍 检查 RLS 策略状态...\n');
  
  try {
    // 检查 profiles 表的 RLS 状态
    const { data: rlsStatus, error: rlsError } = await supabase
      .from('information_schema.tables')
      .select('table_name, row_security')
      .eq('table_name', 'profiles')
      .eq('table_schema', 'public');

    if (rlsError) {
      console.log('❌ 查询 RLS 状态失败:', rlsError);
    } else if (rlsStatus && rlsStatus.length > 0) {
      console.log('📊 RLS 状态:');
      console.table(rlsStatus);
    }
    
    // 检查现有的策略
    const { data: policies, error: policiesError } = await supabase
      .from('information_schema.table_privileges')
      .select('*')
      .eq('table_name', 'profiles')
      .eq('table_schema', 'public');

    if (policiesError) {
      console.log('❌ 查询策略失败:', policiesError);
    } else if (policies && policies.length > 0) {
      console.log('\n🔐 现有权限:');
      console.table(policies);
    }
    
    // 测试当前策略是否有效
    console.log('\n🧪 测试当前策略...');
    
    const testData = {
      id: 'ab3cd46a-6923-4c6a-b863-972237becc40',
      name: '测试用户',
      email: 'test@example.com',
      age: 25
    };
    
    const { data, error } = await supabase
      .from('profiles')
      .upsert(testData, { onConflict: 'id' })
      .select();

    if (error) {
      console.log('❌ 测试失败:', error);
      
      if (error.code === '42501') {
        console.log('\n💡 问题：缺少 RLS 策略或策略不正确');
        console.log('\n🔧 需要执行的修复 SQL:');
        console.log(`
-- 确保 RLS 已启用
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 删除现有策略（如果有问题）
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- 重新创建策略
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- 或者临时禁用 RLS（仅用于测试）
-- ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
        `);
      }
    } else {
      console.log('✅ 测试成功！策略正常工作');
    }
    
  } catch (error) {
    console.error('❌ 检查过程中出错:', error);
  }
}

checkRLSPolicies();