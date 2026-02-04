const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6aHdlZnFuYXB4YW13eXlhc2psIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzAyNTQ4NywiZXhwIjoyMDc4NjAxNDg3fQ.87WXtiWPBKWbHjp25tef9rXuL9_aY1KKuMc9xJx8kFc';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkTableStructure() {
  console.log('🔍 检查 profiles 表结构...\n');
  
  try {
    // 查询表结构信息
    const { data, error } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable')
      .eq('table_name', 'profiles')
      .order('ordinal_position');

    if (error) {
      console.error('❌ 查询表结构失败:', error);
      return;
    }

    if (data && data.length > 0) {
      console.log('✅ profiles 表当前结构:');
      console.table(data);
      
      // 检查缺失的字段
      const requiredFields = ['id', 'email', 'name', 'age', 'current_level', 'ielts_target_score'];
      const existingFields = data.map(col => col.column_name);
      const missingFields = requiredFields.filter(field => !existingFields.includes(field));
      
      if (missingFields.length > 0) {
        console.log('\n❌ 缺失的字段:', missingFields);
        console.log('\n💡 需要执行的 SQL 命令:');
        missingFields.forEach(field => {
          let sqlType = 'TEXT';
          if (field === 'age') sqlType = 'INTEGER';
          if (field === 'ielts_target_score') sqlType = 'NUMERIC(2,1)';
          if (field === 'current_level') sqlType = 'TEXT CHECK (current_level IN (\'beginner\', \'intermediate\', \'advanced\'))';
          
          console.log(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS ${field} ${sqlType};`);
        });
      } else {
        console.log('\n✅ 所有必需字段都存在！');
      }
    } else {
      console.log('❌ profiles 表不存在或为空');
    }
  } catch (error) {
    console.error('❌ 检查表结构时出错:', error);
  }
}

checkTableStructure();