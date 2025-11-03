# Next.js 终端彩色日志输出完整指南

## 🎨 方法概览

### 1. **ANSI 转义码** (无依赖，最推荐)
### 2. **自定义 Logger 函数** (可复用)
### 3. **第三方库** (更强大)
### 4. **特殊符号增强** (更直观)

---

## 🎯 方法 1: ANSI 转义码 (原生支持)

### 基础颜色代码

```typescript
// src/app/api/ai/command/route.ts

export async function POST(req: NextRequest) {
  console.log('🔵 默认颜色');
  console.log('\x1b[31m🔴 红色\x1b[0m');        // 红色
  console.log('\x1b[32m🟢 绿色\x1b[0m');        // 绿色
  console.log('\x1b[33m🟡 黄色\x1b[0m');        // 黄色
  console.log('\x1b[34m🔵 蓝色\x1b[0m');        // 蓝色
  console.log('\x1b[35m🟣 紫色\x1b[0m');        // 紫色
  console.log('\x1b[36m🟦 青色\x1b[0m');        // 青色
  console.log('\x1b[37m⚪ 白色\x1b[0m');        // 白色
  console.log('\x1b[90m⚫ 灰色\x1b[0m');        // 灰色
  
  // 重置颜色 (\x1b[0m) - 重要！
  
  return NextResponse.json({ success: true });
}
```

### 完整颜色代码表

| 代码 | 颜色 | 用途 |
|------|------|------|
| `\x1b[30m` | 黑色 | 错误、终止 |
| `\x1b[31m` | 红色 | 错误、重要警告 |
| `\x1b[32m` | 绿色 | 成功、正确 |
| `\x1b[33m` | 黄色 | 警告、注意 |
| `\x1b[34m` | 蓝色 | 信息、请求 |
| `\x1b[35m` | 紫色 | 调试、特殊 |
| `\x1b[36m` | 青色 | 调试、数据 |
| `\x1b[37m` | 白色 | 正常文本 |
| `\x1b[90m` | 灰色 | 次要信息 |

---

## 🎨 方法 2: 创建自定义 Logger

### 创建 logger 工具

