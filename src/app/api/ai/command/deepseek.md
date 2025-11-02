Provider Instance  提供程序实例
You can import the default provider instance deepseek from @ai-sdk/deepseek:
您可以从 @ai-sdk/deepseek 导入默认的提供者实例 deepseek：


import { deepseek } from '@ai-sdk/deepseek';
For custom configuration, you can import createDeepSeek and create a provider instance with your settings:
对于自定义配置，您可以导入 createDeepSeek 并使用您的设置创建一个提供程序实例：


import { createDeepSeek } from '@ai-sdk/deepseek';

const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY ?? '',
});
You can use the following optional settings to customize the DeepSeek provider instance:
您可以使用以下可选设置来自定义 DeepSeek 提供程序实例：

baseURL string
baseURL 字符串

Use a different URL prefix for API calls. The default prefix is https://api.deepseek.com/v1.
对 API 调用使用不同的 URL 前缀。默认前缀为 https://api.deepseek.com/v1。

apiKey string
apiKey 字符串

API key that is being sent using the Authorization header. It defaults to the DEEPSEEK_API_KEY environment variable.
使用 Authorization 标头发送的 API 密钥。它默认为 DEEPSEEK_API_KEY 环境变量。

headers Record<string,string>
标头记录 <string，string>

Custom headers to include in the requests.
要包含在请求中的自定义标头。

fetch (input: RequestInfo, init?: RequestInit) => Promise<Response>
fetch（input： RequestInfo， init？： RequestInit） => 承诺<Response>

Custom fetch implementation.
自定义获取实现。

Language Models  语言模型
You can create language models using a provider instance:
您可以使用提供程序实例创建语言模型：


import { deepseek } from '@ai-sdk/deepseek';
import { generateText } from 'ai';

const { text } = await generateText({
  model: deepseek('deepseek-chat'),
  prompt: 'Write a vegetarian lasagna recipe for 4 people.',
});
You can also use the .chat() or .languageModel() factory methods:
您还可以使用 .chat（） 或 .languageModel（） 工厂方法：


const model = deepseek.chat('deepseek-chat');
// or
const model = deepseek.languageModel('deepseek-chat');
DeepSeek language models can be used in the streamText function (see AI SDK Core).
DeepSeek 语言模型可用于 streamText 函数（参见 AI SDK Core）。
