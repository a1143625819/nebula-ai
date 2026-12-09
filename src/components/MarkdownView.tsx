'use client';

import { useState, ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { IconCopy, IconCheck } from './Icons';

/** 轻量正则高亮：零依赖，覆盖常见语言的关键类型 */
function highlight(code: string): ReactNode[] {
  const tokenRe = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|return|if|else|for|while|class|new|async|await|import|export|from|default|interface|type|extends|implements|public|private|static|readonly|this|true|false|null|undefined|void|try|catch|throw|switch|case|break|continue)\b|\b\d+(?:\.\d+)?\b)/g;
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  while ((match = tokenRe.exec(code)) !== null) {
    if (match.index > last) nodes.push(code.slice(last, match.index));
    const t = match[0];
    let cls = '';
    if (/^(\/\/|\/\*|#)/.test(t)) cls = 'tok-com';
    else if (/^["'`]/.test(t)) cls = 'tok-str';
    else if (/^\d/.test(t)) cls = 'tok-num';
    else cls = 'tok-kw';
    nodes.push(<span key={i++} className={cls}>{t}</span>);
    last = tokenRe.lastIndex;
  }
  if (last < code.length) nodes.push(code.slice(last));
  return nodes;
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { /* 忽略 */ }
  };
  return (
    <div className="code-block">
      <div className="code-bar">
        <span className="code-lang">{language || 'text'}</span>
        <button type="button" className="code-copy" onClick={copy} aria-label="复制代码">
          {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
          {copied ? '已复制' : '复制'}
        </button>
      </div>
      <pre><code>{highlight(code)}</code></pre>
    </div>
  );
}

export default function MarkdownView({ content }: { content: string }) {
  return (
    <div className="markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const raw = String(children).replace(/\n$/, '');
            // 有 language 标注或换行内容 → 视为代码块
            if (match || raw.includes('\n')) {
              return <CodeBlock language={match?.[1] ?? ''} code={raw} />;
            }
            return <code className="inline-code" {...props}>{children}</code>;
          },
          // 避免代码块被 pre 重复包裹
          pre({ children }) {
            return <>{children}</>;
          },
          a({ children, href }) {
            return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
