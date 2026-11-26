import { useState } from 'react';
import { LuArrowUp, LuArrowUpRight, LuCheck, LuCopy } from 'react-icons/lu';
import { contact, profile, referees } from '../../data/portfolio';
import { CvButton, Section, useToast } from '../ui/primitives';

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const toast = useToast();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="icon-btn !size-9 shrink-0"
      aria-label={label}
      title={label}
      onClick={async () => {
        if (await copy(value)) {
          setDone(true);
          toast('Email address copied.');
          setTimeout(() => setDone(false), 1800);
        } else toast(`Copy isn't available here. The address is ${value}.`, 'warn');
      }}
    >
      {done ? <LuCheck aria-hidden className="size-4 text-ok" /> : <LuCopy aria-hidden className="size-4" />}
    </button>
  );
}

/** Composes an email in the visitor's own mail app. Nothing is sent from this site. */
function MessageComposer() {
  const toast = useToast();
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const body = `${message.trim()}${name.trim() ? `\n\n${name.trim()}` : ''}`;
  const subj = subject.trim() || 'Hello from your portfolio';
  const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
  const check = () => {
    if (!message.trim()) {
      setError('Write a message first.');
      return false;
    }
    setError('');
    return true;
  };
  return (
    <div className="tile flex flex-col gap-4 p-5 sm:p-6">
      <div>
        <h3 className="text-[17px] font-semibold">Write an email</h3>
        <p className="mt-1 text-[14px] text-muted">This opens your own email app with the message filled in. Nothing is sent from this website.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-[14px]">
          <span className="text-fg/85">Your name</span>
          <input id="contact-name" className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </label>
        <label className="grid gap-1.5 text-[14px]">
          <span className="text-fg/85">Subject</span>
          <input id="contact-subject" className="field" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Remote role" />
        </label>
      </div>
      <label className="grid gap-1.5 text-[14px]">
        <span className="text-fg/85">Message</span>
        <textarea
          id="contact-message"
          className="field min-h-[130px] resize-y"
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (error) setError('');
          }}
          aria-invalid={!!error}
          aria-describedby={error ? 'contact-error' : undefined}
        />
      </label>
      {error && (
        <p id="contact-error" role="alert" className="-mt-2 text-[13.5px] text-bad">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <a
          href={mailto}
          className="btn btn-primary"
          onClick={(e) => {
            if (!check()) e.preventDefault();
          }}
        >
          Open in email app
        </a>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={async () => {
            if (!check()) return;
            const text = `To: ${contact.email}\nSubject: ${subj}\n\n${body}`;
            if (await copy(text)) toast('Message copied. Paste it into any email app.');
            else toast(`Copy isn't available here. Email ${contact.email} directly.`, 'warn');
          }}
        >
          Copy message
        </button>
      </div>
    </div>
  );
}

export function Contact() {
  const rows = [
    { label: 'Email', value: contact.email, href: `mailto:${contact.email}`, copy: true },
    { label: 'LinkedIn', value: contact.linkedinLabel, href: contact.linkedin, external: true },
    { label: 'GitHub', value: contact.githubLabel, href: contact.github, external: true },
    { label: 'Location', value: contact.location },
  ];
  return (
    <Section id="contact" title="Contact" description="Open to remote roles and projects in software development, AI training and AI evaluation.">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <h3 className="text-[24px] font-semibold leading-tight">Get in touch</h3>
          <p className="mt-2 max-w-[48ch] text-[16px] text-muted">Email is the quickest way to reach me. I'm {profile.availability.toLowerCase()}.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`mailto:${contact.email}`} className="btn btn-primary">
              Contact me
            </a>
            <CvButton className="btn btn-secondary" />
          </div>
          <dl className="mt-8 border-t border-line">
            {rows.map((r) => (
              <div key={r.label} className="grid min-h-[56px] grid-cols-[92px_minmax(0,1fr)_auto] items-center gap-3 border-b border-line py-2">
                <dt className="text-[14px] text-subtle">{r.label}</dt>
                <dd className="min-w-0 text-[15.5px]">
                  {r.href ? (
                    <a
                      href={r.href}
                      target={r.external ? '_blank' : undefined}
                      rel={r.external ? 'noopener noreferrer' : undefined}
                      className="inline-flex max-w-full items-center gap-1 text-fg hover:text-blue-soft"
                    >
                      <span className="[overflow-wrap:anywhere]">{r.value}</span>
                      {r.external && <LuArrowUpRight aria-hidden className="size-3.5 shrink-0 text-muted" />}
                    </a>
                  ) : (
                    <span className="text-fg">{r.value}</span>
                  )}
                </dd>
                <dd>{r.copy ? <CopyButton value={r.value} label="Copy email address" /> : null}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[14px] text-muted">{referees}</p>
        </div>
        <MessageComposer />
      </div>
    </Section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-3 px-4 py-8 pb-28 text-[13.5px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
        <p>
          © {new Date().getFullYear()} {profile.name}. Built with React, TypeScript and Tailwind CSS.
        </p>
        <a href="#overview" className="inline-flex items-center gap-1.5 self-start hover:text-fg sm:self-auto">
          <LuArrowUp aria-hidden className="size-4" />
          Back to top
        </a>
      </div>
    </footer>
  );
}
