# UI 组件参考文档

本文档详细介绍了项目中 `src/components/ui/` 目录下所有 UI 组件的功能、用途和使用方法。

## 概述

`src/components/ui/` 目录包含了基于 Plate.js 富文本编辑器的完整 UI 组件库，总共包含 100+ 个组件文件。这些组件可以按功能分为以下几个主要类别：

- **基础 UI 组件** - 通用界面元素
- **编辑器核心组件** - Plate.js 编辑器相关
- **内容节点组件** - 各种内容类型的渲染组件
- **工具栏组件** - 编辑器工具栏相关
- **功能特性组件** - 特殊功能（AI、评论、媒体等）

## 1. 基础 UI 组件

### 1.1 Button - 按钮组件
**文件**: `button.tsx`
**用途**: 通用按钮组件，支持多种样式和尺寸

**特性**:
- 基于 Radix UI 的 Slot 组件
- 支持多种变体：default、destructive、outline、secondary、ghost、link
- 多种尺寸：default、sm、lg、icon、icon-sm、icon-lg
- 完全可访问性支持
- 深色模式兼容

```typescript
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>,
  VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}
```

**使用示例**:
```tsx
<Button variant="default" size="sm">
  点击我
</Button>

<Button variant="outline" asChild>
  <Link href="/docs">文档</Link>
</Button>
```

### 1.2 输入类组件

#### Input - 输入框
**文件**: `input.tsx`
**用途**: 文本输入框组件

#### Checkbox - 复选框
**文件**: `checkbox.tsx`
**用途**: 复选框选择组件

### 1.3 弹出层组件

#### Dialog - 对话框
**文件**: `dialog.tsx`
**用途**: 模态对话框组件

#### AlertDialog - 警告对话框
**文件**: `alert-dialog.tsx`
**用途**: 确认类警告对话框

#### Popover - 弹出框
**文件**: `popover.tsx`
**用途**: 非模态弹出框组件

#### Tooltip - 工具提示
**文件**: `tooltip.tsx`
**用途**: 鼠标悬停提示组件

### 1.4 下拉菜单组件

#### DropdownMenu - 下拉菜单
**文件**: `dropdown-menu.tsx`
**用途**: 通用下拉菜单，支持多级菜单

**子组件**:
- `DropdownMenuTrigger` - 触发器
- `DropdownMenuContent` - 内容容器
- `DropdownMenuItem` - 菜单项
- `DropdownMenuSeparator` - 分隔线
- `DropdownMenuLabel` - 标签
- `DropdownMenuRadioGroup` - 单选组

### 1.5 其他基础组件

#### Avatar - 头像
**文件**: `avatar.tsx`
**用途**: 用户头像显示组件

#### Separator - 分隔线
**文件**: `separator.tsx`
**用途**: 内容分隔线组件

#### Calendar - 日历
**文件**: `calendar.tsx`
**用途**: 日期选择日历组件

## 2. 编辑器核心组件

### 2.1 Editor - 编辑器主体
**文件**: `editor.tsx`
**用途**: 富文本编辑器的核心容器组件

**特性**:
- 基于 Plate.js 的编辑器容器
- 支持多种变体：default、comment、demo、select
- 完整的选择区域和焦点样式
- 响应式设计

```typescript
interface EditorProps extends PlateContentProps,
  VariantProps<typeof editorContainerVariants> {
  variant?: 'default' | 'comment' | 'demo' | 'select';
}
```

### 2.2 EditorStatic - 静态编辑器
**文件**: `editor-static.tsx`
**用途**: 只读模式的编辑器视图

### 2.3 Toolbar - 工具栏
**文件**: `toolbar.tsx`
**用途**: 编辑器工具栏容器组件

**特性**:
- 基于 Radix UI Toolbar
- 支持嵌套下拉菜单
- 工具提示集成
- 灵活的布局系统

## 3. 内容节点组件

### 3.1 文本类节点

#### ParagraphElement - 段落
**文件**: `paragraph-node.tsx`
**用途**: 段落文本渲染

```typescript
export function ParagraphElement(props: PlateElementProps) {
  return (
    <PlateElement {...props} className={cn('m-0 px-0 py-1')}>
      {props.children}
    </PlateElement>
  );
}
```

#### HeadingElement - 标题
**文件**: `heading-node.tsx`
**用途**: 各级标题渲染（H1-H6）

#### BlockquoteElement - 引用块
**文件**: `blockquote-node.tsx`
**用途**: 引用内容渲染

#### HrElement - 分隔线
**文件**: `hr-node.tsx`
**用途**: 水平分隔线

### 3.2 代码类节点

