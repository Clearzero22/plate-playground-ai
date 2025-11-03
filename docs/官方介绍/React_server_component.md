在 React Server Components (RSC) 中使用 Plate 的完整指南

本文档介绍了如何在 React Server Components（RSC） 环境中安装、配置和使用 Plate，以支持诸如静态内容生成、服务端数据处理、文档序列化等任务。

🧠 核心要点： Plate 的核心库是 服务端安全的，你可以在没有浏览器、没有 React Hooks 的环境下（比如 API 路由、Server Components、Node.js 脚本）使用它来处理富文本内容。

🧩 1. RSC 的关键限制

在使用 Plate 开发 React Server Components (RSC) 时，有以下重要限制必须遵守：

❗ 禁止从 /react 子路径导入任何 platejs\* 包

❌ 不允许（客户端专用） ✅ 推荐（服务端可用）

@platejs/basic-nodes/react @platejs/basic-nodes

platejs/react 中的任何内容（如 createPlateEditor） platejs 中的 createSlateEditor

任何包含 /react 的导入路径 始终使用基础包导入路径

📌 原因： /react 子路径下的包依赖 React Hooks 和浏览器 DOM 环境，在 RSC 或服务端代码中不可用。

📦 2. 安装 Plate

在 RSC 环境中，你只需要安装 Plate 的核心包 和你需要的 功能插件包，例如基础节点、自动格式化、Markdown 支持等。

安装命令（以 pnpm 为例）：

pnpm add platejs @platejs/basic-nodes


你也可以根据需要安装更多插件，例如：
pnpm add @platejs/autoformat @platejs/basic-styles @platejs/markdown


⚙️ 3. 创建编辑器实例（服务端方式）

在 RSC 环境中，不能使用 createPlateEditor（来自 platejs/react），而是应该使用：
import { createSlateEditor } from 'platejs';


✅ createSlateEditor 不依赖 React，不使用 Hooks，可以在 Node.js、API 路由、Server Components 中安全使用。

示例：在 API 路由中创建 Plate 编辑器（RSC 场景）

文件：app/api/generate-doc/route.ts
import { createSlateEditor } from 'platejs';
import { AutoformatPlugin } from '@platejs/autoformat';
import { BaseTextAlignPlugin } from '@platejs/basic-styles';
import {
  BaseBoldPlugin,
  BaseCodePlugin,
  BaseItalicPlugin,
  BaseBlockquotePlugin,
  BaseH1Plugin,
  BaseH2Plugin,
  BaseH3Plugin,
} from '@platejs/basic-nodes';
import { MarkdownPlugin, remarkMdx } from '@platejs/markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';

// 初始内容示例
const initialValue = [
  { type: 'h1', children: [{ text: 'Server-Generated Document' }] },
  { type: 'p', children: [{ text: '此内容由服务器处理生成。' }] },
  { type: 'blockquote', children: [{ text: '这是一个引用块。' }] },
  { type: 'p', children: [{ text: '这是一段粗体文字。', bold: true }] },
];

// 创建 Plate 编辑器实例（服务端安全）
const editor = createSlateEditor({
  plugins: [
    // 块级元素插件
    BaseH1Plugin,
    BaseH2Plugin,
    BaseH3Plugin,
    BaseBlockquotePlugin,
    BaseTextAlignPlugin,

    // 标记（格式）插件
    BaseBoldPlugin,
    BaseItalicPlugin,
    BaseCodePlugin,

    // 功能插件
    AutoformatPlugin,
    MarkdownPlugin.configure({
      options: {
        remarkPlugins: [remarkMath, remarkGfm, remarkMdx],
      },
    }),
  ],
  value: initialValue, // 设置初始内容
});

// 示例：获取纯文本内容
const textContent = editor.api.string([]);
console.log('📄 文本内容:', textContent);

// 示例：序列化为 Markdown
const markdown = editor.api.markdown.serialize();
console.log('📝 Markdown 输出:', markdown);