```typescript
// src/lib/logger.ts

/**
 * 终端颜色常量
 */
export const Colors = {
  // 基础颜色
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  italic: '\x1b[3m',
  underline: '\x1b[4m',
  
  // 前景色
  black: '\x1b[30m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  
  // 亮色
  gray: '\x1b[90m',
  lightRed: '\x1b[91m',
  lightGreen: '\x1b[92m',
  lightYellow: '\x1b[93m',
  lightBlue: '\x1b[94m',
  lightMagenta: '\x1b[95m',
  lightCyan: '\x1b[96m',
  lightWhite: '\x1b[97m',
  
  // 背景色
  bgBlack: '\x1b[40m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
  bgMagenta: '\x1b[45m',
  bgCyan: '\x1b[46m',
  bgWhite: '\x1b[47m',
} as const;

/**
 * 日志级别
 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'success';

/**
 * 自定义 Logger 类
 */
export class Logger {
  private level: LogLevel = 'info';
  
  constructor(options?: { level?: LogLevel }) {
    this.level = options?.level || 'info';
  }
  
  /**
   * 设置日志级别
   */
  setLevel(level: LogLevel) {
    this.level = level;
  }
  
  /**
   * 检查是否应该输出日志
   */
  private shouldLog(level: LogLevel): boolean {
    const levels: Record<LogLevel, number> = {
      debug: 0,
      info: 1,
      warn: 2,
      error: 3,
      success: 4,
    };
    
    return levels[level] >= levels[this.level];
  }
  
  /**
   * 格式化消息
   */
  private formatMessage(
    level: LogLevel,
    message: string,
    data?: any,
    prefix?: string
  ): string {
    const colorMap: Record<LogLevel, string> = {
      debug: Colors.cyan,
      info: Colors.blue,
      warn: Colors.yellow,
      error: Colors.red,
      success: Colors.green,
    };
    
    const iconMap: Record<LogLevel, string> = {
      debug: '🐛',
      info: 'ℹ️',
      warn: '⚠️',
      error: '❌',
      success: '✅',
    };
    
    const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
    const icon = iconMap[level];
    const color = colorMap[level];
    const reset = Colors.reset;
    
    const prefixStr = prefix ? `[${prefix}]` : '';
    const timeStr = `[${timestamp}]`;
    
    let logMessage = `${color}${timeStr} ${icon} ${prefixStr} ${message}${reset}`;
    
    if (data !== undefined) {
      logMessage += `\n${Colors.gray}${JSON.stringify(data, null, 2)}${reset}`;
    }
    
    return logMessage;
  }
  
  /**
   * Debug 日志 (最低级别)
   */
  debug(message: string, data?: any, prefix?: string) {
    if (!this.shouldLog('debug')) return;
    console.log(this.formatMessage('debug', message, data, prefix));
  }
  
  /**
   * Info 日志 (一般信息)
   */
  info(message: string, data?: any, prefix?: string) {
    if (!this.shouldLog('info')) return;
    console.log(this.formatMessage('info', message, data, prefix));
  }
  
  /**
   * Warn 日志 (警告)
   */
  warn(message: string, data?: any, prefix?: string) {
    if (!this.shouldLog('warn')) return;
    console.warn(this.formatMessage('warn', message, data, prefix));
  }
  
  /**
   * Error 日志 (错误)
   */
  error(message: string, error?: any, prefix?: string) {
    if (!this.shouldLog('error')) return;
    
    const errorData = error instanceof Error 
      ? { 
          message: error.message, 
          stack: error.stack,
          name: error.name 
        } 
      : error;
    
    console.error(this.formatMessage('error', message, errorData, prefix));
  }
  
  /**
   * Success 日志 (成功)
   */
  success(message: string, data?: any, prefix?: string) {
    if (!this.shouldLog('success')) return;
    console.log(this.formatMessage('success', message, data, prefix));
  }
  
  /**
   * 分隔线
   */
  separator(char: string = '─', length: number = 50) {
    console.log(Colors.gray + char.repeat(length) + Colors.reset);
  }
  
  /**
   * 边框框
   */
  box(message: string) {
    const border = Colors.gray + '─'.repeat(50) + Colors.reset;
    const content = `${Colors.blue}${message}${Colors.reset}`;
    const padded = content.padEnd(50, ' ');
    console.log(border);
    console.log(`│${padded}│`);
    console.log(border);
  }
}

/**
 * 创建默认 logger 实例
 */
export const logger = new Logger();

/**
 * 创建指定前缀的 logger
 */
export const createLogger = (prefix: string) => {
  return {
    debug: (message: string, data?: any) => logger.debug(message, data, prefix),
    info: (message: string, data?: any) => logger.info(message, data, prefix),
    warn: (message: string, data?: any) => logger.warn(message, data, prefix),
    error: (message: string, error?: any) => logger.error(message, error, prefix),
    success: (message: string, data?: any) => logger.success(message, data, prefix),
    separator: () => logger.separator(),
    box: (message: string) => logger.box(message),
  };
};

// 使用示例
export const apiLogger = createLogger('API');
export const aiLogger = createLogger('AI');
export const dbLogger = createLogger('DB');
```

### 使用示例

```typescript
// src/app/api/ai/command/route.ts
import { logger, createLogger } from '@/lib/logger';

export async function POST(req: NextRequest) {
  // 方法 1: 直接使用 logger
  logger.info('收到 POST 请求', { 
    method: req.method,
    url: req.url 
  });
  
  try {
    const body = await req.json();
    logger.debug('请求体', body);
    
    // 业务逻辑...
    const result = await processAI(body);
    
    logger.success('处理成功', { 
      requestId: result.id,
      duration: result.duration 
    });
    
    return NextResponse.json(result);
    
  } catch (error) {
    logger.error('处理失败', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// 方法 2: 使用带前缀的 logger
const apiLogger = createLogger('AI-COMMAND');

export async function GET(req: NextRequest) {
  apiLogger.info('检查健康状态');
  
  apiLogger.box('状态检查结果');
  
  apiLogger.separator('─', 30);
  apiLogger.info('系统正常', { uptime: process.uptime() });
  apiLogger.separator('─', 30);
  
  return NextResponse.json({ status: 'ok' });
}
```

