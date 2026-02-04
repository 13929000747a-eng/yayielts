# Supabase 集成设置指南

## 1. 创建 Supabase 项目

1. 访问 [Supabase 官网](https://supabase.com) 并注册/登录
2. 点击 "New Project" 创建新项目
3. 填写项目名称：`ragbot-ielts`
4. 设置数据库密码（请妥善保存）
5. 选择离你最近的区域（如 Asia Pacific (Singapore)）
6. 点击 "Create new project"

## 2. 获取环境变量

项目创建完成后，进入项目设置：
1. 点击左侧菜单 "Settings"
2. 选择 "API" 标签页
3. 复制以下信息：
   - **Project URL**: 替换 `.env` 文件中的 `VITE_SUPABASE_URL`
   - **anon public**: 替换 `.env` 文件中的 `VITE_SUPABASE_ANON_KEY`

## 3. 执行数据库 Schema

1. 在 Supabase 项目中，点击左侧菜单 "SQL Editor"
2. 点击 "New Query"
3. 复制并执行 `src/utils/supabase/schema.sql` 中的内容
4. 点击 "Run" 执行 SQL 语句

## 4. 配置认证设置

1. 点击左侧菜单 "Authentication"
2. 选择 "Settings"
3. 配置以下设置：
   - **Site URL**: 设置为你的应用域名（开发时可设为 `http://localhost:5173`）
   - **Enable Email Auth**: 开启
   - **Enable Google Auth** (可选): 开启以支持 Google 登录

## 5. 测试连接

1. 启动应用：`npm run dev`
2. 访问应用并测试注册/登录功能
3. 验证数据库连接是否正常

## 6. 生产环境部署

### Vercel 部署
1. 将代码推送到 GitHub
2. 在 Vercel 中导入项目
3. 配置环境变量：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

### 其他平台
确保在部署平台的环境变量中设置正确的 Supabase 配置。

## 故障排除

### 常见问题
1. **权限错误**: 确保 SQL schema 中移除了需要管理员权限的语句
2. **连接失败**: 检查环境变量是否正确设置
3. **认证错误**: 验证 Site URL 配置是否正确

### 调试技巧
- 使用 Supabase 的实时日志功能
- 检查浏览器控制台的错误信息
- 验证网络请求是否成功

## 安全建议

1. **启用 Row Level Security (RLS)**: Schema 中已包含 RLS 策略
2. **限制 API 密钥**: 仅在前端使用 anon key
3. **定期备份**: 使用 Supabase 的备份功能
4. **监控使用量**: 关注项目的资源使用情况