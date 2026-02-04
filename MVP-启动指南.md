# RAGBOT MVP 版本启动指南

## 🚀 快速启动

### 1. 安装依赖
```bash
# 安装前端依赖
npm install

# 安装服务器依赖
cd server && npm install && cd ..
```

### 2. 启动服务
```bash
# 方式一：分别启动（推荐）
# 终端1：启动后端API服务器
npm run server

# 终端2：启动前端开发服务器
npm run dev

# 方式二：同时启动（需要安装concurrently）
npm install -g concurrently
npm run dev:full
```

### 3. 访问应用
- 前端应用：http://localhost:3000
- 后端API：http://localhost:3001

## 📱 MVP 功能特性

### 核心功能
1. **用户认证系统**
   - 演示账号：demo@ragbot.com / demo123
   - 本地注册/登录
   - 会话持久化

2. **雅思题库练习**
   - 分类题目浏览
   - 难度筛选
   - 收藏功能

3. **AI对话助手**
   - 智能回答评估
   - 词汇建议
   - 发音指导

4. **学习进度跟踪**
   - 练习记录
   - 成绩统计
   - 目标设定

### 技术架构
- **前端**：React 18 + TypeScript + Vite
- **UI组件**：Radix UI + Tailwind CSS
- **后端**：Node.js + Express (Mock API)
- **状态管理**：React Hooks + LocalStorage

## 🔧 环境配置

### 环境变量 (.env)
```bash
VITE_API_BASE_URL=http://localhost:3001
VITE_APP_NAME=RAGBOT MVP
VITE_DEMO_EMAIL=demo@ragbot.com
VITE_DEMO_PASSWORD=demo123
```

### API 端点
- `GET /health` - 健康检查
- `GET /ielts-questions` - 获取题目列表
- `GET /ielts-questions/:id` - 获取单个题目
- `POST /chat` - AI对话接口
- `POST /auth/login` - 用户登录
- `POST /auth/register` - 用户注册

## 🎯 使用流程

1. **首次访问**：点击"快速体验"使用演示账号
2. **题库练习**：浏览雅思题目，查看参考答案
3. **AI对话**：与AI助手练习口语回答
4. **进度查看**：在进度页面查看学习记录

## 🚨 注意事项

1. **数据存储**：当前使用浏览器LocalStorage，刷新页面数据会保留
2. **AI功能**：使用模拟AI响应，真实环境需集成AI服务
3. **部署准备**：生产环境需替换Mock API为真实后端服务
4. **性能优化**：当前为开发版本，生产环境需进行构建优化

## 📈 下一步计划

- [ ] 集成真实AI服务（OpenAI/文心一言）
- [ ] 添加数据库持久化
- [ ] 实现语音识别功能
- [ ] 添加支付订阅系统
- [ ] 部署到生产环境

## 🆘 故障排除

### 常见问题
1. **端口占用**：确保3000和3001端口未被占用
2. **依赖安装失败**：删除node_modules后重新安装
3. **API连接失败**：检查后端服务是否正常启动

### 日志查看
- 前端日志：浏览器开发者工具Console
- 后端日志：终端输出

---

**MVP版本已就绪！开始你的雅思学习之旅吧！** 🎉