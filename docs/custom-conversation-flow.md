# Plate Playground AI - 自定义对话流程深度分析

## 📋 流程概述

用户自定义对话是指用户直接在 AI 对话输入框中输入问题，AI 实时回答的完整流程。这是一个自由对话模式，不依赖预设模板，而是根据用户输入动态生成回应。

---

## 🔄 完整流程图

```mermaid
graph TD
    A[用户在 AIMenu 输入框输入文本] --> B[按 Enter 键]
    B --> C[触发 api.aiChat.submit]
    C --> D[调用 useBaseChat.submit]
    D --> E[DefaultChatTransport.fetch]
    E --> F[发送 POST 请求到 /api/ai/command]
    F --> G[API 接收请求并解析]
    G --> H[构建编辑器上下文]
    H --> I[AI 自动判断工具类型]
    I --> J{工具类型}
    J -->|generate| K[构建生成 Prompt]
    J -->|edit| L[构建编辑 Prompt]
    J -->|comment| M[构建评论 Prompt]
    K --> N[调用 DeepSeek API]
    L --> N
    M --> N
    N --> O[流式返回响应]
    O --> P[前端接收流式数据]
    P --> Q[useChatChunk 处理数据]
    Q --> R{数据类型}
    R -->|text-delta| S[流式插入编辑器]
    R -->|data-toolName| T[更新工具名状态]
    R -->|data-comment| U[应用评论到编辑器]
    S --> V[实时显示 AI 回复]
    T --> V
    U --> V
    V --> W[用户继续对话或接受结果]
```

---

## 📝 详细步骤与代码追踪

### 步骤 1: 用户输入触发

**文件**: `src/components/ui/ai-menu.tsx`

#### 代码位置 1: 输入框配置
```typescript
// 第 217-233 行
<CommandPrimitive.Input
  className={cn(
    'flex h-9 w-full min-w-0 border-input bg-transparent px-3 py-1 text-base transition-[color,box-shadow] outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30',
    'aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40',
    'border-b focus-visible:ring-transparent'
  )}
  value={input}                           // 输入框值
  onKeyDown={(e) => {                     // 键盘事件处理
    if (isHotkey('backspace')(e) && input.length === 0) {
      e.preventDefault();
      api.aiChat.hide();                  // 空内容退格关闭菜单
    }
    if (isHotkey('enter')(e) && !e.shiftKey && !value) {
      e.preventDefault();
      void api.aiChat.submit(input);      // 🔥 提交用户输入
      setInput('');                        // 清空输入框
    }
  }}
  onValueChange={setInput}                // 更新输入值
  placeholder="Ask AI anything..."        // 占位符提示
  data-plate-focus
  autoFocus                               // 自动聚焦
/>
```

**关键逻辑**:
- **触发条件**: 按 Enter 键且 `!e.shiftKey && !value`
  - `shiftKey`: 避免 Shift+Enter 换行触发提交
  - `value`: 确保没有选中菜单项（直接输入而非选择命令）
- **提交调用**: `api.aiChat.submit(input)`
- **状态清理**: `setInput('')` 清空输入框

---

### 步骤 2: API 调用初始化

**文件**: `src/components/editor/use-chat.ts`

#### 代码位置 2: Chat Hook 初始化
```typescript
// 第 52-113 行：useBaseChat 配置
const baseChat = useBaseChat<ChatMessage>({
  id: 'editor',                           // 聊天实例 ID
  transport: new DefaultChatTransport({   // 🚀 传输层配置
    api: options.api || '/api/ai/command', // API 端点
    fetch: async (input, init) => {        // 自定义 fetch
      const bodyOptions = editor.getOptions(aiChatPlugin).chatOptions?.body;
      
      const initBody = JSON.parse(init?.body as string);
      
      const body = {
        ...initBody,                      // 合并初始请求体
        ...bodyOptions,                   // 合并插件选项
      };

      const res = await fetch(input, {
        ...init,
        body: JSON.stringify(body),       // 🔥 发送请求
      });

      if (!res.ok) {
        // Mock 数据处理（开发模式）
        // ... 详见步骤 8
      }

      return res;
    },
  }),
  onData(data) {                          // 🔥 数据接收处理
    if (data.type === 'data-toolName') {
      editor.setOption(AIChatPlugin, 'toolName', data.data);
    }

    if (data.type === 'data-comment' && data.data) {
      // 评论处理逻辑
      // ... 详见步骤 9
    }
  },
  ...options,
});
```

