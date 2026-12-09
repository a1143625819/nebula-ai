export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q') || '你好';

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      // 模拟大模型在思考（延迟 1 秒）
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // 模拟大模型返回的 Markdown 文本（包含代码块，极其逼真）
      const text = `您问的是：“${query}”。\n\n好的，这是为您生成的代码示例：\n\n\`\`\`javascript\n// 这是一个防抖函数\nfunction debounce(fn, delay) {\n  let timer = null;\n  return function(...args) {\n    if (timer) clearTimeout(timer);\n    timer = setTimeout(() => {\n      fn.apply(this, args);\n    }, delay);\n  };\n}\n\`\`\`\n\n**核心原理**：通过闭包保存 timer，每次触发事件时清除上一次的定时器。\n\n*(演示结束)*`;

      // 逐字发送
      for (let i = 0; i < text.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 30)); // 调整打字速度
        controller.enqueue(encoder.encode(`data: ${text[i]}\n\n`));
      }
      
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}