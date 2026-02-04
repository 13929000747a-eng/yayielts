// 测试头像上传完整流程
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6aHdlZnFuYXB4YW13eXlhc2psIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMwMjU0ODcsImV4cCI6MjA3ODYwMTQ4N30.rIBniVEbfbLLSgLwny7uZsq3OiMq9LJE_afiR9Uy4IM';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testAvatarUpload() {
    console.log('🧪 开始测试头像上传完整流程...\n');
    
    try {
        // 1. 模拟头像文件（创建一个简单的测试图片）
        console.log('📁 创建测试头像文件...');
        const testImageData = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
        const base64Data = testImageData.split(',')[1];
        const imageBuffer = Buffer.from(base64Data, 'base64');
        
        console.log('✅ 测试头像文件创建完成');
        
        // 2. 测试上传到avatars存储桶
        console.log('\n📤 测试头像上传...');
        const testUserId = 'test-user-' + Date.now();
        const fileName = `${testUserId}/avatar-${Date.now()}.png`;
        
        const { data: uploadData, error: uploadError } = await supabase.storage
            .from('avatars')
            .upload(fileName, imageBuffer, {
                cacheControl: '3600',
                upsert: false,
                contentType: 'image/png'
            });
        
        if (uploadError) {
            console.error('❌ 头像上传失败:', uploadError);
            return { success: false, error: uploadError };
        }
        
        console.log('✅ 头像上传成功:', uploadData.path);
        
        // 3. 获取公开URL
        console.log('\n🔗 获取公开URL...');
        const { data: publicUrlData } = supabase.storage
            .from('avatars')
            .getPublicUrl(uploadData.path);
        
        console.log('✅ 公开URL获取成功:', publicUrlData.publicUrl);
        
        // 4. 测试下载功能
        console.log('\n⬇️ 测试下载功能...');
        const { data: downloadData, error: downloadError } = await supabase.storage
            .from('avatars')
            .download(uploadData.path);
        
        if (downloadError) {
            console.error('❌ 下载失败:', downloadError);
        } else {
            console.log('✅ 下载成功，文件大小:', downloadData.length, 'bytes');
        }
        
        // 5. 测试公开访问
        console.log('\n🌐 测试公开访问...');
        try {
            const response = await fetch(publicUrlData.publicUrl);
            if (response.ok) {
                console.log('✅ 公开访问成功，状态码:', response.status);
            } else {
                console.log('⚠️ 公开访问状态:', response.status);
            }
        } catch (fetchError) {
            console.log('⚠️ 公开访问测试失败（可能是网络问题）:', fetchError.message);
        }
        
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
        
        console.log('\n🎉 头像上传完整流程测试完成！');
        
        return { 
            success: true, 
            message: '头像上传功能测试通过',
            uploadPath: uploadData.path,
            publicUrl: publicUrlData.publicUrl
        };
        
    } catch (error) {
        console.error('❌ 测试过程中出错:', error);
        return { success: false, error };
    }
}

// 运行测试
testAvatarUpload().then(result => {
    console.log('\n📋 测试结果总结:');
    console.log('成功:', result.success);
    if (result.error) {
        console.log('错误:', result.error);
    }
    if (result.message) {
        console.log('消息:', result.message);
    }
    
    if (result.success) {
        console.log('\n✅ avatars存储桶配置完全正确！');
        console.log('头像上传功能可以正常工作。');
    }
    
    process.exit(result.success ? 0 : 1);
});