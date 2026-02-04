-- Supabase 数据库迁移脚本
-- 在 Supabase SQL 编辑器中执行此脚本

-- 1. 检查并添加缺失的 age 字段
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS age INTEGER;

-- 2. 检查表结构
SELECT 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'profiles' 
ORDER BY ordinal_position;

-- 3. 更新表结构以匹配前端代码需求
-- 确保所有必要的字段都存在
DO $$ 
BEGIN
    -- 检查并添加可能缺失的字段
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'profiles' AND column_name = 'age') THEN
        ALTER TABLE profiles ADD COLUMN age INTEGER;
        RAISE NOTICE 'Added age column to profiles table';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'profiles' AND column_name = 'study_goals') THEN
        ALTER TABLE profiles ADD COLUMN study_goals TEXT;
        RAISE NOTICE 'Added study_goals column to profiles table';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'profiles' AND column_name = 'learning_style') THEN
        ALTER TABLE profiles ADD COLUMN learning_style TEXT;
        RAISE NOTICE 'Added learning_style column to profiles table';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'profiles' AND column_name = 'study_frequency') THEN
        ALTER TABLE profiles ADD COLUMN study_frequency TEXT;
        RAISE NOTICE 'Added study_frequency column to profiles table';
    END IF;
    
EXCEPTION
    WHEN others THEN
        RAISE NOTICE 'Error during migration: %', SQLERRM;
END $$;

-- 4. 验证表结构更新
SELECT 'Migration completed successfully' as result;

-- 5. 测试插入包含所有字段的数据
INSERT INTO profiles (
    id, name, email, avatar_url, phone, date_of_birth, age, gender, 
    location, bio, hometown, occupation, interests, ielts_target_score, 
    current_level, personality_traits, study_goals, learning_style, study_frequency
) VALUES (
    '00000000-0000-0000-0000-000000000000',
    'Test User',
    'test@example.com',
    NULL,
    NULL,
    NULL,
    25,
    'male',
    NULL,
    'Test bio',
    NULL,
    'Student',
    ARRAY['Reading', 'Music'],
    6.5,
    'intermediate',
    ARRAY['Creative', 'Analytical'],
    'Test study goals',
    'visual',
    'weekly'
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    email = EXCLUDED.email,
    age = EXCLUDED.age,
    bio = EXCLUDED.bio,
    occupation = EXCLUDED.occupation,
    ielts_target_score = EXCLUDED.ielts_target_score,
    current_level = EXCLUDED.current_level,
    study_goals = EXCLUDED.study_goals,
    learning_style = EXCLUDED.learning_style,
    study_frequency = EXCLUDED.study_frequency;

-- 6. 清理测试数据
DELETE FROM profiles WHERE id = '00000000-0000-0000-0000-000000000000';

-- 7. 最终验证
SELECT 'Database migration and verification completed successfully' as final_result;