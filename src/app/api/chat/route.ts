import { getModel } from '@/lib/models';
import { generateDemoAnswer } from '@/lib/demo';
import type { Message, StreamEvent } from '@/lib/types';

// 说明：Cache Components 已开启，不能使用 `dynamic` / `runtime` 等段配置。
// POST 处理器默认不缓存；读取 request.json() / request.signal 会自动进入请求态渲染。

interface ChatBody {
  messages: Message[];
  modelId?: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  apiKey?: string;
  baseUrl?: string;
}

/**
 * 统一的 AI 流式对话网关。
 *
 * 链路：浏览器 → 本 Route Handler → 大模型 OpenAI 兼容端点
 * 对外输出内部约定的 SSE 事件（meta / reasoning / delta / done / error）。
 * 若服务端与前端都没有配置 Key，则自动降级为「演示模式」，保证作品即可运行。
 */
export async function POST(request: Request) {
  let body: ChatBody;
  try {
    body = (await request.json()) as ChatBody;
  } catch {
    return sseError('请求体不是合法的 JSON');
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (!messages.length) return sseError('消息不能为空');

  const model = getModel(body.modelId ?? '');
  const systemPrompt = body.systemPrompt?.trim();
  const temperature = clamp(body.temperature ?? 0.7, 0, 2);
  const maxTokens = clamp(body.maxTokens ?? 2048, 128, 8192);

  // 密钥优先级：前端传入 > 服务端环境变量（按服务商）> 通用环境变量
  const apiKey =
    body.apiKey?.trim() ||
    process.env[model.envKey] ||
    process.env.OPENAI_API_KEY ||
    '';
  const baseUrl = (body.baseUrl?.trim() || model.baseUrl || '').replace(/\/$/, '');

  const encoder = new TextEncoder();
  const send = (controller: ReadableStreamDefaultController<Uint8Array>, event: StreamEvent) => {
    controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
  };

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;
      const close = () => {
        if (closed) return;
        closed = true;
        try { controller.close(); } catch { /* 客户端已断开 */ }
      };
      // 客户端主动中断（点「停止」）时立即收尾
      request.signal.addEventListener('abort', close, { once: true });

      // ---------- 演示模式 ----------
      if (!apiKey || !baseUrl) {
        send(controller, { type: 'meta', model: model.name, mode: 'demo' });
        try {
          const userText = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';
          const { reasoning, content } = generateDemoAnswer(userText);

          if (model.id === 'deepseek-reasoner') {
            await emitChunks(controller, request.signal, reasoning, 12, (chunk) =>
              send(controller, { type: 'reasoning', content: chunk })
            );
          }
          await emitChunks(controller, request.signal, content, 8, (chunk) =>
            send(controller, { type: 'delta', content: chunk })
          );
          send(controller, { type: 'done', usage: { prompt: 0, completion: 0, total: 0 } });
        } catch {
          /* 中断导致的异常直接忽略 */
        }
        close();
        return;
      }

      // ---------- 真实模型模式 ----------
      send(controller, { type: 'meta', model: model.name, mode: 'live' });

      const upstreamMessages: { role: string; content: string }[] = [];
      if (systemPrompt) upstreamMessages.push({ role: 'system', content: systemPrompt });
      for (const m of messages) {
        if (m.role === 'system') continue;
        upstreamMessages.push({ role: m.role, content: m.content });
      }

      try {
        const upstream = await fetch(`${baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: model.model,
            messages: upstreamMessages,
            temperature,
            max_tokens: maxTokens,
            stream: true,
          }),
          signal: request.signal,
        });

        if (!upstream.ok || !upstream.body) {
          const detail = await upstream.text().catch(() => '');
          send(controller, {
            type: 'error',
            message: `模型服务返回 ${upstream.status}：${detail.slice(0, 300) || '请检查 API Key 与模型名'}`,
          });
          close();
          return;
        }

        const reader = upstream.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let usage: { prompt?: number; completion?: number; total?: number } | undefined;

        while (true) {
          const { done, value } = await reader.read();
          if (done || request.signal.aborted) break;
          buffer += decoder.decode(value, { stream: true });

          // SSE 以空行分隔事件
          let boundary: number;
          while ((boundary = buffer.indexOf('\n\n')) !== -1) {
            const rawEvent = buffer.slice(0, boundary);
            buffer = buffer.slice(boundary + 2);
            const dataLine = rawEvent
              .split('\n')
              .find((line) => line.startsWith('data:'))
              ?.slice(5)
              .trim();
            if (!dataLine) continue;
            if (dataLine === '[DONE]') continue;

            try {
              const json = JSON.parse(dataLine);
              const delta = json.choices?.[0]?.delta ?? {};
              // DeepSeek-R1 / 部分推理模型用 reasoning_content
              const reasoning = delta.reasoning_content ?? delta.reasoning;
              if (typeof reasoning === 'string' && reasoning) {
                send(controller, { type: 'reasoning', content: reasoning });
              }
              if (typeof delta.content === 'string' && delta.content) {
                send(controller, { type: 'delta', content: delta.content });
              }
              if (json.usage) usage = json.usage;
            } catch {
              // 忽略无法解析的保活帧
            }
          }
        }
        send(controller, { type: 'done', usage });
      } catch (error) {
        if (!request.signal.aborted) {
          const message = error instanceof Error ? error.message : '未知错误';
          send(controller, { type: 'error', message: `连接模型服务失败：${message}` });
        }
      }
      close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}

/** 逐段输出文本，模拟真实模型的打字节奏，并响应中断 */
async function emitChunks(
  controller: ReadableStreamDefaultController<Uint8Array>,
  signal: AbortSignal,
  text: string,
  size: number,
  onChunk: (chunk: string) => void
) {
  for (let i = 0; i < text.length; i += size) {
    if (signal.aborted) break;
    onChunk(text.slice(i, i + size));
    await sleep(16);
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function sseError(message: string) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: 'error', message } satisfies StreamEvent)}\n\n`)
      );
      controller.close();
    },
  });
  return new Response(stream, {
    status: 400,
    headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
  });
}
