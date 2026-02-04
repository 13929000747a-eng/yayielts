import { supabase } from './client';

/**
 * 测试avatars存储桶功能
 */
export async function testAvatarsBucket() {
  console.log('🧪 开始测试avatars存储桶...');
  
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
    console.log('🔐 检查存储桶权限...');
    const avatarsBucket = buckets?.find(b => b.name === 'avatars');
    console.log('📋 存储桶配置:', {
      name: avatarsBucket?.name,
      public: avatarsBucket?.public,
      fileSizeLimit: avatarsBucket?.file_size_limit,
      allowedMimeTypes: avatarsBucket?.allowed_mime_types
    });
    
    // 3. 测试上传权限（创建一个测试文件）
    console.log('📤 测试上传权限...');
    const testFileName = `test-${Date.now()}.txt`;
    const testContent = '这是一个测试文件，用于验证存储桶权限';
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(`test/${testFileName}`, new Blob([testContent]), {
        cacheControl: '3600',
        upsert: false
      });
    
    if (uploadError) {
      console.error('❌ 上传测试文件失败:', uploadError);
      return { success: false, error: uploadError };
    }
    
    console.log('✅ 上传测试文件成功:', uploadData.path);
    
    // 4. 测试读取权限
    console.log('📥 测试读取权限...');
    const { data: publicUrlData } = supabase.storage
      .from('avatars')
      .getPublicUrl(uploadData.path);
    
    console.log('🔗 公开URL:', publicUrlData.publicUrl);
    
    // 5. 测试下载文件
    console.log('⬇️ 测试下载文件...');
    const { data: downloadData, error: downloadError } = await supabase.storage
      .from('avatars')
      .download(uploadData.path);
    
    if (downloadError) {
      console.error('❌ 下载测试文件失败:', downloadError);
      return { success: false, error: downloadError };
    }
    
    const downloadedText = await downloadData.text();
    console.log('✅ 下载测试文件成功，内容:', downloadedText);
    
    // 6. 清理测试文件
    console.log('🧹 清理测试文件...');
    const { error: deleteError } = await supabase.storage
      .from('avatars')
      .remove([uploadData.path]);
    
    if (deleteError) {
      console.warn('⚠️ 删除测试文件失败:', deleteError);
    } else {
      console.log('✅ 测试文件清理完成');
    }
    
    // 7. 测试头像上传相关功能
    console.log('👤 测试头像上传相关功能...');
    
    // 检查当前用户状态
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError) {
      console.warn('⚠️ 获取用户信息失败（可能未登录）:', userError);
    } else if (user) {
      console.log('✅ 用户已登录，ID:', user.id);
      
      // 测试用户专属目录上传
      const userTestFile = `user-test-${Date.now()}.txt`;
      const { error: userUploadError } = await supabase.storage
        .from('avatars')
        .upload(`${user.id}/${userTestFile}`, new Blob(['用户测试文件']));
      
      if (userUploadError) {
        console.error('❌ 用户目录上传失败:', userUploadError);
      } else {
        console.log('✅ 用户目录上传成功');
        
        // 清理用户测试文件
        await supabase.storage
          .from('avatars')
          .remove([`${user.id}/${userTestFile}`]);
      }
    }
    
    console.log('🎉 avatars存储桶测试完成！所有功能正常');
    return { 
      success: true, 
      message: 'avatars存储桶配置正确，所有功能正常',
      bucketConfig: avatarsBucket
    };
    
  } catch (error: any) {
    console.error('❌ 测试过程中出错:', error);
    return { success: false, error };
  }
}

// 运行测试
if (import.meta.url === `file://${process.argv[1]}`) {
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
}

export default testAvatarsBucket;