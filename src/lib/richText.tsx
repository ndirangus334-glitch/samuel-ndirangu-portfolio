import type { ReactNode } from 'react';

/** Renders `inline code` inside a line of text. */
function inline(text: string, key: string): ReactNode[] {
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    part.length > 2 && part.startsWith('`') && part.endsWith('`') ? <code key={`${key}-${i}`}>{part.slice(1, -1)}</code> : part,
  );
}

/**
 * A tiny, safe markdown subset (React elements only, never raw HTML):
 * paragraphs, "- " bullet lists, `inline code` and ``` fenced code blocks.
 */
export function RichText({ text, className = '' }: { text: string; className?: string }) {
  const blocks: ReactNode[] = [];
  text.split(/```\n?/).forEach((part, i) => {
    if (i % 2 === 1) {
      blocks.push(
        <pre key={`pre-${i}`}>
          <code>{part.replace(/\n$/, '')}</code>
        </pre>,
      );
      return;
    }
    let para: string[] = [];
    let list: string[] = [];
    const flushPara = () => {
      if (para.length) {
        const k = `p-${i}-${blocks.length}`;
        blocks.push(<p key={k}>{inline(para.join(' '), k)}</p>);
        para = [];
      }
    };
    const flushList = () => {
      if (list.length) {
        const k = `ul-${i}-${blocks.length}`;
        blocks.push(
          <ul key={k}>
            {list.map((item, j) => (
              <li key={j}>{inline(item, `${k}-${j}`)}</li>
            ))}
          </ul>,
        );
        list = [];
      }
    };
    for (const line of part.split('\n')) {
      if (line.startsWith('- ')) {
        flushPara();
        list.push(line.slice(2));
      } else if (!line.trim()) {
        flushPara();
        flushList();
      } else {
        flushList();
        para.push(line.trim());
      }
    }
    flushPara();
    flushList();
  });
  return <div className={`rich ${className}`}>{blocks}</div>;
}

/** Counts words in prose, ignoring fenced code blocks. */
export function wordCount(text: string): number {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .split(/\s+/)
    .filter((w) => /[A-Za-z0-9]/.test(w)).length;
}
