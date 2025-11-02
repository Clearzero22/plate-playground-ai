# 字体自定义指南

本文档记录了如何修改项目中的字体设置，包括全局字体和编辑器字体的自定义方法。

## 概述

本项目使用 Next.js 的字体系统结合 Tailwind CSS 来管理字体。字体配置主要涉及以下几个文件：

- `src/app/layout.tsx` - 字体导入和配置
- `src/app/globals.css` - CSS 字体变量定义
- `src/app/fonts/` - 本地字体文件存储

## 修改步骤

### 1. 选择字体类型

#### 使用 Google Fonts（推荐）

以 Merriweather 衬线字体为例：

```typescript
// src/app/layout.tsx
import { Merriweather } from 'next/font/google';

const merriweather = Merriweather({
  subsets: ['latin'],           // 字符子集
  variable: '--font-merriweather', // CSS 变量名
  weight: ['300', '400', '700', '900'], // 支持的字重
  style: 'normal',              // 字体样式
  display: 'swap',             // 字体加载策略
});
```

#### 使用本地字体文件

```typescript
// src/app/layout.tsx
import localFont from 'next/font/local';

const customFont = localFont({
  src: './fonts/CustomFont.woff', // 字体文件路径
  variable: '--font-custom',      // CSS 变量名
  weight: '100 900',             // 字重范围
  style: 'normal',               // 字体样式
});
```

### 2. 注册字体变量

将字体变量添加到 body 标签的 className 中：

```typescript
// src/app/layout.tsx
<body
  className={`${geistSans.variable} ${geistMono.variable} ${merriweather.variable} antialiased`}
>
```

### 3. 修改 CSS 字体变量

在 `src/app/globals.css` 中更新字体变量：

```css
/* src/app/globals.css */
@theme inline {
  --font-sans:
    'var(--font-merriweather)', 'Merriweather', 'Georgia', 'ui-serif', 
    '-apple-system', 'BlinkMacSystemFont', 'Segoe UI Variable Display', 
    'Segoe UI', 'Apple Color Emoji', 'Arial', 'sans-serif', 
    'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji';
}
```

## 推荐字体

### 衬线字体（Serif）

1. **Merriweather** - Google Fonts，专为屏幕阅读设计，编辑器表现出色
2. **Source Serif Pro** - Adobe 开源，清晰易读，专业感强
3. **Lora** - Google Fonts，优雅舒适，适合长时间阅读
4. **Georgia** - 系统内置，经典稳定，无需额外加载
5. **PT Serif** - Google 字体，平衡性好，中英混排优秀

### 无衬线字体（Sans-serif）

1. **Inter** - 现代 UI 字体，数字化界面专用
2. **Roboto** - Google 设计，系统性强
3. **SF Pro** - Apple 设计，macOS 系统字体
4. **Segoe UI** - Microsoft 设计，Windows 系统字体

### 等宽字体（Monospace）

1. **JetBrains Mono** - 专为编程设计，字符清晰
2. **Fira Code** - 支持连字符，代码编辑器友好
3. **SF Mono** - Apple 开发，终端专用
4. **Cascadia Code** - Microsoft 开发，VS Code 默认字体

## 字体加载优化

### 1. 选择合适的子集

```typescript
const font = Merriweather({
  subsets: ['latin'],           // 英文字符
  // subsets: ['latin', 'cyrillic'], // 英文 + 西里尔文
  // subsets: ['latin-ext'],       // 扩展拉丁字符
});
```

### 2. 优化字重选择

```typescript
const font = Merriweather({
  weight: ['400', '700'],       // 只加载必要的字重
  // weight: '400',              // 单一字重（最优性能）
});
```

### 3. 设置显示策略

```typescript
const font = Merriweather({
  display: 'swap',              // 字体加载时显示备用字体
  // display: 'optional',        // 可选加载
  // display: 'fallback',        // 降级显示
});
```

## 中文字体支持

### 添加中文字体

```typescript
import { Noto_Serif_SC } from 'next/font/google';

const notoSerifSC = Noto_Serif_SC({
  subsets: ['latin', 'chinese-simplified'],
  weight: ['400', '700'],
  variable: '--font-noto-serif-sc',
});
```

### 字体回退链

