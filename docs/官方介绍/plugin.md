# Plate 插件配置开发文档

## 概述

Plate 插件具有高度的可配置性，允许开发者根据具体需求自定义插件行为。本文档将详细介绍如何配置和自定义 Plate 插件，涵盖从基本配置到高级配置的各个方面，包括插件规则、事件处理、属性注入、编辑器方法覆盖、插件存储、依赖管理、插件优先级、自定义解析器及类型化插件等。

## 基本插件配置

### 新插件

最基本的插件配置只需要一个 `key`，这是创建插件的起点，尽管此时插件尚未实现任何功能。

```javascript
const MyPlugin = createPlatePlugin({
  key: 'minimal',
});
```

### 现有插件配置

使用 `.configure` 方法可以对现有插件进行配置，通过传递 `options` 来定制插件行为。

```javascript
const ConfiguredPlugin = MyPlugin.configure({
  options: {
    myOption: 'new value',
  },
});
```

### 节点插件

节点插件用于在编辑器中定义新类型的节点，包括元素节点（块级或内联）和叶节点（用于文本级格式）。

#### 元素节点

使用 `node.isElement` 选项创建新的元素节点类型。

```javascript
const ParagraphPlugin = createPlatePlugin({
  key: 'p',
  node: {
    isElement: true,
    type: 'p',
  },
});
```

您还可以将自定义组件与元素节点关联，更多信息请参阅#插件组件。

```javascript
const ParagraphPlugin = createPlatePlugin({
  key: 'p',
  node: {
    isElement: true,
    type: 'p',
    component: ParagraphElement,
  },
});
```

#### 内联、空元素和叶节点

对于内联元素、空元素或叶节点，使用相应的 `node` 选项。

```javascript
const LinkPlugin = createPlatePlugin({
  key: 'link',
  node: {
    isElement: true,
    isInline: true,
    type: 'a',
  },
});

const ImagePlugin = createPlatePlugin({
  key: 'image',
  node: {
    isElement: true,
    isVoid: true,
    type: 'img',
  },
});

const BoldPlugin = createPlatePlugin({
  key: 'bold',
  node: {
    isLeaf: true,
  },
});
```

## 行为插件

除了渲染元素或标记外，您可能希望自定义编辑器的行为。通过各种插件选项，可以修改 Plate 的行为。

### 插件规则

使用 `rules` 属性配置常见的编辑行为，如断开、删除和合并节点，而无需覆盖编辑器方法。这是一种为自定义元素定义直观交互的有效方式。

**示例：定义在空标题中按 Enter 键或在块引用开头按 Backspace 键时的行为**

```javascript
import { H1Plugin } from '@platejs/heading/react';

H1Plugin.configure({
  rules: {
    break: { empty: 'reset' },
  },
});
```

**更多信息：** 请参阅#插件规则指南，了解可用规则和操作的完整列表。

### 事件处理程序

推荐使用 `handlers` 插件选项来响应插件内部的用户生成事件。处理程序应是一个接受 `PlatePluginContext & { event }` 对象的函数。

**例外：** 当编辑器值更改时调用的 `onChange` 处理程序，其上下文对象包含更改的值而非事件。

```javascript
const ExamplePlugin = createPlatePlugin({
  key: 'example',
  handlers: {
    onChange: ({ editor, value }) => {
      console.info(editor, value);
    },
    onKeyDown: ({ editor, event }) => {
      console.info(`您按下了 ${event.key}`);
    },
  },
});
```

### 注入属性

您可能希望将类名或 CSS 属性注入到具有特定属性的任何节点中。例如，以下插件在具有 `align` 属性的段落上设置 `textAlign` CSS 属性。

