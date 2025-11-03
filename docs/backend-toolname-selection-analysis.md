# 后端 ToolName 自动选择机制深度分析

## 📋 完整流程概述

当用户在前端 AIMenu 输入自定义问题（如"什么是 AI？"）时，后端通过以下流程自动判断和选择合适的 AI 工具：

```
用户自定义输入
  ↓
前端发送 POST 请求（可能不包含 toolName）
  ↓
后端接收请求
  ↓
检测 toolNameParam 是否存在
  ↓
不存在 → 启动 AI 自动选择流程
  ↓
构建分类器 Prompt
  ↓
调用 DeepSeek AI 分类
  ↓
返回工具类型 (generate/edit/comment)
  ↓
将 toolName 写入流中
  ↓
前端接收 toolName
  ↓
根据工具类型执行相应操作
```

---

## 🔍 详细代码分析

### 步骤 1: 接收请求并检测 toolName

**文件**: `src/app/api/ai/command/route.ts`

#### 代码位置 1: 参数提取（第 43 行）
```typescript
const { apiKey: key, ctx, messages: messagesRaw = [], model } = body;

// ...

const { children, selection, toolName: toolNameParam } = ctx;
```

**关键逻辑**:
- 提取 `toolNameParam`（可能为 `undefined`）
- `messagesRaw` 包含用户输入的对话历史

---

### 步骤 2: AI 工具自动选择

**文件**: `src/app/api/ai/command/route.ts`

#### 代码位置 2: 自动选择逻辑（第 83-105 行）
```typescript
const stream = createUIMessageStream<ChatMessage>({
  execute: async ({ writer }) => {
    let toolName = toolNameParam;  // 🔥 初始化 toolName
    console.log("toolname");
    console.log('toolName', toolName);

    // 🔥 核心：AI 自动选择工具类型
    if (!toolName) {
      const { object: AIToolName } = await generateObject({
        enum: isSelecting
          ? ['generate', 'edit', 'comment']  // 有选中文本：3个选项
          : ['generate', 'comment'],         // 无选中文本：2个选项
        model: deepseekProvider(model || 'deepseek-chat'),
        output: 'enum',
        prompt: getChooseToolPrompt(messagesRaw),
      });

      // 🔥 将工具名写入流中，供前端处理
      writer.write({
        data: AIToolName as ToolName,
        type: 'data-toolName',
      });

      toolName = AIToolName;  // 设置本地 toolName
    }
```

**关键逻辑**:
- **动态选项**: 根据 `isSelecting` 决定可用工具
  - 有选中文本：3个选项（generate/edit/comment）
  - 无选中文本：2个选项（generate/comment）
- **AI 分类**: 使用 `generateObject` 让 AI 判断工具类型
- **结果广播**: 通过 `writer.write` 将工具名写入流

---

### 步骤 3: 构建分类器 Prompt

**文件**: `src/app/api/ai/command/prompts.ts`

#### 代码位置 3: getChooseToolPrompt 实现（第 15-41 行）
```typescript
export function getChooseToolPrompt({ messages }: { messages: ChatMessage[] }) {
  return buildStructuredPrompt({
    // 🔥 8个示例，涵盖三种工具类型
    examples: [
      // GENERATE - 开放式问题/创作请求
      'User: "Write a paragraph about AI ethics" → Good: "generate" | Bad: "edit"',
      'User: "Create a short poem about spring" → Good: "generate" | Bad: "comment"',

      // EDIT - 修改现有文本
      'User: "Please fix grammar." → Good: "edit" | Bad: "generate"',
      'User: "Improving writing style." → Good: "edit" | Bad: "generate"',
      'User: "Making it more concise." → Good: "edit" | Bad: "generate"',
      'User: "Translate this paragraph into French" → Good: "edit" | Bad: "generate"',

      // COMMENT - 审查/反馈
      'User: "Can you review this text and give me feedback?" → Good: "comment" | Bad: "edit"',
      'User: "Add inline comments to this code to explain what it does" → Good: "comment" | Bad: "generate"',
    ],
    
    // 🔥 对话历史
    history: formatTextFromMessages(messages),
    
    // 🔥 分类规则
    rules: dedent`
      - Default is "generate". Any open question, idea request, or creation request → "generate".
      - Only return "edit" if the user provides original text (or a selection of text) AND asks to change, rephrase, translate, or shorten it.
      - Only return "comment" if the user explicitly asks for comments, feedback, annotations, or review. Do not infer "comment" implicitly.
      - Return only one enum value with no explanation.
    `,
    
    // 🔥 分类任务
    task: `You are a strict classifier. Classify the user's last request as "generate", "edit", or "comment".`,
  });
}
```

**关键逻辑**:
- **示例库**: 8个精心设计的示例，覆盖三种工具类型
- **规则引擎**: 明确的分类规则和决策逻辑
- **历史上下文**: 包含对话历史信息
- **严格分类**: 只返回一个 enum 值

---

### 步骤 4: 分类规则详解

#### **GENERATE 规则**
```markdown
// 触发条件：
- 开放式问题 ("什么是 AI？")
- 创作请求 ("写一首诗")
- 想法请求 ("解释一下")
- 生成请求 ("创建一个表格")

