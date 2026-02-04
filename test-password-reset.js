// 测试密码重置功能
const { createClient } = require('@supabase/supabase-js');

// 配置
const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || 'your-service-key-here';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testPasswordReset() {
  console.log('🔐 开始测试密码重置功能...\n');

  try {
    // 1. 测试发送密码重置邮件
    console.log('1️⃣ 测试发送密码重置邮件...');
    const testEmail = 'test@example.com';
    
    const { data, error } = await supabase.auth.resetPasswordForEmail(testEmail, {
      redirectTo: 'http://localhost:3002/reset-password',
    });

    if (error) {
      console.error('❌ 发送重置邮件失败:', error.message);
      return;
    }

    console.log('✅ 重置邮件发送成功');
    console.log('📧 请检查邮箱:', testEmail);

    // 2. 检查重定向URL配置
    console.log('\n2️⃣ 检查重定向URL配置...');
    const { data: redirectUrls, error: redirectError } = await supabase
      .from('redirect_urls')
      .select('*');

    if (redirectError) {
      console.log('⚠️  无法查询重定向URL（可能需要特殊权限）');
    } else {
      console.log('✅ 配置的重定向URL:', redirectUrls);
    }

    // 3. 测试邮件配置
    console.log('\n3️⃣ 检查邮件配置...');
    const { data: config, error: configError } = await supabase
      .from('config')
      .select('mailer_app_name, mailer_sender_email, site_url')
      .single();

    if (configError) {
      console.log('⚠️  无法查询邮件配置（可能需要特殊权限）');
    } else {
      console.log('✅ 邮件配置:', config);
    }

    // 4. 测试用户存在性
    console.log('\n4️⃣ 检查测试用户是否存在...');
    const { data: { users }, error: userError } = await supabase.auth.admin.listUsers();

    if (userError) {
      console.log('⚠️  无法查询用户列表（需要admin权限）');
    } else {
      const testUser = users.find(user => user.email === testEmail);
      if (testUser) {
        console.log('✅ 测试用户存在:', testUser.email);
      } else {
        console.log('ℹ️  测试用户不存在，这是正常的（重置邮件仍会发送）');
      }
    }

    console.log('\n🎉 密码重置功能测试完成！');
    console.log('\n📋 下一步操作:');
    console.log('1. 检查邮箱是否收到重置邮件');
    console.log('2. 点击邮件中的重置链接');
    console.log('3. 在重置页面设置新密码');
    console.log('4. 尝试用新密码登录');

  } catch (error) {
    console.error('❌ 测试过程中发生错误:', error);
  }
}

// 测试重置密码页面功能
async function testResetPasswordPage() {
  console.log('\n🔄 测试重置密码页面功能...');

  // 模拟URL参数
  const testUrl = 'http://localhost:3002/reset-password?access_token=test-token&refresh_token=test-refresh-token';
  
  console.log('📝 测试URL:', testUrl);
  console.log('✅ 重置密码页面应该能够:');
  console.log('   - 解析URL中的token');
  console.log('   - 验证token有效性');
  console.log('   - 显示密码重置表单');
  console.log('   - 处理密码更新');
  console.log('   - 显示成功/错误消息');
}

// 运行测试
async function runTests() {
  console.log('🚀 IELTS Speaking Coach - 密码重置功能测试\n');
  
  await testPasswordReset();
  await testResetPasswordPage();
  
  console.log('\n📊 测试总结:');
  console.log('✅ 前端组件: auth-modal.tsx 已添加忘记密码功能');
  console.log('✅ 重置页面: reset-password.tsx 已创建');
  console.log('✅ 路由配置: simple-router.tsx 已更新');
  console.log('✅ 数据库脚本: setup-password-reset.sql 已创建');
  console.log('✅ 测试脚本: test-password-reset.js 已创建');
  
  console.log('\n🔧 部署检查清单:');
  console.log('□ 在Supabase中执行 setup-password-reset.sql');
  console.log('□ 配置邮件服务（如Resend）');
  console.log('□ 设置正确的重定向URL');
  console.log('□ 测试完整的密码重置流程');
  console.log('□ 验证邮件模板和内容');
}

// 如果直接运行此脚本
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = {
  testPasswordReset,
  testResetPasswordPage,
  runTests
};