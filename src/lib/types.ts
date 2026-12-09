export type Role = 'user' | 'assistant' | 'system';

export interface Message {
  id: string;
  role: Role;
  content: string;
  /** 推理模型（如 DeepSeek-R1）的思考过程 */
  reasoning?: string;
  createdAt: number;
  model?: string;
  error?: boolean;
  /** 思考耗时（毫秒），用于 UI 展示 */
  reasoningDuration?: number;
}

export interface Session {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  modelId: string;
  pinned?: boolean;
}

export interface ModelInfo {
  id: string;
  name: string;
  provider: string;
  description: string;
  /** 图标标识，对应 components/icons.tsx 中的 key */
  icon: 'sparkles' | 'brain' | 'openai' | 'zhipu' | 'qwen' | 'moon' | 'bolt';
  color: string;
  baseUrl: string;
  /** 该 service 实际使用的模型名 */
  model: string;
  context: string;
  badge?: string;
  /** 是否需要用户配置 Key（演示模式除外） */
  needsKey: boolean;
  envKey: string;
}

export interface Settings {
  modelId: string;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  /** 用户填入的 API Key，仅存本地 localStorage */
  apiKey: string;
  /** 自定义 OpenAI 兼容端点 */
  baseUrl: string;
  theme: 'dark' | 'light';
  /** 是否开启思维链展示 */
  showReasoning: boolean;
}

/** 后端 -> 前端的统一 SSE 事件 */
export type StreamEvent =
  | { type: 'meta'; model: string; mode: 'live' | 'demo' }
  | { type: 'reasoning'; content: string }
  | { type: 'delta'; content: string }
  | { type: 'done'; usage?: { prompt?: number; completion?: number; total?: number } }
  | { type: 'error'; message: string };
