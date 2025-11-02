# DeepSeek API 集成开发文档

## 概述

本文档描述了将 Plate Playground Template 项目中的 AI 服务从 AI Gateway 切换到 DeepSeek API 的完整实现过程。

## 项目背景

原项目使用 AI Gateway 作为 AI 服务提供商，支持多个 AI 模型（OpenAI GPT-4o-mini、Google Gemini-2.5-flash 等）。为了统一 AI 服务并降低成本，我们将所有 AI 功能迁移到 DeepSeek API。

## 技术架构

### 修改前的架构
```
Frontend → AI Gateway → Multiple AI Providers
                   ├── OpenAI (GPT-4o-mini)
                   ├── Google (Gemini-2.5-flash)
                   └── Others
```

### 修改后的架构
```
Frontend → DeepSeek API
           └── DeepSeek-Chat
```

## 文件修改详情

### 1. `/api/ai/command/route.ts` - AI 命令处理

**功能描述**：处理复杂的 AI 命令，包括文本生成、编辑、评论等工具调用。

**主要修改**：

#### 导入更新
```typescript
// 修改前
import { createGateway } from '@ai-sdk/gateway';

// 修改后
import { createDeepSeek } from '@ai-sdk/deepseek';
```

#### Provider 初始化
```typescript
// 修改前
const gatewayProvider = createGateway({ apiKey });

// 修改后
const deepseekProvider = createDeepSeek({ apiKey });
```

#### 环境变量
```typescript
// 修改前
const apiKey = key || process.env.AI_GATEWAY_API_KEY;

// 修改后
const apiKey = key || process.env.DEEPSEEK_API_KEY;
```

#### 模型统一
```typescript
// 修改前 - 多种模型
model: gatewayProvider(model || 'google/gemini-2.5-flash'),  // 工具选择
model: gatewayProvider(model || 'openai/gpt-4o-mini'),       // 文本生成
model: gatewayProvider(model || 'google/gemini-2.5-flash'), // 评论工具

// 修改后 - 统一模型
model: deepseekProvider(model || 'deepseek-chat'), // 所有功能
```

#### 错误处理优化
```typescript
// 修改后
} catch (error) {
  console.error('DeepSeek API error:', error);
  return NextResponse.json(
    { error: 'Failed to process DeepSeek request' },
    { status: 500 }
  );
}
```

### 2. `/api/ai/copilot/route.ts` - AI 副驾驶

**功能描述**：提供简单的文本生成服务，用于快速的 AI 辅助功能。

**主要修改**：

#### 完整实现
```typescript
import { createDeepSeek } from '@ai-sdk/deepseek';
import { generateText } from 'ai';

export async function POST(req: NextRequest) {
  const {
    apiKey: key,
    model = 'deepseek-chat', // 默认模型
    prompt,
    system,
  } = await req.json();

  const apiKey = key || process.env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'Missing DeepSeek API key.' },
      { status: 401 }
    );
  }

  const deepseekProvider = createDeepSeek({ apiKey });

  try {
    const result = await generateText({
      abortSignal: req.signal,
      maxOutputTokens: 50,
      model: deepseekProvider(model),
      prompt: prompt,
      system,
      temperature: 0.7,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('DeepSeek copilot API error:', error);
    // 错误处理...
  }
}
```

## 环境配置

### 必需的环境变量

```bash
# DeepSeek API 密钥
DEEPSEEK_API_KEY=your_deepseek_api_key_here
```

### 获取 API 密钥

