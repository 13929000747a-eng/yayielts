import { supabase } from './client';

/**
 * 创建Supabase存储桶
 */
export async function createSupabaseBuckets() {
  try {
    console.log('🚀 开始创建Supabase存储桶...');
    
    // 需要创建的存储桶配置
    const buckets = [
      { 
        name: 'avatars', 
        public: true,
        description: '用户头像存储桶',
        fileSizeLimit: 5 * 1024 * 1024, // 5MB
        allowedMimeTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
      },
      { 
        name: 'audio-recordings', 
        public: true,
        description: '音频录制文件存储桶'
      },
      { 
        name: 'documents', 
        public: false,
        description: '文档文件存储桶'
      },
      { 
        name: 'discussion-audio', 
        public: true,
        description: '讨论音频文件存储桶'
      }
    ];

    // 检查现有存储桶
    const { data: existingBuckets, error: listError } = await supabase.storage.listBuckets();
    
    if (listError) {
      console.error('❌ 获取存储桶列表失败:', listError);
      // 即使获取列表失败，也尝试直接测试avatars存储桶是否存在
      console.log('🔍 尝试直接测试avatars存储桶...');
      
      try {
        // 直接测试avatars存储桶是否可以访问
        const { data: testFiles, error: testError } = await supabase.storage
          .from('avatars')
          .list();
        
        if (testError && testError.message.includes('not found')) {
          console.log('❌ avatars存储桶确实不存在');
          return { success: false, error: listError };
        } else {
          console.log('✅ avatars存储桶存在（通过直接测试确认）');
          // 如果可以直接访问avatars存储桶，说明它存在
          const existingBucketNames = ['avatars'];
          console.log('📊 现有存储桶（通过测试确认）:', existingBucketNames);
        }
      } catch (testError) {
        console.error('❌ 存储桶测试也失败:', testError);
        return { success: false, error: listError };
      }
    }

    const existingBucketNames = existingBuckets?.map(b => b.name) || [];
    console.log('📊 现有存储桶:', existingBucketNames);

    // 创建缺失的存储桶
    const results = [];
    for (const bucketConfig of buckets) {
      if (!existingBucketNames.includes(bucketConfig.name)) {
        console.log(`📦 创建存储桶: ${bucketConfig.name}`);
        
        const { data: bucket, error: createError } = await supabase.storage.createBucket(
          bucketConfig.name,
          {
            public: bucketConfig.public,
            fileSizeLimit: bucketConfig.fileSizeLimit,
            allowedMimeTypes: bucketConfig.allowedMimeTypes
          }
        );
        
        if (createError) {
          console.error(`❌ 创建存储桶 ${bucketConfig.name} 失败:`, createError);
          results.push({ name: bucketConfig.name, success: false, error: createError });
        } else {
          console.log(`✅ 存储桶 ${bucketConfig.name} 创建成功`);
          results.push({ name: bucketConfig.name, success: true });
        }
      } else {
        console.log(`✅ 存储桶 ${bucketConfig.name} 已存在`);
        results.push({ name: bucketConfig.name, success: true, exists: true });
      }
    }

    const failedBuckets = results.filter(r => !r.success);
    const successCount = results.filter(r => r.success).length;
    
    console.log(`📊 存储桶创建结果: ${successCount}/${buckets.length} 成功`);
    
    if (failedBuckets.length > 0) {
      console.error('❌ 以下存储桶创建失败:', failedBuckets.map(b => b.name));
      return { 
        success: false, 
        error: `存储桶创建失败: ${failedBuckets.map(b => b.name).join(', ')}`,
        results 
      };
    }

    console.log('🎉 所有存储桶创建完成！');
    return { success: true, results };
    
  } catch (error: any) {
    console.error('❌ 存储桶创建过程出错:', error);
    return { success: false, error };
  }
}

/**
 * 检查存储桶状态
 */
export async function checkBucketStatus() {
  try {
    const { data: buckets, error } = await supabase.storage.listBuckets();
    
    if (error) {
      return { success: false, error, existingBuckets: [] };
    }
    
    const requiredBuckets = ['avatars', 'audio-recordings', 'documents', 'discussion-audio'];
    const existingBucketNames = buckets?.map(b => b.name) || [];
    const missingBuckets = requiredBuckets.filter(b => !existingBucketNames.includes(b));
    
    return {
      success: missingBuckets.length === 0,
      existingBuckets: existingBucketNames,
      missingBuckets,
      message: missingBuckets.length > 0 
        ? `缺少存储桶: ${missingBuckets.join(', ')}`
        : '所有必需存储桶都已存在'
    };
  } catch (error: any) {
    return { success: false, error, existingBuckets: [] };
  }
}

// 导出默认函数
export default createSupabaseBuckets;