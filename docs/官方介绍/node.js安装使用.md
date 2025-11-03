# 在 Node.js 环境中使用 Plate 的完整指南

本文档介绍了如何在 **Node.js 环境**（如后端脚本、服务端数据处理、内容迁移、静态生成等）中安装、配置和使用 **Plate**，无需依赖浏览器或 React 前端。

> 🧠 **核心优势：** Plate 的核心是**纯 JavaScript / TypeScript 实现，不依赖 React 或 DOM**，因此可以安全地在 Node.js 中运行，用于处理富文本编辑器内容。

---

## 🧩 1. Node.js 环境下的关键限制

在使用 Plate 开发 Node.js 应用时，有以下**重要限制**必须遵守：

---

### ❗ 禁止从 `/react` 子路径导入任何 `platejs*` 包

| ❌ 不允许（仅限 React 使用） | ✅ 推荐（Node.js 可用） |
|----------------------------|-------------------------|
| `@platejs/basic-nodes/react` | `@platejs/basic-nodes` |
| `platejs/react` 中的任何内容（如 `createPlateEditor`） | `platejs` 中的 `createSlateEditor` |

> 📌 **原因：** `/react` 路径下的包依赖 React Hooks 和浏览器环境，在 Node.js 中不可用。

---

## 📦 2. 安装 Plate

在 Node.js 项目中，你只需安装 **Plate 的核心包** 和你需要的 **功能插件包**，例如用于处理标题、粗体、引用块等基础节点的插件。

### 安装命令（以 pnpm 为例）：

```bash
pnpm add platejs @platejs/basic-nodes
```

你也可以根据需求安装更多插件，例如：

- `@platejs/autoformat`
- `@platejs/markdown`
- `@platejs/basic-styles`
- `@platejs/html-serializer`
- `@platejs/md-serializer`

---

## ⚙️ 3. 创建编辑器实例（Node.js 方式）

在 Node.js 脚本中，使用 `createSlateEditor` 来初始化 Plate 编辑器实例，而不是 `createPlateEditor`（该 API 仅适用于 React）。

### 示例：基本编辑器初始化

文件：`scripts/process-content.ts`

```ts
import { createSlateEditor } from 'platejs';
import {
  BaseBoldPlugin,
  BaseItalicPlugin,
  BaseUnderlinePlugin,
  BaseH1Plugin,
  BaseH2Plugin,
  BaseH3Plugin,
  BaseBlockquotePlugin,
} from '@platejs/basic-nodes';

// 初始富文本内容
const initialValue = [
  {
    type: 'h3',
    children: [{ text: 'Document Title' }],
  },
  {
    type: 'blockquote',
    children: [{ text: 'This is a quote.' }],
  },
  {
    type: 'p',
    children: [
      { text: 'With some ' },
      { text: 'bold', bold: true },
      { text: ' text for emphasis!' },
    ],
  },
];

// 创建 Plate 编辑器实例
const editor = createSlateEditor({
  plugins: [
    BaseBoldPlugin,
    BaseItalicPlugin,
    BaseUnderlinePlugin,
    BaseH1Plugin,
    BaseH2Plugin,
    BaseH3Plugin,
    BaseBlockquotePlugin,
  ],
  value: initialValue,
});

// 查看编辑器内容结构
console.debug('Editor content:', editor.children);
```

### 说明：

- `createSlateEditor` 是**服务端 / Node.js 安全的 API**，不依赖 React 或浏览器。
- 它提供了与 React 版本几乎一致的 API，包括：
  - `editor.children`：编辑器的内容树
  - `editor.api`：查询工具方法
  - `editor.tf`：内容变换方法

---

## 🛠️ 4. 内容操作与转换（核心用法）

在 Node.js 中，使用 Plate 的主要目的是对富文本内容进行**编程式操作**，例如：

- 提取文本内容
- 修改节点类型（如 H1 → H2）
- 插入 / 删除节点
- 批量更新文档结构
- 数据校验与清洗

---

### 示例：内容处理与转换

文件：`scripts/transform-content.ts`

```ts
import { createSlateEditor } from 'platejs';
import {
  BaseBoldPlugin,
  BaseItalicPlugin,
  BaseH1Plugin,
  BaseH2Plugin,
  BaseH3Plugin,
  BaseBlockquotePlugin,
} from '@platejs/basic-nodes';

// 模拟输入的内容
const mySlateValue = [
  { type: 'h1', children: [{ text: 'Original Document Title' }] },
  { type: 'p', children: [{ text: 'Some paragraph content.' }] },
  {
    type: 'p',
    children: [
      { text: 'Text with ' },
      { text: 'bold', bold: true },
      { text: ' formatting.' },
    ],
  },
];

// 内容处理函数
async function processDocument(value: any[]) {
  const editor = createSlateEditor({
    plugins: [
      BaseBoldPlugin,
      BaseItalicPlugin,
      BaseH1Plugin,
      BaseH2Plugin,
      BaseH3Plugin,
      BaseBlockquotePlugin,
    ],
    value,
  });

  // 1. 提取纯文本内容
  const textContent = editor.api.string([]);
  console.debug('🔤 提取的文本内容:', textContent);

  // 2. 将所有 H1 标题转换为 H2
  editor.tf.setNodes(
    { type: 'h2' },
    { at: [], match: (n) => n.type === 'h1' }
  );

  // 3. 在文档末尾插入新段落
  editor.tf.insertNodes(
    [{ type: 'p', children: [{ text: '🆕 Added by Node.js script!' }] }],
    { at: [editor.children.length] }
  );

  // 返回处理结果
  return {
    textContent,
    transformedValue: editor.children,
  };
}

// 执行处理
processDocument(mySlateValue).then((result) => {
  console.debug('✅ 处理完成:', result);
});
```

