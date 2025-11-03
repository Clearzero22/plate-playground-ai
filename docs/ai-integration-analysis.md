# Plate Playground AI - AI 工具集成深度分析

## 🎯 AI 工具整体架构

### 核心设计理念

这个项目的 AI 集成采用了**分层架构 + 智能上下文感知**的设计模式，将 AI 能力无缝融入富文本编辑体验中。

```
┌─────────────────────────────────────────────────────────┐
│                     用户交互层                             │
│  AIMenu (AI菜单) │ AIToolbarButton (工具栏) │ GhostText    │
├─────────────────────────────────────────────────────────┤
│                   AI 插件层                               │
│  AIKit (主AI插件) │ CopilotKit (智能补全) │ AIChatPlugin │
├─────────────────────────────────────────────────────────┤
│                   业务逻辑层                              │
│  useChat (AI对话) │ useChatChunk (流式处理)               │
├─────────────────────────────────────────────────────────┤
│                   API 接口层                              │
│  /api/ai/command (主接口) │ /api/ai/copilot (补全接口)    │
├─────────────────────────────────────────────────────────┤
│                   AI 服务层                              │
│  DeepSeek API │ AI Gateway │ 结构化 Prompt 系统          │
└─────────────────────────────────────────────────────────┘
```

---

## 🔧 AI 工具核心组件详解

### 1. **AIKit (主 AI 插件)** - `src/components/editor/plugins/ai-kit.tsx`

#### 核心功能
- 集成 AI 聊天功能
- 处理流式内容插入
- 管理 AI 状态（streaming, mode, toolName）

#### 关键特性

##### A. 插件配置
```typescript
export const aiChatPlugin = AIChatPlugin.extend({
  options: {
    chatOptions: {
      api: '/api/ai/command',  // API 端点
      body: {},                // 默认请求体
    },
  },
  shortcuts: { show: { keys: 'mod+j' } },  // 快捷键: Cmd+J
  render: {
    afterContainer: AILoadingBar,  // 加载条
    afterEditable: AIMenu,         // AI 菜单
    node: AIAnchorElement,         // 锚点节点
  },
});
```

##### B. Hook 集成
```typescript
useHooks: ({ editor, getOption }) => {
  useChat();  // 初始化 AI 对话

  // 流式处理
  useChatChunk({
    onChunk: ({ chunk, isFirst, nodes, text }) => {
      if (mode === 'insert') {
        // 实时插入模式
        streamInsertChunk(editor, chunk, {
          textProps: { [getPluginType(editor, KEYS.ai)]: true },
        });
      }
      if (toolName === 'edit' && mode === 'chat') {
        // 编辑模式
        applyAISuggestions(editor, content);
      }
    },
  });
}
```

**设计理念**:
- **智能感知**: 自动检测当前模式（光标/选择）和工具类型
- **流式渲染**: 实时显示 AI 生成内容，提升用户体验
- **状态管理**: 统一的 AI 状态管理（streaming, mode, toolName）

---

### 2. **CopilotKit (智能补全插件)** - `src/components/editor/plugins/copilot-kit.tsx`

#### 核心功能
- 实时文本续写建议
- 类似 VSCode Copilot 的体验

#### 工作原理

##### A. 配置参数
```typescript
CopilotPlugin.configure(({ api }) => ({
  options: {
    completeOptions: {
      api: '/api/ai/copilot',
      body: {
        system: `You are an advanced AI writing assistant...
Rules:
- Continue the text naturally up to the next punctuation mark
- CRITICAL: Always end with a punctuation mark
- CRITICAL: Avoid starting a new block`,
      },
      debounceDelay: 500,  // 500ms 防抖
    },
    shortcuts: {
      accept: { keys: 'tab' },         // Tab 接受
      acceptNextWord: { keys: 'mod+right' }, // Ctrl+右 接受下一个词
      reject: { keys: 'escape' },      // Esc 拒绝
      triggerSuggestion: { keys: 'ctrl+space' }, // Ctrl+Space 触发
    },
  },
}))
```

##### B. 提示词构建
```typescript
getPrompt: ({ editor }) => {
  const contextEntry = editor.api.block({ highest: true });
  return `Continue the text up to the next punctuation mark:
  """
  ${prompt}
  """`;
}
```

**设计理念**:
- **非侵入性**: 灰色幽灵文本显示建议，不干扰当前编辑
- **智能边界**: 预测到下一个标点符号，避免破坏上下文
- **快速交互**: Tab/快捷键快速接受建议

