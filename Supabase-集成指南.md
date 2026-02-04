# Supabase 集成指南

## 🚀 快速开始

### 1. 创建Supabase项目
1. 访问 [supabase.com](https://supabase.com)
2. 注册账号并创建新项目
3. 获取项目URL和anon key

### 2. 配置环境变量
更新 `.env` 文件：
```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. 初始化数据库
在Supabase控制台的SQL编辑器中运行 `src/utils/supabase/schema.sql`

## 📊 数据库架构

### 核心表结构
- **profiles** - 用户档案（扩展auth.users）
- **ielts_questions** - 雅思题目库
- **practice_sessions** - 练习记录
- **chat_messages** - 聊天消息
- **user_progress** - 用户进度

### 安全策略
- 行级安全（RLS）已启用
- 用户只能访问自己的数据
- 题目库公开可读

## 🔧 服务层集成

### 已创建的服务
```typescript
// 用户档案服务
profileService.getProfile(userId)
profileService.createProfile(userId, data)

// 题目服务
questionService.getQuestions(filters)
questionService.getQuestionById(id)

// 练习会话服务
sessionService.createSession(sessionData)
sessionService.getUserSessions(userId)

// 聊天服务
chatService.addMessage(messageData)
chatService.subscribeToMessages(sessionId, callback)

// 进度服务
progressService.getProgress(userId)
progressService.updateProgress(userId, updates)
```

## 🔄 需要更新的组件

### 1. 认证系统 ✅ 已完成
- 替换mock认证为Supabase认证
- 用户注册/登录使用Supabase Auth

### 2. 题库组件 ⚠️ 部分完成
- 需要更新API调用为Supabase服务
- 替换 `makeApiCall('/ielts-questions')` 为 `questionService.getQuestions()`

### 3. 聊天界面 ⚠️ 待更新
- 实现实时消息订阅
- 使用Supabase的实时功能

### 4. 进度跟踪 ⚠️ 待更新
- 替换localStorage为数据库存储
- 实现跨设备同步

## 🛠️ 具体实施步骤

### 第一步：认证集成
```typescript
// 使用Supabase认证替换当前mock认证
import { supabase } from '../utils/supabase/client';

// 登录
const { data, error } = await supabase.auth.signInWithPassword({
  email, password
});

// 注册
const { data, error } = await supabase.auth.signUp({
  email, password, options: { data: { name } }
});
```

### 第二步：数据获取优化
```typescript
// 替换前（Mock API）
const response = await makeApiCall('/ielts-questions');
const questions = await response.json();

// 替换后（Supabase）
const questions = await questionService.getQuestions({
  part: '1',
  difficulty: 'medium'
});
```

### 第三步：实时功能
```typescript
// 实时消息订阅
const subscription = chatService.subscribeToMessages(
  sessionId, 
  (newMessage) => {
    // 处理新消息
  }
);

// 清理订阅
subscription.unsubscribe();
```

## 🎯 当前集成状态

### ✅ 已完成
- Supabase客户端配置
- 数据库架构设计
- 服务层封装
- 环境变量配置

### ⚠️ 进行中
- 题库组件API调用更新
- 认证系统集成

### ❌ 待完成
- 聊天界面实时功能
- 进度跟踪数据库集成
- 错误处理和重试机制

## 🚨 注意事项

### 1. 数据迁移
- 现有localStorage数据需要迁移到Supabase
- 实现数据同步策略

### 2. 错误处理
- 网络错误时的降级处理
- 认证失败的用户体验

### 3. 性能优化
- 合理使用缓存
- 批量操作优化

## 📈 性能监控

建议在Supabase控制台启用：
- 查询性能监控
- 错误日志追踪
- 用户行为分析

## 🔒 安全最佳实践

1. **环境变量保护**：不要提交.env文件
2. **API密钥轮换**：定期更新anon key
3. **访问控制**：合理配置RLS策略
4. **数据备份**：定期备份数据库

---

**下一步：开始更新组件代码以使用Supabase服务**