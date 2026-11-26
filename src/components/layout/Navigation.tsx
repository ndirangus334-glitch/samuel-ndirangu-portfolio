import { useEffect, useRef } from 'react';
import { LuChevronRight, LuMenu, LuMessageCircle, LuX } from 'react-icons/lu';
import { contact, navItems, profile, type SectionId } from '../../data/portfolio';
import { scrollToSection, useLockBody } from '../../lib/hooks';
import { Icon } from '../ui/icons';
import { CvButton, Monogram } from '../ui/primitives';

const ROW = 42; // nav row height (40px) + gap (2px)

function Availability({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`flex items-center gap-2 ${compact ? 'text-[13px]' : 'text-[13.5px]'} text-fg/90`}>
      <span aria-hidden className="live-dot size-2 shrink-0 rounded-full bg-ok" />
      Available for remote work
    </span>
  );
}

function SocialLinks() {
  const links = [
    { href: contact.github, label: 'GitHub' },
    { href: contact.linkedin, label: 'LinkedIn' },
    { href: `mailto:${contact.email}`, label: 'Email' },
  ];
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13.5px]">
      {links.map(({ href, label }) => (
        <a
          key={label}
          href={href}
          target={href.startsWith('http') ? '_blank' : undefined}
          rel="noopener noreferrer"
          className="py-1 text-muted underline-offset-4 hover:text-fg hover:underline"
        >
          {label}
        </a>
      ))}
    </div>
  );
}

export function Sidebar({ active }: { active: SectionId }) {
  const index = Math.max(0, navItems.findIndex((n) => n.id === active));
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col border-r border-line bg-ink-900/85 backdrop-blur-xl lg:flex">
      <div className="px-5 pb-4 pt-6">
        <a href="#overview" className="flex items-center gap-3">
          <Monogram size={44} />
          <span className="min-w-0">
            <span className="block text-[15.5px] font-semibold leading-tight">{profile.name}</span>
            <span className="mt-1 block text-[13px] leading-tight text-muted">{profile.title}</span>
          </span>
        </a>
        <div className="mt-5 rounded-xl border border-ok/20 bg-ok/[0.06] px-3 py-2.5">
          <Availability />
        </div>
      </div>
      <nav aria-label="Sections" className="thin-scroll flex-1 overflow-y-auto px-3 py-2">
        <div className="relative">
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 h-10 rounded-xl bg-white/[0.06] ring-1 ring-white/[0.07] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateY(${index * ROW}px)` }}
          />
          <ul className="relative flex flex-col gap-0.5">
            {navItems.map((item) => {
              const current = item.id === active;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={current ? 'location' : undefined}
                    className={`flex h-10 items-center gap-3 rounded-xl px-3 text-[14.5px] transition-colors ${
                      current ? 'text-fg' : 'text-muted hover:text-fg'
                    }`}
                  >
                    <Icon name={item.icon} className={`size-[18px] transition-colors ${current ? 'text-blue-soft' : ''}`} />
                    {item.label}
                    {item.id === 'evaluation-lab' && (
                      <span className="ml-auto text-[12px] text-subtle">Demo</span>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
      <div className="space-y-3 border-t border-line p-4">
        <CvButton className="btn btn-primary w-full" />
        <div className="pl-1">
          <SocialLinks />
        </div>
      </div>
    </aside>
  );
}

export function Topbar({
  active,
  menuOpen,
  onOpenMenu,
  onOpenAssistant,
}: {
  active: SectionId;
  menuOpen: boolean;
  onOpenMenu: () => void;
  onOpenAssistant: () => void;
}) {
  const label = navItems.find((n) => n.id === active)?.label ?? 'Overview';
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-line bg-ink-950/75 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-[1180px] items-center gap-3 px-4 sm:px-6 lg:px-10">
        <a href="#overview" className="flex min-w-0 items-center gap-2.5 lg:hidden">
          <Monogram size={32} />
          <span className="truncate text-[15px] font-semibold">{profile.name}</span>
        </a>
        <p className="hidden items-center gap-2 text-[14px] lg:flex">
          <span className="text-muted">Portfolio</span>
          <LuChevronRight aria-hidden className="size-4 text-subtle" />
          <span key={label} className="fade-in font-medium text-fg">
            {label}
          </span>
        </p>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <span className="hidden xl:inline-flex">
            <span className="chip !text-fg/85">
              <span aria-hidden className="live-dot size-1.5 rounded-full bg-ok" />
              {profile.availability}
            </span>
          </span>
          <button type="button" onClick={onOpenAssistant} className="btn btn-ghost btn-sm !px-2.5 sm:!px-3" aria-label="Ask the portfolio assistant">
            <LuMessageCircle aria-hidden className="size-4" />
            <span className="hidden sm:inline">Ask a question</span>
          </button>
          <a href="#contact" className="btn btn-primary btn-sm hidden sm:inline-flex">
            Contact me
          </a>
          <button
            type="button"
            className="icon-btn lg:hidden"
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={onOpenMenu}
          >
            <LuMenu aria-hidden className="size-5" />
          </button>
        </div>
      </div>
    </header>
  );
}

export function MobileNav({ open, onClose, active }: { open: boolean; onClose: () => void; active: SectionId }) {
  const panelRef = useRef<HTMLDivElement>(null);
  useLockBody(open);
  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>('a,button')?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[55] lg:hidden">
      <div className="fade-in absolute inset-0 bg-ink-950/80 backdrop-blur-sm" onClick={onClose} />
      <div
        ref={panelRef}
        id="mobile-nav"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        className="pop-in absolute inset-x-2 top-2 max-h-[calc(100dvh-1rem)] overflow-y-auto rounded-[20px] border border-line-strong bg-ink-800 p-4 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 pb-3">
          <div className="flex items-center gap-3">
            <Monogram size={38} />
            <div>
              <p className="text-[15px] font-semibold leading-tight">{profile.name}</p>
              <p className="text-[13px] leading-tight text-muted">{profile.title}</p>
            </div>
          </div>
          <button type="button" className="icon-btn" aria-label="Close navigation menu" onClick={onClose}>
            <LuX aria-hidden className="size-5" />
          </button>
        </div>
        <nav aria-label="Sections">
          <ul className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => {
                    // Close first so the page is scrollable again, then move to the section.
                    e.preventDefault();
                    onClose();
                    setTimeout(() => scrollToSection(item.id), 30);
                  }}
                  aria-current={item.id === active ? 'location' : undefined}
                  className={`flex min-h-12 items-center gap-2.5 rounded-xl border px-3 text-[14.5px] ${
                    item.id === active ? 'border-blue/40 bg-blue/10 text-fg' : 'border-line bg-ink-850 text-fg/85'
                  }`}
                >
                  <Icon name={item.icon} className="size-[18px] shrink-0 text-blue-soft" />
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <Availability compact />
          <SocialLinks />
        </div>
        <CvButton className="btn btn-primary mt-4 w-full" />
      </div>
    </div>
  );
}