**关键逻辑**:
- **传输层**: `DefaultChatTransport` 处理网络请求
- **请求拦截**: 自定义 `fetch` 合并请求体
- **数据处理**: `onData` 回调处理流式数据

---

### 步骤 3: API 请求处理

**文件**: `src/app/api/ai/command/route.ts`

#### 代码位置 3: API 路由入口
```typescript
// 第 30-50 行：请求解析
export async function POST(req: NextRequest) {
  console.log('接受请求');
  try {
    const body = await req.json();
    console.log(body);

    const { 
      apiKey: key, 
      ctx, 
      messages: messagesRaw = [], 
      model 
    } = body;

    // 验证必要字段
    if (!ctx || !ctx.children) {
      return NextResponse.json(
        { error: 'Missing required context or children field' },
        { status: 400 }
      );
    }

    const { children, selection, toolName: toolNameParam } = ctx;

    // 验证 children 数组
    if (!Array.isArray(children)) {
      return NextResponse.json(
        { error: 'Invalid children format, expected array' },
        { status: 400 }
      );
    }

    // 🔥 重建编辑器状态
    const editor = createSlateEditor({
      plugins: BaseEditorKit,
      selection,
      value: children,
    });

    // API Key 管理
    const apiKey = key || process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Missing DeepSeek API key.' },
        { status: 401 }
      );
    }

    // 🔥 检测选择状态
    const isSelecting = editor.api.isExpanded();
```

**关键逻辑**:
- **上下文重建**: `createSlateEditor` 恢复编辑器状态
- **选择检测**: `editor.api.isExpanded()` 判断是否有选中文本
- **API 验证**: 检查 DeepSeek API Key

---

### 步骤 4: 智能工具选择

**文件**: `src/app/api/ai/command/route.ts`

#### 代码位置 4: 工具自动选择
```typescript
// 第 82-102 行：AI 自动判断工具类型
const stream = createUIMessageStream<ChatMessage>({
  execute: async ({ writer }) => {
    let toolName = toolNameParam;

    if (!toolName) {
      // 🔥 AI 自动选择工具类型
      const { object: AIToolName } = await generateObject({
        enum: isSelecting
          ? ['generate', 'edit', 'comment']  // 有选中: 3选项
          : ['generate', 'comment'],         // 无选中: 2选项
        model: deepseekProvider(model || 'deepseek-chat'),
        output: 'enum',
        prompt: getChooseToolPrompt(messagesRaw),
      });

      // 写入工具名到流
      writer.write({
        data: AIToolName as ToolName,
        type: 'data-toolName',
      });

      toolName = AIToolName;
    }
```

**关键逻辑**:
- **动态选项**: 根据 `isSelecting` 决定可用工具
- **AI 判断**: 调用 `generateObject` 自动选择最合适的工具
- **流式传输**: 将工具名通过 `data-toolName` 事件发送

---

### 步骤 5: Prompt 构建（Generate 模式）

**文件**: `src/app/api/ai/command/route.ts`

#### 代码位置 5: Generate 模式处理
```typescript
// 第 142-158 行：Generate 模式
if (toolName === 'generate') {
  const generatePrompt = getGeneratePrompt(editor, {
    messages: messagesRaw,
  });

  return {
    ...step,
    activeTools: [],
    messages: [
      {
        content: generatePrompt,           // 🔥 生成的 Prompt
        role: 'user',
      },
    ],
    model: deepseekProvider(model || 'deepseek-chat'),
  };
}
```

**文件**: `src/app/api/ai/command/prompts.ts`

#### 代码位置 5-1: Generate Prompt 构建
```typescript
// 第 175-226 行：getGeneratePrompt 实现
export function getGeneratePrompt(
  editor: SlateEditor,
  { messages }: { messages: ChatMessage[] }
) {
  // 检查是否多块选择
  !isMultiBlocks(editor) && addSelection(editor);

  // 获取 Markdown 格式的上下文
  const selectingMarkdown = getMarkdownWithSelection(editor);

  return buildStructuredPrompt({
    backgroundData: selectingMarkdown,      // 🔥 背景数据（编辑器内容）
    examples: [                             // 示例：总结、生成要点、创建表格等
      'User: Summarize the following text.\nBackground data:\n...',
      // ... 更多示例
    ],
    history: formatTextFromMessages(messages),  // 对话历史
    rules: dedent`                          // 规则
      - <Selection> is the text highlighted by the user.
      - backgroundData represents the user's current Markdown context.
      - You may only use backgroundData and <Selection> as input.
      - CRITICAL: DO NOT remove or alter custom MDX tags.
      - CRITICAL: when writing Markdown or MDX, do NOT wrap output in code fences.
      - Preserve indentation and line breaks when editing within columns.
    `,
    task: dedent`                           // 任务描述
      You are an advanced content generation assistant.
      Generate content based on the user's instructions, using the background data as context.
      If the instruction requests creation or transformation, directly produce the final result.
      Do not ask the user for additional content.
    `,
  });
}
```

