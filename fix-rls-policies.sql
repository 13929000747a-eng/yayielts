-- 修复 profiles 表的 RLS 策略问题
-- 在 Supabase SQL 编辑器中执行这些命令

-- 1. 确保 RLS 已启用
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 2. 删除可能存在的错误策略
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Enable read access for all users" ON profiles;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON profiles;
DROP POLICY IF EXISTS "Enable update for users based on user_id" ON profiles;

-- 3. 创建正确的策略
-- 用户可以查看自己的档案
CREATE POLICY "Users can view own profile" ON profiles 
FOR SELECT USING (auth.uid() = id);

-- 用户可以更新自己的档案
CREATE POLICY "Users can update own profile" ON profiles 
FOR UPDATE USING (auth.uid() = id);

-- 用户可以插入自己的档案
CREATE POLICY "Users can insert own profile" ON profiles 
FOR INSERT WITH CHECK (auth.uid() = id);

-- 4. 验证策略
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'profiles';

-- 5. 测试策略是否工作
-- 使用您的用户ID替换下面的ID进行测试
-- SELECT * FROM profiles WHERE id = 'ab3cd46a-6923-4c6a-b863-972237becc40';

-- 如果仍有问题，可以临时禁用 RLS 进行测试
-- ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;