#### CodeElement - 行内代码
**文件**: `code-node.tsx`
**用途**: 行内代码片段

#### CodeBlockElement - 代码块
**文件**: `code-block-node.tsx`
**用途**: 多行代码块，支持语法高亮

### 3.3 列表类节点

#### ListElement - 列表容器
**文件**: `list-node.tsx`
**用途**: 有序/无序列表容器

#### ListItemElement - 列表项
**文件**: 未直接显示，通常在 ListElement 中实现

### 3.4 表格类节点

#### TableElement - 表格
**文件**: `table-node.tsx`
**用途**: 表格渲染

### 3.5 媒体类节点

#### MediaImageElement - 图片
**文件**: `media-image-node.tsx`
**用途**: 图片内容渲染

#### MediaVideoElement - 视频
**文件**: `media-video-node.tsx`
**用途**: 视频内容渲染

#### MediaAudioElement - 音频
**文件**: `media-audio-node.tsx`
**用途**: 音频内容渲染

#### MediaFileElement - 文件
**文件**: `media-file-node.tsx`
**用途**: 文件附件渲染

#### MediaEmbedElement - 嵌入内容
**文件**: `media-embed-node.tsx`
**用途**: 外部内容嵌入（如 YouTube、Twitter）

#### MediaPlaceholderElement - 媒体占位符
**文件**: `media-placeholder-node.tsx`
**用途**: 媒体上传占位符

### 3.6 交互类节点

#### ToggleElement - 切换项
**文件**: `toggle-node.tsx`
**用途**: 可切换的复选框项

#### DateElement - 日期
**文件**: `date-node.tsx`
**用途**: 日期选择器

#### LinkElement - 链接
**文件**: `link-node.tsx`
**用途**: 超链接渲染

#### MentionElement - 提及
**文件**: `mention-node.tsx`
**用途**: @提及功能

#### EquationElement - 公式
**文件**: `equation-node.tsx`
**用途**: 数学公式渲染

#### CalloutElement - 提示框
**文件**: `callout-node.tsx`
**用途**: 提示和警告框

#### TocElement - 目录
**文件**: `toc-node.tsx`
**用途**: 自动生成目录

#### EmojiElement - 表情
**文件**: `emoji-node.tsx`
**用途**: 表情符号渲染

#### KbdElement - 键盘按键
**文件**: `kbd-node.tsx`
**用途**: 键盘按键样式

#### HighlightElement - 高亮
**文件**: `highlight-node.tsx`
**用途**: 文本高亮

### 3.7 讨论类节点

#### CommentElement - 评论
**文件**: `comment-node.tsx`
**用途**: 行内评论功能

#### BlockDiscussionElement - 块讨论
**文件**: `block-discussion.tsx`
**用途**: 整个内容块的讨论

#### SuggestionElement - 建议
**文件**: `suggestion-node.tsx`
**用途**: 编辑建议功能

### 3.8 静态版本组件

所有 `*-static.tsx` 文件都是对应组件的静态版本，用于只读渲染：

- `paragraph-node-static.tsx`
- `heading-node-static.tsx`
- `blockquote-node-static.tsx`
- `code-node-static.tsx`
- `code-block-node-static.tsx`
- `table-node-static.tsx`
- `media-image-node-static.tsx`
- `media-video-node-static.tsx`
- `media-audio-node-static.tsx`
- `media-file-node-static.tsx`
- `date-node-static.tsx`
- `link-node-static.tsx`
- `mention-node-static.tsx`
- `equation-node-static.tsx`
- `callout-node-static.tsx`
- `toc-node-static.tsx`
- `toggle-node-static.tsx`
- `comment-node-static.tsx`
- `suggestion-node-static.tsx`
- `kbd-node-static.tsx`
- `highlight-node-static.tsx`
- `hr-node-static.tsx`

## 4. 工具栏组件

### 4.1 主工具栏组件

#### FixedToolbar - 固定工具栏
**文件**: `fixed-toolbar.tsx`
**用途**: 顶部固定的工具栏

#### FixedToolbarButtons - 固定工具栏按钮
**文件**: `fixed-toolbar-buttons.tsx`
**用途**: 固定工具栏中的所有按钮集合

#### FloatingToolbar - 浮动工具栏
**文件**: `floating-toolbar.tsx`
**用途**: 跟随选区的浮动工具栏

#### FloatingToolbarButtons - 浮动工具栏按钮
**文件**: `floating-toolbar-buttons.tsx`
**用途**: 浮动工具栏中的按钮集合

### 4.2 功能按钮组件

#### AIToolbarButton - AI 按钮
**文件**: `ai-toolbar-button.tsx`
**用途**: AI 功能触发按钮

