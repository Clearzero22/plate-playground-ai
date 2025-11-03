# AIMenu 用户自定义输入执行流程深度分析

## 📋 执行流程概览

当用户在 AIMenu 输入框中输入自定义内容（如"什么是 AI？"）并按 Enter 键时，系统会执行以下完整流程：

```
用户输入
  ↓
键盘事件触发
  ↓
api.aiChat.submit(input)
  ↓
useBaseChat.submit()
  ↓
DefaultChatTransport.fetch()
  ↓
POST /api/ai/command
  ↓
AI 工具自动选择
  ↓
Prompt 动态构建
  ↓
DeepSeek API 调用
  ↓
流式响应返回
  ↓
useChatChunk 处理
  ↓
streamInsertChunk 插入编辑器
  ↓
AILeaf 渲染（紫色背景）
```

---

## 🔄 详细执行步骤与代码分析

### 步骤 1: 用户输入触发

**文件**: `src/components/ui/ai-menu.tsx`

#### 代码位置 1: 输入框配置（第 237-259 行）
```typescript
<CommandPrimitive.Input
  className={cn(
    'flex h-9 w-full min-w-0 border-input bg-transparent px-3 py-1 text-base transition-[color,box-shadow] outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30',
    'aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40',
    'border-b focus-visible:ring-transparent'
  )}
  value={input}                    // 输入框当前值
  onKeyDown={(e) => {              // 键盘事件监听
    // 退格键关闭菜单（空内容时）
    if (isHotkey('backspace')(e) && input.length === 0) {
      e.preventDefault();
      api.aiChat.hide();           // 关闭 AI 菜单
    }
    
    // Enter 键提交（核心逻辑）
    if (isHotkey('enter')(e) && !e.shiftKey && !value) {
      e.preventDefault();          // 阻止默认行为（换行）
      void api.aiChat.submit(input);  // 🔥 提交用户输入
      setInput('');                // 清空输入框
    }
  }}
  onValueChange={setInput}         // 更新输入值
  placeholder="Ask AI anything..." // 占位符提示
  data-plate-focus
  autoFocus                        // 自动聚焦
/>
```

**关键逻辑**:
- **触发条件**: `isHotkey('enter')(e) && !e.shiftKey && !value`
  - `enter`: 用户按 Enter 键
  - `!shiftKey`: 未按 Shift 键（避免换行触发）
  - `!value`: 没有选中菜单项（直接输入而非选择命令）
- **提交调用**: `api.aiChat.submit(input)` - 传递用户输入文本
- **状态清理**: `setInput('')` - 清空输入框

---

### 步骤 2: API 调用初始化

**文件**: `src/components/editor/use-chat.ts`

#### 代码位置 2: useChat Hook 初始化（第 38-50 行）
```typescript
export const useChat = () => {
  const editor = useEditorRef();                      // 获取编辑器实例
  const options = usePluginOption(aiChatPlugin, 'chatOptions');  // 获取插件选项

  // Mock 模式控制（开发用）
  const abortControllerRef = React.useRef<AbortController | null>(null);
  const _abortFakeStream = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  };

  // 初始化 baseChat（来自 @ai-sdk/react）
  const baseChat = useBaseChat<ChatMessage>({         // 🔥 核心：AI 对话管理
    id: 'editor',                                     // 聊天实例 ID
    transport: new DefaultChatTransport({            // 🔥 传输层配置
      api: options.api || '/api/ai/command',         // API 端点
      fetch: async (input, init) => {                 // 自定义 fetch
        // 获取编辑器选项
        const bodyOptions = editor.getOptions(aiChatPlugin).chatOptions?.body;
        
        // 解析初始请求体
        const initBody = JSON.parse(init?.body as string);
        
        // 合并请求体（initBody + bodyOptions）
        const body = {
          ...initBody,
          ...bodyOptions,
        };

        console.log('fetch', input, init);  // 调试日志

        // 🔥 发送 API 请求
        const res = await fetch(input, {
          ...init,
          body: JSON.stringify(body),  // 序列化请求体
        });

        // 处理非 200 响应（开发模式 Mock）
        if (!res.ok) {
          let sample: 'comment' | 'markdown' | 'mdx' | null = null;

          try {
            // 根据内容类型选择 Mock 样本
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

          // 生成模拟流响应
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

        return res;  // 正常返回
      },
    }),
    // ...
  });
```

**关键逻辑**:
- **useBaseChat**: AI SDK 提供的核心 Hook，管理对话状态
- **DefaultChatTransport**: 标准化传输层，处理网络请求
- **自定义 fetch**: 拦截请求，合并请求体，添加调试日志
- **Mock 模式**: 开发模式下生成模拟响应（`fakeStreamText`）

