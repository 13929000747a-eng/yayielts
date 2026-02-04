-- 密码重置功能设置脚本
-- 在 Supabase SQL 编辑器中执行此脚本

-- 1. 确保用户表结构正确
DO $$
BEGIN
    -- 检查 profiles 表是否存在
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'profiles') THEN
        CREATE TABLE profiles (
            id UUID REFERENCES auth.users(id) PRIMARY KEY,
            email TEXT,
            name TEXT,
            avatar_url TEXT,
            phone TEXT,
            phone_verified BOOLEAN DEFAULT FALSE,
            date_of_birth DATE,
            gender TEXT,
            location TEXT,
            bio TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            last_login TIMESTAMP WITH TIME ZONE
        );
        
        -- 创建 RLS 策略
        ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
        
        -- 用户可以查看自己的资料
        CREATE POLICY "Users can view own profile" ON profiles
            FOR SELECT USING (auth.uid() = id);
            
        -- 用户可以更新自己的资料
        CREATE POLICY "Users can update own profile" ON profiles
            FOR UPDATE USING (auth.uid() = id);
            
        -- 用户可以插入自己的资料
        CREATE POLICY "Users can insert own profile" ON profiles
            FOR INSERT WITH CHECK (auth.uid() = id);
        
        RAISE NOTICE 'Created profiles table with RLS policies';
    END IF;
    
    -- 添加缺失的列
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'reset_token') THEN
        ALTER TABLE profiles ADD COLUMN reset_token TEXT;
        ALTER TABLE profiles ADD COLUMN reset_token_expires_at TIMESTAMP WITH TIME ZONE;
        RAISE NOTICE 'Added password reset columns to profiles table';
    END IF;
    
EXCEPTION
    WHEN others THEN
        RAISE NOTICE 'Error during setup: %', SQLERRM;
END $$;

-- 2. 创建密码重置函数
CREATE OR REPLACE FUNCTION request_password_reset(user_email TEXT)
RETURNS TABLE(success BOOLEAN, message TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    user_record RECORD;
    reset_token TEXT;
BEGIN
    -- 查找用户
    SELECT id, email INTO user_record
    FROM auth.users
    WHERE email = user_email;
    
    IF NOT FOUND THEN
        -- 为了安全，即使用户不存在也返回成功
        RETURN QUERY SELECT true, 'If an account with this email exists, a password reset link has been sent.'::TEXT;
        RETURN;
    END IF;
    
    -- 生成重置令牌
    reset_token := encode(gen_random_bytes(32), 'hex');
    
    -- 更新用户资料中的重置令牌
    UPDATE profiles
    SET 
        reset_token = reset_token,
        reset_token_expires_at = NOW() + INTERVAL '1 hour',
        updated_at = NOW()
    WHERE id = user_record.id;
    
    -- 这里 Supabase 会自动发送邮件，因为我们使用的是内置的 resetPasswordForEmail
    RETURN QUERY SELECT true, 'Password reset link sent successfully.'::TEXT;
    RETURN;
END;
$$;

-- 3. 创建验证重置令牌的函数
CREATE OR REPLACE FUNCTION verify_reset_token(token TEXT)
RETURNS TABLE(user_id UUID, valid BOOLEAN)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    profile_record RECORD;
BEGIN
    SELECT id, reset_token_expires_at INTO profile_record
    FROM profiles
    WHERE reset_token = token;
    
    IF NOT FOUND THEN
        RETURN QUERY SELECT NULL::UUID, false::BOOLEAN;
        RETURN;
    END IF;
    
    IF profile_record.reset_token_expires_at < NOW() THEN
        -- 令牌已过期
        UPDATE profiles
        SET reset_token = NULL, reset_token_expires_at = NULL
        WHERE id = profile_record.id;
        
        RETURN QUERY SELECT NULL::UUID, false::BOOLEAN;
        RETURN;
    END IF;
    
    RETURN QUERY SELECT profile_record.id, true::BOOLEAN;
    RETURN;
END;
$$;

-- 4. 创建清除重置令牌的函数
CREATE OR REPLACE FUNCTION clear_reset_token(user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE profiles
    SET reset_token = NULL, reset_token_expires_at = NULL
    WHERE id = user_id;
END;
$$;

-- 5. 创建触发器以自动更新 updated_at 字段
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 6. 验证设置
SELECT 
    'Profiles table exists' as status,
    COUNT(*) as count
FROM information_schema.tables 
WHERE table_name = 'profiles';

SELECT 
    'Password reset columns exist' as status,
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND column_name IN ('reset_token', 'reset_token_expires_at');

SELECT 
    'Functions created' as status,
    routine_name,
    routine_type
FROM information_schema.routines 
WHERE routine_schema = 'public'
AND routine_name IN ('request_password_reset', 'verify_reset_token', 'clear_reset_token', 'update_updated_at_column');

RAISE NOTICE 'Password reset setup completed successfully!';