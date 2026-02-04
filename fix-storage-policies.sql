-- Supabase Storage 权限策略修复脚本
-- 在 Supabase SQL 编辑器中执行此脚本

-- 1. 删除可能存在的旧策略（避免冲突）
DO $$ 
BEGIN
    -- avatars 存储桶策略
    DROP POLICY IF EXISTS "允许认证用户上传头像" ON storage.objects;
    DROP POLICY IF EXISTS "允许公开读取头像" ON storage.objects;
    DROP POLICY IF EXISTS "允许用户更新自己的头像" ON storage.objects;
    DROP POLICY IF EXISTS "允许用户删除自己的头像" ON storage.objects;
    
    -- audio-recordings 存储桶策略
    DROP POLICY IF EXISTS "允许认证用户上传音频录制" ON storage.objects;
    DROP POLICY IF EXISTS "允许公开读取音频录制" ON storage.objects;
    DROP POLICY IF EXISTS "允许用户更新音频录制" ON storage.objects;
    DROP POLICY IF EXISTS "允许用户删除音频录制" ON storage.objects;
    
    -- documents 存储桶策略
    DROP POLICY IF EXISTS "允许认证用户上传文档" ON storage.objects;
    DROP POLICY IF EXISTS "允许用户读取文档" ON storage.objects;
    DROP POLICY IF EXISTS "允许用户更新文档" ON storage.objects;
    DROP POLICY IF EXISTS "允许用户删除文档" ON storage.objects;
    
    -- discussion-audio 存储桶策略
    DROP POLICY IF EXISTS "允许认证用户上传讨论音频" ON storage.objects;
    DROP POLICY IF EXISTS "允许公开读取讨论音频" ON storage.objects;
    DROP POLICY IF EXISTS "允许用户更新讨论音频" ON storage.objects;
    DROP POLICY IF EXISTS "允许用户删除讨论音频" ON storage.objects;
END $$;

-- 2. 为所有存储桶配置完整的权限策略
BEGIN;

-- ==================== avatars 存储桶策略 ====================

-- 允许认证用户上传头像
CREATE POLICY "允许认证用户上传头像" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'avatars');

-- 允许公开读取头像
CREATE POLICY "允许公开读取头像" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'avatars');

-- 允许用户更新自己的头像
CREATE POLICY "允许用户更新自己的头像" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'avatars');

-- 允许用户删除自己的头像
CREATE POLICY "允许用户删除自己的头像" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'avatars');

-- ==================== audio-recordings 存储桶策略 ====================

-- 允许认证用户上传音频录制
CREATE POLICY "允许认证用户上传音频录制" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'audio-recordings');

-- 允许公开读取音频录制
CREATE POLICY "允许公开读取音频录制" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'audio-recordings');

-- 允许用户更新自己的音频录制
CREATE POLICY "允许用户更新音频录制" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'audio-recordings');

-- 允许用户删除自己的音频录制
CREATE POLICY "允许用户删除音频录制" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'audio-recordings');

-- ==================== documents 存储桶策略 ====================

-- 允许认证用户上传文档（私有存储桶）
CREATE POLICY "允许认证用户上传文档" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'documents');

-- 允许用户读取自己的文档
CREATE POLICY "允许用户读取文档" ON storage.objects
FOR SELECT TO authenticated
USING (bucket_id = 'documents');

-- 允许用户更新自己的文档
CREATE POLICY "允许用户更新文档" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'documents');

-- 允许用户删除自己的文档
CREATE POLICY "允许用户删除文档" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'documents');

-- ==================== discussion-audio 存储桶策略 ====================

-- 允许认证用户上传讨论音频
CREATE POLICY "允许认证用户上传讨论音频" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'discussion-audio');

-- 允许公开读取讨论音频
CREATE POLICY "允许公开读取讨论音频" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'discussion-audio');

-- 允许用户更新自己的讨论音频
CREATE POLICY "允许用户更新讨论音频" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'discussion-audio');

-- 允许用户删除自己的讨论音频
CREATE POLICY "允许用户删除讨论音频" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'discussion-audio');

COMMIT;

-- 2. 验证策略是否已创建
SELECT 
    schemaname, 
    tablename, 
    policyname, 
    permissive, 
    roles, 
    cmd, 
    qual 
FROM pg_policies 
WHERE tablename = 'objects' 
ORDER BY policyname;

-- 3. 检查存储桶状态
SELECT name, public, file_size_limit, allowed_mime_types 
FROM storage.buckets 
WHERE name IN ('avatars', 'audio-recordings', 'documents', 'discussion-audio');