---

### 步骤 3: 数据流处理

**文件**: `src/components/editor/use-chat.ts`

#### 代码位置 3: onData 回调处理（第 116-180 行）
```typescript
const baseChat = useBaseChat<ChatMessage>({
  // ... transport 配置
  
  onData(data) {                               // 🔥 处理 AI 响应数据
    console.log("data");
    console.log('data', data);
    
    // 处理工具名事件
    if (data.type === 'data-toolName') {
      editor.setOption(AIChatPlugin, 'toolName', data.data);
    }

    // 处理评论事件
    if (data.type === 'data-comment' && data.data) {
      if (data.data.status === 'finished') {
        editor.getApi(AIChatPlugin).aiChat.hide();
        editor.getApi(BlockSelectionPlugin).blockSelection.deselect();
        return;
      }

      // 获取 AI 评论
      const aiComment = data.data.comment!;
      const range = aiCommentToRange(editor, aiComment);

      if (!range) return console.warn('No range found for AI comment');

      // 获取现有讨论
      const discussions =
        editor.getOption(discussionPlugin, 'discussions') || [];

      // 生成新讨论 ID
      const discussionId = nanoid();

      // 创建新评论
      const newComment = {
        id: nanoid(),
        contentRich: [{ children: [{ text: aiComment.comment }], type: 'p' }],
        createdAt: new Date(),
        discussionId,
        isEdited: false,
        userId: editor.getOption(discussionPlugin, 'currentUserId'),
      };

      // 创建新讨论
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

      // 更新讨论列表
      const updatedDiscussions = [...discussions, newDiscussion];
      editor.setOption(discussionPlugin, 'discussions', updatedDiscussions);

      // 应用评论标记到编辑器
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
  },
  
  ...options,
});
```

**关键逻辑**:
- **data-toolName**: AI 自动选择的工具类型（generate/edit/comment）
- **data-comment**: 结构化评论数据，包含 blockId、comment、content
- **评论应用**: 创建讨论线程，应用评论标记到文档

---

### 步骤 4: 状态管理与暴露

**文件**: `src/components/editor/use-chat.ts`

#### 代码位置 4: 状态暴露（第 189-197 行）
```typescript
// 合并 baseChat 和自定义方法
const chat = {
  ...baseChat,           // 展开所有 baseChat 属性
  _abortFakeStream,      // 添加中止方法
};

// 🔥 关键：通过 useEffect 将 chat 设置到插件选项
React.useEffect(() => {
  editor.setOption(AIChatPlugin, 'chat', chat as any);
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [chat.status, chat.messages, chat.error]);  // 监听状态变化

return chat;  // 返回聊天实例，供其他组件使用
```

**关键逻辑**:
- **状态合并**: 合并 `baseChat` 和自定义方法
- **插件选项设置**: 通过 `setOption` 将 chat 实例暴露给其他组件
- **状态监听**: 监听 `status`、`messages`、`error` 变化

---

### 步骤 5: API 路由处理

**文件**: `src/app/api/ai/command/route.ts`