// 示例：
"Write a paragraph about AI ethics" → generate
"Create a short poem about spring" → generate
"解释人工智能" → generate
"总结这段话" → generate
```

#### **EDIT 规则**
```markdown
// 触发条件：
- 用户提供了原文（选中的文本）AND
- 明确要求修改：
  * change (改变)
  * rephrase (改写)
  * translate (翻译)
  * shorten (缩短)
  * improve (改进)
  * fix (修复)

// 示例：
"请修复语法" → edit
"改进写作风格" → edit
"翻译成法语" → edit
"让它更简洁" → edit
```

#### **COMMENT 规则**
```markdown
// 触发条件：
- 明确要求评论/反馈：
  * review (审查)
  * feedback (反馈)
  * comments (评论)
  * annotations (注释)
  * critique (批评)
  * evaluate (评价)

// 示例：
"审查这段文字并给出反馈" → comment
"添加内联注释" → comment
"评价这篇文章" → comment
```

---

## 💡 工作流程示例

### 示例 1: 用户输入"什么是 AI？"

#### 前端请求
```json
{
  "messages": [
    {
      "role": "user",
      "content": "什么是 AI？",
      "parts": [{ "type": "text", "text": "什么是 AI？" }]
    }
  ],
  "ctx": {
    "children": [...],
    "selection": null
  }
  // 注意：没有 toolName 参数
}
```

#### 后端处理
```typescript
// 1. 提取参数
const { toolName: toolNameParam } = ctx;  // undefined

// 2. 检测选择状态
const isSelecting = editor.api.isExpanded();  // false

// 3. AI 自动选择
const { object: AIToolName } = await generateObject({
  enum: ['generate', 'comment'],  // 无选中：2个选项
  model: deepseekProvider('deepseek-chat'),
  prompt: getChooseToolPrompt(messagesRaw),
});

// 4. 分类器 Prompt 内容
<context>
Here is the conversation history (between the user and you) prior to the question:
User: 什么是 AI？

You are a strict classifier. Classify the user's last request as "generate", "edit", or "comment".

Examples:
- "Write a paragraph about AI ethics" → Good: "generate" | Bad: "edit"
- "Please fix grammar." → Good: "edit" | Bad: "generate"
- "Can you review this text and give me feedback?" → Good: "comment" | Bad: "edit"

Rules:
- Default is "generate". Any open question, idea request, or creation request → "generate".
- Only return "edit" if the user provides original text AND asks to change/rephrase/translate/shorten it.
- Only return "comment" if the user explicitly asks for comments/feedback/annotations/review.

Classification: "什么是 AI？" is an open question → generate
</context>

// 5. AI 响应
generate

// 6. 写入流
writer.write({
  data: 'generate',
  type: 'data-toolName',
});
```

#### 前端接收
```typescript
onData(data) {
  if (data.type === 'data-toolName') {
    // 设置工具类型
    editor.setOption(AIChatPlugin, 'toolName', data.data);  // 'generate'
  }
}
```

#### 后续执行
```typescript
// 根据 toolName 执行相应操作
if (toolName === 'generate') {
  const generatePrompt = getGeneratePrompt(editor, { messages: messagesRaw });
  // ... 执行生成操作
}
```

---

### 示例 2: 用户选中文字并输入"优化这段话"

#### 前端请求
```json
{
  "messages": [
    {
      "role": "user",
      "content": "优化这段话",
      "parts": [{ "type": "text", "text": "优化这段话" }]
    }
  ],
  "ctx": {
    "children": [
      {
        "id": "block_1",
        "type": "p",
        "children": [
          { "text": "这段文字需要优化" }
        ]
      }
    ],
    "selection": { "anchor": {...}, "focus": {...} }  // 选中了文本
  }
}
```

#### 后端处理
```typescript
// 1. 提取参数
const { toolName: toolNameParam } = ctx;  // undefined

// 2. 检测选择状态
const isSelecting = editor.api.isExpanded();  // true

// 3. AI 自动选择
const { object: AIToolName } = await generateObject({
  enum: ['generate', 'edit', 'comment'],  // 有选中：3个选项
  model: deepseekProvider('deepseek-chat'),
  prompt: getChooseToolPrompt(messagesRaw),
});

// 4. 分类器 Prompt 内容
<context>
Here is the conversation history:
User: 优化这段话

