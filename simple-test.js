// 简单的数据库测试脚本
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6aHdlZnFuYXB4YW13eXlhc2psIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzAyNTQ4NywiZXhwIjoyMDc4NjAxNDg3fQ.87WXtiWPBKWbHjp25tef9rXuL9_aY1KKuMc9xJx8kFc';

const supabase = createClient(supabaseUrl, serviceKey);

async function simpleTest() {
  console.log('🔍 测试数据库操作...\n');

  try {
    // 直接测试 profiles 表操作
    console.log('1. 测试 profiles 表查询...');
    
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .limit(1);

    if (error) {
      console.log('❌ 查询失败:', error);
      
      if (error.code === 'PGRST204' && error.message.includes('age')) {
        console.log('\n🎯 问题确认：profiles 表缺少 age 字段');
        console.log('错误信息:', error.message);
        
        console.log('\n📋 解决方案：');
        console.log('需要在 Supabase 控制台执行以下 SQL 命令：');
        console.log('ALTER TABLE profiles ADD COLUMN age INTEGER;');
        
        console.log('\n🚀 操作步骤：');
        console.log('1. 登录 https://supabase.com/dashboard');
        console.log('2. 选择项目 izhwefqnapxamwyyasjl');
        console.log('3. 点击左侧菜单的 "SQL Editor"');
        console.log('4. 复制并执行以下命令：');
        console.log('\n--- 复制以下内容到 SQL 编辑器 ---');
        console.log('-- 修复 profiles 表结构');
        console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS age INTEGER;');
        console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS study_goals TEXT;');
        console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS learning_style TEXT;');
        console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS study_frequency TEXT;');
        console.log('\n-- 验证修复结果');
        console.log('SELECT column_name, data_type FROM information_schema.columns ');
        console.log('WHERE table_name = \'profiles\' ORDER BY ordinal_position;');
        console.log('--- 结束复制 ---');
        
        console.log('\n✅ 执行后，个人信息功能将恢复正常工作');
      }
    } else {
      console.log('✅ 查询成功，表结构正常');
      console.log('数据示例:', data);
    }

  } catch (error) {
    console.error('❌ 测试过程中出错:', error);
  }
}

simpleTest();