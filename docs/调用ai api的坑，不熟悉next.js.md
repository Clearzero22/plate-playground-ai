 这个调用是通过 HTTP 请求调用的，不是直接去目录找代码。调用流程如下：

  1. 前端组件通过 fetch 向 /api/ai/command 发送 POST 请求
  2. Next.js 路由系统自动将请求映射到 src/app/api/ai/command/route.ts 文件
  3. route.ts 中的 POST 函数处理请求并返回响应

  从你选中的代码可以看到：
  - use-chat.ts:55 设置了 API 端点：api: options.api || '/api/ai/command'
  - use-chat.ts:57 有自定义的 fetch 函数来处理 HTTP 请求
  - 注释说明这是模拟响应，实现真正路由后需要移除这个 mock

  其他调用位置：
  - ai-kit.tsx:24 - 同样设置 API 端点
  - ai-menu.tsx:143,651 - 停止聊天时的处理逻辑
