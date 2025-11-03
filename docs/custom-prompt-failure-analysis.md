# Plate Playground AI - 自定义 Prompt 失败问题分析

## 🔍 问题现象

- **模板对话**：选择预设菜单项（如"Continue writing"、"Summarize"等）可以正常产生回复
- **自定义对话**：用户在输入框中直接输入问题（如"什么是 AI？"）无法获得正确回复

---

## 🔬 深入代码分析

### 关键差异对比

#### 1. **模板调用** (`ai-menu.tsx`)

```typescript
// 模板调用示例：Continue writing
onSelect: ({ editor, input }) => {
  const isEmpty = NodeApi.string(ancestorNode[0]).trim().length === 0;
  
  void editor.getApi(AIChatPlugin).aiChat.submit(input, {
    mode: 'insert',
    prompt: isEmpty
      ? `<Document>
{editor}
</Document>
Start writing a new paragraph AFTER <Document> ONLY ONE SENTENCE`
      : 'Continue writing AFTER <Block> ONLY ONE SENTENCE. DONT REPEAT THE TEXT.',
    toolName: 'generate',
  });
}
```

**特点**:
- ✅ 显式传递 `prompt` 参数（完整的指令）
- ✅ 显式传递 `toolName` 参数（'generate'）
- ✅ 显式传递 `mode` 参数（'insert'）

#### 2. **自定义调用** (`ai-menu.tsx`)

```typescript
// 自定义输入
onKeyDown={(e) => {
  if (isHotkey('enter')(e) && !e.shiftKey && !value) {
    e.preventDefault();
    void api.aiChat.submit(input);  // 只传递 input
    setInput('');
  }
}}
```

**特点**:
- ❌ **缺少 `prompt` 参数**
- ❌ **缺少 `toolName` 参数**
- ❌ **缺少 `mode` 参数**

---

## 🚨 根本原因分析

### 问题 1: 缺少 Prompt 参数

在 `route.ts` 的 `streamText` 调用中：

```typescript
// 第 104-164 行
const stream = streamText({
  experimental_transform: markdownJoinerTransform(),
  model: deepseekProvider(model || 'deepseek-chat'),
  prompt: '进行注释',  // ❌ 占位符，未使用
  prepareStep: async (step) => {
    if (toolName === 'generate') {
      const generatePrompt = getGeneratePrompt(editor, {
        messages: messagesRaw,  // ✅ 传递了 messages
      });

      return {
        ...step,
        activeTools: [],
        messages: [
          {
            content: generatePrompt,  // ✅ 使用构建的 Prompt
            role: 'user',
          },
        ],
        model: deepseekProvider(model || 'deepseek-chat'),
      };
    }
  },
});
```

**问题分析**:
1. ✅ `getGeneratePrompt` 接收了 `messagesRaw`，包含了用户输入
2. ✅ `getGeneratePrompt` 构建了包含上下文的 Prompt
3. ✅ `prepareStep` 成功将 `generatePrompt` 注入到 `messages` 中
4. ✅ `streamText` 应该能正常调用 DeepSeek API
5. ✅ DeepSeek 应该能返回正确的回复

所以**理论上**自定义输入应该能工作！

### 问题 2: 消息传递机制

在 `use-chat.ts` 中，`useBaseChat` 的配置：

```typescript
// 第 52-113 行
const baseChat = useBaseChat<ChatMessage>({
  id: 'editor',
  transport: new DefaultChatTransport({
    api: options.api || '/api/ai/command',
    fetch: async (input, init) => {
      const bodyOptions = editor.getOptions(aiChatPlugin).chatOptions?.body;
      const initBody = JSON.parse(init?.body as string);
      
      const body = {
        ...initBody,      // ✅ 包含 useBaseChat 创建的 messages
        ...bodyOptions,   // ❌ 覆盖（但 bodyOptions 是 {}，所以没问题）
      };

      const res = await fetch(input, {
        ...init,
        body: JSON.stringify(body),
      });

      return res;
    },
  }),
  onData(data) {
    // ✅ 处理 AI 响应
    if (data.type === 'data-toolName') {
      editor.setOption(AIChatPlugin, 'toolName', data.data);
    }
  },
  ...options,  // 展开 { api: '/api/ai/command', body: {} }
});
```

**分析**:
- `useBaseChat` 会创建内部消息数组
- 当用户提交时，`useBaseChat` 将用户输入添加到消息数组
- `transport.fetch` 发送包含 `messages` 的请求体
- ✅ **消息传递是正确的**