1. 访问 [DeepSeek 官网](https://platform.deepseek.com/)
2. 注册并登录账户
3. 在控制台中生成 API 密钥
4. 将密钥添加到环境变量中

## 功能特性

### 支持的 AI 功能

1. **工具选择** (Tool Selection)
   - 自动根据用户输入选择合适的 AI 工具
   - 支持的工具：`generate`、`edit`、`comment`

2. **文本生成** (Text Generation)
   - 流式文本生成
   - 支持 Markdown 格式
   - 实时响应用户输入

3. **内容编辑** (Content Editing)
   - 基于选中文本的智能编辑
   - 上下文感知的内容修改

4. **智能评论** (Smart Comments)
   - 自动生成内容评论
   - 支持多块内容的关联评论

### 技术特性

- **流式处理**：支持实时流式响应
- **错误处理**：完善的错误处理和日志记录
- **类型安全**：完整的 TypeScript 类型定义
- **并发安全**：支持请求取消和超时处理

## 前端集成

### AI Chat Hook

前端通过 `useChat` Hook 调用 API：

```typescript
import { useChat } from '@/components/editor/use-chat';

// AI 命令处理
const chat = useChat({
  api: '/api/ai/command',
  body: { /* 上下文信息 */ }
});

// AI 副驾驶
const copilotResponse = await fetch('/api/ai/copilot', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    prompt: 'Generate a short suggestion',
    system: 'You are a helpful assistant.'
  })
});
```

## 性能优化

### 模型选择策略

- **统一模型**：所有功能使用 `deepseek-chat` 模型
- **成本效益**：DeepSeek 提供高性价比的 AI 服务
- **响应速度**：优化的 API 调用和流式处理

### 缓存策略

- **会话缓存**：短期会话上下文缓存
- **结果缓存**：可考虑实现常用请求的缓存机制

## 测试与验证

### 功能测试

1. **AI 命令功能测试**
   ```bash
   # 测试文本生成
   curl -X POST /api/ai/command \
     -H "Content-Type: application/json" \
     -d '{"prompt": "Write a hello world program"}'

   # 测试编辑功能
   curl -X POST /api/ai/command \
     -H "Content-Type: application/json" \
     -d '{"toolName": "edit", "ctx": {...}}'

   # 测试评论功能
   curl -X POST /api/ai/command \
     -H "Content-Type: application/json" \
     -d '{"toolName": "comment", "ctx": {...}}'
   ```

2. **AI 副驾驶功能测试**
   ```bash
   curl -X POST /api/ai/copilot \
     -H "Content-Type: application/json" \
     -d '{"prompt": "Suggest a better title"}'
   ```

### 错误处理测试

- 测试无效 API 密钥
- 测试网络超时
- 测试请求取消
- 测试无效输入格式

## 故障排除

### 常见问题

1. **API 密钥错误**
   ```
   Error: Missing DeepSeek API key.
   ```
   **解决方案**：检查环境变量 `DEEPSEEK_API_KEY` 是否正确设置

2. **模型调用失败**
   ```
   Error: Failed to process DeepSeek request
   ```
   **解决方案**：检查 API 密钥有效性和网络连接

3. **请求超时**
   ```
   Error: Request timeout
   ```
   **解决方案**：检查网络状况或增加超时时间

### 调试技巧

1. **启用详细日志**
   ```typescript
   console.log('DeepSeek API request:', { model, prompt });
   console.error('DeepSeek API error:', error);
   ```

2. **监控 API 使用情况**
   - 查看 DeepSeek 控制台的使用统计
   - 监控 API 调用频率和成本

## 部署注意事项

### 生产环境配置

1. **环境变量安全**
   - 使用安全的密钥管理服务
   - 不要在代码中硬编码 API 密钥

2. **速率限制**
   - 监控 API 调用频率
   - 实现适当的速率限制机制

3. **错误监控**
   - 集成错误监控服务
   - 设置告警机制

### 备份方案

考虑实现备用 AI 服务商的快速切换机制，以提高系统可靠性。

## 总结

通过将 AI 服务从 AI Gateway 迁移到 DeepSeek，我们实现了：

- **成本优化**：使用更具性价比的 AI 服务
- **架构简化**：统一 AI 服务提供商
- **维护便利**：减少依赖和配置复杂度
- **功能完整**：保持所有原有 AI 功能

迁移过程保持了前后端接口的兼容性，用户可以无缝继续使用所有 AI 功能。