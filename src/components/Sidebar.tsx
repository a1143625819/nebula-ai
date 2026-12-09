'use client';

import { useState } from 'react';
import type { Session } from '@/lib/types';
import { getModel } from '@/lib/models';
import { formatTime } from '@/lib/storage';
import {
  IconSparkles, IconPlus, IconTrash, IconSettings, IconPin,
  IconClose, IconExternal, IconLayers,
} from './Icons';

interface Props {
  sessions: Session[];
  activeId: string | null;
  open: boolean;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onClose: () => void;
  onOpenSettings: () => void;
}

export default function Sidebar({
  sessions, activeId, open, onSelect, onNew, onDelete, onTogglePin, onClose, onOpenSettings,
}: Props) {
  const [hovered, setHovered] = useState<string | null>(null);

  const sorted = [...sessions].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.updatedAt - a.updatedAt;
  });

  return (
    <>
      {open && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="sidebar-head">
          <div className="brand">
            <div className="brand-mark"><IconSparkles size={22} /></div>
            <div className="brand-text">
              <strong>Nebula<span> AI</span></strong>
              <small>全栈智能工作台</small>
            </div>
          </div>
          <button className="icon-btn mobile-only" onClick={onClose} aria-label="关闭菜单"><IconClose size={20} /></button>
        </div>

        <button className="new-chat-btn" onClick={onNew}>
          <IconPlus size={18} />
          <span>开启新对话</span>
          <kbd>⌘ K</kbd>
        </button>

        <div className="session-label">对话记录 <span>{sessions.length}</span></div>

        <div className="session-list">
          {sorted.length === 0 && (
            <div className="session-empty">还没有对话<br />点击上方按钮开始 ✨</div>
          )}
          {sorted.map((s) => {
            const model = getModel(s.modelId);
            return (
              <div
                key={s.id}
                className={`session-item ${s.id === activeId ? 'active' : ''}`}
                onClick={() => onSelect(s.id)}
                onMouseEnter={() => setHovered(s.id)}
                onMouseLeave={() => setHovered(null)}
              >
                <span className="session-dot" style={{ background: model.color }} />
                <div className="session-meta">
                  <div className="session-title">{s.title}</div>
                  <div className="session-sub">
                    {model.name} · {formatTime(s.updatedAt)} · {s.messages.length} 条
                  </div>
                </div>
                <div className="session-actions">
                  <button
                    className={`mini-btn ${s.pinned ? 'pinned' : ''}`}
                    onClick={(e) => { e.stopPropagation(); onTogglePin(s.id); }}
                    aria-label="置顶"
                    style={{ opacity: hovered === s.id || s.pinned ? 1 : 0 }}
                  ><IconPin size={14} /></button>
                  <button
                    className="mini-btn danger"
                    onClick={(e) => { e.stopPropagation(); onDelete(s.id); }}
                    aria-label="删除"
                    style={{ opacity: hovered === s.id ? 1 : 0 }}
                  ><IconTrash size={14} /></button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="sidebar-foot">
          <button className="foot-btn" onClick={onOpenSettings}>
            <IconSettings size={17} /> <span>设置与密钥</span>
          </button>
          <a className="foot-btn" href="https://nextjs.org/docs" target="_blank" rel="noopener noreferrer">
            <IconExternal size={16} /> <span>Next.js 文档</span>
          </a>
          <div className="foot-badge"><IconLayers size={14} /> App Router · Route Handlers · SSE</div>
        </div>
      </aside>
    </>
  );
}
