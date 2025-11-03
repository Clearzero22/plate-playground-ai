# Next.js API 端点调试完全指南

## 📋 调试方法总览

### 1. **Console.log** (最基础)
### 2. **Debugger 语句** (VSCode 断点调试)
### 3. **专用日志库** (Better 体验)
### 4. **Chrome DevTools** (Node.js 调试)
### 5. **测试工具** (Postman/curl)
### 6. **React DevTools** (前端状态)
### 7. **Vercel 日志** (生产环境)
### 8. **Next.js 内置工具** (开发辅助)

---

## 🛠️ 方法 1: Console.log (基础调试)

### 最简单的调试方式

```typescript
// src/app/api/ai/command/route.ts
export async function POST(req: NextRequest) {
  // ✅ 打印请求信息
  console.log('📥 ===== 请求开始 =====');
  console.log('方法:', req.method);
  console.log('URL:', req.url);
  console.log('时间:', new Date().toISOString());
  
  try {
    // ✅ 打印请求体
    const body = await req.json();
    console.log('📦 请求体:', JSON.stringify(body, null, 2));
    
    // ✅ 打印关键变量
    const { apiKey, ctx, messages } = body;
    console.log('🔑 API Key 存在:', !!apiKey);
    console.log('📄 Context 存在:', !!ctx);
    console.log('💬 消息数量:', messages?.length);
    
    // ✅ 打印处理步骤
    console.log('🔄 处理中...');
    
    // 业务逻辑
    const result = await processRequest(body);
    
    // ✅ 打印结果
    console.log('✅ 处理完成:', JSON.stringify(result, null, 2));
    console.log('📤 ===== 请求结束 =====');
    
    return NextResponse.json(result);
    
  } catch (error) {
    // ✅ 打印错误
    console.error('❌ 错误发生:', error);
    console.error('❌ 错误堆栈:', error.stack);
    console.error('❌ 错误类型:', error.name);
    
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
```

### 彩色日志输出

