# 使用功能套件快速设置编辑器

## 概述

功能套件（Feature Kits）是预组装的插件和 UI 组件包，旨在帮助开发者快速配置和设置富文本编辑器。通过使用功能套件，您可以节省时间并减少配置复杂性，因为它们已经包含了常用的插件和 UI 组件。

## 什么是功能套件？

功能套件是预先配置的插件集合，旨在提供特定的编辑器功能。例如，`BasicBlocksKit` 包含用于段落、标题、块引用和水平线的插件，以及相应的 UI 组件。

### 使用套件的好处

- **快速设置**：通过一次导入即可添加多个功能。
- **最佳实践**：套件使用合理的默认值和配置。
- **包括 UI**：大多数套件都包括 Plate UI 组件。
- **简单的依赖关系**：套件自动处理插件依赖关系。

## 套件使用与手动使用

插件文档通常会展示两种方法：

### 套件使用

- **推荐给大多数用户**：使用预配置的套件，简化编辑器功能的添加。
- **示例**：使用 `BasicBlocksKit` 可以一次性添加段落、标题、块引用和水平线及其 UI 组件。

### 手动使用

- **适用于需要自定义选项、不同 UI 组件或仅需要套件中特定插件的情况**。
- **示例**：当您需要自定义插件选项或使用不同的 UI 组件时，可以选择手动安装和配置每个插件。

## 查找可用的套件

在插件文档中查找“套件使用”部分，这些部分会指示应使用哪个套件，并包含套件的源代码。

### 示例：BasicBlocksKit

`BasicBlocksKit` 包括以下插件和组件：

- `ParagraphPlugin` 与 `ParagraphElement`
- `H1Plugin` 与 `H1Element`
- `H2Plugin` 与 `H2Element`
- `H3Plugin` 与 `H3Element`
- `BlockquotePlugin` 与 `BlockquoteElement`
- `HorizontalRulePlugin` 与 `HrElement`

### 使用示例

```javascript
import { createPlateEditor } from 'platejs/react';
import { BasicBlocksKit } from '@/components/editor/plugins/basic-blocks-kit';

const editor = createPlateEditor({
  plugins: [
    // ...其他插件,
    ...BasicBlocksKit,
  ],
});
```

这将添加所有块元素及其 UI 组件。

## 何时使用手动设置

在以下情况下，您可能需要使用手动设置：

- **自定义选项**：当套件的默认值无法满足您的需求时。
- **自定义 UI**：当您不使用 Plate UI 组件时。
- **最小设置**：当您只需要套件中的一个或两个插件时。
- **学习目的**：当您想了解插件如何协同工作时。

通过理解功能套件的使用方法和适用场景，您可以更高效地配置和扩展您的富文本编辑器，满足项目的特定需求。
