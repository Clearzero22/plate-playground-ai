# Plate 的 MCP 服务器开发文档

## 概述

Plate 提供了一个官方的 Model Context Protocol (MCP) 服务器，使得 AI 工具能够理解并使用我们丰富的编辑器模板、插件配置、UI 组件和文档生态系统。本文将详细介绍如何将 MCP 与 Plate 一起使用，以及如何设置本地文档以最大化 AI 辅助开发的效益。

## 什么是 MCP？

Model Context Protocol (MCP) 是一种开放协议，它标准化了应用程序向大型语言模型 (LLMs) 提供上下文的方式。对于 Plate 来说，MCP 允许 AI 辅助的集成开发环境 (IDE) 直接访问数百个 Plate 资源，包括编辑器模板、插件、UI 组件和文档。

## 使用 MCP 与 Plate

启用 MCP 后，您的 AI 可以：

- 访问我们所有的编辑器模板、插件和 UI 组件。
- 访问我们的完整文档，包括指南和 API 参考。
- 使用正确的导入和配置生成代码。
- 帮助设置完整的编辑器实例或特定功能。
- 保持您的 Plate 配置和组件更新。

您可以尝试向您的 AI 提问，例如：

- "设置一个带有基本格式和表格支持的 Plate 编辑器"
- "帮助我理解 Plate AI 插件的工作原理"
- "将我的编辑器组件更新到最新版本"

## 如何运作

Plate 生态系统提供了一个结构化的信息集合，支持 MCP 的工具可以从统一注册表中读取这些信息，包括：

- 编辑器模板和插件配置
- UI 组件及其依赖项
- 文档文件和迁移指南
- API 参考和示例

这个全面的注册表确保了 AI 工具在代码生成和理解 Plate 功能方面拥有完整的上下文。

## 本地文档

对于使用 Plate 的团队来说，集成本地文档是充分发挥 MCP 优势的关键。我们建议按照本地文档指南进行设置，以便：

- 提供特定于版本的上下文，确保 AI 工具提供相关且准确的帮助。
- 通过结构化的本地设置，使文档成为代码库的一部分，简化更新和团队协作。
- 使文档成为代码库的一部分，简化更新、版本控制和团队协作。
- 通过结构良好的本地文档，使 AI 更有效地协助完成任务，例如生成代码、创建摘要或解释复杂的功能。

## 设置 MCP

根据您的 IDE，选择相应的配置：

### Cursor

将以下内容复制并粘贴到 `.cursor/mcp.json` 中：

```json
{
  "mcpServers": {
    "plate": {
      "description": "Plate editors, plugins, components and documentation",
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "shadcn@canary", "registry:mcp"],
      "env": {
        "REGISTRY_URL": "链接"
      }
    }
  }
}
```

### VS Code

将以下内容复制并粘贴到工作区中的 `.vscode/mcp.json`：

```json
{
  "servers": {
    "plate": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "shadcn@canary", "registry:mcp"],
      "env": {
        "REGISTRY_URL": "链接"
      }
    }
  },
  "inputs": []
}
```

## 最佳实践

- **本地文档**：设置本地文档，为 AI 工具提供特定于版本的上下文，确保更准确的帮助，特别是对于大型项目。
- **AI 辅助开发**：让 AI 处理编辑器设置、插件集成和组件添加。
- **手动回退**：需要时使用 shadcn CLI 进行手动添加（例如，使用小型模型或过时的文档）。
- **保持更新**：保持您的 Plate 组件和本地文档同步。定期查看我们的更新日志或向您的 AI 询问更新。

通过遵循这些指南和最佳实践，您可以充分利用 Plate 和 MCP 的强大功能，提升您的开发效率和代码质量。
