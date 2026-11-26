import type { CSSProperties } from 'react';
import { contact, metrics, profile, techStrip } from '../../data/portfolio';
import { CvButton, Monogram } from '../ui/primitives';

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

/** A plain profile card, like a business card: who, where, what, and how to reach him. */
function ProfileCard() {
  const rows = [
    { label: 'Based in', value: profile.location },
    { label: 'Focus', value: 'Software development, AI training and evaluation, IT support and networking' },
    { label: 'Email', value: contact.email, href: `mailto:${contact.email}` },
  ];
  return (
    <div className="enter rounded-[20px] border border-white/[0.1] bg-ink-800/80 p-6 shadow-[0_30px_60px_-40px_rgb(0_0_0/0.9)] backdrop-blur-sm" style={delay(260)}>
      <div className="flex items-center gap-4">
        <Monogram size={60} />
        <div className="min-w-0">
          <p className="text-[18px] font-semibold leading-tight">{profile.name}</p>
          <p className="mt-1 text-[14px] text-muted">{profile.title}</p>
        </div>
      </div>
      <dl className="mt-5 divide-y divide-line border-y border-line">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[88px_minmax(0,1fr)] gap-3 py-3 text-[14.5px]">
            <dt className="text-subtle">{r.label}</dt>
            <dd className="text-fg/90 [overflow-wrap:anywhere]">
              {r.href ? (
                <a href={r.href} className="underline decoration-line-strong underline-offset-4 hover:text-blue-soft hover:decoration-blue-soft">
                  {r.value}
                </a>
              ) : (
                r.value
              )}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 flex items-center gap-2 text-[14px] text-fg/90">
        <span aria-hidden className="live-dot size-2 shrink-0 rounded-full bg-ok" />
        {profile.availability}
      </p>
    </div>
  );
}

export function Overview() {
  return (
    <section id="overview" aria-labelledby="overview-title" className="relative pb-14 pt-10 sm:pt-14 lg:pt-16">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-12">
        <div>
          <p className="enter text-[15px] text-muted" style={delay(0)}>
            {profile.title}
          </p>
          <h1 id="overview-title" className="mt-4 text-[38px] font-semibold leading-[1.06] tracking-[-0.035em] text-fg sm:text-[50px] xl:text-[54px]">
            {['Building Software.', 'Evaluating AI.', 'Solving Problems.'].map((line, i) => (
              <span key={line} className="enter block" style={delay(80 + i * 90)}>
                {line}
              </span>
            ))}
          </h1>
          <p className="enter mt-6 max-w-[56ch] text-[17px] leading-relaxed text-muted" style={delay(380)}>
            {profile.intro}
          </p>
          <div className="enter mt-8 flex flex-wrap gap-3" style={delay(460)}>
            <a href="#contact" className="btn btn-primary">
              Contact me
            </a>
            <a href="#projects" className="btn btn-secondary">
              Explore projects
            </a>
            <CvButton className="btn btn-ghost" />
          </div>
        </div>
        <ProfileCard />
      </div>

      <div className="enter mt-14" style={delay(600)}>
        <h2 className="sr-only">Profile at a glance</h2>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-5">
          {metrics.map((m) => (
            <div key={m.label} className="flex flex-col gap-1 bg-ink-850 p-4 last:col-span-2 sm:p-5 lg:last:col-span-1">
              <dt className="text-[13.5px] text-muted">{m.label}</dt>
              <dd className="text-[21px] font-semibold leading-tight tracking-tight text-fg sm:text-[24px]">{m.value}</dd>
              <dd className="text-[13.5px] text-muted">{m.detail}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-baseline sm:gap-6">
        <h2 className="shrink-0 text-[13.5px] text-muted">Core technologies</h2>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[15px] text-fg/85">
          {techStrip.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