---

### 3. **AIMenu (AI 菜单组件)** - `src/components/ui/ai-menu.tsx`

#### 核心功能
- 智能菜单显示
- 上下文感知的选项
- 命令面板交互

#### 智能菜单项系统

```typescript
const aiChatItems = {
  // 生成类
  continueWrite: { label: 'Continue writing', toolName: 'generate' },
  summarize: { label: 'Add a summary', toolName: 'generate' },
  explain: { label: 'Explain', toolName: 'generate' },

  // 编辑类
  improveWriting: { label: 'Improve writing', toolName: 'edit' },
  fixSpelling: { label: 'Fix spelling & grammar', toolName: 'edit' },
  makeLonger: { label: 'Make longer', toolName: 'edit' },
  makeShorter: { label: 'Make shorter', toolName: 'edit' },
  simplifyLanguage: { label: 'Simplify language', toolName: 'edit' },

  // 评论类
  comment: { label: 'Comment', toolName: 'comment' },

  // 交互类
  accept: { label: 'Accept', action: 'accept' },
  discard: { label: 'Discard', action: 'discard' },
  insertBelow: { label: 'Insert below', action: 'insertBelow' },
}
```

#### 菜单状态管理

```typescript
const menuStateItems: Record<EditorChatState, ...> = {
  cursorCommand: [  // 光标+命令模式
    {
      items: [
        aiChatItems.comment,
        aiChatItems.generateMdxSample,
        aiChatItems.continueWrite,
        aiChatItems.summarize,
        aiChatItems.explain,
      ],
    },
  ],
  selectionCommand: [  // 选中文本+命令模式
    {
      items: [
        aiChatItems.improveWriting,
        aiChatItems.comment,
        aiChatItems.emojify,
        aiChatItems.makeLonger,
        aiChatItems.makeShorter,
        aiChatItems.fixSpelling,
        aiChatItems.simplifyLanguage,
      ],
    },
  ],
  cursorSuggestion: [  // 光标+建议模式
    {
      items: [aiChatItems.accept, aiChatItems.discard, aiChatItems.tryAgain],
    },
  ],
  selectionSuggestion: [  // 选中文本+建议模式
    {
      items: [
        aiChatItems.accept,
        aiChatItems.discard,
        aiChatItems.insertBelow,
        aiChatItems.tryAgain,
      ],
    },
  ],
};
```

**设计理念**:
- **上下文感知**: 根据光标位置、是否选中文本动态显示选项
- **渐进式交互**: 命令 → 建议 → 接受/拒绝的自然流程
- **命令面板**: 支持键盘导航和快速搜索

---

### 4. **AI 节点渲染** - `src/components/ui/ai-node.tsx`

#### AILeaf (AI 文本节点)
```typescript
export function AILeaf(props: PlateTextProps) {
  const streaming = usePluginOption(AIChatPlugin, 'streaming');
  const isLast = streamingLeaf?.[0] === props.text;

  return (
    <PlateText
      className={cn(
        'border-b-2 border-b-purple-100 bg-purple-50 text-purple-800',  // 紫色高亮
        isLast && streaming && 'after:ml-1.5 after:inline-block after:h-3 after:w-3 after:rounded-full after:bg-primary after:content-[""]'  // 光标动画
      )}
      {...props}
    />
  );
}
```

**设计理念**:
- **视觉反馈**: 紫色背景区分 AI 生成内容
- **流式动画**: 最后一个字符显示动态光标
- **状态感知**: 实时反映 AI 状态（streaming）

---

## 🔄 AI 工作流程详解

### 1. 触发机制

#### A. 快捷键触发
```typescript
// AI 菜单快捷键
shortcuts: { show: { keys: 'mod+j' } }  // Cmd+J (Mac) / Ctrl+J (Windows)

// Copilot 触发
shortcuts: { triggerSuggestion: { keys: 'ctrl+space' } }
```

#### B. 智能触发
```typescript
// 在空行按空格自动弹出
useEditorChat({
  onOpenCursor: () => {
    // 检测是否在空行
    const isEmpty = editor.api.isEmpty(ancestor);
    if (!isEmpty) return;
    show(editor.api.toDOMNode(ancestor)!);
  }
})
```

#### C. 选中文本触发
```typescript
// 选中文本后自动显示编辑选项
useEditorChat({
  onOpenSelection: () => {
    show(editor.api.toDOMNode(editor.api.blocks().at(-1)![0])!);
  }
})
```

