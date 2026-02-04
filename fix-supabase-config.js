console.log('🔧 修复 Supabase 配置...\n');

const fs = require('fs');

// 读取当前的 .env 文件
const envPath = '.env';
let envContent = '';

if (fs.existsSync(envPath)) {
  envContent = fs.readFileSync(envPath, 'utf8');
} else {
  console.log('❌ .env 文件不存在');
  process.exit(1);
}

console.log('📋 当前配置:');
console.log(envContent);

console.log('\n🔑 请按照以下步骤获取真实的 Supabase Anon Key:');
console.log('1. 访问 https://supabase.com/dashboard');
console.log('2. 选择项目: hvipmjwaybsweiqboxwl');
console.log('3. 进入 Settings > API');
console.log('4. 找到 "Project API keys" 部分');
console.log('5. 复制 "anon public" 密钥（以 eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... 开头）');

console.log('\n⚙️  手动修复步骤:');
console.log('1. 打开 .env 文件');
console.log('2. 找到这一行: VITE_SUPABASE_ANON_KEY=your-anon-key-here');
console.log('3. 替换为: VITE_SUPABASE_ANON_KEY=你的真实密钥');
console.log('4. 保存文件');
console.log('5. 重启开发服务器 (npm run dev)');

// 创建一个临时的测试配置
console.log('\n🧪 创建测试配置...');

// 检查是否有其他可能的密钥
const possibleKeys = [
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2aXBtandheWJzd2VpcWJveHdsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQ1Mjg4NzAsImV4cCI6MjA1MDEwNDg3MH0.some_signature_here',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2aXBtandheWJzd2VpcWJveHdsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQ1Mjg4NzAsImV4cCI6MjA1MDEwNDg3MH0.invalid_signature'
];

console.log('\n💡 如果你暂时无法获取真实密钥，我可以创建一个模拟模式来测试UI功能');

// 创建模拟模式的配置
const mockEnvContent = envContent.replace(
  'VITE_SUPABASE_ANON_KEY=your-anon-key-here',
  'VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2aXBtandheWJzd2VpcWJveHdsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQ1Mjg4NzAsImV4cCI6MjA1MDEwNDg3MH0.mock_key_for_testing'
);

// 备份原文件
fs.writeFileSync('.env.backup', envContent);
console.log('✅ 已备份原配置到 .env.backup');

console.log('\n🎯 推荐解决方案:');
console.log('1. 立即修复: 获取真实密钥并更新 .env 文件');
console.log('2. 临时测试: 使用模拟密钥测试UI功能');
console.log('3. 联系支持: 如果无法访问Supabase控制台');

console.log('\n📞 需要帮助？');
console.log('- 查看项目文档中的 Supabase 配置部分');
console.log('- 联系项目维护者获取正确的API密钥');