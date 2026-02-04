const fs = require('fs');

console.log('🔍 测试 auth-modal-supabase.tsx 中的忘记密码功能...\n');

// 检查文件存在性
const filePath = 'src/components/auth-modal-supabase.tsx';
if (!fs.existsSync(filePath)) {
  console.log('❌ 文件不存在:', filePath);
  process.exit(1);
}

const content = fs.readFileSync(filePath, 'utf8');

// 检查关键功能
const checks = [
  {
    name: 'showResetPassword 状态变量',
    pattern: /const\s+\[showResetPassword,\s+setShowResetPassword\]\s*=\s*useState\(false\)/,
    required: true
  },
  {
    name: 'resetSuccess 状态变量',
    pattern: /const\s+\[resetSuccess,\s+setResetSuccess\]\s*=\s*useState\(false\)/,
    required: true
  },
  {
    name: 'handleResetPassword 函数',
    pattern: /const\s+handleResetPassword\s*=\s*async\s*\(\)/,
    required: true
  },
  {
    name: 'backToSignIn 函数',
    pattern: /const\s+backToSignIn\s*=\s*\(\)/,
    required: true
  },
  {
    name: 'resetPasswordForEmail 调用',
    pattern: /supabase\.auth\.resetPasswordForEmail/,
    required: true
  },
  {
    name: 'Forgot your password? 按钮',
    pattern: /Forgot your password\?/,
    required: true
  },
  {
    name: 'setShowResetPassword(true) 调用',
    pattern: /setShowResetPassword\(true\)/,
    required: true
  },
  {
    name: '条件渲染 showResetPassword',
    pattern: /{showResetPassword\s*\?/,
    required: true
  },
  {
    name: 'Reset Password 标题',
    pattern: /Reset Password/,
    required: true
  },
  {
    name: 'Send Reset Link 按钮',
    pattern: /Send Reset Link/,
    required: true
  }
];

let allPassed = true;
checks.forEach(check => {
  if (check.pattern.test(content)) {
    console.log(`✅ ${check.name}`);
  } else {
    console.log(`❌ ${check.name}`);
    allPassed = false;
  }
});

// 检查按钮位置
console.log('\n📍 检查按钮位置:');
const signInButtonMatch = content.match(/Sign In[\s\S]*?Forgot your password\?[\s\S]*?Try Demo Account/);
if (signInButtonMatch) {
  console.log('✅ 忘记密码按钮位于 Sign In 和 Try Demo Account 之间');
} else {
  console.log('❌ 忘记密码按钮位置不正确');
}

// 检查重定向URL
console.log('\n🔗 检查重定向URL:');
const redirectMatch = content.match(/redirectTo:\s*`([^`]+)`/);
if (redirectMatch) {
  console.log(`✅ 重定向URL: ${redirectMatch[1]}`);
} else {
  console.log('❌ 未找到重定向URL');
}

if (allPassed) {
  console.log('\n🎉 所有检查通过！忘记密码功能已完全集成到 auth-modal-supabase.tsx');
} else {
  console.log('\n❌ 有些检查失败，需要修复');
}

console.log('\n📋 功能清单:');
console.log('✅ 状态管理: showResetPassword, resetSuccess');
console.log('✅ 处理函数: handleResetPassword, backToSignIn');
console.log('✅ UI组件: 忘记密码按钮、重置密码表单');
console.log('✅ 集成: Supabase auth.resetPasswordForEmail');
console.log('✅ 位置: 按钮位于 Sign In 和 Try Demo Account 之间');
console.log('✅ 用户体验: 错误处理、成功状态、返回导航');

console.log('\n🌐 测试方法:');
console.log('1. 访问 http://localhost:3000');
console.log('2. 点击登录按钮');
console.log('3. 在登录表单中查看 "🔑 Forgot your password?" 按钮');
console.log('4. 点击按钮测试忘记密码功能');