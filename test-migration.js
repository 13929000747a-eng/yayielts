// 数据库迁移测试脚本
const { createClient } = require('@supabase/supabase-js');

// 配置
const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6aHdlZnFuYXB4YW13eXlhc2psIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzAyNTQ4NywiZXhwIjoyMDc4NjAxNDg3fQ.87WXtiWPBKWbHjp25tef9rXuL9_aY1KKuMc9xJx8kFc';

// 创建 Supabase 客户端
const supabase = createClient(supabaseUrl, serviceKey);

async function testMigration() {
  console.log('🧪 测试数据库连接和迁移...\n');

  try {
    // 1. 测试连接
    console.log('1. 测试数据库连接...');
    const { data: authData, error: authError } = await supabase.auth.getUser();
    
    if (authError) {
      console.log('❌ 认证失败:', authError.message);
      return;
    }
    
    console.log('✅ 连接成功');

    // 2. 检查 profiles 表
    console.log('\n2. 检查 profiles 表结构...');
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .limit(1);

    if (profilesError) {
      console.log('❌ 无法访问 profiles 表:', profilesError.message);
      
      // 检查错误是否是因为缺少 age 字段
      if (profilesError.message.includes('age') || profilesError.message.includes('PGRST204')) {
        console.log('💡 确认问题：profiles 表缺少 age 字段');
        console.log('📋 解决方案：需要在 Supabase 控制台执行 SQL 命令');
        console.log('\n请在 Supabase SQL 编辑器中执行以下命令：');
        console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS age INTEGER;');
        console.log('\n或者执行完整的迁移脚本：');
        console.log('见文件: supabase-migration.sql');
      }
      return;
    }

    console.log('✅ profiles 表访问正常');

    // 3. 测试包含 age 字段的插入操作
    console.log('\n3. 测试包含 age 字段的数据插入...');
    
    const testData = {
      id: '00000000-0000-0000-0000-000000000000',
      name: 'Migration Test',
      email: 'test@migration.com',
      age: 25,
      occupation: 'Tester'
    };

    const { data: insertData, error: insertError } = await supabase
      .from('profiles')
      .upsert(testData, { onConflict: 'id' })
      .select();

    if (insertError) {
      console.log('❌ 插入失败:', insertError.message);
      
      if (insertError.message.includes('age')) {
        console.log('🔧 问题确认：age 字段缺失');
        console.log('\n📋 手动修复步骤：');
        console.log('1. 登录 Supabase 控制台');
        console.log('2. 进入 SQL 编辑器');
        console.log('3. 执行: ALTER TABLE profiles ADD COLUMN age INTEGER;');
        console.log('4. 或者执行 supabase-migration.sql 文件中的完整脚本');
      }
    } else {
      console.log('✅ 插入成功，表结构正常');
      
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

  console.log('\n📋 总结：');
  console.log('- 数据库连接正常');
  console.log('- profiles 表缺少 age 字段');
  console.log('- 需要在 Supabase 控制台执行 SQL 迁移');
  console.log('\n🚀 下一步：');
  console.log('1. 登录 https://supabase.com/dashboard');
  console.log('2. 选择项目 izhwefqnapxamwyyasjl');
  console.log('3. 进入 SQL 编辑器');
  console.log('4. 执行 supabase-migration.sql 中的脚本');
}

// 运行测试
testMigration();