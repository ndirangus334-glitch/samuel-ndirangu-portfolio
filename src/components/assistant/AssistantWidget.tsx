import { useEffect, useMemo, useRef, useState } from 'react';
import { LuArrowUpRight, LuMessageCircle, LuSendHorizontal, LuTrash2, LuX } from 'react-icons/lu';
import { getProvider, type ChatTurn } from '../../assistant/providers';
import type { AssistantReply, ReplyAction } from '../../assistant/knowledge';
import { assistantConfig } from '../../data/portfolio';
import { scrollToSection, useMediaQuery, useReducedMotion } from '../../lib/hooks';
import { CvButton, Monogram } from '../ui/primitives';

type Message = { id: number; role: 'user'; text: string } | { id: number; role: 'assistant'; reply: AssistantReply };

const welcome: AssistantReply = {
  paragraphs: [
    "Hi, I'm Samuel's AI Portfolio Assistant. Ask me about his skills, projects, AI training experience or how to get in touch.",
    "I answer only from what's on this site. If something isn't covered, I'll tell you.",
  ],
  grounded: true,
};

let nextId = 1;

function Action({ action, onNavigate }: { action: ReplyAction; onNavigate: (id: string) => void }) {
  const cls = 'inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-ink-900 px-3 text-[13px] text-fg/90 transition-colors hover:border-blue/50 hover:text-fg';
  if (action.href === 'cv') return <CvButton className={cls} label={action.label} />;
  if (action.href.startsWith('#'))
    return (
      <button type="button" className={cls} onClick={() => onNavigate(action.href.slice(1))}>
        {action.label}
      </button>
    );
  return (
    <a href={action.href} target="_blank" rel="noopener noreferrer" className={cls}>
      {action.label}
      <LuArrowUpRight aria-hidden className="size-3.5 text-muted" />
    </a>
  );
}

