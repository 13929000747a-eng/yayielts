const fs = require('fs');
const path = require('path');

console.log('🔍 检查忘记密码按钮的可见性...\n');

// 检查 auth-modal.tsx 中的忘记密码按钮
const authModalPath = 'src/components/auth-modal.tsx';
if (fs.existsSync(authModalPath)) {
  const content = fs.readFileSync(authModalPath, 'utf8');
  
  // 检查关键元素
  const checks = [
    {
      name: 'Forgot your password? 文本',
      pattern: /Forgot your password\?/i,
      required: true
    },
    {
      name: 'setShowResetPassword(true) 调用',
      pattern: /setShowResetPassword\(true\)/,
      required: true
    },
    {
      name: 'showResetPassword 状态变量',
      pattern: /const\s+\[.*showResetPassword.*\]/,
      required: true
    },
    {
      name: 'Button variant="link"',
      pattern: /variant="link"/,
      required: true
    },
    {
      name: 'onClick 处理函数',
      pattern: /onClick=\{.*\}/,
      required: true
    }
  ];

  let allPassed = true;
  checks.forEach(check => {
    if (check.pattern.test(content)) {
      console.log(`✅ ${check.name} - 存在`);
    } else {
      console.log(`❌ ${check.name} - 缺失`);
      allPassed = false;
    }
  });

  // 查找忘记密码按钮的具体位置
  const forgotButtonMatch = content.match(/Forgot your password\?[\s\S]*?<Button[^>]*>([\s\S]*?)<\/Button>/i);
  if (forgotButtonMatch) {
    console.log('\n📍 找到忘记密码按钮:');
    console.log(forgotButtonMatch[0]);
  }

  // 检查按钮是否在正确的位置（在登录表单内）
  const signInTabIndex = content.indexOf('value="signin"');
  const forgotButtonIndex = content.indexOf('Forgot your password?');
  
  if (signInTabIndex !== -1 && forgotButtonIndex !== -1) {
    const distance = Math.abs(signInTabIndex - forgotButtonIndex);
    if (distance < 2000) { // 在2000字符内认为是合理的距离
      console.log(`✅ 忘记密码按钮在登录表单附近 (距离: ${distance} 字符)`);
    } else {
      console.log(`⚠️  忘记密码按钮距离登录表单较远 (距离: ${distance} 字符)`);
    }
  }

  if (allPassed) {
    console.log('\n🎉 所有检查都通过了！忘记密码按钮应该可见。');
  } else {
    console.log('\n❌ 有些检查失败，可能影响按钮的可见性。');
  }

} else {
  console.log('❌ auth-modal.tsx 文件不存在');
}

console.log('\n💡 如果按钮不可见，可能的原因:');
console.log('1. CSS样式问题 - 检查 text-sm 和 hover:text-primary 类');
console.log('2. 条件渲染问题 - 检查 showResetPassword 状态');
console.log('3. 按钮被其他元素遮挡');
console.log('4. 浏览器缓存问题 - 尝试刷新页面 (Ctrl+F5)');