---

## 🎨 方法 3: 使用第三方库

### 使用 `chalk` (最流行)

```bash
pnpm add chalk
```

```typescript
// src/lib/chalk-logger.ts
import chalk from 'chalk';

// 基本使用
console.log(chalk.red('❌ 错误信息'));
console.log(chalk.green('✅ 成功信息'));
console.log(chalk.yellow('⚠️ 警告信息'));
console.log(chalk.blue('ℹ️ 信息'));

console.log(chalk.red.bold('粗体红色错误'));
console.log(chalk.green.underline('带下划线的绿色文字'));

console.log(chalk.bgRed.white('红底白字'));

// 组合使用
console.log(
  chalk.blue('文件名: ') + 
  chalk.cyan('app.ts') + 
  ' ' +
  chalk.red('❌') + 
  ' ' +
  chalk.yellow('错误信息')
);

// 模板字符串
const status = 'error';
const file = 'route.ts';
const message = 'Missing parameter';

console.log(
  chalk`{blue 文件}: {cyan ${file}} {red ❌} {yellow ${message}}`
);

// 条件颜色
const isError = true;
console.log(
  isError 
    ? chalk.red('❌ 错误状态')
    : chalk.green('✅ 正常状态')
);

// 边框和框线
console.log(
  chalk.blue('┌─────────────────────────────┐')
);
console.log(
  chalk.blue('│') + chalk.white('     状态信息     ') + chalk.blue('│')
);
console.log(
  chalk.blue('└─────────────────────────────┘')
);
```

### 使用 `console-info` (轻量级)

```bash
pnpm add console-info
```

```typescript
// src/lib/console-info-logger.ts
import info from 'console-info';
import success from 'console-success';
import warn from 'console-warn';
import error from 'console-error';

info('ℹ️ 这是信息');
success('✅ 这是成功信息');
warn('⚠️ 这是警告');
error('❌ 这是错误');

// 带样式
info('{blue: 带样式的信息}');
success('{green: 带样式的成功信息}');
warn('{yellow: 带样式的警告}');
error('{red: 带样式的错误}');
```

### 使用 `pino` (生产级日志库)

```bash
pnpm add pino
```

```typescript
// src/lib/pino-logger.ts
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

logger.info('服务器启动', { port: 3000 });
logger.error('数据库连接失败', { error: 'ECONNREFUSED' });
logger.warn('API 响应慢', { duration: 5000 });

// 结构化日志
logger.info({
  msg: '用户登录',
  userId: 123,
  ip: '192.168.1.1',
  userAgent: 'Chrome/120.0.0.0',
});
```

---

## 🎯 方法 4: 特殊符号增强

