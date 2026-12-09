import { DEFAULT_SETTINGS, DEFAULT_MODEL_ID } from './models';
import type { Session, Settings, Message } from './types';

const SESSIONS_KEY = 'nebula.sessions.v1';
const SETTINGS_KEY = 'nebula.settings.v1';
const ACTIVE_KEY = 'nebula.active.v1';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadSessions(): Session[] {
  if (typeof window === 'undefined') return [];
  const sessions = safeParse<Session[]>(localStorage.getItem(SESSIONS_KEY), []);
  return Array.isArray(sessions) ? sessions : [];
}

export function saveSessions(sessions: Session[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch { /* 超出配额时忽略 */ }
}

export function loadActiveId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACTIVE_KEY);
}

export function saveActiveId(id: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACTIVE_KEY, id);
}

export function loadSettings(): Settings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  const saved = safeParse<Partial<Settings>>(localStorage.getItem(SETTINGS_KEY), {});
  return { ...DEFAULT_SETTINGS, ...saved };
}

export function saveSettings(settings: Settings) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function createSession(modelId: string = DEFAULT_MODEL_ID): Session {
  const now = Date.now();
  return {
    id: `s_${now}_${Math.random().toString(36).slice(2, 8)}`,
    title: '新对话',
    messages: [],
    createdAt: now,
    updatedAt: now,
    modelId,
  };
}

export function createMessage(role: Message['role'], content: string, model?: string): Message {
  return {
    id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    role,
    content,
    createdAt: Date.now(),
    model,
  };
}

/** 用首条用户消息生成会话标题 */
export function titleFromMessage(content: string): string {
  const clean = content.replace(/\s+/g, ' ').trim();
  return clean.length > 18 ? `${clean.slice(0, 18)}…` : clean || '新对话';
}

export function formatTime(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const hh = d.getHours().toString().padStart(2, '0');
  const mm = d.getMinutes().toString().padStart(2, '0');
  if (sameDay) return `${hh}:${mm}`;
  return `${d.getMonth() + 1}/${d.getDate()} ${hh}:${mm}`;
}