function ReplyBubble({ reply, onNavigate }: { reply: AssistantReply; onNavigate: (id: string) => void }) {
  return (
    <div className="max-w-[92%] space-y-2.5 rounded-2xl rounded-tl-md border border-line bg-ink-850 px-4 py-3 text-[14.5px] leading-relaxed text-fg/90">
      {reply.paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      {reply.bullets && (
        <ul className="space-y-1.5">
          {reply.bullets.map((b) => (
            <li key={b} className="relative pl-4 before:absolute before:left-0.5 before:top-[0.65em] before:size-[5px] before:rounded-[2px] before:bg-blue-soft">
              {b}
            </li>
          ))}
        </ul>
      )}
      {reply.actions && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {reply.actions.map((a) => (
            <Action key={a.label} action={a} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  );
}

export function AssistantWidget({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const provider = useMemo(getProvider, []);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  const desktop = useMediaQuery('(min-width: 640px)');

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
  }, [messages, typing, reduced]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, setOpen]);

  const asked = new Set(messages.filter((m) => m.role === 'user').map((m) => (m as { text: string }).text));
  const suggestions = assistantConfig.suggestedQuestions.filter((q) => !asked.has(q));

  const ask = async (raw: string) => {
    const question = raw.trim().slice(0, 500);
    if (!question || typing) return;
    setInput('');
    const history: ChatTurn[] = messages.map((m) => (m.role === 'user' ? { role: 'user', text: m.text } : { role: 'assistant', text: m.reply.paragraphs.join('\n') }));
    setMessages((m) => [...m, { id: nextId++, role: 'user', text: question }]);
    setTyping(true);
    const started = performance.now();
    const replies = await provider.ask(question, history);
    const wait = (reduced ? 120 : 520 + Math.min(question.length * 6, 420)) - (performance.now() - started);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    setTyping(false);
    setMessages((m) => [...m, ...replies.map((reply) => ({ id: nextId++, role: 'assistant' as const, reply }))]);
  };

  const navigate = (id: string) => {
    if (!desktop) setOpen(false);
    scrollToSection(id);
  };

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="assistant-panel"
        aria-label={open ? 'Close the portfolio assistant' : `Open ${assistantConfig.name}`}
        className="fixed bottom-4 right-4 z-50 inline-flex h-14 min-w-14 items-center justify-center gap-2 rounded-full bg-blue px-4 text-[15px] font-medium text-white shadow-[0_12px_30px_-12px_rgb(0_0_0/0.9)] ring-1 ring-white/15 transition-colors hover:bg-[#2f6df0] sm:bottom-6 sm:right-6 sm:px-5"
      >
        {open ? <LuX aria-hidden className="size-5" /> : <LuMessageCircle aria-hidden className="size-5" />}
        {!open && <span className="hidden sm:inline">Ask about Samuel</span>}
      </button>

      {open && (
        <div
          id="assistant-panel"
          role="dialog"
          aria-label={assistantConfig.name}
          className="pop-in fixed inset-x-2 bottom-[5.25rem] top-[4.5rem] z-50 flex origin-bottom-right flex-col overflow-hidden rounded-[20px] border border-line-strong bg-ink-800 shadow-[0_40px_90px_-30px_rgb(0_0_0/0.95)] sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[min(640px,calc(100dvh-8rem))] sm:w-[400px]"
        >
          <header className="flex items-center gap-3 border-b border-line bg-ink-900/70 px-4 py-3">
            <Monogram size={36} />
            <div className="min-w-0 flex-1">
              <p className="text-[14.5px] font-semibold leading-tight">{assistantConfig.name}</p>
              <p className="mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-[12.5px] text-muted">
                <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-ok" />
                Answers from this portfolio only
              </p>
            </div>
            <button
              type="button"
              className="icon-btn !size-9"
              onClick={() => setMessages([])}
              disabled={!messages.length || typing}
              aria-label="Clear conversation"
              title="Clear conversation"
            >
              <LuTrash2 aria-hidden className="size-4" />
            </button>
            <button type="button" className="icon-btn !size-9" onClick={() => setOpen(false)} aria-label="Close the portfolio assistant">
              <LuX aria-hidden className="size-[18px]" />
            </button>
          </header>

          <div ref={listRef} role="log" aria-live="polite" aria-label="Conversation" className="thin-scroll flex-1 space-y-3 overflow-y-auto px-4 py-4">
            <ReplyBubble reply={welcome} onNavigate={navigate} />
            {messages.length === 0 && (
              <div className="pt-1">
                <p className="mb-2 text-[12.5px] text-subtle">Suggested questions</p>
                <div className="flex flex-col items-start gap-1.5">
                  {assistantConfig.suggestedQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => ask(q)}
                      className="rounded-xl border border-blue/25 bg-blue/[0.07] px-3 py-2 text-left text-[14px] text-fg/90 transition-colors hover:border-blue/50 hover:bg-blue/[0.12]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m) =>
              m.role === 'user' ? (
                <div key={m.id} className="fade-in flex justify-end">
                  <p className="max-w-[85%] rounded-2xl rounded-tr-md bg-blue px-4 py-2.5 text-[14.5px] leading-relaxed text-white">{m.text}</p>
                </div>
              ) : (
                <div key={m.id} className="fade-in">
                  <ReplyBubble reply={m.reply} onNavigate={navigate} />
                </div>
              ),
            )}
            {typing && (
              <div className="flex" aria-label="Assistant is typing">
                <span className="flex items-center gap-1 rounded-2xl rounded-tl-md border border-line bg-ink-850 px-4 py-3.5">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="typing-dot size-1.5 rounded-full bg-muted" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </span>
              </div>
            )}
          </div>

          {messages.length > 0 && suggestions.length > 0 && (
            <div className="scroll-x flex gap-1.5 overflow-x-auto border-t border-line px-4 py-2.5">
              {suggestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={typing}
                  onClick={() => ask(q)}
                  className="shrink-0 rounded-full border border-line-strong bg-ink-900 px-3 py-1.5 text-[13px] text-fg/85 transition-colors hover:border-blue/50 disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Not a <form>: sandboxed previews block form submission, so Enter and Send are handled directly. */}
          <div className="flex items-center gap-2 border-t border-line bg-ink-900/60 p-3">
            <label htmlFor="assistant-input" className="sr-only">
              Ask a question about Samuel
            </label>
            <input
              ref={inputRef}
              id="assistant-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void ask(input);
                }
              }}
              enterKeyHint="send"
              placeholder="Ask about Samuel's work"
              autoComplete="off"
              maxLength={500}
              className="field !min-h-11 flex-1 !rounded-xl"
            />
            <button type="button" onClick={() => void ask(input)} disabled={!input.trim() || typing} className="btn btn-primary !size-11 !min-h-11 shrink-0 !p-0 disabled:opacity-40" aria-label="Send question">
              <LuSendHorizontal aria-hidden className="size-[18px]" />
            </button>
          </div>
          <p className="bg-ink-900/60 px-4 pb-2.5 text-center text-[12.5px] text-subtle">
            {assistantConfig.mode === 'local' ? 'Runs in your browser. No external AI service is called.' : 'Answers are limited to portfolio information.'}
          </p>
        </div>
      )}
    </>
  );
}
