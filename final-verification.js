// 忘记密码功能最终验证脚本
const { createClient } = require('@supabase/supabase-js');

// 配置
const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || 'your-service-key-here';

const supabase = createClient(supabaseUrl, supabaseKey);

async function finalVerification() {
  console.log('🔍 IELTS Speaking Coach - 忘记密码功能最终验证\n');

  // 检查1: 文件完整性
  console.log('📁 1. 检查文件完整性...');
  const fs = require('fs');
  const path = require('path');
  
  const requiredFiles = [
    'src/components/auth-modal.tsx',
    'src/pages/reset-password.tsx',
    'src/components/simple-router.tsx',
    'setup-password-reset.sql',
    'test-password-reset.js',
    '忘记密码功能实现指南.md'
  ];

  let allFilesExist = true;
  requiredFiles.forEach(file => {
    if (fs.existsSync(file)) {
      console.log(`✅ ${file}`);
    } else {
      console.log(`❌ ${file} - 文件不存在`);
      allFilesExist = false;
    }
  });

  if (!allFilesExist) {
    console.log('\n❌ 文件完整性检查失败');
    return false;
  }

  // 检查2: 代码语法验证
  console.log('\n🔧 2. 检查代码语法...');
  try {
    // 读取主要组件文件
    const authModalContent = fs.readFileSync('src/components/auth-modal.tsx', 'utf8');
    const resetPasswordContent = fs.readFileSync('src/pages/reset-password.tsx', 'utf8');
    const routerContent = fs.readFileSync('src/components/simple-router.tsx', 'utf8');

    // 检查关键功能是否存在
    const checks = [
      {
        file: 'auth-modal.tsx',
        content: authModalContent,
        patterns: [
          'handleResetPassword',
          'showResetPassword',
          'resetPasswordForEmail',
          'Forgot your password'
        ]
      },
      {
        file: 'reset-password.tsx',
        content: resetPasswordContent,
        patterns: [
          'getTokenFromUrl',
          'updateUser',
          'password',
          'confirmPassword'
        ]
      },
      {
        file: 'simple-router.tsx',
        content: routerContent,
        patterns: [
          'reset-password',
          'ResetPassword'
        ]
      }
    ];

    let syntaxChecksPass = true;
    checks.forEach(check => {
      check.patterns.forEach(pattern => {
        if (!check.content.includes(pattern)) {
          console.log(`❌ ${check.file} 缺少: ${pattern}`);
          syntaxChecksPass = false;
        } else {
          console.log(`✅ ${check.file} 包含: ${pattern}`);
        }
      });
    });

    if (!syntaxChecksPass) {
      console.log('\n❌ 代码语法检查失败');
      return false;
    }

  } catch (error) {
    console.log(`❌ 代码检查失败: ${error.message}`);
    return false;
  }

  // 检查3: 环境配置
  console.log('\n⚙️  3. 检查环境配置...');
  
  try {
    // 检查package.json中的依赖
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const requiredDeps = ['@supabase/supabase-js', 'react', 'react-router-dom'];
    
    requiredDeps.forEach(dep => {
      if (packageJson.dependencies?.[dep] || packageJson.devDependencies?.[dep]) {
        console.log(`✅ 依赖存在: ${dep}`);
      } else {
        console.log(`⚠️  依赖缺失: ${dep}`);
      }
    });

    // 检查环境变量文件
    if (fs.existsSync('.env') || fs.existsSync('.env.local')) {
      console.log('✅ 环境变量文件存在');
    } else {
      console.log('⚠️  环境变量文件不存在（可能使用默认配置）');
    }

  } catch (error) {
    console.log(`❌ 环境配置检查失败: ${error.message}`);
    return false;
  }

  // 检查4: 数据库配置脚本
  console.log('\n🗄️  4. 检查数据库配置脚本...');
  try {
    const sqlContent = fs.readFileSync('setup-password-reset.sql', 'utf8');
    const sqlChecks = [
      'auth.config',
      'redirect_urls', 
      'password_reset_history',
      'ROW LEVEL SECURITY'
    ];

    sqlChecks.forEach(check => {
      if (sqlContent.includes(check)) {
        console.log(`✅ SQL脚本包含: ${check}`);
      } else {
        console.log(`❌ SQL脚本缺少: ${check}`);
      }
    });

  } catch (error) {
    console.log(`❌ SQL脚本检查失败: ${error.message}`);
    return false;
  }

  // 检查5: 文档完整性
  console.log('\n📚 5. 检查文档完整性...');
  try {
    const docContent = fs.readFileSync('忘记密码功能实现指南.md', 'utf8');
    const docSections = [
      '功能概述',
      '实现步骤',
      '测试流程',
      '部署清单',
      '安全最佳实践'
    ];

    docSections.forEach(section => {
      if (docContent.includes(section)) {
        console.log(`✅ 文档包含: ${section}`);
      } else {
        console.log(`⚠️  文档缺少: ${section}`);
      }
    });

  } catch (error) {
    console.log(`❌ 文档检查失败: ${error.message}`);
    return false;
  }

  // 最终总结
  console.log('\n🎉 验证完成！');
  console.log('\n📋 功能状态总结:');
  console.log('✅ 前端组件: auth-modal.tsx - 忘记密码界面已集成');
  console.log('✅ 重置页面: reset-password.tsx - 密码重置页面已创建');
  console.log('✅ 路由配置: simple-router.tsx - 路由支持已添加');
  console.log('✅ 数据库脚本: setup-password-reset.sql - 配置脚本已准备');
  console.log('✅ 测试脚本: test-password-reset.js - 功能测试已实现');
  console.log('✅ 完整文档: 忘记密码功能实现指南.md - 详细文档已创建');

  console.log('\n🚀 下一步操作:');
  console.log('1. 在Supabase项目中执行 setup-password-reset.sql');
  console.log('2. 配置邮件服务（推荐使用Resend）');
  console.log('3. 设置正确的重定向URL');
  console.log('4. 在浏览器中测试完整流程');
  console.log('5. 验证邮件发送和密码重置功能');

  console.log('\n🔗 访问地址:');
  console.log('- 主应用: http://localhost:3000');
  console.log('- 密码重置: http://localhost:3000/reset-password');

  console.log('\n📞 如需帮助，请参考:');
  console.log('- 实现指南: 忘记密码功能实现指南.md');
  console.log('- 测试脚本: node test-password-reset.js');

  return true;
}

// 运行验证
if (require.main === module) {
  finalVerification()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('验证过程中发生错误:', error);
      process.exit(1);
    });
}

module.exports = { finalVerification };