**关键逻辑**:
- **上下文提取**: `getMarkdownWithSelection` 获取编辑器内容的 Markdown 格式
- **结构化提示**: `buildStructuredPrompt` 构建完整的提示词
- **规则约束**: 明确告诉 AI 什么能做，什么不能做

---

### 步骤 6: DeepSeek API 调用

**文件**: `src/app/api/ai/command/route.ts`

#### 代码位置 6: 流式文本生成
```typescript
// 第 104-164 行：streamText 配置
const stream = streamText({
  experimental_transform: markdownJoinerTransform(),  // 🔥 Markdown 优化
  model: deepseekProvider(model || 'deepseek-chat'),
  prompt: '进行注释',                                   // 占位符（不常用）
  tools: {
    comment: getCommentTool(editor, {                  // 评论工具
      messagesRaw,
      model: deepseekProvider(model || 'deepseek-chat'),
      writer,
    }),
  },
  prepareStep: async (step) => {                       // 🔥 动态准备步骤
    if (toolName === 'comment') {
      return {
        ...step,
        toolChoice: { toolName: 'comment', type: 'tool' },
      };
    }

    if (toolName === 'edit') {
      const editPrompt = getEditPrompt(editor, {
        isSelecting,
        messages: messagesRaw,
      });

      return {
        ...step,
        activeTools: [],
        messages: [{ content: editPrompt, role: 'user' }],
      };
    }

    if (toolName === 'generate') {
      const generatePrompt = getGeneratePrompt(editor, {
        messages: messagesRaw,
      });

      return {
        ...step,
        activeTools: [],
        messages: [{ content: generatePrompt, role: 'user' }],
        model: deepseekProvider(model || 'deepseek-chat'),
      };
    }
  },
});

// 合并流并返回
writer.merge(stream.toUIMessageStream({ sendFinish: false }));

return createUIMessageStreamResponse({ stream });
```

**关键逻辑**:
- **流式处理**: `streamText` 启用 Server-Sent Events
- **动态准备**: `prepareStep` 根据工具类型调整请求
- **Markdown 优化**: `markdownJoinerTransform` 确保输出语法正确

---

### 步骤 7: 流式响应返回

**文件**: `src/app/api/ai/command/route.ts`

#### 代码位置 7: 响应返回
```typescript
// 第 166 行：返回流式响应
return createUIMessageStreamResponse({ stream });
```

**响应格式**:
```
HTTP/1.1 200 OK
Content-Type: text/plain; charset=utf-8
Connection: keep-alive
Transfer-Encoding: chunked

data: {"type":"start"}

data: {"type":"text-start","id":"msg_xxx","providerMetadata":{...}}

data: {"type":"text-delta","id":"msg_xxx","delta":"Hello"}

data: {"type":"text-delta","id":"msg_xxx","delta":" world"}

data: {"type":"text-end","id":"msg_xxx"}

data: {"type":"finish"}

data: [DONE]
```

---

### 步骤 8: 前端流式接收

**文件**: `src/components/editor/use-chat.ts`

#### 代码位置 8: fetch 请求拦截（开发模式）
```typescript
// 第 57-109 行：自定义 fetch 处理
fetch: async (input, init) => {
  const bodyOptions = editor.getOptions(aiChatPlugin).chatOptions?.body;
  const initBody = JSON.parse(init?.body as string);
  const body = { ...initBody, ...bodyOptions };

  const res = await fetch(input, { ...init, body: JSON.stringify(body) });

  if (!res.ok) {
    let sample: 'comment' | 'markdown' | 'mdx' | null = null;

    try {
      // 检测内容类型
      const content = JSON.parse(init?.body as string)
        .messages.at(-1)
        .parts.find((p: any) => p.type === 'text')?.text;

      if (content.includes('Generate a markdown sample')) {
        sample = 'markdown';
      } else if (content.includes('Generate a mdx sample')) {
        sample = 'mdx';
      } else if (content.includes('comment')) {
        sample = 'comment';
      }
    } catch {
      sample = null;
    }

    // 生成模拟流
    abortControllerRef.current = new AbortController();
    await new Promise((resolve) => setTimeout(resolve, 400));

    const stream = fakeStreamText({
      editor,
      sample,
      signal: abortControllerRef.current.signal,
    });

    return new Response(stream, {
      headers: {
        Connection: 'keep-alive',
        'Content-Type': 'text/plain',
      },
    });
  }

  return res;
}
```

