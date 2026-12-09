# Nebula AI · 全栈智能工作台

一个基于 **Next.js 16 App Router** 构建、可直接上线的全栈 AI 对话产品。它从一个 SSE 流式 Demo 进化而来，现在是完整的作品级应用：**真实大模型流式调用、多会话管理、炫酷暗色界面、Markdown 代码高亮、完整 SEO**。

> 简历亮点：App Router · Route Handlers · ReadableStream SSE · RSC · Cache Components · 流式解析 · 多提供商网关 · 优雅降级 · 本地持久化 · 响应式 · SEO 全套。

---

## ✨ 功能特性

### 后端（Route Handlers）
- **统一大模型网关** `POST /api/chat`：一条链路对接多家模型，对外输出统一的 SSE 事件协议（`meta / reasoning / delta / done / error`）。
- **真实流式输出**：调用模型的 OpenAI 兼容 `/chat/completions` 接口，边生成边通过 `ReadableStream` 推送，前端零延迟逐字显示。
- **思维链分离**：DeepSeek R1 等推理模型的 `reasoning_content` 单独成流，前端折叠展示。
- **优雅降级**：服务端和前端都没有配置密钥时，自动切换到内置演示引擎，照样流式输出带代码的逼真回答——**clone 下来即可运行，演示不冷场**。
- **密钥安全**：优先读服务端环境变量（推荐，适合部署），也支持前端临时传入；密钥不写入代码库。
- **可中断**：客户端 `AbortController` 与后端 `request.signal` 联动，点「停止」即刻断开。

### 前端（App Router）
- 多会话管理：新建 / 删除 / 置顶 / 切换 / 本地持久化（localStorage）。
- 7 种模型可切换（DeepSeek V3/R1、GPT-4o/mini、智谱、通义、Kimi、自定义端点）。
- 设置抽屉：系统提示词、温度、最大长度、思维链开关、密钥、深浅主题。
- Markdown 渲染（GFM 表格/列表）+ 代码语法高亮 + 一键复制。
- 欢迎页快捷提示词、重新生成、导出对话、快捷键 `⌘ K`。
- 暗色科幻风 UI：渐变光晕、玻璃拟态、脉冲指示、消息入场动画，完整响应式适配移动端。

### SEO（已配齐）
- `metadata` 完整 TDK + Open Graph + Twitter Card
- `sitemap.ts` / `robots.ts` / `icon.svg`（基于文件的 favicon）

---

## 🚀 快速开始

```bash
npm install
npm run dev
```

打开 http://localhost:3000 。**没有密钥也能直接玩**（演示模式）。

### 接入真实大模型（二选一）

**方式 A · 环境变量（推荐，部署用）**

```bash
# .env.local 已为你创建好，把 Key 填进对应行即可
DEEPSEEK_API_KEY=sk-你的密钥
```

填完跑一键自检，确认 Key 有效：

```bash
npm run check:key
```

看到 `✅ DeepSeek 可用` 后重启 `npm run dev`，界面顶部会出现绿色的「真实模型」标记。

**方式 B · 界面填写**

右上角设置 → API 密钥 → 粘贴 Key → 选模型即可。仅存浏览器本地。

---

## 🏗️ 技术架构

```
浏览器 (React 19 Client Component)
   │  POST /api/chat  { messages, modelId, ... }
   ▼
Route Handler (app/api/chat/route.ts)      ← ReadableStream
   │  fetch(baseUrl/chat/completions, stream:true)
   ▼
大模型 OpenAI 兼容端点 (DeepSeek / OpenAI / 智谱 / 通义 / Kimi / 自定义)
```

统一 SSE 事件流：

```ts
data: {"type":"meta","model":"DeepSeek V3","mode":"live"}
data: {"type":"reasoning","content":"..."}
data: {"type":"delta","content":"你好"}
data: {"type":"done","usage":{...}}
```

目录结构：

```
src/
├── app/
│   ├── api/chat/route.ts     # 大模型流式网关（核心）
│   ├── api/stream/route.ts   # 原始演示接口（保留）
│   ├── layout.tsx            # metadata / SEO
│   ├── page.tsx              # 页面入口
│   ├── globals.css           # 主题与全部样式
│   ├── sitemap.ts / robots.ts / icon.svg
├── components/
│   ├── ChatApp.tsx           # 主应用与 SSE 消费
│   ├── Sidebar.tsx           # 会话管理
│   ├── SettingsPanel.tsx     # 设置抽屉
│   ├── MarkdownView.tsx      # Markdown + 高亮 + 复制
│   └── Icons.tsx             # 内联 SVG 图标（零依赖）
└── lib/
    ├── models.ts             # 模型注册表
    ├── demo.ts               # 演示模式引擎
    ├── storage.ts            # 本地持久化
    └── types.ts              # 类型定义
```

---

## 📦 部署（Vercel）

1. Push 到 GitHub，在 Vercel 导入仓库，框架自动识别 Next.js。
2. 在 Vercel 项目 Settings → Environment Variables 填入：
   - `DEEPSEEK_API_KEY`（必填，否则自动降级为演示模式）
   - `NEXT_PUBLIC_SITE_URL`（选填，你的实际域名，如 `https://nebula-ai-alpha.vercel.app`；不填则默认用该占位域名）
3. Deploy。首次 `npm run build` 需通过，本地可先执行 `npm run build && npm run start` 验证。

> SEO 域名（metadataBase / sitemap / robots）统一读取 `NEXT_PUBLIC_SITE_URL` 环境变量，部署后按需设置即可，无需改代码。

---

Built with Next.js 16 · React 19 · Tailwind CSS 4 · TypeScript