---

### 2. 上下文感知系统

#### A. 编辑器状态收集
```typescript
const { children, selection } = ctx;

// 恢复编辑器状态
const editor = createSlateEditor({
  plugins: BaseEditorKit,
  selection,
  value: children,
});

// 检测选择状态
const isSelecting = editor.api.isExpanded();

// 检测多块选择
const isMultiBlocks = () => {
  const blocks = editor.api.blocks({ mode: 'highest' });
  return blocks.length > 1;
};
```

#### B. 智能工具选择
```typescript
// AI 自动判断用户意图
if (!toolName) {
  const { object: AIToolName } = await generateObject({
    enum: isSelecting
      ? ['generate', 'edit', 'comment']  // 有选中: 3选项
      : ['generate', 'comment'],         // 无选中: 2选项
    model: deepseekProvider(model),
    prompt: getChooseToolPrompt(messages),
  });
}
```

**设计理念**:
- **最小化用户操作**: AI 自动理解用户意图
- **上下文完整**: 传递完整的编辑器状态
- **智能分支**: 根据选择状态动态调整工具选项

---

### 3. 流式处理架构

#### A. 后端流式响应
```typescript
const stream = createUIMessageStream<ChatMessage>({
  execute: async ({ writer }) => {
    const stream = streamText({
      model: deepseekProvider(model),
      experimental_transform: markdownJoinerTransform(),
      tools: {
        comment: getCommentTool(editor, { messagesRaw, model, writer }),
      },
      prepareStep: async (step) => {
        if (toolName === 'edit') {
          return { ...step, messages: [editPrompt] };
        }
        if (toolName === 'generate') {
          return { ...step, messages: [generatePrompt] };
        }
      },
    });
    writer.merge(stream.toUIMessageStream({ sendFinish: false }));
  },
});

return createUIMessageStreamResponse({ stream });
```

#### B. 前端流式接收
```typescript
useChatChunk({
  onChunk: ({ chunk, isFirst, nodes, text }) => {
    if (mode === 'insert' && nodes.length > 0) {
      withAIBatch(editor, () => {
        // 批量插入优化
        streamInsertChunk(editor, chunk, {
          textProps: { [getPluginType(editor, KEYS.ai)]: true },
        });
      }, { split: isFirst });
    }
  },
  onFinish: () => {
    editor.setOption(AIChatPlugin, 'streaming', false);
  },
});
```

#### C. Markdown Joiner Transform
```typescript
// 解决流式 Markdown 语法截断问题
class MarkdownJoiner {
  processText(text: string): string {
    // 缓冲特殊字符: **, [], ``, |, -
    // 等待完整语法后再输出
    if (this.isCompleteBold() || 
        this.isCompleteLink() || 
        this.isCompleteList()) {
      output += this.buffer;
      this.clearBuffer();
    }
  }
}
```

**设计理念**:
- **实时反馈**: 流式显示让用户看到 AI 思考过程
- **批量优化**: `withAIBatch` 减少重渲染
- **语法完整**: Markdown Joiner 确保输出语法正确
- **性能优化**: 延迟控制避免过多 DOM 更新

---

### 4. 三种工作模式

#### A. Insert Mode (插入模式)
```typescript
if (mode === 'insert') {
  // 在光标位置插入
  streamInsertChunk(editor, chunk, {
    textProps: { [getPluginType(editor, KEYS.ai)]: true },
  });
}
```
**应用场景**: 继续写作、总结、生成示例
**用户体验**: 实时流式插入，类似打字效果

#### B. Chat Mode (聊天模式)
```typescript
if (mode === 'chat') {
  // 侧边栏聊天界面
  return <AIChatEditor content={content} />;
}
```
**应用场景**: 复杂编辑、对话式交互
**用户体验**: 独立的 AI 编辑器界面

#### C. Edit Mode (编辑模式)
```typescript
if (toolName === 'edit' && mode === 'chat') {
  // 应用建议到选中内容
  applyAISuggestions(editor, content);
}
```
**应用场景**: 改进写作、修复语法、调整语气
**用户体验**: 建议式编辑，可接受/拒绝

---

## 🎨 Prompt 工程系统

### 1. 结构化 Prompt 构建