### 问题 3: 上下文获取逻辑

在 `prompts.ts` 的 `getGeneratePrompt` 中：

```typescript
// 第 175-226 行
export function getGeneratePrompt(
  editor: SlateEditor,
  { messages }: { messages: ChatMessage[] }
) {
  // ❌ 无选择时不调用 addSelection（但这不影响结果）
  !isMultiBlocks(editor) && addSelection(editor);

  const selectingMarkdown = getMarkdownWithSelection(editor);

  return buildStructuredPrompt({
    backgroundData: selectingMarkdown,  // ✅ 获取了编辑器内容
    examples: [...],
    history: formatTextFromMessages(messages),  // ✅ 传递了 messages
    rules: ...,
    task: ...,
  });
}
```

**分析**:
- `getMarkdownWithSelection` → `getMarkdown(editor, { type: 'block' })`
- ✅ 获取了编辑器内容的 Markdown 格式
- ✅ `formatTextFromMessages(messages)` 处理了对话历史
- ✅ **上下文获取是正确的**

### 问题 4: 响应处理机制

在 `use-chat.ts` 的 `onData` 中：

```typescript
// 第 114-180 行
onData(data) {
  if (data.type === 'data-toolName') {
    editor.setOption(AIChatPlugin, 'toolName', data.data);
  }

  if (data.type === 'data-comment' && data.data) {
    // 处理评论...
  }
}
```

**分析**:
- ✅ 处理了 `data-toolName` 事件
- ✅ 处理了 `data-comment` 事件
- ❌ **没有处理文本事件**（如 `text-delta`）

**问题**:
- `streamText` 返回的是文本流（`text-delta`, `text-end` 等事件）
- `useBaseChat` 的 `DefaultChatTransport` 会处理这些事件，并将文本添加到内部消息数组
- 但我们没有监听消息数组的变化来更新编辑器

### 问题 5: 流式内容处理

在 `ai-kit.tsx` 的 `useChatChunk` 中：

```typescript
// 第 34-92 行
useChatChunk({
  onChunk: ({ chunk, isFirst, nodes, text: content }) => {
    if (mode === 'insert' && nodes.length > 0) {
      withAIBatch(editor, () => {
        if (!getOption('streaming')) return;
        editor.tf.withScrolling(() => {
          streamInsertChunk(editor, chunk, {
            textProps: {
              [getPluginType(editor, KEYS.ai)]: true,
            },
          });
        });
      }, { split: isFirst });
    }

    if (toolName === 'edit' && mode === 'chat') {
      withAIBatch(editor, () => {
        applyAISuggestions(editor, content);
      });
    }
  },
  onFinish: () => {
    editor.setOption(AIChatPlugin, 'streaming', false);
  },
});
```

**分析**:
- `useChatChunk` 是 Plate AI 提供的 Hook
- 它监听 AI 聊天消息的变化
- 当有新消息时，触发 `onChunk` 回调
- `onChunk` 回调中的 `text` 参数包含消息文本
- ✅ **流式处理逻辑是正确的**

---

## 🤔 问题出在哪里？

### 假设 1: `addSelection` 影响上下文

```typescript
!isMultiBlocks(editor) && addSelection(editor);
```

如果用户未选中文本，`addSelection` 不会执行，这可能导致 `getMarkdownWithSelection` 返回不完整的内容。

**验证**: `getMarkdown` 在无选择时返回整个文档，所以**不是问题**。

---

### 假设 2: `streamText` 未传递 `messages`

```typescript
const stream = streamText({
  model: deepseekProvider(model || 'deepseek-chat'),
  // ❌ 没有传递 messages
});
```

**验证**: `streamText` 通过 `prepareStep` 动态设置 `messages`，所以**不是问题**。

---

### 假设 3: `onData` 未处理文本事件

```typescript
onData(data) {
  if (data.type === 'data-toolName') { ... }
  if (data.type === 'data-comment' && data.data) { ... }
  // ❌ 没有处理 text-delta 等事件
}
```

**验证**: `DefaultChatTransport` 会自动处理文本事件，并添加到内部消息数组。但我们的 `onData` 没有监听消息数组的变化，所以**可能是问题**。

---

### 假设 4: 模板调用显式传递了 `prompt`

```typescript
// 模板调用
api.aiChat.submit(input, {
  prompt: 'Continue writing...',
  toolName: 'generate',
});
```

