import type { NextRequest } from 'next/server';

import { createDeepSeek } from '@ai-sdk/deepseek';
import { generateText } from 'ai';
import { NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const {
    apiKey: key,
    model = 'deepseek-chat',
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

  const deepseekProvider = createDeepSeek({
    apiKey,
  });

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
    if (error instanceof Error && error.name === 'AbortError') {
      return NextResponse.json(null, { status: 408 });
    }

    return NextResponse.json(
      { error: 'Failed to process DeepSeek copilot request' },
      { status: 500 }
    );
  }
}
