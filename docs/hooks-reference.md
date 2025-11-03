# Hooks 参考文档

本文档详细介绍了项目中 `src/hooks/` 目录下所有自定义 React Hooks 的功能、使用方法和最佳实践。

## 概述

`src/hooks/` 目录包含了项目中所有可复用的自定义 React Hooks，用于处理常见的业务逻辑和状态管理需求。这些 Hooks 遵循 React Hooks 最佳实践，提供类型安全的接口，并在整个项目中被多个组件复用。

## Hooks 列表

### 1. useFont - 字体管理 Hook

**文件**: `use-font.tsx`
**用途**: 管理字体切换状态和持久化存储

```typescript
interface FontContextType {
  font: FontFamily;
  setFont: (font: FontFamily) => void;
}

export function useFont(): FontContextType
```

**功能特性**:
- 提供字体状态管理（Merriweather、Inter、Georgia、System）
- 自动保存用户偏好到 localStorage
- 支持跨组件状态共享
- TypeScript 类型安全

**使用示例**:
```typescript
import { useFont } from '@/hooks/use-font';

function FontControls() {
  const { font, setFont } = useFont();
  
  return (
    <select value={font} onChange={(e) => setFont(e.target.value)}>
      <option value="merriweather">Merriweather</option>
      <option value="inter">Inter</option>
    </select>
  );
}
```

**相关组件**:
- `FontSelector` - 字体选择器组件
- `FontWrapper` - 字体应用包装器
- `FixedToolbarButtons` - 工具栏按钮集成

### 2. useDebounce - 防抖 Hook

**文件**: `use-debounce.ts`
**用途**: 防抖处理，延迟执行函数

```typescript
function useDebounce<T>(value: T, delay?: number): T
```

**功能特性**:
- 通用防抖实现，支持任意类型值
- 可配置延迟时间（默认 500ms）
- 自动清理定时器，防止内存泄漏
- TypeScript 泛型支持

**使用示例**:
```typescript
import { useDebounce } from '@/hooks/use-debounce';

function SearchComponent() {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  
  useEffect(() => {
    // 只在防抖后的值变化时执行搜索
    if (debouncedSearchTerm) {
      performSearch(debouncedSearchTerm);
    }
  }, [debouncedSearchTerm]);
  
  return (
    <input 
      value={searchTerm} 
      onChange={(e) => setSearchTerm(e.target.value)}
      placeholder="搜索..."
    />
  );
}
```

**典型应用场景**:
- 搜索输入框
- 自动保存
- API 请求节流
- 表单验证

### 3. useIsTouchDevice - 触摸设备检测 Hook

**文件**: `use-is-touch-device.ts`
**用途**: 检测当前设备是否支持触摸操作

```typescript
function useIsTouchDevice(): boolean
```

**功能特性**:
- 实时检测触摸设备支持
- 响应窗口大小变化
- 兼容多种触摸检测方式
- 自动清理事件监听器

**检测逻辑**:
```typescript
'ontouchstart' in window ||
navigator.maxTouchPoints > 0 ||
navigator.maxTouchPoints > 0
```

**使用示例**:
```typescript
import { useIsTouchDevice } from '@/hooks/use-is-touch-device';

function InteractiveComponent() {
  const isTouchDevice = useIsTouchDevice();
  
  return (
    <div>
      {isTouchDevice ? (
        <button>触摸按钮</button>
      ) : (
        <button title="鼠标悬停提示">鼠标按钮</button>
      )}
    </div>
  );
}
```

**典型应用场景**:
- 触摸/鼠标交互优化
- 移动端适配
- 手势识别
- UI 响应式布局

### 4. useMounted - 挂载状态 Hook

**文件**: `use-mounted.ts`
**用途**: 检测组件是否已在客户端挂载

```typescript
function useMounted(): boolean
```

**功能特性**:
- 解决 SSR（服务端渲染）水合问题
- 避免服务端和客户端渲染不一致
- 简单轻量的实现

**使用示例**:
```typescript
import { useMounted } from '@/hooks/use-mounted';

function ClientOnlyComponent() {
  const mounted = useMounted();
  
  if (!mounted) {
    return <div>加载中...</div>; // 服务端占位符
  }
  
  return <div>客户端内容</div>;
}

// 用于需要浏览器 API 的组件
function WindowSizeComponent() {
  const mounted = useMounted();
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  
  useEffect(() => {
    if (mounted) {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    }
  }, [mounted]);
  
  return (
    <div>
      窗口大小: {windowSize.width} x {windowSize.height}
    </div>
  );
}
```

**典型应用场景**:
- 仅客户端运行的代码
- 浏览器 API 调用
- 本地存储访问
- 窗口/文档操作

### 5. useUploadFile - 文件上传 Hook

**文件**: `use-upload-file.ts`
**用途**: 处理文件上传功能，支持进度跟踪和错误处理

```typescript
interface UseUploadFileProps {
  onUploadComplete?: (file: UploadedFile) => void;
  onUploadError?: (error: unknown) => void;
  headers?: Record<string, string>;
  onUploadBegin?: () => void;
  onUploadProgress?: ({ progress: number }) => void;
  skipPolling?: boolean;
}

function useUploadFile(props?: UseUploadFileProps): {
  isUploading: boolean;
  progress: number;
  uploadedFile?: UploadedFile;
  uploadFile: (file: File) => Promise<UploadedFile>;
  uploadingFile?: File;
}
```