```css
--font-sans:
  'var(--font-merriweather)', 'Merriweather', 
  'var(--font-noto-serif-sc)', 'Noto Serif SC',
  'Georgia', 'SimSun', '宋体', 'serif';
```

## 调试技巧

### 1. 检查字体加载

在浏览器开发者工具中查看：

```css
/* 检查字体是否正确加载 */
font-family: var(--font-sans);
```

### 2. 验证字体文件

```javascript
// 在控制台检查字体变量
getComputedStyle(document.body).getPropertyValue('--font-sans');
```

### 3. 网络面板查看字体请求

在 Network 标签中过滤 `.woff2` 文件，确认字体文件正确加载。

## 常见问题

### Q: 字体没有生效？
A: 检查以下几点：
1. 字体变量名是否正确
2. CSS 变量是否在 `globals.css` 中定义
3. body 标签是否包含了字体变量

### Q: 字体加载慢？
A: 优化策略：
1. 减少字重数量
2. 使用 `display: 'swap'`
3. 选择合适的子集
4. 考虑使用本地字体

### Q: 中文字体太大？
A: 解决方案：
1. 按需加载中文字符子集
2. 使用字体分割技术
3. 考虑混合字体策略（英文用一种字体，中文用另一种）

## 动态字体切换功能

项目已实现动态字体切换功能，用户可以在编辑器中实时切换不同的字体。

### 功能特性

1. **实时切换** - 无需刷新页面即可切换字体
2. **本地存储** - 字体偏好会自动保存到 localStorage
3. **多种选择** - 提供多种预设字体选项
4. **预览功能** - 在选择时可以看到字体预览效果

### 可用字体

| 字体名称 | 类型 | 特点 | 适用场景 |
|---------|------|------|---------|
| Merriweather | 衬线 | 现代衬线，屏幕阅读优化 | 长文本阅读、文档编辑 |
| Inter | 无衬线 | 现代 UI 字体，数字化界面 | UI 界面、短文本 |
| Georgia | 衬线 | 经典衬线，系统内置 | 传统文档、正式文本 |
| System | 系统 | 系统默认字体 | 保持系统一致性 |

### 组件架构

```
src/
├── components/ui/
│   ├── font-selector.tsx      # 字体选择下拉组件
│   └── font-wrapper.tsx       # 字体应用包装器
├── hooks/
│   └── use-font.ts           # 字体状态管理 Hook
└── app/
    ├── layout.tsx            # 字体 Provider 配置
    └── globals.css           # 字体 CSS 变量定义
```

### 技术实现

#### 1. 字体状态管理

```typescript
// use-font.ts
export function useFont() {
  const context = useContext(FontContext);
  return { font, setFont }; // 提供字体状态和设置函数
}
```

#### 2. 字体选择器组件

```typescript
// font-selector.tsx
export function FontSelector({ value, onChange }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button>
          <TypeIcon />
          <span>{currentFont?.label}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {/* 字体选项列表 */}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

#### 3. CSS 字体切换

```css
/* globals.css */
.font-merriweather {
  --font-sans: var(--font-merriweather), 'Merriweather', ...;
}
.font-inter {
  --font-sans: var(--font-inter), 'Inter', ...;
}
```

### 添加新字体

要添加新的字体选项，需要以下步骤：

1. **导入字体** 在 `layout.tsx` 中添加字体导入
2. **更新字体选项** 在 `font-selector.tsx` 中添加新选项
3. **添加 CSS 类** 在 `globals.css` 中定义对应的字体类
4. **更新类型定义** 在 `font-selector.tsx` 中更新 `FontFamily` 类型

### 自定义字体配置

```typescript
// 添加自定义字体示例
const customFont = localFont({
  src: './fonts/MyCustomFont.woff2',
  variable: '--font-custom',
  weight: '400 700',
  display: 'swap',
});
```

## 相关资源

- [Next.js 字体优化文档](https://nextjs.org/docs/app/building-your-application/optimizing/fonts)
- [Google Fonts](https://fonts.google.com/)
- [Tailwind CSS 字体系统](https://tailwindcss.com/docs/font-family)
- [Web 字体加载最佳实践](https://web.dev/font-best-practices/)
- [React Context API](https://react.dev/reference/react/createContext)