```typescript
export const buildStructuredPrompt = ({ ...sections }) => {
  return sections([
    tag('context', context),      // 任务上下文
    task,                         // 任务描述
    thinking && tag('thinking', thinking),  // 思考步骤
    outputFormatting && tag('outputFormatting', outputFormatting),  // 输出格式
    prefilledResponse && tag('prefilledResponse', prefilledResponse),  // 预填充
  ]);
};
```

**设计理念**:
- **模块化**: 每个部分独立，便于维护
- **可复用**: 通用结构适用于多种场景
- **最佳实践**: 遵循 AI Prompt 工程规范

---

### 2. 上下文标记系统

```typescript
const SELECTION_START = '<Selection>';
const SELECTION_END = '</Selection>';

export const addSelection = (editor) => {
  if (editor.api.isExpanded()) {
    const [start, end] = RangeApi.edges(editor.selection);
    editor.tf.withoutNormalizing(() => {
      editor.tf.insertText(SELECTION_END, { at: end });
      editor.tf.insertText(SELECTION_START, { at: start });
    });
  }
}
```

**应用示例**:
```markdown
用户选中了 "artificial intelligence"，AI 编辑时:

Prompt:
背景数据:
AI can <Selection>replace human creativity</Selection> in design tasks.

期望输出:
collaborate with human creativity
```

**设计理念**:
- **精确编辑**: AI 知道要编辑哪部分
- **上下文保留**: 保留完整的文档结构
- **无缝替换**: 输出直接替换 `<Selection>` 部分

---

### 3. 多级 Prompt 系统

#### 级别 1: 工具选择 Prompt
**作用**: 判断用户意图 (`generate/edit/comment`)

```typescript
function getChooseToolPrompt({ messages }) {
  return buildStructuredPrompt({
    examples: [
      'User: "Write a paragraph about AI" → generate',
      'User: "Please fix grammar" → edit',
      'User: "Add inline comments" → comment',
    ],
    rules: dedent`
      - Default is "generate"
      - Only "edit" if provide text AND ask to change/rephrase
      - Only "comment" if explicitly ask for feedback
    `,
    task: `Classify as "generate", "edit", or "comment"`,
  });
}
```

#### 级别 2: 任务 Prompt
**作用**: 指导 AI 执行具体任务

```typescript
// 生成 Prompt
function getGeneratePrompt(editor, { messages }) {
  return buildStructuredPrompt({
    examples: [
      'User: Summarize → Output: AI improves efficiency...',
      'User: Generate title → Output: Training Machines...',
    ],
    task: `Generate content based on user's instructions`,
    rules: `CRITICAL: Do not remove custom MDX tags`,
  });
}

// 编辑 Prompt
function getEditPrompt(editor, { isSelecting, messages }) {
  return buildStructuredPrompt({
    examples: [
      'Fix grammar → corrected version',
      'Make formal → formal version',
    ],
    task: `Modify the background data according to instruction`,
    prefilledResponse: prefilledResponse,  // 保持上下文
  });
}
```

#### 级别 3: 评论 Prompt
**作用**: 生成结构化评论

```typescript
function getCommentPrompt(editor, { messages }) {
  return buildStructuredPrompt({
    backgroundData: selectingMarkdown,
    task: `You are a document review assistant...
Generate JSON objects:
{
  "blockId": "id of block",
  "content": "original fragment", 
  "comment": "brief feedback"
}`,
    rules: dedent`
      - Use first block ID if spanning multiple blocks
      - Content must be the exact original text
      - Provide at least one comment
    `,
  });
}
```

---

## 📊 用户操作逻辑分析

### 1. 操作流程图

```
用户输入/触发
    ↓
[快捷键: Cmd+J / Ctrl+Space / 空格]
    ↓
AIMenu 显示 (上下文感知)
    ↓
选择 AI 操作 / 输入文本
    ↓
┌─────────────────────────────┐
│     三种工作模式              │
├─────────────────────────────┤
│ Insert Mode  │ Chat Mode    │
│   ↓         │   ↓          │
│ 流式插入    │  对话编辑    │
│   ↓         │   ↓          │
│ Accept/Done │ Accept/Done  │
└─────────────────────────────┘
    ↓