#### 代码位置 5: 请求处理（第 29-75 行）
```typescript
export async function POST(req: NextRequest) {
  console.log('接受请求');
  
  try {
    // 解析请求体
    const body = await req.json();
    console.log(body);

    console.log('📥 Received request:', {
      method: req.method,
      url: req.url,
      body: body,  // 🔥 打印请求体
    });

    // 提取参数
    const { apiKey: key, ctx, messages: messagesRaw = [], model } = body;

    // 🔥 验证必填字段
    if (!ctx || !ctx.children) {
      return NextResponse.json(
        { error: 'Missing required context or children field' },
        { status: 400 }
      );
    }

    const { children, selection, toolName: toolNameParam } = ctx;

    // 验证 children 数组格式
    if (!Array.isArray(children)) {
      return NextResponse.json(
        { error: 'Invalid children format, expected array' },
        { status: 400 }
      );
    }

    // 🔥 重构编辑器状态
    const editor = createSlateEditor({
      plugins: BaseEditorKit,  // 基础插件
      selection,               // 选择状态
      value: children,         // 内容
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
- **请求解析**: 提取 `ctx`（编辑器上下文）、`messages`（对话历史）、`model`（AI 模型）
- **字段验证**: 检查 `ctx` 和 `ctx.children` 是否存在
- **编辑器重构**: 使用 `createSlateEditor` 恢复编辑器状态
- **API Key 验证**: 检查 DeepSeek API Key
- **选择检测**: 使用 `editor.api.isExpanded()` 检测用户是否选中文本

---

### 步骤 6: AI 工具自动选择

**文件**: `src/app/api/ai/command/route.ts`

#### 代码位置 6: 工具选择（第 83-105 行）
```typescript
const stream = createUIMessageStream<ChatMessage>({
  execute: async ({ writer }) => {
    let toolName = toolNameParam;
    console.log("toolname");
    console.log('toolName', toolName);

    // 🔥 AI 自动选择工具类型（如果未指定）
    if (!toolName) {
      const { object: AIToolName } = await generateObject({
        enum: isSelecting
          ? ['generate', 'edit', 'comment']  // 有选中文本：3个选项
          : ['generate', 'comment'],         // 无选中文本：2个选项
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
- **智能选择**: AI 自动判断用户意图，选择合适的工具
- **动态选项**: 根据选择状态调整可用工具（3选或2选）
- **工具判断**: 使用 `generateObject` + `getChooseToolPrompt` 判断
- **结果广播**: 通过 `writer.write` 将工具名写入流，供前端处理

---

### 步骤 7: Prompt 动态构建

**文件**: `src/app/api/ai/command/route.ts`

#### 代码位置 7-1: generate 模式 Prompt（第 145-158 行）
```typescript
if (toolName === 'generate') {
  // 🔥 构建生成 Prompt
  const generatePrompt = getGeneratePrompt(editor, {
    messages: messagesRaw,
  });

  return {
    ...step,
    activeTools: [],
    messages: [
      {
        content: generatePrompt,     // 🔥 完整 Prompt（包含上下文）
        role: 'user',
      },
    ],
    model: deepseekProvider(model || 'deepseek-chat'),
  };
}
```

**文件**: `src/app/api/ai/command/prompts.ts`

#### 代码位置 7-2: getGeneratePrompt 实现（第 175-226 行）
```typescript
export function getGeneratePrompt(
  editor: SlateEditor,
  { messages }: { messages: ChatMessage[] }
) {
  // 🔥 添加选择标记（如果用户选中了文本）
  !isMultiBlocks(editor) && addSelection(editor);

  // 获取编辑器内容的 Markdown 格式
  const selectingMarkdown = getMarkdownWithSelection(editor);

  return buildStructuredPrompt({
    backgroundData: selectingMarkdown,    // 🔥 背景数据：编辑器内容
    examples: [                           // 示例：8种生成场景
      'User: Summarize the following text.\nBackground data:\nArtificial intelligence has transformed...\nOutput:\nAI improves efficiency and decision-making across many industries.',
      // ... 更多示例
    ],
    history: formatTextFromMessages(messages),  // 🔥 对话历史
    rules: dedent`                          // 🔥 规则约束
      - <Selection> is the text highlighted by the user.
      - backgroundData represents the user's current Markdown context.
      - You may only use backgroundData and <Selection> as input; never ask for more data.
      - CRITICAL: DO NOT remove or alter custom MDX tags such as <u>, <callout>, <kbd>, <toc>, <sub>, <sup>, <mark>, <del>, <date>, <span>, <column>, <column_group>, <file>, <audio>, <video> unless explicitly requested.
      - CRITICAL: when writing Markdown or MDX, do NOT wrap output in code blocks.
      - Preserve indentation and line breaks when editing within columns or structured layouts.
    `,
    task: dedent`                          // 🔥 任务描述
      You are an advanced content generation assistant.
      Generate content based on the user's instructions, using the background data as context.
      If the instruction requests creation or transformation (e.g., summarize, translate, rewrite, create a table), directly produce the final result using only the provided background data.
      Do not ask the user for additional content.
    `,
  });
}
```

**关键逻辑**:
- **选择标记**: `addSelection(editor)` 在用户选中的文本前后添加 `<Selection>` 标记
- **上下文提取**: `getMarkdownWithSelection(editor)` 获取编辑器内容的 Markdown 格式
- **结构化 Prompt**: 使用 `buildStructuredPrompt` 构建完整提示词
- **三大组成部分**:
  1. `backgroundData`: 编辑器当前内容 + 用户选择
  2. `history`: 对话历史（用户之前的问题和回答）
  3. `rules`: AI 必须遵循的约束（保留 MDX 标签、不包装代码块等）

---

### 步骤 8: DeepSeek API 调用

**文件**: `src/app/api/ai/command/route.ts`

#### 代码位置 8: streamText 配置（第 107-165 行）
```typescript
const stream = streamText({
  experimental_transform: markdownJoinerTransform(),  // 🔥 Markdown 优化
  model: deepseekProvider(model || 'deepseek-chat'),
  prompt: '进行注释',  // 占位符（不常用，通过 prepareStep 动态设置）
  
  tools: {
    comment: getCommentTool(editor, {               // 🔥 评论工具
      messagesRaw,
      model: deepseekProvider(model || 'deepseek-chat'),
      writer,
    }),
  },
  
  prepareStep: async (step) => {                     // 🔥 动态准备请求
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

    if (toolName === 'generate') {                   // 🔥 生成模式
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

// 🔥 合并流并返回响应
writer.merge(stream.toUIMessageStream({ sendFinish: false }));
```

**关键逻辑**:
- **streamText**: AI SDK 提供的流式文本生成函数
- **markdownJoinerTransform**: 自定义转换器，优化 Markdown 输出语法
- **prepareStep**: 根据工具类型动态调整请求（关键！）
- **DeepSeek 提供者**: `deepseekProvider` 封装 API 调用
- **流合并**: `writer.merge` 合并多个流

---

### 步骤 9: 流式响应返回

**文件**: `src/app/api/ai/command/route.ts`

#### 代码位置 9: 响应返回（第 167 行）
```typescript
return createUIMessageStreamResponse({ stream });
```

**响应格式**:
```
HTTP/1.1 200 OK
Content-Type: text/plain; charset=utf-8
Connection: keep-alive
Transfer-Encoding: chunked

data: {"type":"start"}

data: {"type":"text-start","id":"msg_xxx"}

data: {"type":"text-delta","id":"msg_xxx","delta":"AI 是"}

data: {"type":"text-delta","id":"msg_xxx","delta":"人工智能的"}

data: {"type":"text-delta","id":"msg_xxx","delta":"缩写..."}

data: {"type":"text-end","id":"msg_xxx"}

data: {"type":"finish"}

data: [DONE]
```

---

### 步骤 10: 前端流式接收

**文件**: `src/components/editor/use-chat.ts`

#### 代码位置 10: fetch 请求处理（第 56-71 行）
```typescript
fetch: async (input, init) => {
  const bodyOptions = editor.getOptions(aiChatPlugin).chatOptions?.body;
  const initBody = JSON.parse(init?.body as string);
  
  const body = {
    ...initBody,        // useBaseChat 创建的消息
    ...bodyOptions,     // 插件选项（默认 {}）
  };

  console.log('fetch', input, init);  // 调试日志

  // 🔥 发送请求到 /api/ai/command
  const res = await fetch(input, {
    ...init,
    body: JSON.stringify(body),
  });

  // 处理非 200 响应（Mock 模式）
  if (!res.ok) {
    // ... 生成模拟流
  }

  return res;
}
```

**关键逻辑**:
- **请求体合并**: 合并 `initBody`（useBaseChat 管理的消息）和 `bodyOptions`（默认选项）
- **API 调用**: 发送到 `/api/ai/command` 端点
- **响应处理**: 返回响应对象，供 `DefaultChatTransport` 处理

---

### 步骤 11: 流式数据处理

**文件**: `src/components/editor/use-chat.ts`

#### 代码位置 11: onData 回调（第 116-121 行）
```typescript
onData(data) {
  console.log("data");
  console.log('data', data);
  
  if (data.type === 'data-toolName') {
    editor.setOption(AIChatPlugin, 'toolName', data.data);
  }
  
  // ... 处理其他事件类型
}
```

**关键逻辑**:
- **事件类型**: `data-toolName`、`data-comment`、`text-delta` 等
- **工具名更新**: 设置当前使用的 AI 工具类型
- **评论处理**: 应用 AI 生成的评论到文档

---

### 步骤 12: 流式内容插入

**文件**: `src/components/editor/plugins/ai-kit.tsx`

#### 代码位置 12: useChatChunk Hook（第 46-122 行）
```typescript
useHooks: ({ editor, getOption }) => {
  useChat();  // 初始化 AI 对话

  const mode = usePluginOption(AIChatPlugin, 'mode');
  const toolName = usePluginOption(AIChatPlugin, 'toolName');

  // 🔥 监听 AI 聊天消息变化
  useChatChunk({
    onChunk: ({ chunk, isFirst, nodes, text: content }) => {
      // Insert 模式：流式插入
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

      // 🔥 实时插入流式内容
      if (mode === 'insert' && nodes.length > 0) {
        withAIBatch(
          editor,
          () => {
            if (!getOption('streaming')) return;
            editor.tf.withScrolling(() => {
              // 🔥 流式插入文本块
              streamInsertChunk(editor, chunk, {
                textProps: {
                  [getPluginType(editor, KEYS.ai)]: true,  // 🔥 标记为 AI 内容
                },
              });
            });
          },
          { split: isFirst }
        );
      }

      // Edit 模式：应用编辑建议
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
- **useChatChunk**: Plate AI 提供的 Hook，监听消息变化
- **插入模式**: `mode === 'insert'` 时，实时插入 AI 生成的内容
- **AI 标记**: `KEYS.ai` 标记区分 AI 生成内容
- **批量优化**: `withAIBatch` 减少重渲染
- **流式状态**: `streaming` 标记控制插入过程

---

### 步骤 13: 视觉渲染

**文件**: `src/components/ui/ai-node.tsx`

#### 代码位置 13: AI 节点渲染（第 14-34 行）
```typescript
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
- **紫色标记**: `bg-purple-50 text-purple-800` 区分 AI 生成内容
- **流式动画**: 最后字符显示动态光标
- **状态感知**: 根据 `streaming` 状态显示不同样式
- **AI 标记**: 所有 AI 生成的内容都被标记为 `AILeaf`

---

## 🎯 完整数据流示例

### 示例：用户输入"什么是 AI？"

#### 1. 用户输入阶段
```typescript
// 用户在输入框输入："什么是 AI？"
const input = "什么是 AI？";

// 按 Enter 键触发
void api.aiChat.submit("什么是 AI？");
```

#### 2. API 请求体
```json
{
  "messages": [
    {
      "id": "msg_xxx",
      "role": "user",
      "content": "什么是 AI？",
      "parts": [
        {
          "type": "text",
          "text": "什么是 AI？"
        }
      ]
    }
  ],
  "ctx": {
    "children": [
      {
        "id": "block_1",
        "type": "p",
        "children": [
          { "text": "" }
        ]
      }
    ],
    "selection": null
  },
  "model": "deepseek-chat"
}
```

#### 3. Prompt 构建
```markdown
<context>
Here is the background data you should reference when answering the user:

Here is the conversation history (between the user and you) prior to the question:

You are an advanced content generation assistant.
Generate content based on the user's instructions, using the background data as context.

Here is the user's question:
<question>
什么是 AI？
</question>

How do you respond to the user's question?
</context>
```

#### 4. AI 响应流
```json
data: {"type":"start"}
data: {"type":"text-start","id":"msg_yyy"}
data: {"type":"text-delta","id":"msg_yyy","delta":"AI 是"}
data: {"type":"text-delta","id":"msg_yyy","delta":"人工智能（Artificial Intelligence）"}
data: {"type":"text-delta","id":"msg_yyy","delta":"的缩写"}
data: {"type":"text-delta","id":"msg_yyy","delta":"，它"}
data: {"type":"text-end","id":"msg_yyy"}
data: {"type":"finish"}
data: [DONE]
```

#### 5. 编辑器更新
```typescript
// 流式插入到编辑器
{
  "id": "block_ai_1",
  "type": "p",
  "children": [
    { "text": "AI 是人工智能（Artificial Intelligence）的缩写，它", "ai": true }
  ]
}
```

---

## 💡 设计亮点

### 1. **智能上下文感知**
- AI 自动理解用户输入意图（generate/edit/comment）
- 动态构建包含编辑器内容的 Prompt
- 保持对话历史连贯性

### 2. **流式实时体验**
- Server-Sent Events 实时传输
- 逐字显示，类似打字效果
- 紫色背景标记 AI 内容

### 3. **状态统一管理**
- Plugin Options 集中管理所有状态
- React Hooks 响应式更新
- 自动清理流式状态

### 4. **高性能优化**
- `withAIBatch` 批量更新减少重渲染
- `markdownJoinerTransform` 确保输出语法正确
- 防抖处理避免频繁 API 调用

### 5. **非侵入式集成**
- AI 生成内容有明确视觉标记
- 用户可随时 Accept/Discard
- 不强制使用 AI 功能

---

## 📊 总结

AIMenu 用户自定义输入的执行流程是一个完整的、生产级的 AI 对话系统：

1. **自然交互**: 用户像聊天一样输入问题
2. **智能理解**: AI 自动判断工具类型和上下文
3. **实时反馈**: 流式显示 AI 回复过程
4. **视觉清晰**: 紫色背景标记 AI 内容
5. **性能优化**: 多重优化保证流畅体验

这个系统让 AI 真正成为了编辑器的智能助手，而不仅仅是一个工具！🚀