### 你可以在服务端脚本中执行以下操作：

| 操作 | 方法 | 说明 |
|------|------|------|
| 提取文本 | `editor.api.string([])` | 获取全部纯文本内容 |
| 查找节点 | `editor.api.nodes({ at, match })` | 搜索特定节点 |
| 插入节点 | `editor.tf.insertNodes(nodes, opts)` | 添加新内容 |
| 删除节点 | `editor.tf.removeNodes(opts)` | 删除节点 |
| 更新节点 | `editor.tf.setNodes(props, opts)` | 修改节点属性，如将 H1 改为 H2 |
| 规范化 | `editor.tf.normalize({ force: true })` | 规整编辑器内容结构 |

---

## 🧰 5. 可用的核心 API

### 📦 editor.api —— 查询工具

| 方法 | 说明 |
|------|------|
| `editor.api.string([])` | 提取编辑器中的纯文本内容 |
| `editor.api.nodes({ at, match })` | 查找符合条件的节点，支持过滤和遍历 |

### 🛠️ editor.tf —— 内容变换

| 方法 | 说明 |
|------|------|
| `editor.tf.insertNodes(nodes, options)` | 插入新节点（如段落、标题） |
| `editor.tf.removeNodes(options)` | 删除节点 |
| `editor.tf.setNodes(props, options)` | 修改节点属性，如 `type: 'h1'` → `type: 'h2'` |
| `editor.tf.normalize({ force: true })` | 规范化文档结构，修复潜在问题 |

---

## 🎯 6. Node.js 中 Plate 的典型使用场景

在 Node.js 环境中，使用 Plate 可以帮助你实现以下功能：

---

### ✅ 1. 内容迁移与导入

- 将来自 CMS、数据库、Markdown 文件、HTML 或其他富文本格式的数据**转换为 Plate 格式**，便于后续处理或渲染。

---

### ✅ 2. 批量内容处理

- 对已有文档进行**批量更新**，如统一修改标题层级、清理格式、添加元信息等。

---

### ✅ 3. 数据校验与结构提取

- 验证富文本内容的结构是否符合规范（如必须包含标题、段落不能嵌套错误等）。
- 提取关键信息，如所有标题文本、引用块内容、加粗部分等。

---

### ✅ 4. 静态内容生成

- 结合 **MarkdownSerializer** 或 **HTMLSerializer**，将 Plate 内容转为 Markdown / HTML，用于生成静态页面、文档或导出文件。
- 可与 **PlateStatic**（如支持）结合，用于服务端静态内容渲染准备。

---

### ✅ 5. 与后端服务集成

- 在内容 API、CMS 后端、AI 内容处理 pipeline、文档生成服务等后端逻辑中，使用 Plate 处理和转换富文本数据。

---

## ✅ 总结

| 步骤 | 内容 |
|------|------|
| 1. 安装 Plate | 使用 `pnpm add platejs @platejs/basic-nodes` 安装核心包与基础节点插件 |
| 2. 创建编辑器 | 使用 `createSlateEditor`（来自 `platejs`，不是 `/react`）初始化编辑器实例 |
| 3. 操作内容 | 使用 `editor.api` 查询内容，使用 `editor.tf` 修改内容（插入、删除、更新、格式转换等） |
| 4. 典型用途 | 内容迁移、批量处理、数据校验、结构转换、静态生成、后端集成等 |
| 5. 注意事项 | 不要使用 `/react` 子路径下的任何包，也不要使用 `createPlateEditor` |

---

## 🚀 下一步

- 尝试将 Markdown 或 HTML 内容导入为 Plate 格式，再用 Node.js 处理
- 使用 `MarkdownPlugin` 或 `HTMLSerializer` 实现格式转换
- 构建一个内容处理 CLI 工具或微服务，自动化文档生成与更新

---

如你有具体需求，比如：

- “如何在 Node.js 中将 Markdown 转为 Plate 格式？”
- “如何批量将 H1 改为 H2 并导出为 JSON？”
- “如何提取所有加粗文本并生成摘要？”

欢迎继续提问，我可以为你提供针对性代码示例！