**关键逻辑**:
- **Mock 数据**: 开发模式下生成模拟响应
- **内容检测**: 基于关键词判断返回类型
- **模拟流**: `fakeStreamText` 生成虚拟流式数据

---

### 步骤 9: 数据流处理

**文件**: `src/components/editor/use-chat.ts`

#### 代码位置 9: onData 回调处理
```typescript
// 第 114-180 行：onData 回调
onData(data) {
  if (data.type === 'data-toolName') {
    // 🔥 更新工具名状态
    editor.setOption(AIChatPlugin, 'toolName', data.data);
  }

  if (data.type === 'data-comment' && data.data) {
    if (data.data.status === 'finished') {
      editor.getApi(AIChatPlugin).aiChat.hide();
      editor.getApi(BlockSelectionPlugin).blockSelection.deselect();
      return;
    }

    const aiComment = data.data.comment!;
    const range = aiCommentToRange(editor, aiComment);

    if (!range) return console.warn('No range found for AI comment');

    // 创建讨论和评论
    const discussions = editor.getOption(discussionPlugin, 'discussions') || [];
    const discussionId = nanoid();

    const newComment = {
      id: nanoid(),
      contentRich: [{ children: [{ text: aiComment.comment }], type: 'p' }],
      createdAt: new Date(),
      discussionId,
      isEdited: false,
      userId: editor.getOption(discussionPlugin, 'currentUserId'),
    };

    const newDiscussion = {
      id: discussionId,
      comments: [newComment],
      createdAt: new Date(),
      documentContent: deserializeMd(editor, aiComment.content)
        .map((node: TNode) => NodeApi.string(node))
        .join('\n'),
      isResolved: false,
      userId: editor.getOption(discussionPlugin, 'currentUserId'),
    };

    const updatedDiscussions = [...discussions, newDiscussion];
    editor.setOption(discussionPlugin, 'discussions', updatedDiscussions);

    // 应用评论标记
    editor.tf.withMerging(() => {
      editor.tf.setNodes(
        {
          [getCommentKey(newDiscussion.id)]: true,
          [getTransientCommentKey()]: true,
          [KEYS.comment]: true,
        },
        {
          at: range,
          match: TextApi.isText,
          split: true,
        }
      );
    });
  }
}
```

**关键逻辑**:
- **工具名更新**: 设置 AI 工具类型状态
- **评论应用**: 创建讨论线程并应用评论标记

---

### 步骤 10: 流式内容插入

**文件**: `src/components/editor/plugins/ai-kit.tsx`

#### 代码位置 10: useChatChunk Hook
```typescript
// 第 34-92 行：useChatChunk 配置
useHooks: ({ editor, getOption }) => {
  useChat();

  const mode = usePluginOption(AIChatPlugin, 'mode');
  const toolName = usePluginOption(AIChatPlugin, 'toolName');

  useChatChunk({
    onChunk: ({ chunk, isFirst, nodes, text: content }) => {
      // 🔥 Insert 模式：流式插入
      if (isFirst && mode == 'insert') {
        editor.tf.withoutSaving(() => {
          editor.tf.insertNodes(
            {
              children: [{ text: '' }],
              type: getPluginType(editor, KEYS.aiChat),
            },
            {
              at: PathApi.next(editor.selection!.focus.path.slice(0, 1)),
            }
          );
        });
        editor.setOption(AIChatPlugin, 'streaming', true);
      }

      if (mode === 'insert' && nodes.length > 0) {
        withAIBatch(editor, () => {
          if (!getOption('streaming')) return;
          editor.tf.withScrolling(() => {
            // 🔥 流式插入文本块
            streamInsertChunk(editor, chunk, {
              textProps: {
                [getPluginType(editor, KEYS.ai)]: true,  // AI 标记
              },
            });
          });
        }, { split: isFirst });
      }

      // 🔥 Edit 模式：应用编辑建议
      if (toolName === 'edit' && mode === 'chat') {
        withAIBatch(
          editor,
          () => {
            applyAISuggestions(editor, content);
          },
          { split: isFirst }
        );
      }
    },
    onFinish: () => {
      // 🔥 完成清理
      editor.setOption(AIChatPlugin, 'streaming', false);
      editor.setOption(AIChatPlugin, '_blockChunks', '');
      editor.setOption(AIChatPlugin, '_blockPath', null);
      editor.setOption(AIChatPlugin, '_mdxName', null);
    },
  });
}
```

