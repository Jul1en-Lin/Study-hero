# 学习英雄 - 技术架构文档

## 1. 技术架构概览

### 1.1 架构模式

采用微信小程序原生开发 + 微信云开发的Serverless架构，实现前后端一体化开发。

### 1.2 技术栈

* **前端**：微信小程序原生框架（WXML/WXSS/JS）

* **状态管理**：小程序原生setData + 全局数据存储

* **UI组件**：微信小程序原生组件 + 自定义组件

* **后端**：Node.js + Express框架

* **AI服务**：使用kimi-ai的API服务（自然语言处理、知识图谱）

* **数据库**：Supabase（PostgreSQL数据库）

## 2. 系统架构图

```

## 3. 数据库设计



#### 3.1.1 用户集合（users）

```javascript
{
  _id: string,           // 用户唯一ID
  openid: string,        // 微信openid
  nickname: string,      // 用户昵称
  avatar: string,        // 用户头像URL
  level: number,         // 用户等级
  points: number,        // 积分
  vip: boolean,          // 是否VIP
  createdAt: Date,       // 创建时间
  updatedAt: Date,       // 更新时间
  achievements: [string], // 已解锁成就ID
  stats: {
    totalQuestions: number,    // 总答题数
    correctAnswers: number,    // 正确答题数
    totalStudyTime: number,    // 总学习时长（分钟）
    streakDays: number,        // 连续学习天数
    lastStudyDate: Date        // 最后学习时间
  }
}
```

#### 3.1.2 主题集合（topics）

```javascript
{
  _id: string,           // 主题ID
  name: string,          // 主题名称
  description: string,   // 主题描述
  category: string,      // 分类（编程/历史/科学等）
  difficulty: string,    // 难度等级
  tags: [string],        // 标签
  createdAt: Date,
  updatedAt: Date,
  usageCount: number,    // 使用次数
  rating: number         // 评分
}
```

#### 3.1.3 题目集合（questions）

```javascript
{
  _id: string,           // 题目ID
  topicId: string,       // 关联主题ID
  type: string,          // 题型（choice/judgment/fill）
  question: string,      // 题目内容
  options: [string],     // 选项（选择题用）
  answer: string,        // 正确答案
  explanation: string,   // 详细解析
  difficulty: number,    // 难度系数（1-5）
  knowledgePoint: string, // 知识点
  relatedPoints: [string], // 相关知识点
  createdAt: Date,
  usageCount: number,    // 使用次数
  correctRate: number    // 正确率
}
```

#### 3.1.4 学习记录集合（study\_records）

```javascript
{
  _id: string,           // 记录ID
  userId: string,        // 用户ID
  topicId: string,       // 主题ID
  questions: [{
    questionId: string,  // 题目ID
    userAnswer: string,  // 用户答案
    isCorrect: boolean,  // 是否正确
    timeSpent: number,   // 答题用时（秒）
    usedHint: boolean    // 是否使用提示
  }],
  startTime: Date,       // 开始时间
  endTime: Date,         // 结束时间
  totalQuestions: number, // 总题数
  correctCount: number,  // 正确题数
  score: number,         // 得分
  status: string,        // 状态（completed/incomplete）
  achievements: [string] // 本次获得的成就
}
```

#### 3.1.5 成就集合（achievements）

```javascript
{
  _id: string,           // 成就ID
  name: string,          // 成就名称
  description: string,   // 成就描述
  icon: string,          // 成就图标URL
  type: string,          // 成就类型（streak/points/accuracy）
  condition: object,     // 解锁条件
  points: number,        // 奖励积分
  rarity: string         // 稀有度（common/rare/epic/legendary）
}
```

#### 3.1.6 道具集合（items）

```javascript
{
  _id: string,           // 道具ID
  name: string,          // 道具名称
  description: string,   // 道具描述
  type: string,          // 道具类型（hint/skip/revive）
  price: number,         // 价格（积分或元）
  icon: string,          // 道具图标URL
  effect: object         // 道具效果
}
```

## 4. API接口设计

### 4.1 用户相关接口

#### 4.1.1 用户登录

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

#### 4.1.2 获取用户信息

```javascript
// 请求
GET /user/profile

// 响应
{
  success: boolean,
  data: {
    user: object,    // 完整用户信息
    stats: object    // 统计数据
  }
}
```

### 4.2 主题相关接口

#### 4.2.1 获取主题列表

```javascript
// 请求
GET /topics
{
  page: number,      // 页码
  size: number,      // 每页数量
  category: string,  // 分类筛选
  difficulty: string // 难度筛选
}