编辑器更新 / 状态清理
```

---

### 2. 典型使用场景

#### 场景 1: 继续写作
```
1. 用户在段落末尾按空格
2. AI 菜单自动弹出
3. 选择 "Continue writing"
4. AI 生成内容流式插入
5. 用户继续编辑
```
**设计亮点**: 无需快捷键，自动触发

#### 场景 2: 改进选中文本
```
1. 用户选中文本 "This is bad writing"
2. 按 Cmd+J 打开菜单
3. 选择 "Improve writing"
4. AI 优化文本为 "This writing needs improvement"
5. 用户 Accept/Dicard
```
**设计亮点**: 选中即触发智能编辑

#### 场景 3: 生成摘要
```
1. 用户在文档末尾
2. 按 Cmd+J
3. 选择 "Add a summary"
4. AI 扫描全文生成摘要
5. 插入到文档末尾
```
**设计亮点**: 自动理解文档上下文

#### 场景 4: 文档评论
```
1. 选中文本段落
2. 按 Cmd+J
3. 选择 "Comment"
4. AI 生成结构化评论
5. 评论以标记形式应用到文本
```
**设计亮点**: 协作式评论生成

---

### 3. 交互细节设计

#### A. 视觉反馈系统
```typescript
// AI 生成内容高亮
className="border-b-2 border-b-purple-100 bg-purple-50 text-purple-800"

// 流式光标动画
after:content-[""]  // 动态光标

// 加载状态
{messages.length > 1 ? 'Editing...' : 'Thinking...'}

// 建议状态 Accept/Reject
{toolName === 'comment' && status === 'ready' && (
  <Button onClick={() => handleComments('accept')}>Accept</Button>
)}
```

#### B. 键盘快捷键
```typescript
shortcuts: {
  show: { keys: 'mod+j' },           // 打开菜单
  accept: { keys: 'tab' },           // 接受建议
  reject: { keys: 'escape' },        // 拒绝建议
  acceptNextWord: { keys: 'mod+right' }, // 接受下一个词
}
```

#### C. 智能菜单过滤
```typescript
// 根据上下文过滤选项
const menuState = useMemo(() => {
  if (messages && messages.length > 0) {
    return isSelecting ? 'selectionSuggestion' : 'cursorSuggestion';
  }
  return isSelecting ? 'selectionCommand' : 'cursorCommand';
}, [isSelecting, messages]);
```

**设计理念**:
- **渐进式揭示**: 根据状态显示合适选项
- **即时反馈**: 每个操作都有视觉反馈
- **键盘友好**: 完整的快捷键支持

---

## 💡 设计决策与哲学

### 1. 为什么这样设计？

#### A. 为什么选择 DeepSeek？
```typescript
// DeepSeek 配置
const deepseekProvider = createDeepSeek({ apiKey });

// 优势:
// 1. 中文支持好
// 2. 代码生成能力强
// 3. 成本低
// 4. API 兼容 OpenAI 格式
```
**决策原因**: 
- 项目主要面向中文用户
- 需要强大的代码/技术文档支持
- 成本敏感场景

#### B. 为什么用流式处理？
```typescript
// 实时反馈
return createUIMessageStreamResponse({ stream });

// 逐字显示
streamInsertChunk(editor, chunk, {
  textProps: { [KEYS.ai]: true }
});
```
**决策原因**:
- 提升用户体验（看到 AI "思考"过程）
- 减少感知等待时间
- 类似 ChatGPT 的交互体验

#### C. 为什么三种模式？
```typescript
// Insert: 快速生成内容
// Chat: 复杂对话式编辑  
// Edit: 精确修改文本
```
**决策原因**:
- 覆盖不同使用场景
- 减少用户认知负担
- 每种模式专注特定任务

#### D. 为什么智能工具选择？
```typescript
// AI 自动判断用户意图
const { object: AIToolName } = await generateObject({
  enum: ['generate', 'edit', 'comment'],
  model: deepseekProvider,
  prompt: getChooseToolPrompt(messages),
});
```
**决策原因**:
- 减少用户选择成本
- AI 比用户更懂如何处理
- 提升交互流畅性

#### E. 为什么 Markdown Joiner？
```typescript
class MarkdownJoiner {
  // 缓冲特殊字符
  // 等待完整语法
}
```
**决策原因**:
- 流式输出容易截断 Markdown
- 语法错误影响渲染
- 提升输出质量

---

### 2. 架构优势

#### A. 模块化设计
```
AIKit (AI 功能)
  ↕ (插件接口)