**关键逻辑**:
- **流式插入**: `streamInsertChunk` 实时插入文本
- **AI 标记**: `KEYS.ai` 标记区分 AI 生成内容
- **批量优化**: `withAIBatch` 减少重渲染
- **完成清理**: 结束时清理状态

---

### 步骤 11: 视觉渲染

**文件**: `src/components/ui/ai-node.tsx`

#### 代码位置 11: AI 节点渲染
```typescript
// 第 14-34 行：AILeaf 组件
export function AILeaf(props: PlateTextProps) {
  const streaming = usePluginOption(AIChatPlugin, 'streaming');
  const streamingLeaf = props.editor
    .getApi(AIChatPlugin)
    .aiChat.node({ streaming: true });

  const isLast = streamingLeaf?.[0] === props.text;

  return (
    <PlateText
      className={cn(
        'border-b-2 border-b-purple-100 bg-purple-50 text-purple-800',  // 🔥 紫色背景
        'transition-all duration-200 ease-in-out',
        isLast && streaming && 'after:ml-1.5 after:inline-block after:h-3 after:w-3 after:rounded-full after:bg-primary after:align-middle after:content-[""]'  // 🔥 动态光标
      )}
      {...props}
    />
  );
}
```

**关键逻辑**:
- **紫色标记**: `bg-purple-50 text-purple-800` 区分 AI 内容
- **动态光标**: 最后字符显示动画光标
- **流式状态**: 根据 `streaming` 状态显示不同样式

---

## 🎯 自定义对话流程特点

### 1. **上下文感知**
```typescript
// 获取编辑器内容
const selectingMarkdown = getMarkdownWithSelection(editor);

// 传递对话历史
const history = formatTextFromMessages(messages);

// 检测选择状态
const isSelecting = editor.api.isExpanded();
```
AI 可以访问完整的编辑器上下文和对话历史。

### 2. **智能工具选择**
```typescript
// AI 自动判断用户意图
const { object: AIToolName } = await generateObject({
  enum: isSelecting ? ['generate', 'edit', 'comment'] : ['generate', 'comment'],
  model: deepseekProvider(model),
  prompt: getChooseToolPrompt(messages),
});
```
用户无需手动选择工具，AI 自动判断最合适的操作。

### 3. **动态 Prompt 构建**
```typescript
// 根据模式调整 Prompt
if (toolName === 'generate') {
  const generatePrompt = getGeneratePrompt(editor, { messages });
  return { ...step, messages: [{ content: generatePrompt, role: 'user' }] };
}
```
针对不同场景（生成/编辑/评论）构建专门的 Prompt。

### 4. **流式用户体验**
```typescript
// 实时插入
streamInsertChunk(editor, chunk, {
  textProps: { [getPluginType(editor, KEYS.ai)]: true },
});
```
用户可以看到 AI 逐字生成，类似 ChatGPT 的体验。

### 5. **状态管理**
```typescript
// 统一状态管理
editor.setOption(AIChatPlugin, 'streaming', true);
editor.setOption(AIChatPlugin, 'toolName', data.data);
editor.setOption(AIChatPlugin, 'mode', 'insert');
```
使用 Plugin Options 统一管理 AI 状态。

---

## 🔍 与预设模板对话的区别

| 特性 | 自定义对话 | 预设模板对话 |
|------|------------|--------------|
| **触发方式** | 用户直接输入文本 | 选择菜单项 |
| **Prompt 构建** | 动态构建，基于用户输入 | 静态模板，固定指令 |
| **工具选择** | AI 自动判断 | 预设工具类型 |
| **上下文** | 完整编辑器状态 + 用户输入 | 仅编辑器状态 |
| **灵活性** | 完全自由 | 受限于模板 |
| **复杂度** | 高（需要 AI 判断） | 低（直接执行） |

**示例对比**:

**自定义对话**:
```
用户: "解释一下什么是人工智能"
AI: [AI 判断为 generate → 构建解释 Prompt → 返回解释]
```