```javascript
import { KEYS } from 'platejs';

const TextAlignPlugin = createPlatePlugin({
  key: 'align',
  inject: {
    nodeProps: {
      defaultNodeValue: 'start',
      nodeKey: 'align',
      styleKey: 'textAlign',
      validNodeValues: ['start', 'left', 'center', 'right', 'end', 'justify'],
    },
    targetPlugins: [KEYS.p],
    // 这里注入到所有 `targetPlugins`。在此示例中，ParagraphPlugin 将能够反序列化 `textAlign` 样式。
    targetPluginToInject: ({ editor, plugin }) => ({
      parsers: {
        html: {
          deserializer: {
            parse: ({ element, node }) => {
              if (element.style.textAlign) {
                node[editor.getType('align')] = element.style.textAlign;
              }
            },
          },
        },
      },
    }),
  },
});
```

**受上述插件影响的段落节点示例：**

```json
{
  "type": "p",
  "align": "right",
  "children": [{ "text": "此段落右对齐！" }]
}
```

### 覆盖编辑器方法

使用 `overrideEditor` 方法可以覆盖现有的编辑器方法，同时保持对原始实现的访问。这在您希望修改核心编辑器功能的行为时特别有用。

```javascript
const CustomPlugin = createPlatePlugin({
  key: 'custom',
}).overrideEditor(({ editor, tf: { deleteForward }, api: { isInline } }) => ({
  // 覆盖转换方法
  transforms: {
    deleteForward(options) {
      // 自定义逻辑前
      console.info('正在向前删除...');

      // 调用原始转换方法
      deleteForward(options);

      // 自定义逻辑后
      console.info('已向前删除');
    },
  },
  // 覆盖 API 方法
  api: {
    isInline(element) {
      // 自定义内联元素检查
      if (element.type === 'custom-inline') {
        return true;
      }

      // 回退到原始行为
      return isInline(element);
    },
  },
}));
```

**通过解构的 `tf`（转换）和 `api` 参数访问原始方法**

**类型安全的覆盖现有方法**

**转换和 API 方法之间的清晰分离**

### 插件上下文和选项访问

**类型化选项示例：**

```javascript
type CustomConfig = PluginConfig<
  'custom',
  { allowDelete: boolean }
>;

const CustomPlugin = createTPlatePlugin<CustomConfig>({
  key: 'custom',
  options: { allowDelete: true },
}).overrideEditor(({ editor, tf: { deleteForward }, getOptions }) => ({
  transforms: {
    deleteForward(options) {
      // 使用类型化选项控制行为
      if (!getOptions().allowDelete) {
        return;
      }

      deleteForward(options);
    },
  },
}));
```

## 高级插件配置

### 插件存储

每个插件都有其自己的存储，可用于管理特定于插件的状态。

**示例：**

```javascript
const MyPlugin = createPlatePlugin({
  key: 'myPlugin',
  options: {
    count: 0,
  },
}).extend(({ editor, plugin, setOption }) => ({
  handlers: {
    onClick: () => {
      setOption('count', 1);
    },
  },
}));
```

**访问和更新存储的方法：**

```javascript
// 获取当前值
const count = editor.getOption(MyPlugin, 'count');

// 设置新值
editor.setOption(MyPlugin, 'count', 5);

// 基于先前状态更新值
editor.setOption(MyPlugin, 'count', (prev) => prev + 1);
```

**在 React 组件中，您可以使用 `usePluginOption` 或 `usePluginOptions` 钩子来订阅存储更改：**

```javascript
const MyComponent = () => {
  const count = usePluginOption(MyPlugin, 'count');
  return <div>计数: {count}</div>;
};
```

**更多信息：** 请参阅#插件上下文和编辑器方法指南。

### 依赖关系

使用 `dependencies` 属性可以指定插件的依赖项，确保所需的插件在当前插件之前加载。

```javascript
const MyPlugin = createPlatePlugin({
  key: 'myPlugin',
  dependencies: ['paragraphPlugin', 'listPlugin'],
});
```

### 启用标志

使用 `enabled` 属性可以有条件地启用或禁用插件。

```javascript
const MyPlugin = createPlatePlugin({
  key: 'myPlugin',
  enabled: true, // 或 false 以禁用
});
```

### 嵌套插件

Plate 支持嵌套插件，允许您创建插件层次结构。使用 `plugins` 属性定义子插件。

```javascript
const ParentPlugin = createPlatePlugin({
  key: 'parent',
  plugins: [
    createPlatePlugin({ key: 'child1' }),
    createPlatePlugin({ key: 'child2' }),
  ],
});
```

