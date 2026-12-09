'use client';

import type { Settings } from '@/lib/types';
import { MODELS, getModel } from '@/lib/models';
import {
  IconClose, IconSparkles, IconShield, IconBrain, IconGlobe,
} from './Icons';

interface Props {
  settings: Settings;
  open: boolean;
  onChange: (next: Settings) => void;
  onClose: () => void;
}

export default function SettingsPanel({ settings, open, onChange, onClose }: Props) {
  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    onChange({ ...settings, [key]: value });
  };
  const current = getModel(settings.modelId);

  return (
    <>
      {open && <div className="drawer-backdrop" onClick={onClose} />}
      <div className={`drawer ${open ? 'drawer-open' : ''}`}>
        <div className="drawer-head">
          <div><h2>设置</h2><p>模型、参数与密钥都保存在你的浏览器本地</p></div>
          <button className="icon-btn" onClick={onClose} aria-label="关闭"><IconClose size={20} /></button>
        </div>

        <div className="drawer-body">
          {/* 模型选择 */}
          <section className="setting-sec">
            <div className="setting-sec-title"><IconSparkles size={16} /> 对话模型</div>
            <div className="model-grid">
              {MODELS.map((m) => {
                const active = m.id === settings.modelId;
                return (
                  <button
                    key={m.id}
                    className={`model-card ${active ? 'active' : ''}`}
                    onClick={() => set('modelId', m.id)}
                    style={{ '--model-color': m.color } as React.CSSProperties}
                  >
                    <div className="model-card-top">
                      <span className="model-card-name">{m.name}</span>
                      {m.badge && <span className="model-badge">{m.badge}</span>}
                    </div>
                    <div className="model-card-provider">{m.provider} · {m.context}</div>
                    <div className="model-card-desc">{m.description}</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 系统提示词 */}
          <section className="setting-sec">
            <div className="setting-sec-title"><IconBrain size={16} /> 系统提示词</div>
            <textarea
              className="setting-textarea"
              value={settings.systemPrompt}
              onChange={(e) => set('systemPrompt', e.target.value)}
              placeholder="给 AI 设定角色与回答风格…"
              rows={4}
            />
          </section>

          {/* 参数 */}
          <section className="setting-sec">
            <div className="setting-sec-title"><IconGlobe size={16} /> 生成参数</div>
            <div className="slider-row">
              <label>
                <span>创造性 <b>温度 {settings.temperature.toFixed(1)}</b></span>
                <input type="range" min="0" max="2" step="0.1" value={settings.temperature}
                  onChange={(e) => set('temperature', parseFloat(e.target.value))} />
                <small>越低越严谨，越高越有想象力</small>
              </label>
            </div>
            <div className="slider-row">
              <label>
                <span>最大回复长度 <b>{settings.maxTokens} tokens</b></span>
                <input type="range" min="256" max="8192" step="256" value={settings.maxTokens}
                  onChange={(e) => set('maxTokens', parseInt(e.target.value))} />
                <small>控制单次回复字数上限</small>
              </label>
            </div>
            <label className="switch-row">
              <span>展示思维链（推理模型）</span>
              <input type="checkbox" checked={settings.showReasoning}
                onChange={(e) => set('showReasoning', e.target.checked)} />
              <span className="switch" />
            </label>
          </section>

          {/* 密钥 */}
          <section className="setting-sec">
            <div className="setting-sec-title"><IconShield size={16} /> API 密钥</div>
            <div className="notice">
              不填也能用：系统会自动进入<b>演示模式</b>。填入后即用真实大模型流式输出。
              密钥仅存于本浏览器，请求直达服务端后转发，不会写入代码库。
            </div>
            <label className="field-label">API Key（{current.provider}）</label>
            <input
              className="setting-input"
              type="password"
              value={settings.apiKey}
              onChange={(e) => set('apiKey', e.target.value)}
              placeholder={current.needsKey ? 'sk-…' : '无需填写'}
              autoComplete="off"
            />
            {settings.modelId === 'custom' && (
              <>
                <label className="field-label">自定义端点 Base URL</label>
                <input
                  className="setting-input"
                  value={settings.baseUrl}
                  onChange={(e) => set('baseUrl', e.target.value)}
                  placeholder="https://your-api.com/v1"
                />
              </>
            )}
            <div className="key-tip">
              服务端环境变量优先级更高：在 <code>.env.local</code> 中配置{' '}
              <code>{current.envKey}</code> 后，全站通用且更安全（适合部署）。
            </div>
          </section>

          <section className="setting-sec">
            <div className="setting-sec-title">外观</div>
            <div className="theme-switch">
              <button className={settings.theme === 'dark' ? 'active' : ''} onClick={() => set('theme', 'dark')}>深色</button>
              <button className={settings.theme === 'light' ? 'active' : ''} onClick={() => set('theme', 'light')}>浅色</button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
