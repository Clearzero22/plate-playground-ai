# Next.js API 调试问题分析与解决

## 🚨 问题现象

```typescript
import { console } from 'inspector';  // ❌ 错误导入

export async function POST(req: NextRequest) {
  console.log('接受请求');  // ❌ 不生效
  // ...
}
```

**错误信息**: `[Request interrupted by user]`

---

## 🔍 原因分析

### 错误 1: 错误的导入语句

```typescript
import { console } from 'inspector';  // ❌ 错误！
```

**问题分析**:
- `console` 是 JavaScript 的**全局对象**，不需要导入
- 从 `inspector` 模块导入的是 `inspector` 对象，不是 `console`
- 这会导致 `console` 被覆盖为 `undefined` 或其他值

**正确的做法**:
```typescript
// ✅ 直接使用全局 console
export async function POST(req: NextRequest) {
  console.log('接受请求');  // ✅ 生效
}
```

### 错误 2: `[Request interrupted by user]`

**含义**: 请求被用户中断

**可能原因**:
1. **代码执行错误**: `console` 被覆盖导致运行时错误
2. **请求超时**: 服务器响应时间过长
3. **内存溢出**: 代码执行导致内存问题
4. **异步操作未处理**: Promise 拒绝未被捕获

**示例**:
```typescript
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log(body);  // ❌ 如果 console 是 undefined，此行会报错
    
    // 后续代码...
  } catch (error) {
    // 错误未被正确处理
  }
}
```

---

## ✅ 解决方案

### 方案 1: 移除错误导入，使用全局 console

```typescript
// ✅ src/app/api/ai/command/route.ts
export async function POST(req: NextRequest) {
  // ✅ 直接使用全局 console
  console.log('接受请求');
  console.log('📥 Received request:', {
    method: req.method,
    url: req.url,
  });

  try {
    const body = await req.json();
    console.log('📦 Request body:', body);

    const { apiKey: key, ctx, messages: messagesRaw = [], model } = body;
    
    // 参数验证
    if (!ctx || !ctx.children) {
      console.error('❌ Missing context or children');
      return NextResponse.json(
        { error: 'Missing required context or children field' },
        { status: 400 }
      );
    }

    console.log('✅ Validation passed');
    
    // 业务逻辑...
    
    return NextResponse.json({ success: true });
    
  } catch (error) {
    console.error('❌ Error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
```

### 方案 2: 添加详细错误处理

```typescript
export async function POST(req: NextRequest) {
  console.log('🚀 API 调用开始');
  
  try {
    // ✅ 解析请求
    console.log('📝 Parsing request...');
    const body = await req.json();
    console.log('✅ Request parsed:', body);
    
    // ✅ 参数提取
    const { apiKey, ctx, messages, model } = body;
    console.log('📋 Parameters:', { 
      hasApiKey: !!apiKey, 
      hasCtx: !!ctx, 
      messageCount: messages?.length 
    });
    
    // ✅ 验证
    if (!ctx?.children) {
      console.warn('⚠️ Missing children');
      return NextResponse.json(
        { error: 'Missing context children' },
        { status: 400 }
      );
    }
    
    // ✅ 业务处理
    console.log('🔄 Processing...');
    const result = await processRequest(body);
    console.log('✅ Processing complete:', result);
    
    return NextResponse.json(result);
    
  } catch (error) {
    // ✅ 详细错误日志
    console.error('💥 Error occurred:');
    console.error('  Message:', error.message);
    console.error('  Stack:', error.stack);
    console.error('  Name:', error.name);
    
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
```

### 方案 3: 使用专用日志库

```bash
pnpm add debug
```

```typescript
// lib/logger.ts
import debug from 'debug';

export const debugApi = debug('api:command');
export const debugDeepSeek = debug('api:deepseek');
export const debugError = debug('api:error');

// 使用
import { debugApi, debugError } from '@/lib/logger';

export async function POST(req: NextRequest) {
  debugApi('🚀 API call started');
  
  try {
    const body = await req.json();
    debugApi('📦 Request body: %O', body);
    
    // 业务逻辑...
    
    debugApi('✅ API call completed');
    return NextResponse.json(result);
    
  } catch (error) {
    debugError('💥 Error: %O', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
```

