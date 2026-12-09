'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { Message, Session, Settings, StreamEvent } from '@/lib/types';
import { MODELS, getModel } from '@/lib/models';
import {
  loadSessions, saveSessions, loadActiveId, saveActiveId,
  loadSettings, saveSettings, createSession, createMessage,
  titleFromMessage,
} from '@/lib/storage';
import Sidebar from './Sidebar';
import SettingsPanel from './SettingsPanel';
import MarkdownView from './MarkdownView';
import {
  IconSparkles, IconBrain, IconSend, IconStop, IconSettings, IconMenu,
  IconChevronDown, IconRefresh, IconDownload, IconCode, IconGlobe,
  IconLayers, IconBolt, IconCopy, IconCheck, MODEL_ICONS,
} from './Icons';

const QUICK_PROMPTS = [
  { icon: IconCode, title: '写一个防抖函数', desc: 'TypeScript 实现 + 原理讲解', prompt: '用 TypeScript 写一个防抖函数，并解释核心原理和适用场景' },
  { icon: IconBrain, title: '解释 RSC 原理', desc: '服务端组件与客户端组件的区别', prompt: '用大白话解释 Next.js 的 React Server Components 原理，以及它和客户端组件的区别' },
  { icon: IconLayers, title: '设计 API 接口', desc: 'RESTful 风格最佳实践', prompt: '帮我设计一个博客系统的 RESTful API 接口，包含增删改查和鉴权' },
  { icon: IconGlobe, title: 'SEO 优化清单', desc: 'Next.js 项目实战要点', prompt: '给我一份 Next.js 项目的 SEO 优化清单，按优先级排序' },
  { icon: IconBolt, title: '优化这段代码', desc: '性能与可读性提升', prompt: '如何优化一段 React 列表渲染代码的性能？给出具体做法' },
  { icon: IconSparkles, title: '起个炫酷名字', desc: 'AI 产品的命名灵感', prompt: '给我的 AI 全栈作品想 10 个炫酷的英文名字，并说明含义' },
];