**预设模板**:
```
用户: 点击"Explain"菜单项
AI: [预设工具为 generate → 构建 Explain Prompt → 返回解释]
```

---

## 💡 设计决策分析

### 1. **为什么使用 `prepareStep`？**

```typescript
prepareStep: async (step) => {
  if (toolName === 'generate') {
    const generatePrompt = getGeneratePrompt(editor, { messages });
    return { ...step, messages: [{ content: generatePrompt, role: 'user' }] };
  }
}
```

**原因**:
- **动态调整**: 根据工具类型动态修改请求
- **上下文注入**: 实时构建包含上下文的 Prompt
- **状态同步**: 确保 Prompt 与编辑器状态一致

### 2. **为什么用 `DefaultChatTransport`？**

```typescript
transport: new DefaultChatTransport({
  api: '/api/ai/command',
  fetch: customFetch,
})
```

**原因**:
- **标准化**: AI SDK 的标准传输层
- **可定制**: 支持自定义 fetch 和拦截器
- **流式支持**: 原生支持 Server-Sent Events

### 3. **为什么用 `markdownJoinerTransform`？**

```typescript
experimental_transform: markdownJoinerTransform()
```

**原因**:
- **流式优化**: 避免 Markdown 语法截断
- **语法完整**: 等待完整语法再输出
- **渲染正确**: 确保输出内容正确渲染

### 4. **为什么用 `withAIBatch`？**

```typescript
withAIBatch(editor, () => {
  streamInsertChunk(editor, chunk);
}, { split: isFirst })
```

**原因**:
- **性能优化**: 批量更新减少重渲染
- **操作原子性**: 确保一组操作原子性执行
- **History 管理**: 正确处理撤销/重做历史

### 5. **为什么用 Plugin Options 状态管理？**

```typescript
editor.setOption(AIChatPlugin, 'streaming', true);
editor.setOption(AIChatPlugin, 'toolName', 'generate');
```

**原因**:
- **集中管理**: 所有 AI 状态集中在一个地方
- **响应式更新**: 组件自动响应状态变化
- **插件隔离**: 状态不污染全局命名空间

---

## 🚀 性能优化点

### 1. **防抖处理**
```typescript
debounceDelay: 500  // Copilot 建议延迟
```
避免频繁 API 调用。

### 2. **批量操作**
```typescript
withAIBatch(editor, () => {
  // 批量插入
});
```
减少编辑器重渲染次数。

### 3. **流式延迟控制**
```typescript
const DEFAULT_DELAY_IN_MS = 10;
const NEST_BLOCK_DELAY_IN_MS = 100;
```
平衡性能和用户体验。

### 4. **选择性渲染**
```typescript
if (mode === 'insert' && nodes.length > 0) {
  // 仅在需要时渲染
}
```
避免不必要的渲染。

---

## 📊 完整数据流

```
用户输入 "什么是 AI？"
    ↓
AIMenu: api.aiChat.submit("什么是 AI？")
    ↓
use-chat.ts: useBaseChat.submit(message)
    ↓
DefaultChatTransport: fetch('/api/ai/command', { messages: [...] })
    ↓
route.ts: POST handler
    ↓
createSlateEditor({ value: editor.children, selection })
    ↓
generateObject: AI 判断工具类型为 'generate'
    ↓
getGeneratePrompt: 构建包含上下文的 Prompt
    ↓
streamText: 调用 DeepSeek API
    ↓
DeepSeek: 流式返回文本 "AI 是..."
    ↓
writer.merge(stream.toUIMessageStream())
    ↓
createUIMessageStreamResponse({ stream })
    ↓
前端: onData 接收流式数据
    ↓
useChatChunk: 处理 text-delta 事件
    ↓
streamInsertChunk: 实时插入编辑器
    ↓
AILeaf: 渲染紫色背景的 AI 内容
    ↓
用户看到: "AI 是人工智能的缩写..."
```

---

## ✅ 总结

自定义对话流程的设计体现了以下核心思想：

1. **自然交互**: 用户像与人对话一样与 AI 交互
2. **智能辅助**: AI 自动理解意图并选择合适工具
3. **上下文感知**: 充分利用编辑器状态和历史
4. **实时反馈**: 流式显示提升用户体验
5. **状态清晰**: 统一的状态管理避免混乱
6. **高性能**: 多种优化保证流畅体验

这个流程让 AI 真正成为了编辑器的智能助手，而不仅仅是一个工具。
