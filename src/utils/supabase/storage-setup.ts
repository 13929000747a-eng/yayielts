import { supabase } from '../client';

/**
 * 初始化Supabase存储桶和权限
 */
export async function setupSupabaseStorage() {
  console.log('🔧 初始化Supabase存储桶...');
  
  try {
    // 检查存储桶是否存在
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();
    
    if (listError) {
      console.error('❌ 无法获取存储桶列表:', listError);
      return false;
    }
    
    const bucketNames = buckets?.map(bucket => bucket.name) || [];
    console.log('📊 现有存储桶:', bucketNames);
    
    // 需要创建的存储桶配置
    const requiredBuckets = [
      { name: 'avatars', public: true },
      { name: 'audio-recordings', public: true },
      { name: 'documents', public: false },
      { name: 'discussion-audio', public: true }
    ];
    
    for (const bucketConfig of requiredBuckets) {
      if (!bucketNames.includes(bucketConfig.name)) {
        console.log(`📦 创建存储桶: ${bucketConfig.name}`);
        
        const { data: bucket, error: createError } = await supabase.storage.createBucket(
          bucketConfig.name,
          { public: bucketConfig.public }
        );
        
        if (createError) {
          console.error(`❌ 创建存储桶 ${bucketConfig.name} 失败:`, createError);
        } else {
          console.log(`✅ 存储桶 ${bucketConfig.name} 创建成功`);
        }
      } else {
        console.log(`✅ 存储桶 ${bucketConfig.name} 已存在`);
      }
    }
    
    // 设置存储桶权限策略
    await setupStoragePolicies();
    
    console.log('🎉 Supabase存储桶初始化完成');
    return true;
    
  } catch (error) {
    console.error('❌ 存储桶初始化失败:', error);
    return false;
  }
}

/**
 * 设置存储桶权限策略
 */
async function setupStoragePolicies() {
  console.log('🔐 设置存储桶权限策略...');
  
  // 对于公开存储桶，允许匿名读取
  // 对于私有存储桶，需要身份验证
  
  // 注意：Supabase Storage的权限策略需要在Supabase Dashboard中配置
  // 这里只能提供配置建议
  
  console.log('💡 存储桶权限策略需要在Supabase Dashboard中配置:');
  console.log('1. 登录Supabase Dashboard');
  console.log('2. 进入Storage → Policies');
  console.log('3. 为每个存储桶配置适当的权限策略');
  console.log('');
  console.log('📋 建议的权限配置:');
  console.log('- avatars: 公开读取，仅认证用户可上传');
  console.log('- audio-recordings: 公开读取，仅认证用户可上传');
  console.log('- documents: 私有，仅认证用户可访问');
  console.log('- discussion-audio: 公开读取，仅认证用户可上传');
}

/**
 * 检查存储桶状态
 */
export async function checkStorageStatus() {
  try {
    const { data: buckets, error } = await supabase.storage.listBuckets();
    
    if (error) {
      return {
        success: false,
        error: `无法访问存储桶: ${error.message}`
      };
    }
    
    const requiredBuckets = ['avatars', 'audio-recordings', 'documents', 'discussion-audio'];
    const existingBuckets = buckets?.map(b => b.name) || [];
    const missingBuckets = requiredBuckets.filter(b => !existingBuckets.includes(b));
    
    return {
      success: missingBuckets.length === 0,
      existingBuckets,
      missingBuckets,
      message: missingBuckets.length > 0 
        ? `缺少存储桶: ${missingBuckets.join(', ')}`
        : '所有必需存储桶都已存在'
    };
    
  } catch (error) {
    return {
      success: false,
      error: `检查存储桶状态失败: ${error}`
    };
  }
}