**功能特性**:
- 集成 UploadThing 文件上传服务
- 实时上传进度跟踪
- 错误处理和用户反馈
- 支持模拟上传（开发/未登录用户）
- TypeScript 类型安全
- Toast 通知集成

**使用示例**:
```typescript
import { useUploadFile } from '@/hooks/use-upload-file';

function FileUploader() {
  const { isUploading, progress, uploadedFile, uploadFile } = useUploadFile({
    onUploadComplete: (file) => {
      console.log('上传完成:', file);
    },
    onUploadError: (error) => {
      console.error('上传失败:', error);
    }
  });
  
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      await uploadFile(file);
    }
  };
  
  return (
    <div>
      <input 
        type="file" 
        onChange={handleFileChange}
        disabled={isUploading}
      />
      
      {isUploading && (
        <div>上传进度: {progress}%</div>
      )}
      
      {uploadedFile && (
        <div>
          <p>上传成功: {uploadedFile.name}</p>
          <img src={uploadedFile.url} alt={uploadedFile.name} />
        </div>
      )}
    </div>
  );
}
```

**相关类型**:
```typescript
export type UploadedFile<T = unknown> = ClientUploadedFileData<T>;
```

**典型应用场景**:
- 图片上传
- 文档上传
- 媒体文件处理
- 用户头像上传

## 最佳实践

### 1. Hook 设计原则

**单一职责**: 每个 Hook 只负责一个特定的功能领域
```typescript
// ✅ 好的做法
const debouncedValue = useDebounce(value, 300);
const isTouch = useIsTouchDevice();

// ❌ 避免的做法
const { debouncedValue, isTouch } = useMultiFunction(value, 300);
```

**类型安全**: 为所有 Hook 提供完整的 TypeScript 类型定义
```typescript
interface UseMyHookProps<T> {
  value: T;
  callback: (result: T) => void;
}

function useMyHook<T>({ value, callback }: UseMyHookProps<T>): T {
  // 实现
}
```

**依赖管理**: 正确使用 useEffect 依赖数组
```typescript
useEffect(() => {
  // 副作用逻辑
  return () => {
    // 清理逻辑
  };
}, [dependency1, dependency2]); // 明确声明依赖
```

### 2. 性能优化

**避免不必要的重渲染**:
```typescript
// ✅ 使用 useMemo 缓存计算结果
const expensiveValue = useMemo(() => {
  return computeExpensiveValue(data);
}, [data]);

// ✅ 使用 useCallback 缓存函数
const handleClick = useCallback(() => {
  onItemClick(item);
}, [item, onItemClick]);
```

**防抖处理**:
```typescript
const debouncedSearchTerm = useDebounce(searchTerm, 300);
```

### 3. 错误处理

**错误边界**:
```typescript
function useMyHook() {
  const [error, setError] = useState<Error | null>(null);
  
  const doSomething = async () => {
    try {
      await riskyOperation();
    } catch (err) {
      setError(err as Error);
    }
  };
  
  return { error, doSomething };
}
```

## Hook 开发指南

### 1. 创建新的 Hook

**命名规范**: 
- 以 `use` 开头
- 使用 camelCase
- 描述性命名

```typescript
// ✅ 好的命名
useLocalStorage
useApiData
useDebouncedValue

// ❌ 避免的命名
localstorage
getApiData
debounce
```

**文件结构**:
```typescript
// hooks/use-my-hook.ts
import * as React from 'react';

export interface UseMyHookProps {
  // 属性定义
}

export function useMyHook(props: UseMyHookProps) {
  // Hook 实现
  
  return {
    // 返回值
  };
}
```

### 2. 测试策略

**单元测试**:
```typescript
import { renderHook, act } from '@testing-library/react';
import { useMyHook } from './use-my-hook';

describe('useMyHook', () => {
  it('should initialize with default values', () => {
    const { result } = renderHook(() => useMyHook({}));
    
    expect(result.current.value).toBe(defaultValue);
  });
  
  it('should handle user interactions', () => {
    const { result } = renderHook(() => useMyHook({}));
    
    act(() => {
      result.current.updateValue('new value');
    });
    
    expect(result.current.value).toBe('new value');
  });
});
```

### 3. 文档规范

每个 Hook 都应该包含：
- 功能描述
- 参数说明
- 返回值说明
- 使用示例
- 典型应用场景

## 相关资源

- [React Hooks 官方文档](https://react.dev/reference/react)
- [自定义 Hook 最佳实践](https://react.dev/learn/reusing-logic-with-custom-hooks)
- [TypeScript React Hooks 类型指南](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/hooks)
- [React Hook 测试策略](https://kentcdodds.com/blog/how-to-test-custom-react-hooks)
- [性能优化最佳实践](https://react.dev/reference/react/useMemo)
- [错误处理模式](https://kentcdodds.com/blog/use-react-error-boundaries-to-handle-react-exceptions)