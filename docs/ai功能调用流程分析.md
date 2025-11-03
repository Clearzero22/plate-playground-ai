  现在我已经收集了足够的信息来分析这个项目的 AI 功能调用流程。让我整理一下完整的信息。

● 基于代码分析，这个项目的 AI 功能调用流程如下：

  AI 功能调用流程详解

  1️⃣ 触发方式

  用户通过以下方式触发 AI 功能：
  - 快捷键: Ctrl+Space 或 Cmd+J 打开 AI 菜单
  - 在空行: 按空格键自动弹出 AI 助手菜单
  - 选中文本: 选中文本后菜单会显示编辑选项

  2️⃣ 前端调用链

  AIMenu (src/components/ui/ai-menu.tsx)
      ↓
  aiChatPlugin (src/components/editor/plugins/ai-kit.tsx)
      ↓
  useChat (src/components/editor/use-chat.ts)
      ↓
  useBaseChat (@ai-sdk/react)
      ↓
  fetch('/api/ai/command', { ... })

  3️⃣ API 路由处理

  📡 /api/ai/command (主聊天接口)

  // 流程：
  1. 接收请求 (editor 上下文、消息历史、工具类型)
  2. 创建 Slate 编辑器实例
  3. 自动判断用户意图：generate | edit | comment
  4. 根据工具类型选择不同的 prompt 模板
  5. 调用 AI Gateway
  6. 流式返回结果

  三种工作模式：
  - generate: 生成新内容（继续写作、总结、解释）
  - edit: 编辑现有文本（改进语法、调整语气、简化）
  - comment: 对文本添加评论和反馈

  📡 /api/ai/copilot (代码补全接口)

  // 用于实时文本续写
  1. 接收当前编辑器内容片段
  2. 生成下一个标点符号前的续写
  3. 返回灰色预览文本
  4. 用户按 Tab 接受或 Esc 拒绝

  4️⃣ Prompt 工程

  项目实现了复杂的 Prompt 模板系统 (prompts.ts):

  工具选择 Prompt

  // AI 自动判断用户意图
  - generate: 用户要求创建/生成内容
  - edit: 用户要求修改现有内容
  - comment: 用户要求提供反馈/评论

  生成 Prompt (getGeneratePrompt)

  - 获取编辑器 Markdown 内容 + 选中文本
  - 提供 8 种示例（总结、生成要点、标题、行动项等）
  - 保持 MDX 标签完整性

  编辑 Prompt (getEditPrompt)

  - 单块编辑：替换 <Selection> 标签内容
  - 多块编辑：替换整个选中区域
  - 提供 8 种示例（语法修复、语气调整、翻译等）

  评论 Prompt (getCommentPrompt)

  - 生成结构化评论对象
  - 包含：blockId、content、comment
  - 支持跨块评论

  5️⃣ 流式处理

  前端流式接收

  useChatChunk({
    onChunk: ({ chunk, isFirst, nodes }) => {
      if (mode === 'insert') {
        // 实时插入生成的节点
        streamInsertChunk(editor, chunk)
      }
      if (toolName === 'edit') {
        // 应用编辑建议
        applyAISuggestions(editor, content)
      }
    }
  })

  后端流式返回

  streamText({
    prepareStep: (step) => {
      // 根据工具类型调整 prompt
      if (toolName === 'edit') {
        return { ...step, messages: [editPrompt] }
      }
    }
  })

  6️⃣ 内容应用

  插入模式 (insert)

  - 在光标位置插入 AI 生成的内容
  - 实时流式显示（逐字出现效果）

  聊天模式 (chat)

  - 在侧边栏显示 AI 聊天界面
  - 支持对话式交互

  编辑模式 (edit)

  - 高亮显示选中的文本
  - AI 返回修改建议
  - 用户可接受/拒绝修改

  7️⃣ AI 菜单项

  根据不同场景显示不同选项：

  光标命令:
  - Continue writing (继续写作)
  - Summarize (总结)
  - Explain (解释)
  - Generate samples (生成示例)

  选中文本命令:
  - Improve writing (改进写作)
  - Fix spelling & grammar (修复拼写语法)
  - Make longer/shorter (延长/缩短)
  - Simplify language (简化语言)

  建议状态:
  - Accept (接受)
  - Discard (丢弃)
  - Insert below (插入下方)
  - Try again (重试)

  8️⃣ 依赖技术栈

  - @ai-sdk/react: AI SDK React 集成
  - @ai-sdk/gateway: Vercel AI Gateway 客户端
  - ai: Vercel AI 库 (流式处理)
  - platejs: 富文本编辑器核心
  - @platejs/ai: Plate AI 插件包

  完整调用时序

  用户触发 → AIMenu → aiChatPlugin → useChat → API 调用
                       ↓
  AI Gateway → 流式响应 → useChatChunk → 编辑器更新
                       ↓
  applyAISuggestions / streamInsertChunk → 渲染到编辑器

  这就是完整的 AI 功能调用流程！🚀
