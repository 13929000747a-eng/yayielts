# User Management 组件 Supabase 集成指南

## 概述

已成功将 User Management 组件从本地 mock API (localhost:3001) 迁移到 Supabase 数据库，实现真实数据的用户管理功能。

## 主要更改

### 1. 新增 Supabase 服务

在 `src/utils/supabase/services.ts` 中新增了 `userManagementService`：

```typescript
export const userManagementService = {
  async getAllUsers() // 获取所有用户
  async getUserById(userId: string) // 根据ID获取用户
  async updateUser(userId: string, updates: any) // 更新用户信息
  async deleteUser(userId: string) // 删除用户
  async searchUsers(query: string) // 搜索用户
}
```

### 2. 更新 User 接口

更新了用户数据结构以匹配 Supabase profiles 表：

```typescript
interface User {
  id: string;
  username?: string;
  full_name?: string;
  email?: string;
  age?: number;
  gender?: string;
  occupation?: string;
  hometown?: string;
  location?: string;
  interests?: string[];
  target_score?: number;
  study_goals?: string;
  english_level?: string;
  bio?: string;
  created_at?: string;
  last_sign_in_at?: string;
}
```

### 3. 组件功能更新

- **数据加载**: 使用 `userManagementService.getAllUsers()` 替代 mock API
- **用户搜索**: 实现服务端搜索，支持姓名、用户名、邮箱、职业、位置等字段
- **用户编辑**: 支持编辑完整的用户档案信息
- **用户删除**: 同时删除 profiles 表记录和 auth.users 记录
- **CSV导出**: 导出完整的用户数据字段

### 4. 权限处理

由于需要访问 auth.users 表获取邮箱信息，实现了优雅的降级处理：

- 如果有 admin 权限，获取完整的用户邮箱信息
- 如果没有 admin 权限，仅显示 profiles 表数据，邮箱字段为空

## 数据库要求

确保 Supabase 数据库包含以下表结构：

### profiles 表
```sql
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  username TEXT UNIQUE,
  full_name TEXT,
  age INTEGER,
  gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
  location TEXT,
  hometown TEXT,
  occupation TEXT,
  bio TEXT,
  target_score DECIMAL(3,1) DEFAULT 6.5,
  study_goals TEXT,
  english_level TEXT CHECK (english_level IN ('beginner', 'intermediate', 'advanced', 'native')),
  interests TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);
```

### RLS 策略

需要为管理员设置适当的 RLS 策略以允许访问所有用户数据：

```sql
-- 允许管理员查看所有用户档案
CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (
    auth.jwt() ->> 'role' = 'admin'
  );

-- 允许管理员更新所有用户档案
CREATE POLICY "Admins can update all profiles" ON public.profiles
  FOR UPDATE USING (
    auth.jwt() ->> 'role' = 'admin'
  );

-- 允许管理员删除所有用户档案
CREATE POLICY "Admins can delete all profiles" ON public.profiles
  FOR DELETE USING (
    auth.jwt() ->> 'role' = 'admin'
  );
```

## 环境变量配置

确保 `.env` 文件包含正确的 Supabase 配置：

```env
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## 功能特性

### 1. 用户列表显示
- 显示用户基本信息（姓名、邮箱、年龄、性别、职业、位置）
- 显示目标分数和最后活跃时间
- 支持兴趣标签显示

### 2. 搜索功能
- 实时搜索用户信息
- 支持多字段搜索（姓名、用户名、邮箱、职业、位置、家乡）
- 搜索加载状态显示

### 3. 批量操作
- 批量选择用户
- 批量删除用户
- 批量导出CSV

### 4. 用户查看
- 详细查看用户完整档案
- 显示所有用户信息字段

### 5. 用户编辑
- 编辑用户基本信息
- 编辑学习目标和兴趣
- 支持下拉选择（英语水平）
- 邮箱字段只读显示

### 6. CSV导出
- 导出完整的用户数据
- 包含所有用户字段
- 支持选中用户导出

## 错误处理

- 网络错误显示用户友好的错误信息
- 权限不足时优雅降级
- 搜索失败时回退到客户端搜索
- 删除操作失败时显示具体错误原因

## 测试

可以使用提供的测试脚本验证功能：

```bash
node test-user-management.js
```

## 注意事项

1. **权限要求**: 删除用户需要 admin 权限，否则只能删除 profiles 表记录
2. **邮箱访问**: 获取用户邮箱需要 admin 权限，没有权限时邮箱字段为空
3. **性能考虑**: 大量用户时建议实现分页功能
4. **数据安全**: 确保只有管理员可以访问用户管理功能

## 后续改进建议

1. 实现用户分页加载
2. 添加用户统计信息
3. 实现用户状态管理（激活/禁用）
4. 添加批量导入用户功能
5. 实现用户活动日志
6. 添加用户分组功能