[包含选中的文本内容]

You are a strict classifier...
Classification: 用户要求优化选中的文本 → edit
</context>

// 5. AI 响应
edit

// 6. 写入流
writer.write({
  data: 'edit',
  type: 'data-toolName',
});
```

#### 后续执行
```typescript
if (toolName === 'edit') {
  const editPrompt = getEditPrompt(editor, {
    isSelecting: true,
    messages: messagesRaw,
  });
  // ... 执行编辑操作
}
```

---

### 示例 3: 用户输入"审查这段文字"

#### 前端请求
```json
{
  "messages": [
    {
      "role": "user",
      "content": "审查这段文字",
      "parts": [{ "type": "text", "text": "审查这段文字" }]
    }
  ],
  "ctx": {
    "children": [...],
    "selection": null
  }
}
```

#### 后端处理
```typescript
// 1. 提取参数
const { toolName: toolNameParam } = ctx;  // undefined

// 2. 检测选择状态
const isSelecting = editor.api.isExpanded();  // false

// 3. AI 自动选择
const { object: AIToolName } = await generateObject({
  enum: ['generate', 'comment'],  // 无选中：2个选项
  model: deepseekProvider('deepseek-chat'),
  prompt: getChooseToolPrompt(messagesRaw),
});

// 4. 分类器 Prompt 内容
<context>
You are a strict classifier...
Classification: 用户要求"审查"文字 → comment
</context>

// 5. AI 响应
comment

// 6. 写入流
writer.write({
  data: 'comment',
  type: 'data-toolName',
});
```

---

## 🎯 核心设计理念

### 1. **智能感知用户意图**
- AI 自动理解用户输入的真正意图
- 不依赖前端硬编码的规则
- 基于上下文和历史对话进行判断

### 2. **上下文感知选择**
- 根据是否选中文本动态调整可用工具
- 考虑对话历史和当前上下文
- 保持决策的一致性

### 3. **结构化分类**
- 清晰的分类规则和示例
- 严格的决策流程
- 可预测的结果

### 4. **流式交互**
- 工具选择结果实时广播
- 前端可以立即响应
- 提供流畅的用户体验

---

## 🔑 关键决策点

### 决策点 1: 是否自动选择？
```typescript
if (!toolName) {
  // 启动自动选择流程
}
```
**说明**: 如果前端没有显式传递 toolName，才启动自动选择

### 决策点 2: 可用工具选项？
```typescript
enum: isSelecting
  ? ['generate', 'edit', 'comment']  // 有选中：3个选项
  : ['generate', 'comment']         // 无选中：2个选项
```
**说明**: 根据选择状态调整可选工具

### 决策点 3: 分类依据？
```typescript
prompt: getChooseToolPrompt(messagesRaw),
```
**说明**: 基于对话历史构建分类器 Prompt

### 决策点 4: 结果传播？
```typescript
writer.write({
  data: AIToolName as ToolName,
  type: 'data-toolName',
});
```
**说明**: 将工具选择结果写入流中，供前端和其他组件使用

---

## 📊 完整调用链路

```
用户输入"什么是 AI？"
    ↓
前端: api.aiChat.submit("什么是 AI？")
    ↓
useBaseChat: 创建消息并发送请求
    ↓
fetch: POST /api/ai/command
    ↓
route.ts: POST handler
    ↓
解析请求体，提取 messagesRaw
    ↓
创建编辑器实例，恢复状态
    ↓
检测 toolNameParam (undefined)
    ↓
isSelecting = false
    ↓
generateObject({ 
  enum: ['generate', 'comment'],
  prompt: getChooseToolPrompt(messagesRaw)
})
    ↓
DeepSeek AI 分析对话历史
    ↓
AI 判断: "开放式问题" → generate
    ↓
writer.write({ data: 'generate', type: 'data-toolName' })
    ↓
前端 onData 接收工具类型
    ↓
setOption(AIChatPlugin, 'toolName', 'generate')
    ↓
useChatChunk: 根据工具类型执行操作
    ↓
getGeneratePrompt: 构建生成 Prompt
    ↓
streamText: 调用 AI 生成回复
    ↓
流式返回结果给前端
    ↓
streamInsertChunk: 插入编辑器
    ↓
AILeaf: 渲染紫色背景
```

---

## ✅ 总结

后端的 ToolName 自动选择机制是一个**智能的 AI 分类系统**：

1. **自动感知**: AI 自动分析用户输入，判断真实意图
2. **上下文理解**: 结合对话历史和编辑器状态
3. **动态决策**: 根据选择状态调整可用工具
4. **实时广播**: 通过流式传输结果
5. **严格分类**: 基于规则的决策流程

这个机制让用户无需手动选择工具，AI 会自动判断最合适的操作方式，大大提升了用户体验！🚀