Plate (编辑器核心)
```
**优势**: 清晰分离关注点，易于测试和维护

#### B. 插件化架构
```typescript
export const EditorKit = [
  ...CopilotKit,  // 可插拔
  ...AIKit,       // 可插拔
  ...BasicBlocksKit,
  // ...
];
```
**优势**: 用户可选择性启用功能，按需定制

#### C. Hooks 模式
```typescript
useChat();           // AI 对话
useChatChunk();      // 流式处理
useEditorChat();     // 编辑器集成
```
**优势**: 逻辑复用，状态共享，简洁的 API

#### D. Context API 模式
```typescript
usePluginOption(AIChatPlugin, 'mode');
usePluginOption(AIChatPlugin, 'toolName');
usePluginOption(AIChatPlugin, 'streaming');
```
**优势**: 统一状态管理，避免 prop drilling

---

### 3. 用户体验哲学

#### A. "零学习成本"
- **自动触发**: 空行按空格自动弹出
- **智能建议**: 根据上下文显示合适选项
- **即时反馈**: 每个操作立即有视觉响应

#### B. "渐进式交互"
```
命令 → 流式生成 → 接受/编辑 → 继续
  ↓
建议 → 高亮显示 → Accept/Reject → 完成
  ↓
对话 → 迭代交互 → 最终确认 → 结束
```

#### C. "非侵入式 AI"
- AI 生成内容有紫色标记
- 可以随时 Accept/Discard
- 不强制用户使用 AI

#### D. "上下文感知"
- AI 理解当前编辑状态
- 自动选择合适工具
- 保留完整文档结构

---

## 🚀 性能优化策略

### 1. 批量更新优化
```typescript
withAIBatch(editor, () => {
  streamInsertChunk(editor, chunk, {
    textProps: { [getPluginType(editor, KEYS.ai)]: true },
  });
}, { split: isFirst });
```
**作用**: 减少编辑器重渲染次数

### 2. 防抖处理
```typescript
debounceDelay: 500  // Copilot 建议延迟
```
**作用**: 避免频繁 API 调用

### 3. 流式延迟控制
```typescript
// 默认延迟
const DEFAULT_DELAY_IN_MS = 10;
// 嵌套块延迟
const NEST_BLOCK_DELAY_IN_MS = 100;
```
**作用**: 平衡性能和用户体验

### 4. 智能缓存
```typescript
// Markdown Joiner 缓存
this.buffer = '';
this.clearBuffer();
```
**作用**: 避免重复计算

---

## 🔮 扩展性设计

### 1. 添加新 AI 模型
```typescript
// 切换模型
model: deepseekProvider(model || 'deepseek-chat')

// 支持多种模型
const providers = {
  deepseek: createDeepSeek({ apiKey }),
  openai: createOpenAI({ apiKey }),
  anthropic: createAnthropic({ apiKey }),
}
```

### 2. 添加新工具类型
```typescript
// 扩展工具选择
enum: ['generate', 'edit', 'comment', 'summarize', 'translate']

// 添加新菜单项
aiChatItems.translate = {
  label: 'Translate',
  toolName: 'translate',
  onSelect: ({ editor, input }) => {
    editor.getApi(AIChatPlugin).aiChat.submit(input, {
      toolName: 'translate',
    });
  },
}
```

### 3. 自定义 Prompt 模板
```typescript
// 开放 Prompt 构建
export const getCustomPrompt = (editor, { messages, customRule }) => {
  return buildStructuredPrompt({
    task: `Custom task: ${customRule}`,
    backgroundData: getMarkdownWithSelection(editor),
    // ...
  });
}
```

---

## 📝 总结

### 核心价值

1. **无缝集成**: AI 能力自然融入编辑流程
2. **智能交互**: 上下文感知 + 自动工具选择
3. **实时反馈**: 流式处理 + 视觉状态指示
4. **灵活扩展**: 插件化架构 + 模块化设计

### 技术亮点

1. **三层架构**: 插件层 → 逻辑层 → API 层
2. **流式处理**: Server-Sent Events + 实时渲染
3. **Prompt 工程**: 结构化 + 模板化 + 上下文感知
4. **状态管理**: Context API + Hooks 模式

### 用户体验

1. **零学习成本**: 智能触发 + 自然交互
2. **渐进式操作**: 命令 → 生成 → 接受
3. **即时反馈**: 视觉指示 + 动画效果
4. **非侵入式**: 可选使用 + 可撤销

这个 AI 工具集成方案代表了现代富文本编辑器的发展方向：**AI 不是替代编辑，而是增强编辑能力**。通过深度集成、智能交互和优雅设计，让 AI 成为用户的得力助手，而不是复杂的工具。
