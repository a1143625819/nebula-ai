import type { Metadata, Viewport } from 'next';
import './globals.css';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://nebula-ai-alpha.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Nebula AI · 全栈智能工作台',
    template: '%s | Nebula AI',
  },
  description:
    '基于 Next.js 16 App Router 与 Route Handlers 构建的全栈 AI 工作台：ReadableStream 驱动的 SSE 流式输出，支持 DeepSeek / OpenAI / 智谱 / 通义等大模型，多会话管理、Markdown 代码高亮、炫酷暗色界面。',
  keywords: ['Next.js', 'AI', 'SSE', '流式输出', 'DeepSeek', '全栈', 'App Router', 'Route Handlers'],
  authors: [{ name: 'Nebula AI' }],
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    url: '/',
    siteName: 'Nebula AI',
    title: 'Nebula AI · 全栈智能工作台',
    description: 'Next.js 16 + SSE 流式输出 + 真实大模型，一个能直接上线的全栈 AI 作品。',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nebula AI · 全栈智能工作台',
    description: 'Next.js 16 App Router + Route Handlers + ReadableStream SSE 流式对话。',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#0a0a12',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="zh-CN" data-theme="dark" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
