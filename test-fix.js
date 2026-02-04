const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6aHdlZnFuYXB4YW13eXlhc2psIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MzAyNTQ4NywiZXhwIjoyMDc4NjAxNDg3fQ.87WXtiWPBKWbHjp25tef9rXuL9_aY1KKuMc9xJx8kFc';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testCompleteProfile() {
  console.log('🧪 测试完整的profile操作流程...\n');
  
  // 测试数据 - 使用有效的UUID格式
  const testUserId = '12345678-1234-1234-1234-123456789012';
  const testProfile = {
    id: testUserId,
    name: '测试用户',
    email: 'test@example.com',
    age: 25,
    gender: 'male',
    occupation: '学生',
    hometown: '北京',
    interests: ['阅读', '旅行'],
    personality_traits: ['外向', '乐观'],
    ielts_target_score: 7.0,
    current_level: 'intermediate',
    bio: '这是一个测试用户的个人简介',
    phone: '13800138000',
    location: '北京市',
    avatar_url: '',
    date_of_birth: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  
  try {
    console.log('1. 测试插入profile数据...');
    const { data: insertData, error: insertError } = await supabase
      .from('profiles')
      .insert(testProfile)
      .select()
      .single();

    if (insertError) {
      console.log('❌ 插入失败:', insertError);
      return;
    }
    
    console.log('✅ 插入成功:', insertData);
    
    console.log('\n2. 测试查询profile数据...');
    const { data: queryData, error: queryError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', testUserId)
      .single();

    if (queryError) {
      console.log('❌ 查询失败:', queryError);
      return;
    }
    
    console.log('✅ 查询成功:', queryData);
    
    console.log('\n3. 测试更新profile数据...');
    const updateData = {
      ...testProfile,
      name: '更新后的测试用户',
      age: 26,
      updated_at: new Date().toISOString()
    };
    
    const { data: updateResult, error: updateError } = await supabase
      .from('profiles')
      .upsert(updateData, { onConflict: 'id' })
      .select()
      .single();

    if (updateError) {
      console.log('❌ 更新失败:', updateError);
      return;
    }
    
    console.log('✅ 更新成功:', updateResult);
    
    console.log('\n4. 测试字段映射...');
    const mappedData = {
      ...updateResult,
      full_name: updateResult.name,
      phone_number: updateResult.phone,
      target_score: updateResult.ielts_target_score,
      english_level: updateResult.current_level,
      study_goals: updateResult.bio
    };
    
    console.log('✅ 字段映射成功:');
    console.log('   - full_name:', mappedData.full_name);
    console.log('   - phone_number:', mappedData.phone_number);
    console.log('   - target_score:', mappedData.target_score);
    console.log('   - english_level:', mappedData.english_level);
    console.log('   - study_goals:', mappedData.study_goals);
    
    console.log('\n5. 清理测试数据...');
    const { error: deleteError } = await supabase
      .from('profiles')
      .delete()
      .eq('id', testUserId);

    if (deleteError) {
      console.log('⚠️  清理失败:', deleteError);
    } else {
      console.log('✅ 清理成功');
    }
    
    console.log('\n🎉 所有测试通过！数据库操作正常。');
    
  } catch (error) {
    console.error('❌ 测试过程中出错:', error);
  }
}

testCompleteProfile();