#### ThemeToggle - 主题切换
**文件**: `theme-toggle.tsx`
**用途**: 明暗主题切换按钮

#### FontSelector - 字体选择器
**文件**: `font-selector.tsx`
**用途**: 字体选择下拉菜单

#### ModeToolbarButton - 模式切换
**文件**: `mode-toolbar-button.tsx`
**用途**: 编辑模式切换（编辑/查看/建议）

#### HistoryToolbarButton - 历史记录
**文件**: `history-toolbar-button.tsx`
**用途**: 撤销/重做按钮

#### ExportToolbarButton - 导出
**文件**: `export-toolbar-button.tsx`
**用途**: 内容导出功能

#### ImportToolbarButton - 导入
**文件**: `import-toolbar-button.tsx`
**用途**: 内容导入功能

#### MoreToolbarButton - 更多选项
**文件**: `more-toolbar-button.tsx`
**用途**: 更多功能菜单

### 4.3 格式化按钮组件

#### MarkToolbarButton - 文本标记
**文件**: `mark-toolbar-button.tsx`
**用途**: 粗体、斜体、下划线等文本格式

#### FontSizeToolbarButton - 字体大小
**文件**: `font-size-toolbar-button.tsx`
**用途**: 字体大小调整

#### FontColorToolbarButton - 字体颜色
**文件**: `font-color-toolbar-button.tsx`
**用途**: 文字颜色和背景色

#### AlignToolbarButton - 对齐
**文件**: `align-toolbar-button.tsx`
**用途**: 文本对齐方式

#### ListToolbarButton - 列表
**文件**: `list-toolbar-button.tsx`
**用途**: 有序/无序/任务列表

#### IndentToolbarButton - 缩进
**文件**: `indent-toolbar-button.tsx`
**用途**: 文本缩进控制

#### LineHeightToolbarButton - 行高
**文件**: `line-height-toolbar-button.tsx`
**用途**: 行高调整

#### TableToolbarButton - 表格
**文件**: `table-toolbar-button.tsx`
**用途**: 表格插入和编辑

#### LinkToolbarButton - 链接
**文件**: `link-toolbar-button.tsx`
**用途**: 链接插入和编辑

#### MediaToolbarButton - 媒体
**文件**: `media-toolbar-button.tsx`
**用途**: 媒体文件插入

#### CommentToolbarButton - 评论
**文件**: `comment-toolbar-button.tsx`
**用途**: 评论功能

#### ToggleToolbarButton - 切换
**文件**: `toggle-toolbar-button.tsx`
**用途**: 切换项插入

#### TurnIntoToolbarButton - 转换
**文件**: `turn-into-toolbar-button.tsx`
**用途**: 内容类型转换

#### InsertToolbarButton - 插入
**文件**: `insert-toolbar-button.tsx`
**用途**: 内容插入菜单

#### EmojiToolbarButton - 表情
**文件**: `emoji-toolbar-button.tsx`
**用途**: 表情符号插入

#### EquationToolbarButton - 公式
**文件**: `equation-toolbar-button.tsx`
**用途**: 数学公式插入

#### SuggestionToolbarButton - 建议
**文件**: `suggestion-toolbar-button.tsx`
**用途**: 建议模式切换

### 4.4 链接相关组件

#### LinkToolbar - 链接工具栏
**文件**: `link-toolbar.tsx`
**用途**: 链接编辑专用工具栏

### 4.5 媒体相关组件

#### MediaToolbar - 媒体工具栏
**文件**: `media-toolbar.tsx`
**用途**: 媒体编辑专用工具栏

#### MediaPreviewDialog - 媒体预览
**文件**: `media-preview-dialog.tsx`
**用途**: 媒体文件预览对话框

#### MediaUploadToast - 上传提示
**文件**: `media-upload-toast.tsx`
**用途**: 媒体上传进度提示

## 5. 功能特性组件

### 5.1 AI 相关组件

#### AIChatEditor - AI 聊天编辑器
**文件**: `ai-chat-editor.tsx`
**用途**: AI 聊天界面编辑器

#### AIMenu - AI 菜单
**文件**: `ai-menu.tsx`
**用途**: AI 功能菜单

#### AINode - AI 节点
**文件**: `ai-node.tsx`
**用途**: AI 生成内容节点

### 5.2 块操作组件

#### BlockContextMenu - 块上下文菜单
**文件**: `block-context-menu.tsx`
**用途**: 右键块操作菜单

#### BlockDraggable - 可拖拽块
**文件**: `block-draggable.tsx`
**用途**: 块拖拽功能

#### BlockList - 块列表
**文件**: `block-list.tsx`
**用途**: 块列表显示