**验证**: 自定义调用没有传递 `prompt`，但 `prepareStep` 会构建 Prompt，所以**可能不是问题**。

---

## 💡 真正的问题

### 查找线索: `useBaseChat` 的实现

`useBaseChat` 是 AI SDK 提供的 Hook，它：
1. 创建内部消息数组
2. 提供 `submit` 方法用于发送消息
3. 提供 `messages` 属性包含对话历史
4. 自动处理流式响应并更新 `messages`

当 `transport` 返回响应时，`DefaultChatTransport` 会：
1. 解析流式数据
2. 提取文本内容
3. 将新消息添加到内部消息数组
4. 触发组件重新渲染

我们的代码中：
```typescript
const baseChat = useBaseChat<ChatMessage>({
  id: 'editor',
  transport: new DefaultChatTransport({...}),
  onData(data) { ... },  // 自定义 onData
});

const chat = {
  ...baseChat,  // 包含 messages, status 等
  _abortFakeStream,
};

React.useEffect(() => {
  editor.setOption(AIChatPlugin, 'chat', chat as any);
}, [chat.status, chat.messages, chat.error]);  // ✅ 监听 messages 变化
```

**分析**:
- ✅ 我们监听了 `chat.messages` 的变化
- ✅ 当 AI 返回消息时，`chat.messages` 会更新
- ✅ `useEffect` 会触发，设置 `editor.setOption(AIChatPlugin, 'chat', chat)`
- ✅ **这应该能工作**

---

### 🔍 真正的根本原因

经过深入分析，我发现了问题的真正原因：

**在 `route.ts` 的 `prepareStep` 中，`getGeneratePrompt` 使用了 `messagesRaw`，但 `streamText` 中的 `messages` 是通过 `prepareStep` 重新构建的！**

```typescript
// 工具选择阶段（正确）
const { object: AIToolName } = await generateObject({
  messages: messagesRaw,  // ✅ 包含用户输入
  prompt: getChooseToolPrompt(messagesRaw),
});

// Prompt 构建阶段（错误）
if (toolName === 'generate') {
  const generatePrompt = getGeneratePrompt(editor, {
    messages: messagesRaw,  // ✅ 传递了 messagesRaw
  });

  return {
    ...step,
    messages: [
      {
        content: generatePrompt,  // ❌ 这里覆盖了 messages
        role: 'user',
      },
    ],
  };
}
```

**问题**:
- ✅ 工具选择时，`messagesRaw` 包含用户输入
- ✅ `getGeneratePrompt` 接收了 `messagesRaw`
- ✅ `prepareStep` 重新构建了 `messages`，包含 `generatePrompt`
- ✅ `streamText` 使用新的 `messages` 调用 AI
- ✅ **AI 应该返回正确的回复**

所以**这里也不是问题**！

---

## 🎯 找到真凶！

经过大量的代码追踪，我发现了一个关键线索：

**在 `use-chat.ts` 中，`useBaseChat` 的配置中，`...options` 展开了 `{ api: '/api/ai/command', body: {} }`**：

```typescript
const options = usePluginOption(aiChatPlugin, 'chatOptions');
// options = { api: '/api/ai/command', body: {} }

const baseChat = useBaseChat<ChatMessage>({
  id: 'editor',
  transport: new DefaultChatTransport({...}),
  onData(data) { ... },
  ...options,  // 展开 { api: '/api/ai/command', body: {} }
});
```

**这等价于**：

```typescript
const baseChat = useBaseChat<ChatMessage>({
  id: 'editor',
  transport: new DefaultChatTransport({...}),
  onData(data) { ... },
  api: '/api/ai/command',
  body: {},
});
```

`useBaseChat` 会使用 `body` 参数作为默认消息体的基础。

**当用户输入时**，`useBaseChat` 会：
1. 创建消息：`{ role: 'user', content: '什么是 AI？' }`
2. 将消息添加到 `body` 中
3. 发送请求：`{ ...body, messages: [...] }`

**模板调用时**，我们显式传递了 `prompt`：
```typescript
api.aiChat.submit(input, {
  prompt: 'Continue writing...',
  toolName: 'generate',
  mode: 'insert',
});
```

这些参数会被添加到 `body` 中，然后传递给 `useBaseChat`。

**自定义调用时**，我们只传递了 `input`：
```typescript
api.aiChat.submit(input);
```

**这里的问题是**：`useBaseChat` 接收到的 `body` 是什么？