// 响应
{
  success: boolean,
  data: {
    list: [object],   // 主题列表
    total: number     // 总数
  }
}
```

#### 4.2.2 搜索主题

```javascript
// 请求
GET /topics/search
{
  keyword: string  // 搜索关键词
}

// 响应
{
  success: boolean,
  data: [object]   // 匹配的主题列表
}
```

### 4.3 题目相关接口

#### 4.3.1 生成题目

```javascript
// 请求
POST /questions/generate
{
  topic: string,     // 主题关键词
  difficulty: string, // 难度等级
  count: number,     // 题目数量
  userId: string     // 用户ID
}

// 响应
{
  success: boolean,
  data: [object]     // 生成的题目列表
}
```

#### 4.3.2 提交答题结果

```javascript
// 请求
POST /study/submit
{
  topicId: string,
  answers: [object],  // 答题结果
  startTime: Date,
  endTime: Date
}

// 响应
{
  success: boolean,
  data: {
    score: number,        // 得分
    correctCount: number, // 正确题数
    achievements: [object], // 获得的成就
    newLevel: boolean     // 是否升级
  }
}
```

### 4.4 学习记录接口

#### 4.4.1 获取学习记录

```javascript
// 请求
GET /study/records
{
  page: number,
  size: number,
  topicId: string  // 可选：特定主题
}

// 响应
{
  success: boolean,
  data: {
    list: [object],   // 学习记录列表
    total: number     // 总数
  }
}
```

#### 4.4.2 获取学习报告

```javascript
// 请求
GET /study/report
{
  days: number  // 统计天数，默认7天
}

// 响应
{
  success: boolean,
  data: {
    totalStudyTime: number,    // 总学习时长
    totalQuestions: number,    // 总答题数
    accuracy: number,          // 正确率
    streakDays: number,        // 连续学习天数
    knowledgePoints: [object], // 知识点掌握情况
    achievements: [object]     // 获得的成就
  }
}
```

## 5. 云函数设计

### 5.1 题目生成云函数（generateQuestions）

```javascript
// 功能：基于用户输入的主题生成AI问答题目
// 输入：主题、难度、数量、用户ID
// 处理流程：
// 1. 调用kimi-ai接口分析主题
// 2. 基于知识图谱生成相关知识点
// 3. 根据难度调整题目复杂度
// 4. 生成题目、选项、解析
// 5. 内容安全审核
// 6. 保存到数据库并返回
```

### 5.2 用户管理云函数（userManager）

```javascript
// 功能：用户注册、登录、信息更新
// 输入：微信登录凭证、用户信息
// 处理流程：
// 1. 验证微信登录凭证
// 2. 创建或更新用户信息
// 3. 初始化用户统计数据
// 4. 返回用户信息和token
```

### 5.3 学习分析云函数（studyAnalytics）

```javascript
// 功能：分析用户学习数据，生成学习报告
// 输入：用户ID、时间范围
// 处理流程：
// 1. 查询用户学习记录
// 2. 计算各项统计指标
// 3. 分析知识点掌握情况
// 4. 生成个性化学习建议
// 5. 检查成就解锁条件
```

## 6. 安全设计

### 6.1 数据安全

* **数据加密**：敏感数据使用AES-256加密存储

* **访问控制**：基于微信登录态的权限控制


### 6.2 内容安全




### 6.3 隐私保护

* **最小权限**：仅收集必要的用户信息


## 7. 性能优化

### 7.1 前端优化

* **代码分包**：使用小程序分包加载

* **图片优化**：使用WebP格式，按需加载

* **缓存策略**：本地缓存常用数据

* **懒加载**：页面内容按需加载

### 7.2 后端优化

* **数据库索引**：关键字段建立索引

* **查询优化**：避免全表扫描

* **缓存机制**：Redis缓存热点数据

* **CDN加速**：静态资源使用CDN

### 7.3 AI优化

* **模型缓存**：常用模型结果缓存

* **异步处理**：AI生成任务异步处理

* **批量处理**：支持批量题目生成

## 8. 监控与运维

### 8.1 性能监控


### 8.2 日志管理

* **访问日志**：记录用户访问行为

* **错误日志**：记录系统错误信息

* **业务日志**：记录关键业务操作

### 8.3 告警机制

* **异常告警**：系统异常时及时通知

* **性能告警**：性能指标异常时告警

* **业务告警**：关键业务指标监控