```typescript
// src/lib/symbol-logger.ts

export const symbols = {
  // 状态类
  success: '✅',
  error: '❌',
  warning: '⚠️',
  info: 'ℹ️',
  
  // 动作类
  add: '➕',
  update: '🔄',
  delete: '🗑️',
  edit: '✏️',
  create: '🆕',
  
  // 位置类
  start: '🚀',
  end: '🏁',
  process: '⏳',
  done: '✅',
  
  // 网络类
  request: '📤',
  response: '📥',
  connect: '🔌',
  disconnect: '🔌',
  
  // 数据库类
  query: '📊',
  save: '💾',
  load: '📂',
  
  // AI 类
  brain: '🧠',
  thinking: '🤔',
  spark: '⚡',
  
  // 安全类
  lock: '🔒',
  key: '🗝️',
  shield: '🛡️',
  
  // 时间类
  clock: '⏰',
  timer: '⏱️',
  
  // 文件类
  file: '📄',
  folder: '📁',
  image: '🖼️',
  video: '🎥',
  audio: '🎵',
  
  // 其他
  star: '⭐',
  fire: '🔥',
  heart: '❤️',
  rocket: '🚀',
  wave: '🌊',
};

export const logWithSymbols = {
  request: (msg: string, data?: any) => 
    console.log(`${symbols.request} ${msg}`, data || ''),
  
  response: (msg: string, data?: any) => 
    console.log(`${symbols.response} ${msg}`, data || ''),
  
  success: (msg: string, data?: any) => 
    console.log(`\x1b[32m${symbols.success}\x1b[0m ${msg}`, data || ''),
  
  error: (msg: string, data?: any) => 
    console.log(`\x1b[31m${symbols.error}\x1b[0m ${msg}`, data || ''),
  
  warning: (msg: string, data?: any) => 
    console.log(`\x1b[33m${symbols.warning}\x1b[0m ${msg}`, data || ''),
  
  ai: (msg: string, data?: any) => 
    console.log(`\x1b[35m${symbols.brain}\x1b[0m ${msg}`, data || ''),
  
  start: (msg: string) => 
    console.log(`\x1b[32m${symbols.start}\x1b[0m ${msg}`),
  
  end: (msg: string) => 
    console.log(`\x1b[34m${symbols.end}\x1b[0m ${msg}`),
  
  process: (msg: string) => 
    console.log(`\x1b[36m${symbols.process}\x1b[0m ${msg}`),
};

// 使用示例
export function logExamples() {
  logWithSymbols.request('收到用户请求');
  logWithSymbols.process('处理中...');
  logWithSymbols.ai('AI 分析中...');
  logWithSymbols.success('处理完成');
  logWithSymbols.end('请求结束');
}
```

---

## 🚀 完整实战示例

### API 路由中使用彩色日志

```typescript
// src/app/api/ai/command/route.ts
import { createLogger } from '@/lib/logger';
import { symbols, logWithSymbols } from '@/lib/symbol-logger';

export async function POST(req: NextRequest) {
  const logger = createLogger('AI-CMD');
  
  // 开始处理
  logger.box('AI Command Request');
  logger.info('收到 POST 请求', { 
    method: req.method,
    url: req.url 
  });
  
  logger.separator('─', 40);
  
  try {
    const startTime = Date.now();
    
    // 解析请求
    logger.info('解析请求体', { step: 'parse' });
    const body = await req.json();
    logger.debug('请求体内容', body);
    
    // 提取参数
    logger.info('提取参数', { step: 'extract' });
    const { apiKey, ctx, messages } = body;
    
    if (!apiKey) {
      logger.error('缺少 API Key');
      return NextResponse.json(
        { error: 'Missing API key' },
        { status: 401 }
      );
    }
    
    logger.success('参数验证通过', { 
      hasApiKey: true,
      messageCount: messages?.length || 0 
    });
    
    // 业务处理
    logger.info('开始 AI 处理', { step: 'process', aiModel: 'deepseek' });
    const result = await processAIRequest(body);
    
    const duration = Date.now() - startTime;
    
    logger.success('AI 处理完成', {
      duration: `${duration}ms`,
      resultType: result.type
    });
    
    logger.separator('─', 40);
    logger.info('返回响应', { step: 'respond' });
    
    return NextResponse.json(result);
    
  } catch (error) {
    logger.error('处理失败', error, { step: 'error' });
    logger.separator('─', 40);
    
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  } finally {
    logger.separator('─', 40);
  }
}

// 使用符号增强的日志
export async function GET(req: NextRequest) {
  logWithSymbols.start('检查 AI 服务状态');
  logWithSymbols.info('连接数据库...');
  logWithSymbols.process('查询中...');
  logWithSymbols.success('查询完成');
  logWithSymbols.response('返回状态', { status: 'ok' });
  
  return NextResponse.json({ status: 'ok' });
}
```

---

## 🎨 高级技巧

### 1. 动态颜色

```typescript
// 根据状态动态变色
const getStatusColor = (status: 'ok' | 'error' | 'warning') => {
  const colors = {
    ok: Colors.green,
    error: Colors.red,
    warning: Colors.yellow,
  };
  return colors[status] + '●' + Colors.reset;
};

console.log(`状态: ${getStatusColor('ok')} 正常`);
console.log(`状态: ${getStatusColor('error')} 错误`);
console.log(`状态: ${getStatusColor('warning')} 警告`);
```

### 2. 进度条

```typescript
// 简单的进度条
const progressBar = (current: number, total: number, width = 20) => {
  const percentage = (current / total) * 100;
  const filled = Math.floor((percentage / 100) * width);
  const empty = width - filled;
  
  const bar = Colors.green + '█'.repeat(filled) + Colors.gray + '░'.repeat(empty) + Colors.reset;
  return `[${bar}] ${percentage.toFixed(1)}%`;
};

for (let i = 0; i <= 100; i += 10) {
  console.log('进度:', progressBar(i, 100));
}
```

### 3. 表格输出

```typescript
// 简单的表格输出
const printTable = (headers: string[], rows: string[][]) => {
  const colWidths = headers.map((header, i) => 
    Math.max(
      header.length,
      ...rows.map(row => row[i]?.length || 0)
    )
  );
  
  // 表头
  console.log(Colors.blue + '+' + colWidths.map(w => '-'.repeat(w + 2)).join('+') + '+' + Colors.reset);
  console.log(Colors.blue + '|' + headers.map((header, i) => 
    ' ' + header.padEnd(colWidths[i]) + ' '
  ).join('|') + '|' + Colors.reset);
  console.log(Colors.blue + '+' + colWidths.map(w => '-'.repeat(w + 2)).join('+') + '+' + Colors.reset);
  
  // 数据行
  rows.forEach(row => {
    console.log('|' + row.map((cell, i) => 
      ' ' + (cell || '').padEnd(colWidths[i]) + ' '
    ).join('|') + '|');
  });
  
  console.log(Colors.blue + '+' + colWidths.map(w => '-'.repeat(w + 2)).join('+') + '+' + Colors.reset);
};

// 使用示例
printTable(
  ['文件', '状态', '大小'],
  [
    ['app.ts', Colors.green + '✓' + Colors.reset, '2.3KB'],
    ['index.js', Colors.yellow + '⚠' + Colors.reset, '1.8KB'],
    ['error.log', Colors.red + '✗' + Colors.reset, '0.5KB'],
  ]
);
```

### 4. 动画效果

```typescript
// 旋转动画
const spinnerFrames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
let frame = 0;

const spinner = setInterval(() => {
  process.stdout.write(`\r${spinnerFrames[frame]} 处理中...`);
  frame = (frame + 1) % spinnerFrames.length;
}, 100);

// 结束
setTimeout(() => {
  clearInterval(spinner);
  console.log('\r✅ 完成！');
}, 3000);
```

---

## 📝 最佳实践

### 1. 环境区分
```typescript
const isDevelopment = process.env.NODE_ENV === 'development';

if (isDevelopment) {
  console.log(Colors.gray + '调试信息' + Colors.reset);
}
```

### 2. 日志级别控制
```typescript
const logLevel = process.env.LOG_LEVEL || 'info';
logger.setLevel(logLevel as LogLevel);
```

### 3. 性能考虑
```typescript
// 生产环境简化日志
const shouldLog = process.env.NODE_ENV === 'development';
if (shouldLog) {
  console.log('详细调试信息', heavyData);
}
```

### 4. 统一格式
```typescript
// 建议的日志格式
const logFormat = (level: string, message: string, data?: any) => {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] ${level}: ${message}`;
  return data ? logEntry + '\n' + JSON.stringify(data, null, 2) : logEntry;
};
```

---

## 📊 总结

### 推荐方法
1. **开发阶段**: ANSI 转义码 + 自定义 Logger
2. **生产阶段**: pino 等结构化日志库
3. **简单项目**: 直接使用 ANSI 转义码
4. **复杂项目**: 使用专用日志库

### 常用颜色代码
```typescript
Colors.reset   = '\x1b[0m'   // 重置
Colors.red     = '\x1b[31m'  // 红色 (错误)
Colors.green   = '\x1b[32m'  // 绿色 (成功)
Colors.yellow  = '\x1b[33m'  // 黄色 (警告)
Colors.blue    = '\x1b[34m'  // 蓝色 (信息)
Colors.magenta = '\x1b[35m'  // 紫色 (调试)
Colors.cyan    = '\x1b[36m'  // 青色 (特殊)
```

选择合适的方法让你的调试更高效！🚀
