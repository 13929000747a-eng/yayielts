// 检查存储桶状态并提供解决方案
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6aHdlZnFuYXB4YW13eXlhc2psIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMwMjU0ODcsImV4cCI6MjA3ODYwMTQ4N30.rIBniVEbfbLLSgLwny7uZsq3OiMq9LJE_afiR9Uy4IM';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkBucketStatus() {
    console.log('🔍 检查存储桶状态...\n');
    
    try {
        // 1. 检查存储桶列表
        console.log('📊 检查存储桶列表...');
        const { data: buckets, error: listError } = await supabase.storage.listBuckets();
        
        if (listError) {
            console.log('❌ 无法获取存储桶列表:', listError.message);
            console.log('🔐 错误详情:', {
                status: listError.status,
                statusCode: listError.statusCode,
                details: listError.details
            });
        } else {
            const bucketNames = buckets?.map(b => b.name) || [];
            console.log('✅ 可访问的存储桶:', bucketNames);
            
            if (bucketNames.includes('avatars')) {
                console.log('🎉 avatars存储桶存在且可访问！');
                return { success: true, bucketExists: true, accessible: true };
            } else {
                console.log('ℹ️ avatars存储桶不存在或不可访问');
            }
        }
        
        // 2. 尝试直接访问avatars存储桶
        console.log('\n🔧 尝试直接访问avatars存储桶...');
        try {
            const { data: files, error: filesError } = await supabase.storage
                .from('avatars')
                .list();
            
            if (filesError) {
                console.log('❌ 无法访问avatars存储桶:', filesError.message);
            } else {
                console.log('✅ 可以访问avatars存储桶，文件列表:', files);
                return { success: true, bucketExists: true, accessible: true };
            }
        } catch (accessError) {
            console.log('❌ 访问avatars存储桶失败:', accessError.message);
        }
        
        return { 
            success: false, 
            bucketExists: false, 
            accessible: false,
            message: 'avatars存储桶需要配置权限策略'
        };
        
    } catch (error) {
        console.error('❌ 检查过程中出错:', error);
        return { success: false, error };
    }
}

// 运行检查
checkBucketStatus().then(result => {
    console.log('\n📋 检查结果总结:');
    console.log('成功:', result.success);
    console.log('存储桶存在:', result.bucketExists);
    console.log('可访问:', result.accessible);
    
    if (result.message) {
        console.log('消息:', result.message);
    }
    
    if (!result.success || !result.accessible) {
        console.log('\n💡 具体解决方案:');
        console.log('\n1. 🔐 在Supabase Dashboard中配置存储桶权限:');
        console.log('   - 登录 https://supabase.com/dashboard');
        console.log('   - 选择您的项目');
        console.log('   - 进入 Storage → Policies');
        console.log('   - 为avatars存储桶添加以下策略:');
        console.log('\n2. 📝 建议的权限策略:');
        console.log('   - 允许认证用户上传文件');
        console.log('   - 允许公开读取文件');
        console.log('   - 限制文件大小和类型');
        
        console.log('\n3. 🔑 或者使用service_role密钥:');
        console.log('   - 在Supabase Dashboard的Settings → API中获取service_role密钥');
        console.log('   - 替换代码中的anon密钥');
        
        console.log('\n4. 🧪 测试头像上传功能:');
        console.log('   - 配置完成后，重新测试头像上传功能');
        console.log('   - 系统会自动检查存储桶状态并处理权限问题');
    }
    
    process.exit(result.success && result.accessible ? 0 : 1);
});