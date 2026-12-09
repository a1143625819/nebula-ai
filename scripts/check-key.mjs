/**
 * 密钥自检脚本：读取 .env.local，检测哪家模型已配置 Key，
 * 然后直接调用对应端点做一次真实（非流式）请求，验证 Key 是否有效。
 *
 * 用法：node scripts/check-key.mjs
 * 不需要安装任何依赖（用 Node 内置 fetch）。
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const envPath = resolve(process.cwd(), '.env.local');

const PROVIDERS = [
  { name: 'DeepSeek', key: 'DEEPSEEK_API_KEY', base: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
  { name: 'OpenAI', key: 'OPENAI_API_KEY', base: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  { name: '智谱 GLM', key: 'ZHIPU_API_KEY', base: 'https://open.bigmodel.cn/api/paas/v4', model: 'glm-4-flash' },
  { name: '通义千问', key: 'DASHSCOPE_API_KEY', base: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
  { name: 'Kimi', key: 'MOONSHOT_API_KEY', base: 'https://api.moonshot.cn/v1', model: 'moonshot-v1-8k' },
];

function loadEnv() {
  const out = {};
  if (!existsSync(envPath)) return out;
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '').trim();
  }
  return out;
}

const env = { ...process.env, ...loadEnv() };
const configured = PROVIDERS.filter((p) => env[p.key] && env[p.key].length > 8);

console.log('\n=== Nebula AI · 密钥自检 ===\n');
if (!configured.length) {
  console.log('未检测到有效 Key。请先在 .env.local 里填入，例如：');
  console.log('  DEEPSEEK_API_KEY=sk-xxxxxxxxxxxx\n');
  process.exit(1);
}

for (const p of configured) {
  console.log(`检测到 ${p.name} (${p.key}=${env[p.key].slice(0, 6)}…)，正在验证…`);
  try {
    const res = await fetch(`${p.base}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env[p.key]}` },
      body: JSON.stringify({
        model: p.model,
        messages: [{ role: 'user', content: '只回复两个字：正常' }],
        max_tokens: 20,
      }),
    });
    const text = await res.text();
    if (res.ok) {
      const data = JSON.parse(text);
      const reply = data.choices?.[0]?.message?.content?.trim() ?? '(空)';
      console.log(`  ✅ ${p.name} 可用！模型回复：${reply}\n`);
    } else {
      console.log(`  ❌ ${p.name} 失败 (HTTP ${res.status})：${text.slice(0, 200)}\n`);
    }
  } catch (e) {
    console.log(`  ❌ ${p.name} 连接失败：${e.message}\n`);
  }
}
console.log('验证完成。若全部可用，重启 npm run dev 后在界面顶部会显示「真实模型」。');