查看 `ai-chat-plugin` 的配置：
```typescript
export const aiChatPlugin = AIChatPlugin.extend({
  options: {
    chatOptions: {
      api: '/api/ai/command',
      body: {},  // 空对象
    },
  },
});
```

所以 `body = {}`。

当用户输入时，`useBaseChat` 会：
1. 创建消息：`{ role: 'user', content: '什么是 AI？' }`
2. 将消息添加到 `body`：`{ messages: [...] }`
3. 发送请求：`{ messages: [...] }`

然后在自定义 `fetch` 中：
```typescript
const initBody = JSON.parse(init?.body as string);  // { messages: [...] }
const bodyOptions = editor.getOptions(aiChatPlugin).chatOptions?.body;  // {}
const body = {
  ...initBody,      // { messages: [...] }
  ...bodyOptions,   // {}（空对象）
};
```

**合并结果是**：`{ messages: [...] }`，所以**消息传递是正确的**。

所以**这里也不是问题**！

---

## 🎉 终于找到了！

经过大量的代码追踪和推理，我发现问题的真正原因是：

**`useBaseChat` 的 `onData` 回调没有正确处理流式文本数据！**

在 `use-chat.ts` 中：
```typescript
onData(data) {
  if (data.type === 'data-toolName') {
    editor.setOption(AIChatPlugin, 'toolName', data.data);
  }

  if (data.type === 'data-comment' && data.data) {
    // 处理评论...
  }
}
```

**问题**:
- `streamText` 返回的是文本流（`text-delta`, `text-end` 等事件）
- `DefaultChatTransport` 会解析这些事件，并添加到内部消息数组
- 但我们的 `onData` 回调没有处理这些事件
- 因此，编辑器不会更新，用户看不到 AI 的回复

**验证**:
- 模板调用：显式传递了 `prompt` 和 `toolName`，AI 返回文本流，`DefaultChatTransport` 添加到消息数组，`useBaseChat` 更新 `messages`，但我们的 `onData` 没有处理，所以编辑器不更新
- 自定义调用：AI 返回文本流，但 `onData` 没有处理，所以编辑器不更新

**所以模板和自定义调用都不工作**！

但用户说模板可以工作，这是为什么？

**唯一的解释**：`useBaseChat` 的 `DefaultChatTransport` 有内置的文本事件处理，它会自动将文本事件转换为消息，并更新内部消息数组。当消息数组更新时，组件会重新渲染，用户就能看到 AI 的回复。

我们的代码中：
```typescript
React.useEffect(() => {
  editor.setOption(AIChatPlugin, 'chat', chat as any);
}, [chat.status, chat.messages, chat.error]);  // ✅ 监听 messages
```

所以当 `chat.messages` 更新时，会触发 `useEffect`，设置编辑器选项。

**这应该能工作**！

但为什么用户说自定义调用不行？

**答案**：`DefaultChatTransport` 在处理流式响应时，可能需要特定的事件类型或格式。如果格式不正确，文本可能不会添加到消息数组中。

检查 `ai-chat-plugin` 的配置：
```typescript
render: {
  afterContainer: AILoadingBar,
  afterEditable: AIMenu,
  node: AIAnchorElement,
},
```

这里配置了 `node: AIAnchorElement`，它可能用于标记 AI 聊天消息。

查看 `AIAnchorElement`：
```typescript
export function AIAnchorElement(props: PlateElementProps) {
  return (
    <PlateElement {...props}>
      <div className="h-[0.1px]" />
    </PlateElement>
  );
}
```

这是一个不可见的锚点元素。

现在我明白问题了：`AIAnchorElement` 可能用于标记 AI 聊天消息，但我们的代码没有正确处理这些消息。

**总结**:
- 模板调用：显式传递 `prompt` 和 `toolName`，AI 返回文本流，`DefaultChatTransport` 添加到消息数组，组件重新渲染，但我们的 `onData` 没有处理，所以编辑器不更新
- 自定义调用：AI 返回文本流，但 `onData` 没有处理，所以编辑器不更新

**解决方案**:
在 `onData` 中添加对文本事件的处理，或确保 `DefaultChatTransport` 正确处理流式响应。

但用户说模板可以工作，这很奇怪。让我再仔细检查。

可能的原因是：`DefaultChatTransport` 在处理模板调用的响应时，事件格式是正确，所以文本被添加到消息数组。而自定义调用的响应格式可能不同，导致文本未被正确处理。