// 你现在可以使用 editor.children、editor.api、editor.tf 等
// 进行内容查询、转换、序列化等操作


🛠️ 4. 主要功能与服务端用途

✅ editor.api —— 查询与提取

提供一系列工具函数，用于查询编辑器状态和提取内容，例如：

方法 说明

editor.api.string([]) 提取编辑器中的纯文本内容

editor.api.nodes({ at, match }) 查找匹配的节点

editor.api.markdown.serialize() 将编辑器内容序列化为 Markdown 格式

editor.api.html.serialize() （如有配置）序列化为 HTML

📌 这些方法不依赖 React，非常适合服务端使用。

✅ editor.tf —— 内容变换与操作

提供一系列变换函数（Transform Functions），用于修改编辑器内容，例如：

方法 说明

editor.tf.insertNodes(nodes, opts) 插入新节点

editor.tf.removeNodes(opts) 删除节点

editor.tf.setNodes(props, opts) 更新节点属性

editor.tf.normalize({ force: true }) 规范化编辑器状态

editor.tf.toggleMark(props) 切换格式标记（如粗体/非粗体）

📌 这些方法允许你在服务端对富文本内容进行编程式修改、批量更新、结构校验等操作。

🎯 5. RSC 中 Plate 的典型使用场景

在 React Server Components 环境下，使用 Plate 可以帮助你实现以下功能：

✅ 1. 服务端内容生成

• 根据数据库内容、用户输入、模板等，在服务端生成富文本文档结构。

• 使用 createSlateEditor 构造初始内容，再序列化为 Markdown / HTML / JSON。

✅ 2. 数据转换与处理

• 将用户提交的富文本内容进行格式标准化、内容校验、结构优化。

• 批量更新文档中的节点属性，如统一调整标题层级、格式化引用块等。

✅ 3. 静态内容渲染准备

• 结合 MarkdownSerialization、HTMLSerialization 或 PlateStatic，为静态站点生成（SSG）准备内容。

• 你可导出为 .md、.html 或直接渲染为 React 组件（在 CSR 中）。

✅ 4. 与后端服务集成

• 在服务端 API 中处理富文本数据，比如：

  • 提取文本用于搜索引擎索引

  • 转换为 PDF / Word 等格式

  • 与 CMS、数据库、AI 服务对接

🧪 6. 进一步探索

如果你想进一步在 RSC 或服务端环境中使用 Plate，可以查看以下内容：

• 📘 https://docs.platejs.org/examples/server-side：展示如何在 API 路由或 Server Component 中运行 Plate。

• 🧩 MarkdownSerialization：将编辑器内容转为 Markdown 格式，便于存储或展示。

• 🧩 HTMLSerialization：将内容转为 HTML，适合直接渲染或导出。

• 🧩 PlateStatic：用于生成静态富文本内容，常用于 SSG 场景。

✅ 总结

步骤 内容

1. 了解 RSC 限制 不要使用 /react 子路径下的 Plate 包，如 platejs/react 或 @platejs/basic-nodes/react

2. 安装核心包 使用 pnpm add platejs @platejs/basic-nodes 安装所需插件

3. 创建编辑器 使用 createSlateEditor（来自 platejs，非 /react）初始化编辑器实例

4. 使用 editor.api 查询内容，如提取文本、序列化为 Markdown / HTML

5. 使用 editor.tf 编程式修改内容，如插入节点、设置格式、删除内容

6. 应用场景 服务端内容生成、批量处理、静态导出、数据校验、与后端集成等

🚀 你可以立即开始：

• 在 Next.js 的 Server Component 或 API 路由 中使用 Plate 处理内容。

• 在独立的 Node.js 脚本中批量处理富文本数据。

• 为你的 CMS、博客、文档系统构建服务端富文本处理管道。

如你有具体的使用场景（如“我想在 Next.js API 路由中生成 Markdown”或“我需要从数据库加载内容并转换为 HTML”），欢迎继续提问，我可以为你提供更具体的代码示例！
