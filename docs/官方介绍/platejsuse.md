<pot>
Plate UI 安装与使用文档

1. 简介

Plate 是一个基于 Slate.js 和 React 构建的富文本编辑器框架，提供了强大的插件系统和高度的可定制性。Plate UI 是 Plate 的组件层，提供了一系列预构建的 UI 组件和样式，帮助开发者快速构建功能丰富的编辑器界面。

本文档将指导你如何在项目中安装和配置 Plate UI，以及如何使用它来构建你的富文本编辑器。

2. 安装方式

Plate UI 提供了两种主要的安装方式：

1. CLI 安装（推荐）：使用 Plate 提供的定制化 shadcn CLI 工具，快速安装核心依赖和基础样式。
2. 手动安装：手动安装 Plate 核心包和所需的插件，适合需要更精细控制的项目。

3. CLI 安装（推荐）

3.1 安装 Plate UI 核心

使用 Plate 提供的 shadcn CLI 工具，可以快速安装 Plate UI 的核心依赖和基础样式。

安装命令：

pnpm dlx shadcn@latest add https://platejs.org/r/plate-ui


⚠️ 注意：

- 这里的 shadcn@latest 是 Plate 生态提供的定制化 CLI 工具，不是 https://shadcn.ui（Tailwind 组件库）。

- 如果你没有使用 Next.js，请确保参考 https://platejs.org 获取针对你的框架的安装指南。

作用：

• 安装 Plate 的基础样式包（plate-ui），包括 CSS 变量和主题配置。

• 自动安装所需的 npm 包到你的项目 node_modules 中，并更新 package.json。

• 为后续使用 Plate 的编辑器组件（如工具栏、按钮、菜单等）提供样式基础。

3.2 安装完成后检查

安装完成后，检查以下内容：

1. package.json
   • 确保安装了 platejs 或相关的 @udecode/plate-* 包。

   • 你应该会看到类似 @udecode/plate-core 或 plate-ui 的依赖项。

2. node_modules/
   • Plate 的核心包和样式依赖应该已经被安装到 node_modules/ 目录中。

3. CSS 变量
   • Plate UI 默认会提供一些全局 CSS 变量，比如 --brand，你可以在项目的样式文件（如 globals.css 或 tailwind.config.js）中引用它们：
     :root {
       --brand: oklch(0.623 0.214 259.815);
     }

     .dark {
       --brand: oklch(0.707 0.165 254.624);
     }


4. 手动安装

如果你不想使用 CLI 工具，也可以手动安装 Plate 和相关插件。

4.1 安装 Plate 核心

运行以下命令安装 Plate 核心包：
pnpm add platejs


4.2 安装插件

Plate 的功能是通过插件实现的。你需要为每个功能（如工具栏、AI、拖放等）安装对应的插件包。例如：

• 安装 AI 相关插件：
  pnpm add @platejs/ai


• 安装工具栏插件：
  pnpm add @platejs/toolbar


📌 提示：手动安装时，请参考每个插件的官方文档，确保安装了所有必需的依赖项。

4.3 配置 CSS 变量

在全局样式文件（如 globals.css 或 tailwind.config.js）中添加 Plate UI 的 CSS 变量：
:root {
  --brand: oklch(0.623 0.214 259.815);
}

.dark {
  --brand: oklch(0.707 0.165 254.624);
}


5. 使用 Plate UI

安装完成后，你可以开始使用 Plate UI 提供的组件和功能来构建你的富文本编辑器。

5.1 基本编辑器示例

以下是一个使用 Plate UI 构建的基本编辑器示例：

文件：components/editor.tsx

import { Plate } from 'platejs/react';
import { PlateEditor } from '@/registry/blocks/editor-basic/components/editor/plate-editor';

export function MyEditor() {
  const editor = usePlateEditor({
    plugins: BasicNodesKit, // 基础节点插件
    value: [
      {
        type: 'h1',
        children: [{ text: '欢迎使用 Plate 编辑器！' }],
      },
      {
        type: 'p',
        children: [{ text: '这是一个基于 Plate 和 React 的富文本编辑器。' }],
      },
    ],
  });

  return (
    <Plate editor={editor}>
      <div className="border p-4 h-[400px]">
        <EditorContent />
      </div>
    </Plate>
  );
}