export default function ChatApp() {
  // ---- 状态 ----
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [mode, setMode] = useState<'live' | 'demo' | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const hydrated = useRef(false);

  // ---- 初始化（localStorage） ----
  useEffect(() => {
    const s = loadSettings();
    setSettings(s);
    document.documentElement.dataset.theme = s.theme;
    let list = loadSessions();
    if (!list.length) {
      const first = createSession(s.modelId);
      list = [first];
      saveSessions(list);
      saveActiveId(first.id);
    }
    setSessions(list);
    const savedActive = loadActiveId();
    setActiveId(savedActive && list.some((x) => x.id === savedActive) ? savedActive : list[0].id);
    hydrated.current = true;
  }, []);

  // 持久化
  useEffect(() => { if (hydrated.current) saveSessions(sessions); }, [sessions]);
  useEffect(() => { if (hydrated.current && activeId) saveActiveId(activeId); }, [activeId]);
  useEffect(() => {
    if (settings && hydrated.current) {
      saveSettings(settings);
      document.documentElement.dataset.theme = settings.theme;
    }
  }, [settings]);

  const active = sessions.find((s) => s.id === activeId) ?? null;
  const currentModel = settings ? getModel(settings.modelId) : getModel('');

  // 自动滚动到底部
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [active?.messages, thinking]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        newChat();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ---- 会话操作 ----
  const newChat = useCallback(() => {
    if (!settings) return;
    const s = createSession(settings.modelId);
    setSessions((prev) => [s, ...prev]);
    setActiveId(s.id);
    setSidebarOpen(false);
    setInput('');
    setTimeout(() => inputRef.current?.focus(), 100);
  }, [settings]);

  const deleteSession = (id: string) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      const list = next.length ? next : [createSession(settings?.modelId)];
      if (activeId === id) setActiveId(list[0].id);
      return list;
    });
  };

  const togglePin = (id: string) => {
    setSessions((prev) => prev.map((s) => s.id === id ? { ...s, pinned: !s.pinned } : s));
  };

  const updateActiveMessages = (updater: (msgs: Message[]) => Message[]) => {
    setSessions((prev) => prev.map((s) => {
      if (s.id !== activeId) return s;
      return { ...s, messages: updater(s.messages), updatedAt: Date.now() };
    }));
  };

  // ---- 发送消息（SSE 流式） ----
  const send = useCallback(async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || streaming || !settings || !activeId) return;

    const userMsg = createMessage('user', content);
    const assistantMsg = createMessage('assistant', '', currentModel.name);
    setInput('');
    setMode(null);
    setThinking(true);
    setStreaming(true);

    updateActiveMessages((msgs) => {
      const isFirst = msgs.length === 0;
      setSessions((prev) => prev.map((s) => s.id === activeId
        ? { ...s, title: isFirst ? titleFromMessage(content) : s.title }
        : s));
      return [...msgs, userMsg, assistantMsg];
    });

    const controller = new AbortController();
    abortRef.current = controller;

    const patchLast = (patch: (m: Message) => Message) => {
      updateActiveMessages((msgs) => {
        const next = [...msgs];
        if (next.length) next[next.length - 1] = patch(next[next.length - 1]);
        return next;
      });
    };

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          messages: [...(active?.messages ?? []), userMsg].map((m) => ({ role: m.role, content: m.content })),
          modelId: settings.modelId,
          systemPrompt: settings.systemPrompt,
          temperature: settings.temperature,
          maxTokens: settings.maxTokens,
          apiKey: settings.apiKey,
          baseUrl: settings.baseUrl,
        }),
      });

      if (!res.ok || !res.body) throw new Error(`请求失败：${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let gotContent = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let idx: number;
        while ((idx = buffer.indexOf('\n\n')) !== -1) {
          const raw = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 2);
          const line = raw.split('\n').find((l) => l.startsWith('data:'));
          if (!line) continue;
          const data = line.slice(5).trim();
          if (!data) continue;
          let ev: StreamEvent;
          try { ev = JSON.parse(data); } catch { continue; }
          patchLast((m) => {
            switch (ev.type) {
              case 'meta':
                setMode(ev.mode);
                setThinking(false);
                return { ...m, model: ev.model };
              case 'reasoning':
                if (!settings.showReasoning) return m;
                return { ...m, reasoning: (m.reasoning ?? '') + ev.content };
              case 'delta':
                gotContent = true;
                setThinking(false);
                return { ...m, content: m.content + ev.content };
              case 'done':
                return m;
              case 'error':
                return { ...m, content: m.content || `⚠️ ${ev.message}`, error: true };
              default:
                return m;
            }
          });
        }
      }
      if (!gotContent) {
        patchLast((m) => ({ ...m, content: m.content || '（模型返回为空，请重试）', error: true }));
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        patchLast((m) => ({ ...m, content: `⚠️ 连接失败：${(err as Error).message}`, error: true }));
      }
    } finally {
      setStreaming(false);
      setThinking(false);
      abortRef.current = null;
    }
  }, [input, streaming, settings, activeId, currentModel.name, active?.messages]);

  const stop = () => abortRef.current?.abort();

  const regenerate = () => {
    if (!active || streaming) return;
    const msgs = [...active.messages];
    // 找到最后一条用户消息，截掉其后的回复
    let lastUser = -1;
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i].role === 'user') { lastUser = i; break; }
    }
    if (lastUser < 0) return;
    const userText = msgs[lastUser].content;
    updateActiveMessages(() => msgs.slice(0, lastUser + 1));
    setTimeout(() => send(userText), 0);
  };

  const copyMessage = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch { /* 忽略 */ }
  };

  const exportChat = () => {
    if (!active) return;
    const text = active.messages
      .map((m) => `## ${m.role === 'user' ? '🧑 我' : `🤖 ${m.model ?? 'AI'}`}\n\n${m.content}`)
      .join('\n\n---\n\n');
    const blob = new Blob([`# ${active.title}\n\n${text}`], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${active.title.replace(/[\\/:*?"<>|]/g, '')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!settings) {
    return <div className="loading-screen"><div className="spinner" /><p>正在加载 Nebula AI…</p></div>;
  }

  const ModelIcon = MODEL_ICONS[currentModel.icon] ?? IconSparkles;
  const messages = active?.messages ?? [];

  return (
    <div className="app-shell">
      <Sidebar
        sessions={sessions}
        activeId={activeId}
        open={sidebarOpen}
        onSelect={(id) => { setActiveId(id); setSidebarOpen(false); }}
        onNew={newChat}
        onDelete={deleteSession}
        onTogglePin={togglePin}
        onClose={() => setSidebarOpen(false)}
        onOpenSettings={() => { setSettingsOpen(true); setSidebarOpen(false); }}
      />

      <main className="main">
        {/* 顶部栏 */}
        <header className="topbar">
          <button className="icon-btn mobile-only" onClick={() => setSidebarOpen(true)} aria-label="菜单"><IconMenu size={20} /></button>

          <div className="model-selector-wrap">
            <button className="model-selector" onClick={() => setModelOpen(!modelOpen)}>
              <span className="model-selector-icon" style={{ color: currentModel.color }}><ModelIcon size={18} /></span>
              <span className="model-selector-name">{currentModel.name}</span>
              <span className="model-selector-provider">{currentModel.provider}</span>
              <IconChevronDown size={15} />
            </button>
            {modelOpen && (
              <>
                <div className="model-menu-backdrop" onClick={() => setModelOpen(false)} />
                <div className="model-menu">
                  {MODELS.map((m) => {
                    const Ico = MODEL_ICONS[m.icon] ?? IconSparkles;
                    return (
                      <button key={m.id} className={m.id === settings.modelId ? 'active' : ''}
                        onClick={() => { setSettings({ ...settings, modelId: m.id }); setModelOpen(false); }}>
                        <span style={{ color: m.color }}><Ico size={17} /></span>
                        <span className="mm-text"><b>{m.name}</b><small>{m.description}</small></span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          <div className="topbar-right">
            {mode && (
              <span className={`mode-pill ${mode}`}>
                <span className="pulse-dot" /> {mode === 'live' ? '真实模型' : '演示模式'}
              </span>
            )}
            <button className="icon-btn" onClick={exportChat} title="导出对话"><IconDownload size={18} /></button>
            <button className="icon-btn" onClick={() => setSettingsOpen(true)} title="设置"><IconSettings size={18} /></button>
          </div>
        </header>

        {/* 消息区 */}
        <div className="chat-scroll" ref={scrollRef}>
          {messages.length === 0 ? (
            <Welcome onPrompt={(p) => { setInput(p); inputRef.current?.focus(); }} modelName={currentModel.name} />
          ) : (
            <div className="messages">
              {messages.map((m) => (
                <div key={m.id} className={`msg-row ${m.role}`}>
                  <div className={`avatar ${m.role}`}>
                    {m.role === 'user' ? '我' : <ModelIcon size={18} />}
                  </div>
                  <div className="msg-body">
                    <div className="msg-head">
                      <strong>{m.role === 'user' ? '你' : (m.model ?? 'AI 助手')}</strong>
                      <span>{new Date(m.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>

                    {m.reasoning && settings.showReasoning && (
                      <details className="reasoning" open={streaming}>
                        <summary><IconBrain size={14} /> 思考过程</summary>
                        <div>{m.reasoning}</div>
                      </details>
                    )}

                    {m.content ? (
                      <div className={`bubble ${m.role}`}>
                        {m.role === 'user' ? <p>{m.content}</p> : <MarkdownView content={m.content} />}
                      </div>
                    ) : (
                      thinking && m.role === 'assistant' && <div className="typing"><i /><i /><i /></div>
                    )}

                    {m.role === 'assistant' && m.content && !streaming && (
                      <div className="msg-tools">
                        <button onClick={() => copyMessage(m.id, m.content)}>
                          {copiedId === m.id ? <IconCheck size={14} /> : <IconCopy size={14} />}
                          {copiedId === m.id ? '已复制' : '复制'}
                        </button>
                        <button onClick={regenerate}><IconRefresh size={14} /> 重新生成</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 输入区 */}
        <div className="composer-wrap">
          <div className="composer">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
              }}
              placeholder={`给 ${currentModel.name} 发送消息…（Enter 发送 / Shift+Enter 换行）`}
              rows={1}
              disabled={streaming}
            />
            {streaming ? (
              <button className="send-btn stop" onClick={stop} title="停止生成"><IconStop size={19} /></button>
            ) : (
              <button className="send-btn" onClick={() => send()} disabled={!input.trim()} title="发送"><IconSend size={19} /></button>
            )}
          </div>
          <div className="composer-note">
            内容由 AI 生成，请注意甄别 · 支持 Markdown 与代码高亮 · 按 <kbd>⌘ K</kbd> 新建对话
          </div>
        </div>
      </main>

      <SettingsPanel settings={settings} open={settingsOpen}
        onChange={setSettings} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}

function Welcome({ onPrompt, modelName }: { onPrompt: (p: string) => void; modelName: string }) {
  return (
    <div className="welcome">
      <div className="welcome-glow" />
      <div className="welcome-logo"><IconSparkles size={34} /></div>
      <h1>你好，我是 <span className="gradient-text">Nebula AI</span></h1>
      <p className="welcome-sub">基于 Next.js 16 App Router 构建的全栈智能工作台，此刻由 <b>{modelName}</b> 为你服务。<br />问我任何问题，或者从下面的灵感开始。</p>

      <div className="prompt-grid">
        {QUICK_PROMPTS.map((q) => {
          const Ico = q.icon;
          return (
            <button key={q.title} className="prompt-card" onClick={() => onPrompt(q.prompt)}>
              <div className="prompt-icon"><Ico size={19} /></div>
              <div><div className="prompt-title">{q.title}</div><div className="prompt-desc">{q.desc}</div></div>
              <IconSparkles className="prompt-arrow" size={15} />
            </button>
          );
        })}
      </div>

      <div className="welcome-feats">
        <span><span className="feat-dot" /> 流式 SSE 输出</span>
        <span><span className="feat-dot" /> 真实大模型</span>
        <span><span className="feat-dot" /> Markdown 高亮</span>
        <span><span className="feat-dot" /> 多会话管理</span>
      </div>
    </div>
  );
}
