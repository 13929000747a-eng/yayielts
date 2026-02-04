# Supabase Admin 验证部署指南

## 概述

已成功在 Supabase 环境中实现了完整的 admin 验证系统，替代了原有的本地 mock API 验证。

## 🏗️ 架构设计

### 1. 客户端组件
- **AdminContext** - 全局 admin 状态管理
- **AdminSetup** - Admin 登录界面
- **AdminPanel** - Admin 管理面板（集成验证）

### 2. 服务层
- **adminService** - Admin 认证服务
- **userManagementService** - 用户管理服务（已集成）

### 3. 服务端（可选）
- **Edge Function** - `admin-verify` - 安全的 admin 验证

## 🚀 部署步骤

### 步骤 1: 部署 Edge Function（推荐）

```bash
# 1. 安装 Supabase CLI（如果尚未安装）
npm install -g supabase

# 2. 登录到 Supabase
supabase login

# 3. 链接到你的项目
supabase link --project-ref your-project-ref

# 4. 部署 Edge Function
supabase functions deploy admin-verify
```

### 步骤 2: 配置环境变量

在 `.env` 文件中确保有正确的 Supabase 配置：

```env
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 步骤 3: 设置 Admin Keys（可选）

如果需要更安全的 admin key 管理，可以在 Supabase 中创建 `admin_keys` 表：

```sql
CREATE TABLE IF NOT EXISTS admin_keys (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key_name TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE
);

-- 插入 admin key（hash 应该是 'duckielts2024' 的哈希值）
INSERT INTO admin_keys (key_name, key_hash) 
VALUES ('default_admin', 'your_hashed_admin_key');
```

## 🔐 安全特性

### 1. 多层验证
- **Edge Function 验证**（生产环境推荐）
- **客户端验证**（开发环境备用）
- **会话过期**（24小时自动过期）

### 2. 会话管理
- 基于 localStorage 的会话存储
- 自动过期机制
- 安全的会话检查

### 3. 权限控制
- 全局 Admin 上下文
- 组件级别的权限检查
- 自动登出功能

## 📱 使用方法

### 1. 访问 Admin 面板
1. 登录应用
2. 点击 admin 标签页
3. 输入 admin key: `duckielts2024`
4. 获得管理员权限

### 2. Admin 功能
- **用户管理** - 查看、编辑、删除用户
- **问题管理** - 管理 IELTS 问题库
- **答案管理** - 管理参考答案
- **AI 设置** - 配置 AI 参数
- **PDF 导入** - 批量导入内容

### 3. 会话管理
- 会话自动过期（24小时）
- 手动登出按钮
- 跨页面状态同步

## 🔄 验证流程

```
用户输入 Admin Key 
    ↓
Edge Function 验证（如果可用）
    ↓
客户端验证（备用方案）
    ↓
创建 Admin 会话
    ↓
更新全局状态
    ↓
访问 Admin 功能
```

## 🛠️ 开发配置

### 1. 本地开发
在开发环境中，系统会自动回退到客户端验证，无需 Edge Function。

### 2. 生产部署
强烈建议部署 Edge Function 以获得更好的安全性。

### 3. 自定义 Admin Keys
可以在以下位置修改 admin keys：
- `src/utils/supabase/services.ts` - 客户端备用验证
- `supabase/functions/admin-verify/index.ts` - Edge Function 验证

## 🔧 故障排除

### 1. Edge Function 部署失败
```bash
# 检查 Supabase CLI 版本
supabase --version

# 重新登录
supabase logout
supabase login

# 检查项目链接
supabase projects list
```

### 2. Admin 验证失败
- 检查网络连接
- 验证 Supabase 配置
- 检查浏览器控制台错误

### 3. 会话问题
- 清除浏览器 localStorage
- 检查系统时间设置
- 验证 admin key 正确性

## 📈 监控和日志

### 1. Edge Function 日志
```bash
# 查看 Edge Function 日志
supabase functions logs admin-verify
```

### 2. 客户端日志
在浏览器控制台中查看 admin 相关日志：
- Admin 登录尝试
- 会话创建和过期
- 权限检查结果

## 🔮 未来改进

1. **JWT Token** - 使用标准 JWT 替代简单 token
2. **多级权限** - 实现不同级别的管理员权限
3. **审计日志** - 记录所有 admin 操作
4. **2FA 支持** - 添加双因素认证
5. **Rate Limiting** - 防止暴力破解

## 📋 检查清单

- [ ] 部署 Edge Function（生产环境）
- [ ] 配置环境变量
- [ ] 测试 admin 登录功能
- [ ] 验证用户管理功能
- [ ] 检查会话过期机制
- [ ] 测试登出功能
- [ ] 验证跨页面状态同步

---

**注意**: 当前 admin key 为 `duckielts2024`，在生产环境中请更改为安全的 admin key 并考虑使用数据库存储。