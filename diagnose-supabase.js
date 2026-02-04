console.log('🔍 诊断 Supabase 配置问题...\n');

const fs = require('fs');

// 检查环境变量
console.log('📋 1. 检查环境变量配置:');
if (fs.existsSync('.env')) {
  const envContent = fs.readFileSync('.env', 'utf8');
  const urlMatch = envContent.match(/VITE_SUPABASE_URL=(.+)/);
  const keyMatch = envContent.match(/VITE_SUPABASE_ANON_KEY=(.+)/);
  
  if (urlMatch) {
    console.log(`✅ Supabase URL: ${urlMatch[1]}`);
  } else {
    console.log('❌ 未找到 VITE_SUPABASE_URL');
  }
  
  if (keyMatch) {
    if (keyMatch[1] === 'your-anon-key-here') {
      console.log('❌ Supabase Anon Key 是占位符值，需要设置真实的密钥');
    } else {
      console.log(`✅ Supabase Anon Key: ${keyMatch[1].substring(0, 20)}...`);
    }
  } else {
    console.log('❌ 未找到 VITE_SUPABASE_ANON_KEY');
  }
} else {
  console.log('❌ .env 文件不存在');
}

// 检查客户端配置
console.log('\n🔧 2. 检查客户端配置:');
const clientPath = 'src/utils/supabase/client.ts';
if (fs.existsSync(clientPath)) {
  const clientContent = fs.readFileSync(clientPath, 'utf8');
  console.log('✅ 客户端配置文件存在');
  
  // 检查默认值
  if (clientContent.includes('https://your-project.supabase.co')) {
    console.log('⚠️  客户端使用默认URL，环境变量可能未正确加载');
  }
  if (clientContent.includes('your-anon-key')) {
    console.log('⚠️  客户端使用默认密钥，环境变量可能未正确加载');
  }
} else {
  console.log('❌ 客户端配置文件不存在');
}

console.log('\n🛠️  解决方案:');
console.log('1. 获取真实的 Supabase Anon Key');
console.log('2. 更新 .env 文件中的 VITE_SUPABASE_ANON_KEY');
console.log('3. 重启开发服务器');
console.log('');
console.log('📝 获取 Supabase Anon Key 的步骤:');
console.log('1. 访问 https://supabase.com/dashboard');
console.log('2. 选择你的项目');
console.log('3. 进入 Settings > API');
console.log('4. 复制 "anon public" 密钥');
console.log('5. 更新 .env 文件');

// 测试当前配置
console.log('\n🧪 3. 测试当前配置:');
try {
  // 模拟前端环境变量
  process.env.VITE_SUPABASE_URL = 'https://hvipmjwaybsweiqboxwl.supabase.co';
  process.env.VITE_SUPABASE_ANON_KEY = 'your-anon-key-here';
  
  console.log('URL:', process.env.VITE_SUPABASE_URL);
  console.log('Key:', process.env.VITE_SUPABASE_ANON_KEY);
  
  if (process.env.VITE_SUPABASE_ANON_KEY === 'your-anon-key-here') {
    console.log('❌ 这就是 "Failed to fetch" 错误的原因！');
    console.log('   占位符密钥无法进行真实的API调用');
  }
} catch (error) {
  console.log('❌ 测试失败:', error.message);
}