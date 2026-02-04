// 测试新的权限策略配置
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://izhwefqnapxamwyyasjl.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6aHdlZnFuYXB4YW13eXlhc2psIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMwMjU0ODcsImV4cCI6MjA3ODYwMTQ4N30.rIBniVEbfbLLSgLwny7uZsq3OiMq9LJE_afiR9Uy4IM';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testNewPolicy() {
    console.log('🧪 测试新的权限策略配置...\n');
    
    try {
        // 分析当前策略的限制
        console.log('🔍 分析策略限制:');
        console.log('📋 当前策略要求:');
        console.log('  - bucket_id = \'avatars\'');
        console.log('  - 文件扩展名 = \'jpg\'');
        console.log('  - 文件夹名 = \'public\'');
        console.log('  - 用户角色 = \'anon\'');
        
        // 测试符合策略的文件上传
        console.log('\n📤 测试符合策略的文件上传...');
        const testFileName = `public/test-${Date.now()}.jpg`;
        const testContent = '测试文件内容';
        
        const { data: uploadData, error: uploadError } = await supabase.storage
            .from('avatars')
            .upload(testFileName, Buffer.from(testContent), {
                cacheControl: '3600',
                upsert: false,
                contentType: 'image/jpeg'
            });
        
        if (uploadError) {
            console.error('❌ 上传失败（符合策略）:', uploadError);
            
            // 测试其他可能的问题
            console.log('\n🔧 测试其他上传路径...');
            
            // 测试不同扩展名
            const pngFileName = `public/test-${Date.now()}.png`;
            const { error: pngError } = await supabase.storage
                .from('avatars')
                .upload(pngFileName, Buffer.from('PNG测试'));
            
            if (pngError) {
                console.log('❌ PNG文件上传失败（策略限制）:', pngError.message);
            }
            
            // 测试不同文件夹
            const userFileName = `user/test-${Date.now()}.jpg`;
            const { error: userError } = await supabase.storage
                .from('avatars')
                .upload(userFileName, Buffer.from('用户测试'));
            
            if (userError) {
                console.log('❌ 用户文件夹上传失败（策略限制）:', userError.message);
            }
            
            return { success: false, error: uploadError };
        }
        
        console.log('✅ 上传成功（符合策略）:', uploadData.path);
        
        // 获取公开URL
        const { data: publicUrlData } = supabase.storage
            .from('avatars')
            .getPublicUrl(uploadData.path);
        
        console.log('🔗 公开URL:', publicUrlData.publicUrl);
        
        // 清理测试文件
        const { error: deleteError } = await supabase.storage
            .from('avatars')
            .remove([uploadData.path]);
        
        if (deleteError) {
            console.warn('⚠️ 删除测试文件失败:', deleteError);
        } else {
            console.log('✅ 测试文件清理完成');
        }
        
        console.log('\n🎉 策略测试完成！');
        
        return { 
            success: true, 
            message: '新策略配置正确，但限制较严格',
            limitations: [
                '只能上传jpg格式文件',
                '只能上传到public文件夹',
                '只能使用anon角色'
            ]
        };
        
    } catch (error) {
        console.error('❌ 测试过程中出错:', error);
        return { success: false, error };
    }
}

// 运行测试
testNewPolicy().then(result => {
    console.log('\n📋 测试结果总结:');
    console.log('成功:', result.success);
    
    if (result.success) {
        console.log('✅ 策略配置正确！');
        console.log('📋 当前策略限制:');
        result.limitations?.forEach(limit => console.log('  -', limit));
        
        console.log('\n💡 建议调整策略:');
        console.log('1. 扩展文件类型支持: jpg, png, webp');
        console.log('2. 允许用户专属文件夹: ${user.id}/');
        console.log('3. 支持认证用户: authenticated 角色');
    } else if (result.error) {
        console.log('❌ 错误:', result.error.message);
    }
    
    process.exit(result.success ? 0 : 1);
});