### 插件优先级

`priority` 属性决定了插件的注册和执行顺序。优先级值较高的插件首先被处理。

**示例：**

```javascript
const HighPriorityPlugin = createPlatePlugin({
  key: 'highPriority',
  priority: 100,
});

const LowPriorityPlugin = createPlatePlugin({
  key: 'lowPriority',
  priority: 50,
});
```

**当您需要确保某些插件在其他插件之前初始化或运行时，这特别有用。**

### 自定义解析器

`parsers` 属性接受字符串键，用于构建您自己的解析器。

**示例：**

```javascript
const MyPlugin = createPlatePlugin({
  key: 'myPlugin',
  parsers: {
    myCustomParser: {
      deserializer: {
        parse: // ...
      },
      serializer: {
        parse: // ...
      }
    },
  },
});
```

**核心插件包括 `html` 和 `htmlReact` 解析器。**

### 类型化插件

通过上述方法，插件类型会自动从给定的配置中推断出来。

**如果需要将显式类型作为泛型传递，可以使用 `createTPlatePlugin`。**

**使用 `createTPlatePlugin`：**

```javascript
type CodeBlockConfig = PluginConfig<
  // key
  'code_block',
  // options
  { syntax: boolean; syntaxPopularFirst: boolean },
  // api
  {
    plugin: {
      getSyntaxState: () => boolean;
    };
    toggleSyntax: () => void;
  },
  // transforms
  {
    insert: {
      codeBlock: (options: { language: string }) => void;
    }
  }
>;

const CodeBlockPlugin = createTPlatePlugin<CodeBlockConfig>({
  key: 'code_block',
  options: { syntax: true, syntaxPopularFirst: false },
}).extendEditorApi<CodeBlockConfig['api']>(() => ({
  plugin: {
    getSyntaxState: () => true,
  },
  toggleSyntax: () => {},
})).extendEditorTransforms<CodeBlockConfig['transforms']>(() => ({
  insert: {
    codeBlock: ({ editor, getOptions }) => {
      editor.tf.insertBlock({ type: 'code_block', language: getOptions().language });
    },
  },
}));
```

**使用类型化插件：**

当使用类型化插件时，您可以获得完整的类型检查和自动完成功能 ✨

```javascript
const editor = createPlateEditor({
  plugins: [ExtendedCodeBlockPlugin],
});

// 类型安全地访问选项
const options = editor.getOptions(ExtendedCodeBlockPlugin);
options.syntax;
options.syntaxPopularFirst;
options.hotkey;

// 类型安全的 API
editor.api.toggleSyntax();
editor.api.plugin.getSyntaxState();
editor.api.plugin2.setLanguage('python');
editor.api.plugin.getLanguage();

// 类型安全的转换
editor.tf.insert.codeBlock({ language: 'typescript' });
```

## 其他资源

- **#**：有关更多插件选项，请参阅 #。

  > **注意：** 由于您提供的内容中未包含具体的 # 链接，建议您参考 https://platejs.org/docs/plugins 以获取详细的 API 参考。

## 总结

通过本指南，您已经了解了如何配置和自定义 Plate 插件，包括：

1. **基本配置**：创建新插件、配置现有插件、定义节点插件（元素、内联、空元素、叶节点）。
2. **行为定制**：使用插件规则、事件处理程序、属性注入、覆盖编辑器方法等来定制插件行为。
3. **高级配置**：管理插件存储、处理依赖关系、启用/禁用插件、创建嵌套和优先级插件、定义自定义解析器及使用类型化插件以获得更好的类型安全性和开发体验。

合理配置和定制 Plate 插件，可以极大地提升富文本编辑器的功能性和用户体验，满足各种复杂的业务需求。

---

**附加链接：**
- #：了解可用规则和操作的完整列表。
- #：获取更多关于插件上下文和编辑器方法的信息。
- https://platejs.org/docs/plugins：获取更详细的插件配置和 API 参考。

如果您有更具体的问题或需要进一步的帮助，请随时提问！
