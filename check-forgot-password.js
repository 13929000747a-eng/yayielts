console.log('🔍 检查忘记密码功能的完整流程...\n');

const fs = require('fs');

// 1. 检查文件存在性
console.log('📁 1. 检查文件完整性:');
const files = [
  'src/components/auth-modal.tsx',
  'src/pages/reset-password.tsx',
  'src/components/simple-router.tsx'
];

files.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - 文件不存在`);
  }
});

// 2. 检查忘记密码按钮的具体实现
console.log('\n🎯 2. 检查忘记密码按钮实现:');
const authModalContent = fs.readFileSync('src/components/auth-modal.tsx', 'utf8');

// 查找忘记密码按钮的完整实现
const forgotButtonRegex = /<div[^>]*text-center[^>]*>[\s\S]*?<Button[^>]*variant="link"[^>]*>[\s\S]*?Forgot your password\?[\s\S]*?<\/Button>[\s\S]*?<\/div>/;
const buttonMatch = authModalContent.match(forgotButtonRegex);

if (buttonMatch) {
  console.log('✅ 找到完整的忘记密码按钮实现');
  console.log('📝 按钮代码:');
  console.log(buttonMatch[0]);
} else {
  console.log('❌ 未找到完整的忘记密码按钮实现');
}

// 3. 检查点击处理函数
console.log('\n🔧 3. 检查点击处理函数:');
const clickHandlerMatch = authModalContent.match(/onClick=\{(\(\) => setShowResetPassword\(true\))\}/);
if (clickHandlerMatch) {
  console.log(`✅ 点击处理函数: ${clickHandlerMatch[1]}`);
} else {
  console.log('❌ 点击处理函数不正确');
}

// 4. 检查状态变量
console.log('\n📊 4. 检查状态管理:');
const stateVarMatch = authModalContent.match(/const\s+\[showResetPassword,\s+setShowResetPassword\]\s*=\s*useState\(false\)/);
if (stateVarMatch) {
  console.log('✅ showResetPassword 状态变量正确初始化');
} else {
  console.log('❌ showResetPassword 状态变量有问题');
}

// 5. 检查条件渲染
console.log('\n🎭 5. 检查条件渲染:');
const conditionalMatch = authModalContent.match(/{showResetPassword\s*\?\s*([\s\S]*?)\s*:\s*([\s\S]*?)}/);
if (conditionalMatch) {
  console.log('✅ 条件渲染逻辑存在');
  console.log('  True分支: 忘记密码表单');
  console.log('  False分支: 正常认证表单');
} else {
  console.log('❌ 条件渲染逻辑有问题');
}

// 6. 检查CSS样式
console.log('\n🎨 6. 检查CSS样式:');
const buttonClassMatch = authModalContent.match(/className="([^"]*p-0[^"]*h-auto[^"]*text-sm[^"]*text-muted-foreground[^"]*hover:text-primary[^"]*)"/);
if (buttonClassMatch) {
  console.log('✅ 按钮样式类正确');
  console.log(`  样式: ${buttonClassMatch[1]}`);
} else {
  console.log('❌ 按钮样式类有问题');
}

console.log('\n🌐 7. 访问测试:');
console.log('请在浏览器中访问 http://localhost:3000');
console.log('然后执行以下步骤:');
console.log('1. 点击登录按钮打开登录模态框');
console.log('2. 在登录表单底部寻找 "Forgot your password?" 链接');
console.log('3. 如果看不到，请检查:');
console.log('   - 是否有滚动条需要向下滚动');
console.log('   - 浏览器开发者工具中是否存在该元素');
console.log('   - CSS样式是否被其他样式覆盖');

console.log('\n💡 可能的解决方案:');
console.log('1. 清除浏览器缓存并刷新页面 (Ctrl+F5)');
console.log('2. 检查浏览器控制台是否有JavaScript错误');
console.log('3. 在开发者工具中检查按钮的computed styles');
console.log('4. 尝试临时修改按钮样式使其更明显');