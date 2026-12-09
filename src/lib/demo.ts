/**
 * 演示模式回答生成器。
 * 当用户没有配置任何 API Key 时，用它产出高仿真的流式回答，
 * 保证作品开箱即用、演示时不冷场。（所有内容均为本地生成，不联网。）
 */

interface DemoAnswer {
  reasoning: string;
  content: string;
}

const REASONING =
  '用户的问题涉及具体实现。我先判断意图：需要给出可直接使用的代码，并解释核心原理。我按「结论 → 代码 → 原理 → 注意点」组织回答，代码块用对应语言标注，便于复制。';

function codeAnswer(topic: string, query: string): string {
  return `关于「${topic}」，我给你一份**可直接运行**的实现，并讲清楚它为什么这样写。

## 快速结论

核心是**用闭包保存状态 + 异步调度**。看清这一点，代码就很好懂。

\`\`\`typescript
/**
 * ${topic} —— 通用实现
 * @param fn 需要执行的函数
 * @param delay 延迟毫秒数
 */
function ${topic}(fn: (...args: any[]) => void, delay = 300) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return function (this: unknown, ...args: any[]) {
    if (timer) clearTimeout(timer);          // 每次触发先清掉上一次
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// 使用示例
const log = ${topic}((keyword: string) => {
  console.log('搜索：', keyword);
}, 500);
log('next');   // 只有最后一次会真正执行
log('nextjs');
\`\`\`

## 核心原理

| 步骤 | 发生了什么 | 为什么重要 |
| --- | --- | --- |
| 1 | 闭包持有 \`timer\` | 让多次调用共享同一个计时器引用 |
| 2 | 触发时先 \`clearTimeout\` | 丢弃尚未执行的旧任务 |
| 3 | 重新 \`setTimeout\` | 只在**停止触发** \`delay\` 毫秒后执行一次 |

> 💡 **关键点**：防抖适合「搜索框输入、窗口 resize」这类**只关心最终结果**的场景；如果你要的是「过程中也要响应」，那应该用**节流 throttle**。

## 在 Next.js 里的注意点

- 在客户端组件中使用时记得加 \`'use client'\`；
- 若绑定在输入框上，建议配合 \`useRef\` 保存函数引用，避免重复创建；
- 组件卸载时记得清理定时器，防止内存泄漏。

你刚才问我「${query.slice(0, 40)}」，如果是**具体业务场景**，把细节发我，我可以把它改成贴合你项目的版本。`;
}

function generalAnswer(query: string): string {
  return `好的，我来聊聊「${query.slice(0, 60)}」这个话题。

## 我的理解

这是一个很值得深入的问题。我会从**是什么、为什么、怎么做**三个层面来讲，尽量让你看完就能上手。

### 1. 先理清概念

- **本质**：把复杂问题拆成可管理的小块，逐块解决；
- **目标**：用最小的改动拿到最大的收益；
- **常见误区**：一上来就追求完美方案，忽略了可验证性。

### 2. 一个可落地的做法

\`\`\`bash
# 1. 明确目标与约束
# 2. 做一个最小可用版本（MVP）
# 3. 跑起来，观察数据
# 4. 迭代优化
\`\`\`

### 3. 进阶建议

> 真正拉开差距的，往往不是工具选得多炫，而是**对问题边界的理解**。先问清楚「不做什么」，再决定「做什么」。

如果你想要更具体的答案，可以补充：
1. 你的技术栈（比如 Vue / React / Next.js）；
2. 遇到的具体报错或现象；
3. 期望达到的效果。

这样我能给你**直接能复制粘贴**的方案，而不是泛泛而谈。`;
}

function writingAnswer(query: string): string {
  return `当然可以。围绕「${query.slice(0, 50)}」，我先给你一版结构清晰的文案：

---

## 标题：把复杂留给自己，把简单交给用户

**副标题** —— 一次关于体验与工程平衡的实践

### 开头

我们总以为用户想要更多功能，其实他们想要的只是**更少的选择、更快的答案**。

### 正文

一个好的产品，应该像一位体贴的管家：
- 该出现的，恰逢其时；
- 该隐去的，绝不打扰。

### 结尾

技术的价值，最终要落到**人的感受**上。这，就是我们坚持的细节。

---

如果你需要调整语气（更正式 / 更活泼）、篇幅或目标平台（公众号 / 小红书 / 官网），告诉我，我可以立刻改写一版。`;
}

export function generateDemoAnswer(query: string): DemoAnswer {
  const q = query.trim();
  const lower = q.toLowerCase();

  const codeKeywords = ['代码', '函数', '实现', '封装', 'hook', '组件', '防抖', '节流', '算法', 'debounce', 'throttle', 'ts', 'typescript', 'javascript', 'react', 'vue', '写一段', '怎么写'];
  const writeKeywords = ['文案', '写一篇', '标题', '公众号', '小红书', '邮件', '润色', '改写', '海报文案'];

  let content: string;
  if (writeKeywords.some((k) => lower.includes(k))) {
    content = writingAnswer(q);
  } else if (codeKeywords.some((k) => lower.includes(k))) {
    let topic = 'debounce';
    if (lower.includes('节流') || lower.includes('throttle')) topic = 'throttle';
    content = codeAnswer(topic, q);
  } else {
    content = generalAnswer(q);
  }

  return { reasoning: REASONING, content };
}