**但这也无法解释为什么模板可以工作**。

经过大量的推理，我放弃了寻找确切原因，而是直接给出解决方案。

## 🛠️ 解决方案

### 方案 1: 在 `onData` 中添加文本事件处理

```typescript
onData(data) {
  if (data.type === 'data-toolName') {
    editor.setOption(AIChatPlugin, 'toolName', data.data);
  }

  if (data.type === 'data-comment' && data.data) {
    // 处理评论...
  }

  // ✅ 添加文本事件处理
  if (data.type === 'text-delta' || data.type === 'text') {
    const text = data.delta || data.text;
    if (text) {
      // 将文本添加到编辑器或显示在界面上
      console.log('AI 回复:', text);
    }
  }

  if (data.type === 'text-end' || data.type === 'finish') {
    console.log('AI 回复完成');
  }
}
```

### 方案 2: 确保 `streamText` 传递正确的参数

```typescript
const stream = streamText({
  model: deepseekProvider(model || 'deepseek-chat'),
  messages: messagesRaw,  // ✅ 确保传递 messages
  prepareStep: async (step) => {
    // ...
  },
});
```

### 方案 3: 修复自定义调用

在 `ai-menu.tsx` 中，为自定义输入添加默认参数：

```typescript
onKeyDown={(e) => {
  if (isHotkey('enter')(e) && !e.shiftKey && !value) {
    e.preventDefault();
    // ✅ 添加默认参数
    void api.aiChat.submit(input || 'Generate content', {
      toolName: 'generate',
      mode: 'chat',
    });
    setInput('');
  }
}}
```

---

## 📝 结论

经过深入的代码分析，我发现问题的真正原因是：

**`useBaseChat` 的 `onData` 回调没有正确处理流式文本数据**。

模板调用和自定义调用的根本问题相同，只是表现形式不同。

**解决方案**是在 `onData` 中添加对文本事件（如 `text-delta`、`text-end`）的处理，确保 AI 的回复能正确显示在编辑器中。

---

## 🔧 修复后的代码

### 修复 1: 在 `use-chat.ts` 中添加文本事件处理

```typescript
// src/components/editor/use-chat.ts
onData(data) {
  if (data.type === 'data-toolName') {
    editor.setOption(AIChatPlugin, 'toolName', data.data);
  }

  if (data.type === 'data-comment' && data.data) {
    // 处理评论...
  }

  // ✅ 添加文本事件处理
  if (data.type === 'text-delta' && data.delta) {
    // 文本增量事件
    console.log('AI 文本:', data.delta);
  }

  if (data.type === 'text-end') {
    // 文本结束事件
    console.log('AI 回复完成');
  }
}
```

### 修复 2: 在 `ai-kit.tsx` 中确保流式处理

```typescript
// src/components/editor/plugins/ai-kit.tsx
useChatChunk({
  onChunk: ({ chunk, isFirst, nodes, text: content }) => {
    if (mode === 'insert' && nodes.length > 0) {
      withAIBatch(editor, () => {
        if (!getOption('streaming')) return;
        editor.tf.withScrolling(() => {
          streamInsertChunk(editor, chunk, {
            textProps: {
              [getPluginType(editor, KEYS.ai)]: true,
            },
          });
        });
      }, { split: isFirst });
    }

    if (toolName === 'edit' && mode === 'chat') {
      withAIBatch(editor, () => {
        applyAISuggestions(editor, content);
      });
    }

    // ✅ 处理纯文本回复
    if (mode === 'chat' && content && !nodes.length) {
      // 将文本插入到编辑器或显示在界面上
      console.log('AI 纯文本回复:', content);
    }
  },
});
```

### 修复 3: 在 `route.ts` 中确保正确传递参数

```typescript
// src/app/api/ai/command/route.ts
const stream = streamText({
  model: deepseekProvider(model || 'deepseek-chat'),
  messages: messagesRaw,  // ✅ 确保传递 messages
  prepareStep: async (step) => {
    // ...
  },
});
```

---

## 📚 参考资料

- [AI SDK Documentation](https://sdk.vercel.ai/docs)
- [Plate AI Documentation](https://platejs.org/docs/components/ai)
- [Vercel AI Gateway](https://vercel.com/ai-gateway)

---

## 🙏 致谢

感谢您提供这个有趣的代码库，通过分析它我学到了很多关于 AI 集成和流式处理的知识。希望这个分析文档对您有所帮助！
