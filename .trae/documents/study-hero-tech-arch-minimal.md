# 学习英雄 - 最小化技术架构文档

## 1. 技术架构概览

### 1.1 架构模式
采用微信小程序原生开发 + 微信云开发的Serverless架构，实现前后端分离。

### 1.2 技术栈
- **前端**：微信小程序原生框架（WXML/WXSS/JS）
- **状态管理**：小程序原生setData + 全局数据存储
- **UI组件**：微信小程序原生组件 + 自定义组件
- **后端**：Node.js + Express框架
- **AI服务**：使用kimi-ai的API服务（自然语言处理）
- **数据库**：Supabase（PostgreSQL数据库）

## 2. 数据库设计

### 2.1 用户集合（users）
```javascript
{
  _id: string,           // 用户唯一ID
  openid: string,        // 微信openid
  nickname: string,      // 用户昵称
  avatar: string,        // 用户头像URL
  createdAt: Date,       // 创建时间
  updatedAt: Date        // 更新时间
}
```

### 2.2 主题集合（topics）
```javascript
{
  _id: string,           // 主题ID
  name: string,          // 主题名称
  description: string,   // 主题描述
  difficulty: string,    // 难度等级
  createdAt: Date,
  updatedAt: Date
}
```

### 2.3 题目集合（questions）
```javascript
{
  _id: string,           // 题目ID
  topicId: string,       // 关联主题ID
  type: string,          // 题型（choice/judgment/fill）
  question: string,      // 题目内容
  options: [string],     // 选项（选择题用）
  answer: string,        // 正确答案
  explanation: string,   // 详细解析
  difficulty: number     // 难度系数（1-5）
}
```

### 2.4 学习记录集合（study_records）
```javascript
{
  _id: string,           // 记录ID
  userId: string,        // 用户ID
  topicId: string,       // 主题ID
  questions: [{
    questionId: string,  // 题目ID
    userAnswer: string,  // 用户答案
    isCorrect: boolean,  // 是否正确
    timeSpent: number    // 答题用时（秒）
  }],
  startTime: Date,       // 开始时间
  endTime: Date,         // 结束时间
  totalQuestions: number, // 总题数
  correctCount: number,  // 正确题数
  status: string         // 状态（completed/incomplete）
}
```

## 3. API接口设计

### 3.1 用户相关接口

#### 3.1.1 用户登录
```javascript
// 请求
POST /login
{
  code: string  // 微信登录code
}

// 响应
{
  success: boolean,
  data: {
    user: object,    // 用户信息
    token: string    // 登录凭证
  }
}
```

### 3.2 主题相关接口

#### 3.2.1 获取主题列表
```javascript
// 请求
GET /topics

// 响应
{
  success: boolean,
  data: [object]   // 主题列表
}
```

### 3.3 题目相关接口

#### 3.3.1 生成题目
```javascript
// 请求
POST /questions/generate
{
  topic: string,     // 主题关键词
  difficulty: string, // 难度等级
  count: number      // 题目数量
}

// 响应
{
  success: boolean,
  data: [object]     // 生成的题目列表
}
```

#### 3.3.2 提交答题结果
```javascript
// 请求
POST /study/submit
{
  topicId: string,
  questions: [object],  // 答题结果
  startTime: Date,
  endTime: Date
}

// 响应
{
  success: boolean,
  data: {
    score: number,        // 得分
    correctCount: number  // 正确题数
  }
}
```

### 3.4 学习记录接口

#### 3.4.1 获取学习记录
```javascript
// 请求
GET /study/records

// 响应
{
  success: boolean,
  data: [object]   // 学习记录列表
}
```

## 4. API接口设计（Node.js + Express）

### 4.1 题目生成接口（POST /api/questions/generate）
```javascript
// 功能：基于用户输入的主题生成AI问答题目
// 输入：主题、难度、数量
// 处理流程：
// 1. 调用kimi-ai接口生成题目
// 2. 保存到Supabase数据库并返回
```

### 4.2 用户管理接口（POST /api/login）
```javascript
// 功能：用户注册、登录
// 输入：微信登录凭证
// 处理流程：
// 1. 验证微信登录凭证
// 2. 创建或更新Supabase用户信息
// 3. 返回用户信息
```

## 5. 前端页面设计

### 5.1 页面结构
- **首页**：主题设置入口
- **主题设置页**：设置学习主题、难度、题目数量
- **答题页面**：展示题目、选择答案
- **结果页**：展示答题结果

### 5.2 组件设计
- **主题卡片**：展示主题信息
- **题目卡片**：展示题目内容
- **答题选项**：选择题选项组件
- **结果统计**：答题结果展示

## 6. 数据流设计

```
> 用户设置主题 → 调用Node.js API生成题目 → 本地缓存题目 → 用户答题 → 提交结果到Supabase → 展示结果
```

## 7. 最小化实现原则

1. **功能最小化**：仅实现主题设置、AI题目生成、答题、结果展示四个核心功能
2. **技术最小化**：使用微信小程序原生能力 + Node.js + Express + Supabase
3. **数据最小化**：仅存储必要的用户、主题、题目、答题记录数据
4. **交互最小化**：简化用户操作流程，减少不必要的页面跳转
5. **部署最小化**：仅使用必要的技术栈，避免额外的监控、限流等扩展功能