**启动调试**:
```bash
DEBUG=api:* pnpm dev
```

---

## 🔧 高级调试技巧

### 技巧 1: 添加时间戳

```typescript
export async function POST(req: NextRequest) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] 🚀 API call started`);
  
  try {
    const startTime = Date.now();
    
    const body = await req.json();
    console.log(`[${timestamp}] 📦 Request parsed in ${Date.now() - startTime}ms`);
    
    // 业务逻辑...
    
    console.log(`[${timestamp}] ✅ API call completed in ${Date.now() - startTime}ms`);
    
  } catch (error) {
    console.error(`[${timestamp}] 💥 Error:`, error);
  }
}
```

### 技巧 2: 添加请求 ID

```typescript
import { randomUUID } from 'crypto';

export async function POST(req: NextRequest) {
  const requestId = randomUUID();
  console.log(`[${requestId}] 🚀 API call started`);
  
  try {
    const body = await req.json();
    console.log(`[${requestId}] 📦 Request body:`, body);
    
    // 业务逻辑...
    
    console.log(`[${requestId}] ✅ API call completed`);
    return NextResponse.json({ requestId, result });
    
  } catch (error) {
    console.error(`[${requestId}] 💥 Error:`, error);
    return NextResponse.json(
      { requestId, error: error.message },
      { status: 500 }
    );
  }
}
```

### 技巧 3: 性能监控

```typescript
export async function POST(req: NextRequest) {
  console.time('API-Total-Time');  // 开始计时
  
  try {
    console.time('Parse-Request-Time');
    const body = await req.json();
    console.timeEnd('Parse-Request-Time');
    
    console.time('Process-Time');
    const result = await processRequest(body);
    console.timeEnd('Process-Time');
    
    console.timeEnd('API-Total-Time');  // 结束计时
    
    return NextResponse.json(result);
    
  } catch (error) {
    console.timeEnd('API-Total-Time');
    console.error('💥 Error:', error);
  }
}
```

---

## 📊 完整的调试示例

### 文件: `src/app/api/ai/command/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { nanoid } from 'platejs';

export async function POST(req: NextRequest) {
  // ✅ 生成唯一请求 ID
  const requestId = nanoid();
  const startTime = Date.now();
  
  // ✅ 记录请求开始
  console.log(`[${requestId}] 🚀 Received POST request`);
  console.log(`[${requestId}] 📍 Method: ${req.method}`);
  console.log(`[${requestId}] 📍 URL: ${req.url}`);
  
  try {
    // ✅ 解析请求体
    console.time(`[${requestId}] Parse-Request`);
    const body = await req.json();
    console.timeEnd(`[${requestId}] Parse-Request`);
    
    console.log(`[${requestId}] 📦 Request body keys:`, Object.keys(body));
    console.log(`[${requestId}] 📦 Body size: ${JSON.stringify(body).length} bytes`);
    
    // ✅ 提取参数
    const { apiKey, ctx, messages = [], model } = body;
    
    console.log(`[${requestId}] 📋 Parameters:`);
    console.log(`  - hasApiKey: ${!!apiKey}`);
    console.log(`  - hasCtx: ${!!ctx}`);
    console.log(`  - messageCount: ${messages.length}`);
    console.log(`  - model: ${model || 'default'}`);
    
    // ✅ 验证必填参数
    console.log(`[${requestId}] 🔍 Validating parameters...`);
    
    if (!ctx) {
      console.error(`[${requestId}] ❌ Missing context`);
      return NextResponse.json(
        { requestId, error: 'Missing required context' },
        { status: 400 }
      );
    }
    
    if (!ctx.children) {
      console.error(`[${requestId}] ❌ Missing context children`);
      return NextResponse.json(
        { requestId, error: 'Missing required context children' },
        { status: 400 }
      );
    }
    
    console.log(`[${requestId}] ✅ Validation passed`);
    
    // ✅ 业务处理
    console.log(`[${requestId}] 🔄 Processing request...`);
    console.time(`[${requestId}] Process-Time`);
    
    // 这里是你的业务逻辑
    const result = await processAICommand({
      requestId,
      body,
      editor: ctx,
      messages,
      model,
    });
    
    console.timeEnd(`[${requestId}] Process-Time`);
    console.log(`[${requestId}] ✅ Processing complete`);
    console.log(`[${requestId}] 📤 Result:`, result);
    
    // ✅ 记录成功
    const duration = Date.now() - startTime;
    console.log(`[${requestId}] 🎉 Request completed successfully`);
    console.log(`[${requestId}] ⏱️ Total duration: ${duration}ms`);
    
    return NextResponse.json({ requestId, result });
    
  } catch (error) {
    // ✅ 记录错误
    const duration = Date.now() - startTime;
    console.error(`[${requestId}] 💥 Error occurred:`);
    console.error(`[${requestId}]   Message: ${error.message}`);
    console.error(`[${requestId}]   Name: ${error.name}`);
    console.error(`[${requestId}]   Stack: ${error.stack}`);
    console.error(`[${requestId}]   Duration: ${duration}ms`);
    
    return NextResponse.json(
      { 
        requestId, 
        error: error.message || 'Internal Server Error',
        duration 
      },
      { status: 500 }
    );
  }
}

