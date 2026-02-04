-- Supabase 密码重置功能配置脚本
-- 在 Supabase SQL 编辑器中执行此脚本

-- 1. 配置邮件模板
UPDATE auth.config 
SET 
  mailer_app_name = 'IELTS Speaking Coach',
  mailer_app_url = 'https://your-domain.com',
  mailer_smtp_host = 'smtp.resend.com',
  mailer_smtp_port = 587,
  mailer_smtp_user = 'resend',
  mailer_smtp_pass = 'your-resend-api-key',
  mailer_sender_name = 'IELTS Speaking Coach',
  mailer_sender_email = 'noreply@your-domain.com';

-- 2. 设置重定向URL（开发环境）
INSERT INTO auth.redirect_urls (url, created_at) 
VALUES 
  ('http://localhost:3002/reset-password', NOW()),
  ('http://localhost:3000/reset-password', NOW()),
  ('https://your-production-domain.com/reset-password', NOW())
ON CONFLICT (url) DO NOTHING;

-- 3. 创建密码重置历史表（可选，用于跟踪重置请求）
CREATE TABLE IF NOT EXISTS password_reset_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  reset_requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  reset_completed_at TIMESTAMP WITH TIME ZONE,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. 为密码重置历史表创建RLS策略
ALTER TABLE password_reset_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own password reset history"
  ON password_reset_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own password reset requests"
  ON password_reset_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 5. 创建函数记录密码重置请求
CREATE OR REPLACE FUNCTION log_password_reset_request()
RETURNS TRIGGER AS $$
BEGIN
  -- 记录密码重置请求
  INSERT INTO password_reset_history (user_id, email, ip_address, user_agent)
  VALUES (
    NEW.id,
    NEW.email,
    current_setting('request.headers', true)::json->>'x-forwarded-for',
    current_setting('request.headers', true)::json->>'user-agent'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. 创建触发器（注意：这需要在auth.users上创建，可能需要特殊权限）
-- 由于权限限制，这个触发器可能需要在Supabase仪表板中手动设置

-- 7. 验证配置
SELECT 
  mailer_app_name,
  mailer_app_url,
  mailer_sender_email,
  site_url
FROM auth.config;

SELECT * FROM auth.redirect_urls;

-- 8. 测试邮件配置
-- 这个查询可以帮助验证邮件设置是否正确
SELECT 
  'Email Configuration Test' as test_name,
  mailer_app_name as app_name,
  mailer_sender_email as sender,
  CASE 
    WHEN mailer_smtp_host IS NOT NULL THEN 'SMTP Configured'
    ELSE 'SMTP Not Configured'
  END as smtp_status
FROM auth.config;

-- 注意事项：
-- 1. 请将 'your-domain.com' 替换为您的实际域名
-- 2. 请将 'your-resend-api-key' 替换为您的实际 Resend API 密钥
-- 3. 在生产环境中，请使用 HTTPS URL
-- 4. 确保在 Supabase 项目的 Authentication > Settings 中配置了正确的 Site URL 和 Redirect URLs