```typescript
// utils/logger.ts
export const logger = {
  info: (message: any, ...args: any[]) => 
    console.log(`\x1b[36mℹ️ ${message}\x1b[0m`, ...args),
    
  success: (message: any, ...args: any[]) => 
    console.log(`\x1b[32m✅ ${message}\x1b[0m`, ...args),
    
  warning: (message: any, ...args: any[]) => 
    console.log(`\x1b[33m⚠️ ${message}\x1b[0m`, ...args),
    
  error: (message: any, ...args: any[]) => 
    console.error(`\x1b[31m❌ ${message}\x1b[0m`, ...args),
    
  debug: (message: any, ...args: any[]) => 
    console.log(`\x1b[35m🐛 ${message}\x1b[0m`, ...args),
};

// 使用
import { logger } from '@/lib/logger';

logger.info('请求开始', { method: req.method });
logger.success('处理完成', result);
logger.error('错误', error);
```

---

## 🛠️ 方法 2: Debugger 语句 (VSCode 断点调试)

### 1. 配置 VSCode 调试

创建 `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "调试 Next.js",
      "skipFiles": ["<node_internals>/**"],
      "program": "${workspaceFolder}/node_modules/.bin/next",
      "args": ["dev"],
      "env": {
        "NODE_OPTIONS": "--inspect"
      },
      "console": "integratedTerminal",
      "restart": true,
      "runtimeArgs": ["--nolazy"]
    },
    {
      "type": "node",
      "request": "launch",
      "name": "调试 API 路由",
      "program": "${workspaceFolder}/node_modules/.bin/next",
      "args": ["dev"],
      "env": {
        "NODE_OPTIONS": "--inspect-brk"
      },
      "console": "integratedTerminal",
      "restart": true
    }
  ]
}
```

### 2. 在 API 路由中使用 Debugger

```typescript
// src/app/api/ai/command/route.ts
export async function POST(req: NextRequest) {
  debugger;  // ⭐ 设置断点
  
  const body = await req.json();
  debugger;  // ⭐ 查看请求体
  
  const { ctx } = body;
  debugger;  // ⭐ 查看 ctx
  
  if (!ctx) {
    debugger;  // ⭐ 错误情况
    return NextResponse.json(
      { error: 'Missing context' },
      { status: 400 }
    );
  }
  
  // 业务逻辑
  const result = await processData(ctx);
  debugger;  // ⭐ 查看结果
  
  return NextResponse.json(result);
}
```

### 3. 条件断点

```typescript
// 条件断点：在满足特定条件时暂停
if (messages.length > 10) {
  debugger;  // 当消息数量大于 10 时暂停
}

if (!apiKey) {
  debugger;  // 当没有 API Key 时暂停
}

// 断点配合变量
const result = await processRequest(body);
console.log('Result:', result);
debugger;  // 查看 result 后可以按 F5 继续执行
```

---

## 🛠️ 方法 3: 专用日志库 (更好体验)

### 使用 `debug` 库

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
import { debugApi, debugDeepSeek, debugError } from '@/lib/logger';

// src/app/api/ai/command/route.ts
export async function POST(req: NextRequest) {
  debugApi('收到请求 %O', { method: req.method, url: req.url });
  
  try {
    const body = await req.json();
    debugApi('请求体 %O', body);
    
    const { ctx } = body;
    debugDeepSeek('使用 DeepSeek 处理, context %O', ctx);
    
    const result = await processRequest(body);
    debugApi('处理结果 %O', result);
    
    return NextResponse.json(result);
  } catch (error) {
    debugError('错误 %O', error);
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
DEBUG=api:command,api:deepseek pnpm dev
```

### 使用 `pino` (生产级日志)

```bash
pnpm add pino
```

```typescript
// lib/logger.ts
import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname',
    },
  },
});

// 使用
import { logger } from '@/lib/logger';

export async function POST(req: NextRequest) {
  logger.info({ method: req.method }, '收到请求');
  
  try {
    const body = await req.json();
    logger.info({ body }, '请求体');
    
    const result = await processRequest(body);
    logger.info({ result }, '处理结果');
    
    return NextResponse.json(result);
  } catch (error) {
    logger.error({ error }, '处理错误');
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
```

---

## 🛠️ 方法 4: Chrome DevTools (Node.js 调试)

### 1. 启动 Next.js 并开启检查

```bash
# 方式 1: 使用 node --inspect
NODE_OPTIONS="--inspect" pnpm dev

# 方式 2: 使用 node --inspect-brk (在第一行暂停)
NODE_OPTIONS="--inspect-brk" pnpm dev
```

### 2. 在 Chrome 中调试

1. 打开 Chrome 浏览器
2. 访问 `chrome://inspect`
3. 点击 "Open dedicated DevTools for Node"
4. 在 DevTools 中：
   - **Sources**: 查看源码，设置断点
   - **Console**: 执行任意 JavaScript 代码
   - **Network**: 查看网络请求
   - **Memory**: 内存分析

### 3. 在代码中使用 `inspector`

```typescript
// src/lib/inspector.ts
import { inspector } from 'inspector';

export const debugApi = (message: string, data?: any) => {
  if (inspector) {
    console.log(`🔍 [API] ${message}`, data);
    // 触发断点（仅开发环境）
    if (process.env.NODE_ENV === 'development') {
      // debugger;
    }
  }
};

// 使用
import { debugApi } from '@/lib/inspector';

debugApi('处理请求', { method: req.method, url: req.url });
```

---

## 🛠️ 方法 5: 测试工具调试

### 使用 Postman

1. 创建新请求
2. 设置方法：`POST`
3. 设置 URL：`http://localhost:3000/api/ai/command`
4. 设置 Headers：
   ```
   Content-Type: application/json
   ```
5. 设置 Body（raw JSON）：
   ```json
   {
     "apiKey": "your-api-key",
     "ctx": {
       "children": [...],
       "selection": null
     },
     "messages": [],
     "model": "deepseek-chat"
   }
   ```
6. 发送请求，查看响应

### 使用 curl

```bash
# 发送请求
curl -X POST http://localhost:3000/api/ai/command \
  -H "Content-Type: application/json" \
  -d '{
    "apiKey": "your-api-key",
    "ctx": {
      "children": [{"children": [{"text": "Hello"}], "type": "p"}],
      "selection": null
    },
    "messages": []
  }' \
  --verbose  # 显示详细信息

# 流式响应测试
curl -X POST http://localhost:3000/api/ai/command \
  -H "Content-Type: application/json" \
  -d '{...}' \
  --no-buffer  # 不缓冲
```

### 使用 Thunder Client (VSCode 扩展)

1. 安装 Thunder Client 扩展
2. 创建请求
3. 设置方法、URL、Headers、Body
4. 发送请求
5. 查看响应时间、状态码、响应体

---

## 🛠️ 方法 6: React DevTools (前端状态)

### 查看 AI 聊天状态

```typescript
// src/components/editor/use-chat.ts
import { logger } from '@/lib/logger';

// 在 useChat 中添加调试日志
export const useChat = () => {
  const editor = useEditorRef();
  const options = usePluginOption(aiChatPlugin, 'chatOptions');

  const baseChat = useBaseChat<ChatMessage>({
    // 配置...
    onData(data) {
      logger.info({ type: data.type }, '收到 AI 数据');
      
      if (data.type === 'data-toolName') {
        logger.info({ toolName: data.data }, '工具选择');
      }
      
      if (data.type === 'text-delta') {
        logger.info({ delta: data.delta }, '文本增量');
      }
      
      // ...
    },
  });

  // 监听状态变化
  React.useEffect(() => {
    logger.info({ 
      status: baseChat.status,
      messageCount: baseChat.messages?.length 
    }, 'Chat 状态变化');
  }, [baseChat.status, baseChat.messages]);
  
  return baseChat;
};
```

---

## 🛠️ 方法 7: 生产环境日志 (Vercel)

### Vercel 函数日志

1. 部署到 Vercel
2. 进入 Vercel Dashboard
3. 选择项目
4. 进入 "Functions" 选项卡
5. 查看函数执行日志：
   - **请求时间**
   - **响应时间**
   - **日志输出**
   - **错误信息**

### 结构化日志

```typescript
// src/app/api/ai/command/route.ts
export async function POST(req: NextRequest) {
  const startTime = Date.now();
  
  try {
    const body = await req.json();
    
    // 添加请求 ID
    const requestId = crypto.randomUUID();
    
    console.log(JSON.stringify({
      requestId,
      event: 'request_start',
      method: req.method,
      url: req.url,
      timestamp: new Date().toISOString()
    }));
    
    const result = await processRequest(body);
    
    console.log(JSON.stringify({
      requestId,
      event: 'request_end',
      duration: Date.now() - startTime,
      timestamp: new Date().toISOString()
    }));
    
    return NextResponse.json(result);
    
  } catch (error) {
    console.error(JSON.stringify({
      requestId,
      event: 'request_error',
      error: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    }));
    
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
```

---

## 🛠️ 方法 8: Next.js 内置工具

### 使用 `console.trace()` (打印堆栈)

```typescript
export async function POST(req: NextRequest) {
  console.trace('调用堆栈检查');  // ⭐ 打印完整堆栈跟踪
  console.time('处理时间');        // ⭐ 开始计时
  
  const body = await req.json();
  
  console.timeLog('处理时间', '解析请求完成');  // ⭐ 中间计时
  const result = await processRequest(body);
  
  console.timeEnd('处理时间');      // ⭐ 结束计时
  
  return NextResponse.json(result);
}
```

### 使用 `console.table()` (表格显示数据)

```typescript
// 打印对象数组为表格
const messages = [
  { role: 'user', content: 'Hello' },
  { role: 'assistant', content: 'Hi' }
];
console.table(messages);

// 打印性能数据
const performance = [
  { name: '解析请求', time: '12ms' },
  { name: '调用 API', time: '450ms' },
  { name: '处理响应', time: '8ms' }
];
console.table(performance);
```

---

## 🎯 实战示例：调试 AI Command 路由

```typescript
// src/app/api/ai/command/route.ts
import { logger } from '@/lib/logger';
import { nanoid } from 'platejs';

export async function POST(req: NextRequest) {
  const requestId = nanoid();
  const startTime = Date.now();
  
  // ✅ 记录请求开始
  logger.info({ requestId }, '收到 POST 请求');
  
  try {
    // ✅ 解析请求体
    const body = await req.json();
    logger.info({ 
      requestId, 
      bodyKeys: Object.keys(body),
      bodySize: JSON.stringify(body).length 
    }, '请求体解析完成');
    
    const { apiKey, ctx, messages, model } = body;
    
    // ✅ 验证参数
    logger.info({ 
      requestId,
      hasApiKey: !!apiKey,
      hasCtx: !!ctx,
      messageCount: messages?.length,
      model 
    }, '参数验证');
    
    if (!ctx || !ctx.children) {
      logger.error({ requestId }, '缺少 ctx 参数');
      return NextResponse.json(
        { error: 'Missing required context or children field' },
        { status: 400 }
      );
    }
    
    // ✅ 重构编辑器
    logger.debug({ 
      requestId,
      childrenCount: ctx.children.length,
      hasSelection: !!ctx.selection 
    }, '重构编辑器状态');
    
    const editor = createSlateEditor({
      plugins: BaseEditorKit,
      selection: ctx.selection,
      value: ctx.children,
    });
    
    // ✅ 检测选择状态
    const isSelecting = editor.api.isExpanded();
    logger.info({ 
      requestId,
      isSelecting 
    }, '检测选择状态');
    
    // ✅ 创建流
    logger.debug({ requestId }, '开始创建流');
    const stream = createUIMessageStream<ChatMessage>({
      execute: async ({ writer }) => {
        logger.debug({ requestId }, '执行流处理');
        
        let toolName = toolNameParam;
        
        // ✅ AI 工具选择
        if (!toolName) {
          logger.debug({ requestId }, 'AI 自动选择工具');
          
          const { object: AIToolName } = await generateObject({
            enum: isSelecting
              ? ['generate', 'edit', 'comment']
              : ['generate', 'comment'],
            model: deepseekProvider(model || 'deepseek-chat'),
            output: 'enum',
            prompt: getChooseToolPrompt(messages),
          });
          
          logger.info({ 
            requestId,
            toolName: AIToolName 
          }, 'AI 选择工具', AIToolName);
          
          writer.write({
            data: AIToolName as ToolName,
            type: 'data-toolName',
          });
          
          toolName = AIToolName;
        }
        
        // ✅ 流式文本生成
        const stream = streamText({
          experimental_transform: markdownJoinerTransform(),
          model: deepseekProvider(model || 'deepseek-chat'),
          tools: {
            comment: getCommentTool(editor, {
              messages,
              model: deepseekProvider(model || 'deepseek-chat'),
              writer,
            }),
          },
          prepareStep: async (step) => {
            logger.debug({ 
              requestId,
              toolName,
              stepType: step.type 
            }, '准备步骤');
            
            if (toolName === 'comment') {
              return {
                ...step,
                toolChoice: { toolName: 'comment', type: 'tool' },
              };
            }
            
            if (toolName === 'edit') {
              const editPrompt = getEditPrompt(editor, {
                isSelecting,
                messages,
              });
              
              logger.debug({ 
                requestId,
                editPromptLength: editPrompt.length 
              }, '编辑模式 Prompt');
              
              return {
                ...step,
                activeTools: [],
                messages: [{ content: editPrompt, role: 'user' }],
              };
            }
            
            if (toolName === 'generate') {
              const generatePrompt = getGeneratePrompt(editor, { messages });
              
              logger.debug({ 
                requestId,
                generatePromptLength: generatePrompt.length 
              }, '生成模式 Prompt');
              
              return {
                ...step,
                activeTools: [],
                messages: [{ content: generatePrompt, role: 'user' }],
                model: deepseekProvider(model || 'deepseek-chat'),
              };
            }
          },
        });
        
        writer.merge(stream.toUIMessageStream({ sendFinish: false }));
      },
    });
    
    // ✅ 记录成功
    logger.info({ 
      requestId,
      duration: Date.now() - startTime 
    }, '请求处理成功');
    
    return createUIMessageStreamResponse({ stream });
    
  } catch (error) {
    // ✅ 记录错误
    logger.error({ 
      requestId,
      error: error.message,
      stack: error.stack,
      duration: Date.now() - startTime 
    }, '请求处理失败');
    
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}
```

---

## 📊 调试检查清单

### ✅ 请求阶段
- [ ] 请求方法正确 (POST)
- [ ] URL 正确 (`/api/ai/command`)
- [ ] Headers 正确 (`Content-Type: application/json`)
- [ ] Body 格式正确 (JSON)
- [ ] 必填参数存在 (`ctx`, `messages`)

### ✅ 解析阶段
- [ ] `req.json()` 解析成功
- [ ] 参数提取正确 (`apiKey`, `ctx`, `messages`)
- [ ] 类型检查通过 (Array, Object)

### ✅ 业务逻辑阶段
- [ ] 编辑器重构成功
- [ ] 选择状态检测正确
- [ ] AI 工具选择成功
- [ ] Prompt 构建正确

### ✅ API 调用阶段
- [ ] API Key 有效
- [ ] DeepSeek 调用成功
- [ ] 流式响应正确
- [ ] 错误处理完善

### ✅ 响应阶段
- [ ] 状态码正确 (200, 400, 401, 500)
- [ ] 响应格式正确 (JSON, SSE)
- [ ] 响应时间合理 (< 10s)

---

## 🎓 最佳实践

### 1. 分层日志
```typescript
logger.info('请求开始');
logger.debug('详细信息');
logger.error('错误', error);
```

### 2. 统一日志格式
```typescript
{
  timestamp: '2025-01-01T00:00:00.000Z',
  level: 'info',
  requestId: 'xxx',
  message: 'xxx',
  data: {...}
}
```

### 3. 环境区分
```typescript
if (process.env.NODE_ENV === 'development') {
  console.log('调试信息');
}
```

### 4. 性能监控
```typescript
console.time('API 调用');
// 业务逻辑
console.timeEnd('API 调用');  // 输出: API 调用: 450ms
```

### 5. 错误追踪
```typescript
try {
  // 业务逻辑
} catch (error) {
  console.error('错误:', error);
  console.error('堆栈:', error.stack);
  throw error;  // 重新抛出
}
```

---

## 🛡️ 生产环境调试

### 环境变量
```bash
# .env.local
DEBUG=api:* pnpm dev  # 开发环境

# 生产环境（Vercel）
VERCEL_ENV=production
LOG_LEVEL=info
```

### Vercel 函数日志
1. 部署后查看 Vercel Dashboard
2. Functions 标签页
3. 查看实时日志

### 结构化日志
```typescript
console.log(JSON.stringify({
  timestamp: new Date().toISOString(),
  level: 'info',
  message: 'API 调用',
  requestId,
  data: {...}
}));
```

---

## 🎯 总结

Next.js API 调试方法这么多，选择合适的组合：

**开发阶段**:
- `console.log` + `debugger`
- `debug` 库
- VSCode 断点调试
- Postman 测试

**生产阶段**:
- 结构化日志
- Vercel 函数日志
- 性能监控
- 错误追踪

**记住**:
1. **日志不是越多越好**，要分层次
2. **生产环境慎用 `console.log`**，使用结构化日志
3. **错误日志要包含堆栈跟踪**
4. **性能监控很重要**，关注响应时间
5. **测试工具不能少**，Postman/curl 快速验证

选择合适的方法，让调试更高效！🚀