// 模拟业务处理函数
async function processAICommand({ requestId, body, editor, messages, model }) {
  console.log(`[${requestId}] 🤖 AI processing started`);
  
  // 模拟处理时间
  await new Promise(resolve => setTimeout(resolve, 100));
  
  console.log(`[${requestId}] 🤖 AI processing complete`);
  
  return {
    success: true,
    message: 'AI command processed successfully',
    processedAt: new Date().toISOString(),
  };
}
```

---

## 🎯 常见问题解决

### Q1: 看不到 console.log 输出

**解决方案**:
```bash
# 1. 确保在开发环境运行
pnpm dev

# 2. 检查终端输出窗口
# Next.js 会在终端显示日志

# 3. 如果使用 Vercel，查看 Vercel Dashboard -> Functions
```

### Q2: `[Request interrupted by user]` 错误

**解决方案**:
```typescript
export async function POST(req: NextRequest) {
  try {
    // 添加超时处理
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10秒超时
    
    const body = await req.json();
    clearTimeout(timeoutId);
    
    // 业务逻辑...
    
  } catch (error) {
    if (error.name === 'AbortError') {
      console.error('⏰ Request timeout');
      return NextResponse.json(
        { error: 'Request timeout' },
        { status: 408 }
      );
    }
    console.error('💥 Error:', error);
  }
}
```

### Q3: 日志输出太多影响性能

**解决方案**:
```typescript
const DEBUG_MODE = process.env.NODE_ENV === 'development';

export async function POST(req: NextRequest) {
  if (DEBUG_MODE) {
    console.log('Debug mode enabled');
  }
  
  // 只在开发环境输出详细日志
  if (DEBUG_MODE && process.env.LOG_LEVEL === 'verbose') {
    console.log('Verbose logging enabled');
  }
}
```

---

## 📝 总结

### 常见错误
1. ❌ `import { console } from 'inspector';` - 错误导入
2. ❌ 使用 `console` 而未定义
3. ❌ 错误处理不当导致请求中断

### 正确做法
1. ✅ 直接使用全局 `console`
2. ✅ 添加详细错误处理
3. ✅ 使用专用日志库（如 `debug`）
4. ✅ 添加请求 ID 和时间戳
5. ✅ 性能监控

### 最佳实践
1. **分层日志**: info、debug、error
2. **结构化日志**: JSON 格式
3. **性能监控**: 使用 `console.time`
4. **错误追踪**: 包含堆栈信息
5. **请求 ID**: 便于追踪

按照这些方法，你的 API 调试将会非常高效！🚀