5.2 添加工具栏

你可以使用 Plate UI 提供的工具栏组件（如 FixedToolbar 和 MarkToolbarButton）来为编辑器添加交互式工具栏。

安装工具栏组件：

pnpm dlx shadcn@latest add https://platejs.org/r/fixed-toolbar https://platejs.org/r/mark-toolbar-button


使用工具栏：

import { Plate } from 'platejs/react';
import { FixedToolbar } from '@/components/ui/fixed-toolbar';
import { MarkToolbarButton } from '@/components/ui/mark-toolbar-button';

export function MyEditorWithToolbar() {
  const editor = usePlateEditor({ /* 插件和配置 */ });

  return (
    <Plate editor={editor}>
      <FixedToolbar>
        <MarkToolbarButton nodeType="bold" tooltip="粗体">B</MarkToolbarButton>
        <MarkToolbarButton nodeType="italic" tooltip="斜体">I</MarkToolbarButton>
      </FixedToolbar>
      <div className="border p-4 h-[400px]">
        <EditorContent />
      </div>
    </Plate>
  );
}


6. Plate UI 资源类型

Plate UI 提供了多种类型的资源，每种资源都有特定的用途：

资源类型 说明 示例命令

样式包 提供基础样式和 CSS 变量，比如 plate-ui pnpm dlx shadcn@latest add https://platejs.org/r/plate-ui

功能套件 提供完整功能（如 AI、拖放等）的预配置包，包括插件、UI 和样式 pnpm dlx shadcn@latest add https://platejs.org/r/ai-kit

UI 组件 提供具体的 UI 组件（如工具栏按钮、菜单、块包装器等） pnpm dlx shadcn@latest add https://platejs.org/r/fixed-toolbar

编辑器模板 提供预配置的编辑器设置，适合快速开始 pnpm dlx shadcn@latest add https://platejs.org/r/editor

API 路由 提供服务器端功能（如 AI API、文件上传等） pnpm dlx shadcn@latest add https://platejs.org/r/ai-api

7. 常见问题

7.1 安装的文件会出现在哪里？

• npm 包：安装到项目的 node_modules/ 目录，并在 package.json 中记录。

• 样式/CSS 变量：可能需要手动添加到你的全局样式文件（如 globals.css 或 tailwind.config.js）。

• 组件：不会自动创建 components/ui/ 目录，而是通过导入 Plate 提供的组件（如 <PlateToolbar>）使用。

7.2 为什么没有生成 components/ui/ 文件夹？

• Plate 的 CLI 工具（shadcn@latest）不会生成 components/ui/ 文件夹，这是 https://shadcn.ui 的约定。

• Plate 的组件通常通过 npm 包提供（如 @udecode/plate-toolbar），你需要手动导入并使用它们。

8. 下一步

• 探索更多 Plate UI 提供的功能套件和组件，比如：

  • https://platejs.org/r/ai-kit

  • https://platejs.org/r/dnd-kit

  • https://platejs.org/r/fixed-toolbar

• 查看 https://platejs.org 获取更详细的使用指南和插件列表。

• 根据你的需求，安装更多功能模块，比如 AI 编辑、表格、列表、媒体嵌入等。

9. 总结

步骤 操作

1. 安装 Plate UI 使用 pnpm dlx shadcn@latest add https://platejs.org/r/plate-ui 安装基础样式和依赖。

2. 安装功能插件 根据需求安装功能套件（如 AI、拖放）或单独的 UI 组件。

3. 构建编辑器 使用 Plate 提供的 React 组件和插件构建你的富文本编辑器。

4. 自定义 UI 导入并使用 Plate 提供的 UI 组件（如工具栏、按钮）或自定义你的组件。

通过 Plate UI，你可以快速构建一个功能强大且高度可定制的富文本编辑器！ 🚀
