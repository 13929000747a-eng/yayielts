// 测试avatars存储桶配置
const { createClient } = require('@supabase/supabase-js');

// 从环境变量或直接配置获取Supabase信息
const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6aHdlZnFuYXB4YW13eXlhc2psIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMwMjU0ODcsImV4cCI6MjA3ODYwMTQ4N30.rIBniVEbfbLLSgLwny7uZsq3OiMq9LJE_afiR9Uy4IM';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testAvatarsBucket() {
    console.log('🧪 开始测试avatars存储桶...\n');
    
    try {
        // 1. 检查存储桶是否存在
        console.log('📊 检查存储桶状态...');
        const { data: buckets, error: listError } = await supabase.storage.listBuckets();
        
        if (listError) {
            console.error('❌ 获取存储桶列表失败:', listError);
            return { success: false, error: listError };
        }
        
        const bucketNames = buckets?.map(b => b.name) || [];
        console.log('✅ 现有存储桶:', bucketNames);
        
        if (!bucketNames.includes('avatars')) {
            console.error('❌ avatars存储桶不存在');
            return { success: false, error: 'avatars存储桶不存在' };
        }
        
        console.log('✅ avatars存储桶存在');
        
        // 2. 检查存储桶权限
        console.log('\n🔐 检查存储桶权限...');
        const avatarsBucket = buckets?.find(b => b.name === 'avatars');
        console.log('📋 存储桶配置:', {
            name: avatarsBucket?.name,
            public: avatarsBucket?.public,
            fileSizeLimit: avatarsBucket?.file_size_limit,
            allowedMimeTypes: avatarsBucket?.allowed_mime_types
        });
        
        // 3. 测试上传权限
        console.log('\n📤 测试上传权限...');
        const testFileName = `test-${Date.now()}.txt`;
        const testContent = '这是一个测试文件，用于验证存储桶权限';
        
        const { data: uploadData, error: uploadError } = await supabase.storage
            .from('avatars')
            .upload(`test/${testFileName}`, Buffer.from(testContent), {
                cacheControl: '3600',
                upsert: false
            });
        
        if (uploadError) {
            console.error('❌ 上传测试文件失败:', uploadError);
            return { success: false, error: uploadError };
        }
        
        console.log('✅ 上传测试文件成功:', uploadData.path);
        
        // 4. 测试读取权限
        console.log('\n📥 测试读取权限...');
        const { data: publicUrlData } = supabase.storage
            .from('avatars')
            .getPublicUrl(uploadData.path);
        
        console.log('🔗 公开URL:', publicUrlData.publicUrl);
        
        // 5. 测试下载文件
        console.log('\n⬇️ 测试下载文件...');
        const { data: downloadData, error: downloadError } = await supabase.storage
            .from('avatars')
            .download(uploadData.path);
        
        if (downloadError) {
            console.error('❌ 下载测试文件失败:', downloadError);
            return { success: false, error: downloadError };
        }
        
        const downloadedText = downloadData.toString();
        console.log('✅ 下载测试文件成功，内容:', downloadedText);
        
        // 6. 清理测试文件
        console.log('\n🧹 清理测试文件...');
        const { error: deleteError } = await supabase.storage
            .from('avatars')
            .remove([uploadData.path]);
        
        if (deleteError) {
            console.warn('⚠️ 删除测试文件失败:', deleteError);
        } else {
            console.log('✅ 测试文件清理完成');
        }
        
        console.log('\n🎉 avatars存储桶测试完成！所有功能正常');
        return { 
            success: true, 
            message: 'avatars存储桶配置正确，所有功能正常',
            bucketConfig: avatarsBucket
        };
        
    } catch (error) {
        console.error('❌ 测试过程中出错:', error);
        return { success: false, error };
    }
}

// 运行测试
testAvatarsBucket().then(result => {
    console.log('\n📋 测试结果总结:');
    console.log('成功:', result.success);
    if (result.error) {
        console.log('错误:', result.error);
    }
    if (result.message) {
        console.log('消息:', result.message);
    }
    
    process.exit(result.success ? 0 : 1);
});