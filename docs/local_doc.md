我无法读取《https://platejs.org/r/》、《http://localhost:3000/docs/plate》文件的内容。其他文件已阅读并为你总结如下：
# Plate 文档本地设置指南

## 概述

本指南旨在帮助开发者了解如何在本地设置 Plate 的文档，以便进行版本控制和利用 AI 增强开发。通过本地托管文档，您可以确保团队使用的文档与项目中的 Plate 版本一致，并且可以利用 AI 工具更好地理解和辅助代码库。

## 为什么要在本地托管文档？

- **版本锁定**：确保文档与项目的 Plate 版本同步，避免因新版本的功能或 API 引起的混淆。
- **AI 就绪开发**：AI 工具可以直接访问特定版本的文档，支持准确的代码生成和上下文帮助。
- **自定义和控制**：根据项目需求修改文档的外观和结构。
- **易于更新**：像对待代码一样对待文档，便于审查、更新和版本控制。
- **快速访问**：可靠且快速地访问文档。
- **中央枢纽**：将 Plate 文档与其他库的文档集中存放在一处。

## 设置指南

### 选项 1：文档应用

#### 创建 Fumadocs 应用程序

1. 使用以下命令创建一个基于 Fumadocs 的文档站点：

   ```bash
   pnpm create fumadocs-app
   ```

2. 在设置过程中：
   - 名称：输入 `docs`
   - 选择您的首选选项（默认值效果很好）

3. 向导将创建一个包含所有必要文件的 `docs` 目录。导航到该目录：

   ```bash
   cd docs
   ```

#### 创建 `components.json`

在 `docs` 目录中创建一个 `components.json` 文件。您可以选择以下两种方式之一：

##### 选项 A：命令行

```bash
echo '{
  "$schema": "链接4",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "app/global.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}' > components.json
```

##### 选项 B：复制和粘贴

在 `docs` 目录中创建一个名为 `components.json` 的新文件，并粘贴以下内容：

```json
{
  "$schema": "链接4",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "app/global.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
```

#### 添加 Plate 文档

获取 Plate 文档文件和必要的 MDX 组件：

```bash
pnpm dlx shadcn@latest add 链接1
```

#### 版本特定的文档

如果需要特定版本的文档，请按照以下步骤操作：

1. 转到 GitHub 上 Plate 的公共注册表。
2. 使用标签切换器选择您的 Plate 版本。
3. 复制版本化的 URL（例如 v48）。
4. 将 shadcn 命令中的 `https://platejs.org/r/` 替换为此 URL。

#### 运行 Fumadocs 应用程序

启动开发服务器：

```bash
pnpm run dev
```

您的文档站点将位于：

- Plate 文档：http://localhost:3000/docs/plate

#### 自定义

使用 Fumadocs 功能增强您的文档。

### 选项 2：仅 MDX 文件

如果您只需要文档文件而不设置完整的站点，可以将它们直接添加到现有项目中：

```bash
npx shadcn@latest add 链接2
```

这将：

- 在您的项目中安装 MDX 文档文件（通常在 `docs/` 或类似目录中）。
- 完全跳过 Fumadocs 设置。
- 提供原始 MDX 文件供您根据需要使用。

#### 使用案例

- 直接在代码库中引用文档。
- 与现有的文档设置集成。
- 为 AI 工具提供文档以获得更好的上下文。

## 高级集成

### MCP 集成

通过将 Plate 服务器添加到 `.cursor/mcp.json`（或等效项），使 AI 工具能够处理本地文档。

```json
{
  "mcpServers": {
    "plate": {
      "description": "Plate editors, plugins, components and documentation",
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "shadcn@canary", "registry:mcp"],
      "env": {
        "REGISTRY_URL": "链接3"
      }
    }
  }
}
```

您的 AI 工具可以：

- 访问文档上下文以获得更好的代码帮助。
- 帮助管理和更新文档。
- 使用正确的导入和配置生成代码。
- 协助编辑器设置和功能集成。

## 集中多个文档

您的 `content/docs/` 目录可以托管多个库的文档。复制 Plate 的过程以添加其他内部或外部工具的文档：

```
content/
└── docs/
    ├── plate/         # Plate 文档
    │   └── ...
    ├── other-library/ # 另一个库的文档
    │   └── ...
    └── index.mdx      # 所有文档的主页
```

这会为您的项目堆栈创建一个统一的、受版本控制的知识库。

---

通过以上步骤，您可以成功地在本地设置 Plate 的文档，并充分利用其功能和优势。
