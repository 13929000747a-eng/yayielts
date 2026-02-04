// 修复avatars存储桶配置
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6aHdlZnFuYXB4YW13eXlhc2psIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMwMjU0ODcsImV4cCI6MjA3ODYwMTQ4N30.rIBniVEbfbLLSgLwny7uZsq3OiMq9LJE_afiR9Uy4IM';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function fixAvatarsBucket() {
    console.log('🔧 开始修复avatars存储桶配置...\n');
    
    try {
        // 1. 尝试创建avatars存储桶
        console.log('📦 尝试创建avatars存储桶...');
        const { data: bucket, error: createError } = await supabase.storage.createBucket('avatars', {
            public: true,
            fileSizeLimit: 5 * 1024 * 1024, // 5MB
            allowedMimeTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
        });
        
        if (createError) {
            console.error('❌ 创建存储桶失败:', createError);
            
            // 检查错误类型
            if (createError.message.includes('already exists')) {
                console.log('ℹ️ 存储桶可能已存在，但当前API密钥无法访问');
            } else if (createError.message.includes('permission') || createError.message.includes('403')) {
                console.log('🔐 权限不足，需要服务角色密钥（service_role key）');
            }
            
            return { success: false, error: createError };
        }
        
        console.log('✅ avatars存储桶创建成功:', bucket);
        
        // 2. 验证存储桶创建
        console.log('\n🔍 验证存储桶创建...');
        const { data: buckets, error: listError } = await supabase.storage.listBuckets();
        
        if (listError) {
            console.error('❌ 验证存储桶失败:', listError);
            return { success: false, error: listError };
        }
        
        const bucketNames = buckets?.map(b => b.name) || [];
        console.log('✅ 现有存储桶:', bucketNames);
        
        if (bucketNames.includes('avatars')) {
            console.log('🎉 avatars存储桶已成功创建并验证！');
            
            // 3. 测试基本功能
            console.log('\n🧪 测试存储桶基本功能...');
            const testFileName = `test-${Date.now()}.txt`;
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(`test/${testFileName}`, Buffer.from('测试文件'));
            
            if (uploadError) {
                console.error('❌ 上传测试失败:', uploadError);
            } else {
                console.log('✅ 上传测试成功');
                
                // 清理测试文件
                await supabase.storage
                    .from('avatars')
                    .remove([uploadData.path]);
                console.log('✅ 测试文件清理完成');
            }
            
            return { 
                success: true, 
                message: 'avatars存储桶创建成功并验证通过',
                bucketNames 
            };
        } else {
            console.error('❌ 存储桶创建后验证失败');
            return { success: false, error: '存储桶创建后验证失败' };
        }
        
    } catch (error) {
        console.error('❌ 修复过程中出错:', error);
        return { success: false, error };
    }
}

// 运行修复
fixAvatarsBucket().then(result => {
    console.log('\n📋 修复结果总结:');
    console.log('成功:', result.success);
    if (result.error) {
        console.log('错误:', result.error);
    }
    if (result.message) {
        console.log('消息:', result.message);
    }
    
    if (!result.success) {
        console.log('\n💡 建议解决方案:');
        console.log('1. 检查Supabase Dashboard中的存储桶权限策略');
        console.log('2. 确保使用正确的API密钥（可能需要service_role密钥）');
        console.log('3. 在Supabase Dashboard中手动检查avatars存储桶是否存在');
    }
    
    process.exit(result.success ? 0 : 1);
});