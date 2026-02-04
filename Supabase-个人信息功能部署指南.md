# Supabase 个人信息功能部署指南

## 已完成的功能

✅ **前端组件**
- `UserProfileComplete` - 完整的个人信息管理组件
- 集成到App-mvp.tsx的导航栏中
- 支持编辑/查看模式切换

✅ **数据库Schema扩展**
- 扩展了`profiles`表，添加了完整的个人信息字段
- 包括基本信息、学习信息、个性特征等

✅ **后端API**
- Supabase Edge Function: `user-profile`
- 支持GET、POST/PUT、DELETE操作
- 完整的错误处理和CORS支持

## 部署步骤

### 1. 更新数据库Schema

在Supabase SQL Editor中执行以下SQL：

```sql
-- 扩展profiles表以支持完整个人信息
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS date_of_birth DATE,
ADD COLUMN IF NOT EXISTS gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
ADD COLUMN IF NOT EXISTS phone_number TEXT,
ADD COLUMN IF NOT EXISTS location TEXT,
ADD COLUMN IF NOT EXISTS bio TEXT,
ADD COLUMN IF NOT EXISTS english_level TEXT CHECK (english_level IN ('beginner', 'intermediate', 'advanced', 'native')),
ADD COLUMN IF NOT EXISTS learning_style TEXT CHECK (learning_style IN ('visual', 'auditory', 'kinesthetic', 'reading_writing')),
ADD COLUMN IF NOT EXISTS study_frequency TEXT CHECK (study_frequency IN ('daily', 'weekly', 'monthly', 'occasional')),
ADD COLUMN IF NOT EXISTS interests TEXT[],
ADD COLUMN IF NOT EXISTS personality_traits TEXT[];
```

### 2. 部署Edge Function

使用Supabase CLI部署Edge Function：

```bash
# 安装Supabase CLI
npm install -g supabase

# 登录Supabase
supabase login

# 部署user-profile函数
supabase functions deploy user-profile --project-ref YOUR_PROJECT_REF
```

或者通过Supabase Dashboard部署：
1. 进入Supabase项目
2. 导航到 Edge Functions
3. 点击 "New Function"
4. 上传 `supabase/functions/user-profile/index.ts` 文件
5. 设置函数名称为 `user-profile`

### 3. 配置环境变量

在Edge Function中设置以下环境变量：
- `SUPABASE_URL` - 您的Supabase项目URL
- `SUPABASE_ANON_KEY` - 您的Supabase匿名密钥

### 4. 测试功能

1. 启动应用：`npm run dev`
2. 登录账户
3. 点击"个人信息"标签页
4. 测试编辑和保存功能

## 功能特性

### 🔧 个人信息管理
- **基本信息**: 姓名、用户名、生日、性别、电话、位置、简介
- **学习信息**: 目标分数、英语水平、学习风格、学习频率、学习目标
- **个性特征**: 性格特质、兴趣爱好

### 🎯 用户体验
- 编辑/查看模式切换
- 实时保存和加载
- 错误处理和用户反馈
- 响应式设计

### 🔒 安全特性
- 基于JWT的身份验证
- 行级安全策略（RLS）
- 数据验证和清理

## API端点

### GET /user-profile
获取当前用户的个人信息

### POST/PUT /user-profile  
创建或更新个人信息

### DELETE /user-profile
删除个人信息

## 故障排除

### 常见问题

1. **"Unauthorized"错误**
   - 检查JWT令牌是否有效
   - 确认用户已登录

2. **数据库连接错误**
   - 检查Supabase项目配置
   - 确认数据库表存在

3. **CORS错误**
   - 确认Edge Function已正确配置CORS头

### 调试技巧

1. 检查浏览器控制台错误
2. 查看Supabase Edge Function日志
3. 验证数据库连接状态

## 下一步计划

- [ ] 添加头像上传功能
- [ ] 实现学习进度可视化
- [ ] 添加社交分享功能
- [ ] 集成更多学习分析工具

---

**技术支持**: 如有问题，请检查Supabase文档或联系开发团队。