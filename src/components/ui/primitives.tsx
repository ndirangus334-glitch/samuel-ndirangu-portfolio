import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { LuCircleAlert, LuCircleCheck, LuDownload, LuInfo, LuLoaderCircle } from 'react-icons/lu';
import { contact, profile, statusLabels, type ProjectStatus } from '../../data/portfolio';
import { loadCv } from '../../lib/cv';
import { inClaudeHost, openFileLink, prepareDownloads, saveFile } from '../../lib/download';
import { useLockBody, useReveal } from '../../lib/hooks';

/* Toasts ---------------------------------------------------------------- */
type Tone = 'ok' | 'info' | 'warn';
type Toast = { id: number; message: string; tone: Tone };
const ToastContext = createContext<(message: string, tone?: Tone) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((message: string, tone: Tone = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  const icon = { ok: LuCircleCheck, info: LuInfo, warn: LuCircleAlert };
  const color = { ok: 'text-ok', info: 'text-blue-soft', warn: 'text-warn' };
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-[80] flex flex-col items-center gap-2 px-4"
      >
        {toasts.map((t) => {
          const I = icon[t.tone];
          return (
            <div key={t.id} className="pop-in glass flex max-w-md items-start gap-2.5 rounded-xl px-4 py-3 text-[14px] shadow-2xl">
              <I aria-hidden className={`mt-0.5 size-4 shrink-0 ${color[t.tone]}`} />
              <span>{t.message}</span>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

/* CV download ------------------------------------------------------------ */
export async function downloadCv(toast: (m: string, t?: Tone) => void) {
  const bytes = await loadCv();
  if (!bytes) {
    if (!inClaudeHost()) {
      // The script couldn't read the file (e.g. page opened from disk); let the browser open it directly.
      openFileLink(profile.cv.url, profile.cv.fileName);
      toast('Opening the CV.', 'info');
      return;
    }
    toast(`The CV file couldn't be loaded. Email ${contact.email} to request it.`, 'warn');
    return;
  }
  const outcome = await saveFile(profile.cv.fileName, bytes, 'application/pdf');
  if (outcome === 'saved') toast('CV downloaded.');
  else if (outcome === 'started') toast('CV download started.');
  else if (outcome === 'declined') toast('Download cancelled.', 'info');
  else toast(`Downloads aren't available in this view. Email ${contact.email} to request the CV.`, 'warn');
}

export function CvButton({ className = 'btn btn-ghost', label = 'Download CV' }: { className?: string; label?: string }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void prepareDownloads();
    void loadCv(); // fetch ahead so the save happens within the click
  }, []);
  return (
    <button
      type="button"
      className={className}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await downloadCv(toast);
        } finally {
          setBusy(false);
        }
      }}
    >
      {busy ? <LuLoaderCircle aria-hidden className="size-4 animate-spin" /> : <LuDownload aria-hidden className="size-4" />}
      {label}
    </button>
  );
}

/* Section ---------------------------------------------------------------- */
export function Section({
  id,
  title,
  description,
  action,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line py-16 sm:py-20">
      <div ref={ref} className="reveal">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
          <div className="max-w-2xl">
            <h2 id={`${id}-title`} className="text-[28px] font-semibold leading-[1.1] text-fg sm:text-[34px]">
              {title}
            </h2>
            {description && <p className="mt-3 max-w-[62ch] text-[16px] text-muted">{description}</p>}
          </div>
          {action}
        </header>
        {children}
      </div>
    </section>
  );
}

/* Status badge ----------------------------------------------------------- */
const statusStyle: Record<ProjectStatus, string> = {
  completed: 'text-ok bg-ok/10 ring-ok/30',
  'in-development': 'text-warn bg-warn/10 ring-warn/30',
  concept: 'text-violet-soft bg-violet/10 ring-violet/35',
};
export function StatusBadge({ status, className = '' }: { status: ProjectStatus; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12.5px] font-medium ring-1 backdrop-blur-md ${statusStyle[status]} ${className}`}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {statusLabels[status]}
    </span>
  );
}

/* Monogram ---------------------------------------------------------------- */
/** Plain initials avatar. Set profile.avatarUrl to show a photo instead. */
export function Monogram({ size = 40 }: { size?: number }) {
  if (profile.avatarUrl) {
    return <img src={profile.avatarUrl} alt={profile.name} width={size} height={size} className="shrink-0 rounded-full object-cover" />;
  }
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className="grid shrink-0 place-items-center rounded-full border border-line-strong bg-ink-700 font-semibold tracking-tight text-fg"
    >
      {profile.initials}
    </span>
  );
}

/* Modal ------------------------------------------------------------------ */
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),textarea,select,[tabindex]:not([tabindex="-1"])';

export function Modal({
  open,
  onClose,
  labelledBy,
  children,
  className = '',
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useLockBody(open);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const items = () => (el ? Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)) : []);
    (items()[0] ?? el)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeRef.current();
      } else if (e.key === 'Tab') {
        const f = items();
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [open]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
      <div className="fade-in absolute inset-0 bg-ink-950/80 backdrop-blur-sm" onClick={() => closeRef.current()} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={`pop-in thin-scroll relative max-h-[94dvh] w-full overflow-y-auto rounded-t-[20px] border border-line-strong bg-ink-800 shadow-2xl sm:max-w-3xl sm:rounded-[20px] ${className}`}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