#### BlockListStatic - 静态块列表
**文件**: `block-list-static.tsx`
**用途**: 只读块列表

#### BlockSelection - 块选择
**文件**: `block-selection.tsx`
**用途**: 块选择功能

#### BlockSuggestion - 块建议
**文件**: `block-suggestion.tsx`
**用途**: 块级编辑建议

### 5.3 输入辅助组件

#### GhostText - 幽灵文本
**文件**: `ghost-text.tsx`
**用途**: 自动补全提示文本

#### InlineCombobox - 行内组合框
**文件**: `inline-combobox.tsx`
**用途**: 行内自动完成输入

#### Command - 命令
**文件**: `command.tsx`
**用途**: 命令面板

#### SlashNode - 斜杠命令
**文件**: `slash-node.tsx`
**用途**: 斜杠命令菜单

#### SuggestionNode - 建议节点
**文件**: `suggestion-node.tsx`
**用途**: 输入建议节点

### 5.4 交互增强组件

#### CursorOverlay - 光标覆盖
**文件**: `cursor-overlay.tsx`
**用途**: 多用户光标显示

#### ResizeHandle - 调整手柄
**文件**: `resize-handle.tsx`
**用途**: 可调整大小的手柄

## 6. 自定义组件

### 6.1 FontWrapper - 字体包装器
**文件**: `font-wrapper.tsx`
**用途**: 动态字体切换的包装组件

### 6.2 FontSelector - 字体选择器
**文件**: `font-selector.tsx`
**用途**: 字体选择下拉菜单

### 6.3 ThemeToggle - 主题切换
**文件**: `theme-toggle.tsx`
**用途**: 明暗主题切换组件

## 7. 工具和图标组件

### 7.1 TableIcons - 表格图标
**文件**: `table-icons.tsx`
**用途**: 表格操作相关图标集合

## 组件设计模式

### 1. 命名规范

- **节点组件**: `{NodeType}Element` / `{NodeType}-node.tsx`
- **静态版本**: `{NodeType}ElementStatic` / `{NodeType}-node-static.tsx`
- **工具栏按钮**: `{Function}ToolbarButton` / `{function}-toolbar-button.tsx`
- **基础组件**: PascalCase，如 `Button`, `Dialog`, `Tooltip`

### 2. 组件结构

```typescript
// 标准节点组件结构
export function {ComponentName}Element(props: PlateElementProps) {
  return (
    <PlateElement {...props} className={cn('default-styles')}>
      {props.children}
    </PlateElement>
  );
}

// 工具栏按钮结构
export function {ComponentName}ToolbarButton(
  props: React.ComponentProps<typeof ToolbarButton>
) {
  // 实现逻辑
  return <ToolbarButton {...props} />;
}
```

### 3. 样式系统

- 使用 **Tailwind CSS** 进行样式管理
- **CVA (Class Variance Authority)** 用于变体管理
- **cn()** 工具函数用于类名合并
- **CSS 变量** 用于主题和动态样式

### 4. 类型安全

所有组件都使用 TypeScript，提供：
- 完整的 Props 类型定义
- 继承自基础组件的类型
- VariantProps 支持（来自 CVA）
- 严格的类型检查

## 性能优化

### 1. 懒加载
```typescript
// 大型组件使用懒加载
const HeavyComponent = React.lazy(() => import('./heavy-component'));
```

### 2. 记忆化
```typescript
// 使用 React.memo 优化重渲染
export const OptimizedComponent = React.memo(Component);
```

### 3. 条件渲染
```typescript
// 静态版本用于只读场景
const Component = isStatic ? StaticComponent : EditableComponent;
```

## 扩展指南

### 1. 添加新的节点组件

1. 创建 `{node-name}-node.tsx`
2. 实现编辑器版本
3. 创建静态版本 `{node-name}-node-static.tsx`
4. 添加对应的工具栏按钮
5. 在编辑器配置中注册

### 2. 添加工具栏按钮

1. 创建 `{function}-toolbar-button.tsx`
2. 实现按钮逻辑
3. 添加到相应的工具栏组件中
4. 更新图标和提示文本

### 3. 添加基础 UI 组件

1. 基于 Radix UI 或其他无头组件库
2. 使用 CVA 管理变体
3. 确保可访问性支持
4. 添加完整的 TypeScript 类型

## 相关资源

- [Plate.js 文档](https://platejs.org/docs)
- [Radix UI 文档](https://www.radix-ui.com/)
- [Tailwind CSS 文档](https://tailwindcss.com/)
- [CVA 文档](https://cva.style/docs)
- [React 文档](https://react.dev/)
- [TypeScript React 文档](https://react-typescript-cheatsheet.netlify.app/)
