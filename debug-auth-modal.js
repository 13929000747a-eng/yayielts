const fs = require('fs');

console.log('🔍 调试 Auth Modal 组件...\n');

// 读取 auth-modal.tsx 文件
const authModalPath = 'src/components/auth-modal.tsx';
const content = fs.readFileSync(authModalPath, 'utf8');

// 提取登录表单部分
const signInMatch = content.match(/<TabsContent[^>]*value="signin"[^>]*>([\s\S]*?)<\/TabsContent>/);
if (signInMatch) {
  const signInContent = signInMatch[1];
  console.log('📋 登录表单内容:');
  console.log('='.repeat(50));
  console.log(signInContent);
  console.log('='.repeat(50));
  
  // 检查忘记密码按钮是否在登录表单内
  if (signInContent.includes('Forgot your password?')) {
    console.log('✅ 忘记密码按钮在登录表单内');
  } else {
    console.log('❌ 忘记密码按钮不在登录表单内');
  }
  
  // 检查按钮的CSS类
  const buttonMatch = signInContent.match(/<Button[^>]*variant="link"[^>]*>([\s\S]*?)<\/Button>/);
  if (buttonMatch) {
    console.log('\n🎨 按钮样式类:');
    const classMatch = buttonMatch[0].match(/className="([^"]*)"/);
    if (classMatch) {
      console.log(`  className="${classMatch[1]}"`);
    }
    
    console.log('\n📝 按钮完整代码:');
    console.log(buttonMatch[0]);
  }
} else {
  console.log('❌ 无法找到登录表单');
}

// 检查条件渲染逻辑
console.log('\n🔧 条件渲染逻辑:');
const conditionalRenderMatch = content.match(/{showResetPassword \? ([\s\S]*?) : ([\s\S]*?)}/);
if (conditionalRenderMatch) {
  console.log('✅ 找到条件渲染逻辑');
  console.log('  当 showResetPassword = true 时显示: 忘记密码表单');
  console.log('  当 showResetPassword = false 时显示: 正常登录/注册表单');
} else {
  console.log('❌ 未找到条件渲染逻辑');
}

console.log('\n💡 建议检查:');
console.log('1. 在浏览器中打开开发者工具 (F12)');
console.log('2. 查看登录模态框的HTML结构');
console.log('3. 检查 "Forgot your password?" 按钮是否存在');
console.log('4. 检查按钮的CSS样式是否正确应用');
console.log('5. 尝试手动点击按钮位置看是否有响应');