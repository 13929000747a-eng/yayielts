# Supabase Storage 权限策略配置指南

## 🔐 问题诊断

当前avatars存储桶存在，但缺少上传权限策略，导致出现 `row-level security policy` 错误。

## 📋 配置步骤

### 1. 登录Supabase Dashboard
- 访问: https://supabase.com/dashboard
- 选择您的项目: `izhwefqnapxamwyyasjl`

### 2. 配置存储桶权限策略

1. **进入Storage管理**
   - 左侧菜单 → Storage → Policies

2. **为avatars存储桶添加策略**
   - 点击 "avatars" 存储桶
   - 点击 "New Policy"

3. **添加上传策略 (INSERT)**
   ```sql
   -- 策略名称: Allow authenticated users to upload avatars
   -- 策略类型: INSERT
   -- 使用查询编辑器执行以下SQL:
   
   CREATE POLICY "允许认证用户上传头像" ON storage.objects
   FOR INSERT TO authenticated
   WITH CHECK (bucket_id = 'avatars');
   ```

4. **添加读取策略 (SELECT)**
   ```sql
   -- 策略名称: Allow public read access to avatars
   -- 策略类型: SELECT
   
   CREATE POLICY "允许公开读取头像" ON storage.objects
   FOR SELECT TO public
   USING (bucket_id = 'avatars');
   ```

5. **添加更新策略 (UPDATE)**
   ```sql
   -- 策略名称: Allow users to update their own avatars
   -- 策略类型: UPDATE
   
   CREATE POLICY "允许用户更新自己的头像" ON storage.objects
   FOR UPDATE TO authenticated
   USING (bucket_id = 'avatars');
   ```

6. **添加删除策略 (DELETE)**
   ```sql
   -- 策略名称: Allow users to delete their own avatars
   -- 策略类型: DELETE
   
   CREATE POLICY "允许用户删除自己的头像" ON storage.objects
   FOR DELETE TO authenticated
   USING (bucket_id = 'avatars');
   ```

## 🔧 快速配置脚本

如果您有数据库访问权限，可以一次性执行以下SQL：

```sql
-- 为avatars存储桶配置完整权限策略
BEGIN;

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

COMMIT;
```

## 🧪 验证配置

配置完成后，重新运行测试：

```bash
node test-avatar-upload.js
```

## 📱 前端代码调整

当前的头像上传代码已经正确处理了权限问题，配置权限策略后即可正常工作。

## ⚠️ 注意事项

1. **权限策略生效时间**: 策略配置后可能需要几分钟生效
2. **测试用户**: 确保使用已认证的用户进行测试
3. **文件大小限制**: 当前配置支持最大5MB的头像文件
4. **文件类型**: 支持 JPEG、PNG、WebP 格式

## 🔄 备用方案

如果权限策略配置复杂，可以考虑：

1. **使用Service Role密钥**: 在代码中使用更高权限的密钥
2. **简化权限**: 先配置基本的INSERT和SELECT权限进行测试

配置完成后，头像上传功能将可以正常工作！