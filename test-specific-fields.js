const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6aHdlZnFuYXB4YW13eXlhc2psIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzAyNTQ4NywiZXhwIjoyMDc4NjAxNDg3fQ.87WXtiWPBKWbHjp25tef9rXuL9_aY1KKuMc9xJx8kFc';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testSpecificFields() {
  console.log('🔍 测试具体字段是否存在...\n');
  
  const fieldsToTest = ['age', 'current_level', 'ielts_target_score', 'name', 'email'];
  
  for (const field of fieldsToTest) {
    console.log(`测试字段: ${field}`);
    
    try {
      // 尝试查询包含该字段的数据
      const { data, error } = await supabase
        .from('profiles')
        .select(field)
        .limit(1);

      if (error) {
        if (error.code === 'PGRST204') {
          console.log(`❌ 字段 ${field} 不存在: ${error.message}`);
        } else {
          console.log(`⚠️  查询 ${field} 时出错: ${error.message}`);
        }
      } else {
        console.log(`✅ 字段 ${field} 存在`);
      }
    } catch (error) {
      console.log(`❌ 测试 ${field} 时出错: ${error.message}`);
    }
    
    console.log('---');
  }
  
  // 测试插入操作
  console.log('\n🧪 测试插入操作...');
  
  const testData = {
    id: 'test-user-' + Date.now(),
    email: 'test@example.com',
    name: 'Test User',
    age: 25,
    current_level: 'intermediate',
    ielts_target_score: 6.5
  };
  
  try {
    const { data, error } = await supabase
      .from('profiles')
      .insert(testData)
      .select();

    if (error) {
      console.log('❌ 插入失败:', error);
      
      // 提供具体的修复 SQL
      if (error.message.includes('age')) {
        console.log('\n💡 需要添加 age 字段:');
        console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS age INTEGER;');
      }
      if (error.message.includes('current_level')) {
        console.log('\n💡 需要添加 current_level 字段:');
        console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS current_level TEXT CHECK (current_level IN (\'beginner\', \'intermediate\', \'advanced\'));');
      }
      if (error.message.includes('ielts_target_score')) {
        console.log('\n💡 需要添加 ielts_target_score 字段:');
        console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS ielts_target_score NUMERIC(2,1);');
      }
    } else {
      console.log('✅ 插入成功！表结构正确。');
      
      // 清理测试数据
      await supabase.from('profiles').delete().eq('id', testData.id);
    }
  } catch (error) {
    console.log('❌ 插入测试时出错:', error);
  }
}

testSpecificFields();