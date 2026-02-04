// 详细的数据库测试脚本
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6aHdlZnFuYXB4YW13eXlhc2psIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzAyNTQ4NywiZXhwIjoyMDc4NjAxNDg3fQ.87WXtiWPBKWbHjp25tef9rXuL9_aY1KKuMc9xJx8kFc';

const supabase = createClient(supabaseUrl, serviceKey);

async function detailedTest() {
  console.log('🔍 详细测试数据库结构和操作...\n');

  try {
    // 1. 测试插入包含 age 字段的数据
    console.log('1. 测试插入包含 age 字段的数据...');
    
    const testData = {
      id: '00000000-0000-0000-0000-000000000000',
      name: 'Test User',
      email: 'test@example.com',
      age: 25,
      gender: 'male',
      occupation: 'Student',
      ielts_target_score: 6.5,
      current_level: 'intermediate'
    };

    const { data: insertData, error: insertError } = await supabase
      .from('profiles')
      .upsert(testData, { onConflict: 'id' })
      .select();

    if (insertError) {
      console.log('❌ 插入失败:', insertError);
      
      if (insertError.code === 'PGRST204' && insertError.message.includes('age')) {
        console.log('\n🎯 问题确认：profiles 表确实缺少 age 字段！');
        console.log('错误代码:', insertError.code);
        console.log('错误信息:', insertError.message);
        
        console.log('\n📋 立即解决方案：');
        console.log('需要在 Supabase 控制台执行 SQL 迁移命令');
        
        console.log('\n🚀 操作指南：');
        console.log('1. 打开浏览器，访问: https://supabase.com/dashboard');
        console.log('2. 登录并选择项目: izhwefqnapxamwyyasjl');
        console.log('3. 点击左侧菜单的 "SQL Editor"');
        console.log('4. 复制并执行以下 SQL 命令：');
        
        console.log('\n--- 复制以下 SQL 命令到 Supabase SQL 编辑器 ---');
        console.log('-- 修复 profiles 表结构');
        console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS age INTEGER;');
        console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS study_goals TEXT;');
        console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS learning_style TEXT;');
        console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS study_frequency TEXT;');
        console.log('\n-- 验证表结构');
        console.log('SELECT column_name, data_type, is_nullable ');
        console.log('FROM information_schema.columns ');
        console.log('WHERE table_name = \'profiles\' ');
        console.log('ORDER BY ordinal_position;');
        console.log('--- 结束复制 ---');
        
        console.log('\n✅ 执行后，重新测试应用程序，个人信息功能将正常工作！');
      }
    } else {
      console.log('✅ 插入成功，表结构正常');
      console.log('插入的数据:', insertData);
      
      // 清理测试数据
      await supabase
        .from('profiles')
        .delete()
        .eq('id', '00000000-0000-0000-0000-000000000000');
      
      console.log('✅ 测试数据已清理');
    }

  } catch (error) {
    console.error('❌ 测试过程中出错:', error);
  }
}

detailedTest();