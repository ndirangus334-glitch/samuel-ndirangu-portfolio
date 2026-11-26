import { useMemo, useState } from 'react';
import { LuArrowLeft, LuArrowRight, LuArrowUpRight, LuX } from 'react-icons/lu';
import { projects, statusLabels, type Project, type ProjectLink, type ProjectStatus } from '../../data/portfolio';
import { scrollToSection } from '../../lib/hooks';
import { Modal, Section, StatusBadge } from '../ui/primitives';
import { ProjectArt } from './ProjectArt';

type Filter = 'all' | ProjectStatus;

function LinkButton({ link, onNavigate, size = 'btn-sm' }: { link: ProjectLink; onNavigate?: () => void; size?: string }) {
  if (link.kind === 'internal') {
    return (
      <a
        href={link.href}
        className={`btn btn-ghost ${size}`}
        onClick={(e) => {
          e.preventDefault();
          onNavigate?.();
          scrollToSection(link.href.slice(1));
        }}
      >
        {link.label}
      </a>
    );
  }
  return (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={`btn btn-ghost ${size}`}>
      {link.label}
      <LuArrowUpRight aria-hidden className="size-3.5 text-muted" />
    </a>
  );
}

function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const link = project.links[0];
  return (
    <article className="panel group flex flex-col overflow-hidden transition-colors hover:border-line-strong">
      <button type="button" onClick={onOpen} className="relative block aspect-[16/9] overflow-hidden border-b border-line text-left" aria-label={`View details for ${project.title}`}>
        <ProjectArt project={project} className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]" />
      </button>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="flex items-center gap-3">
            <StatusBadge status={project.status} />
            {project.year && <span className="text-[13.5px] tabular text-muted">{project.year}</span>}
          </span>
          {!project.image && <span className="text-[12.5px] text-subtle">Image is a mockup</span>}
        </div>
        <h3 className="text-[18.5px] font-semibold leading-snug">{project.title}</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{project.description}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technology stack">
          {project.tech.map((t) => (
            <li key={t} className="chip">
              {t}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
          <button type="button" onClick={onOpen} className="btn btn-secondary btn-sm">
            View details
          </button>
          {link && <LinkButton link={link} />}
        </div>
      </div>
    </article>
  );
}

function ProjectDetail({ index, onClose, onMove }: { index: number; onClose: () => void; onMove: (i: number) => void }) {
  const p = projects[index];
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  return (
    <>
      <div className="relative aspect-[16/9] overflow-hidden border-b border-line sm:aspect-[16/8]">
        <ProjectArt project={p} />
        <button type="button" onClick={onClose} aria-label="Close project details" className="icon-btn glass absolute right-3 top-3 !text-fg">
          <LuX aria-hidden className="size-5" />
        </button>
      </div>
      <div className="p-5 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-3">
            <StatusBadge status={p.status} />
            {p.year && <span className="text-[13.5px] tabular text-muted">{p.year}</span>}
          </span>
          {!p.image && <span className="text-[12.5px] text-subtle">Image is a mockup</span>}
        </div>
        <h2 id="project-dialog-title" className="mt-3 text-[24px] font-semibold leading-tight sm:text-[28px]">
          {p.title}
        </h2>
        <p className="mt-3 max-w-[65ch] text-[16px] leading-relaxed text-muted">{p.description}</p>
        {p.statusNote && (
          <p className="mt-5 border-l-2 border-line-strong pl-4 text-[14.5px] text-fg/90">{p.statusNote}</p>
        )}
        <div className="mt-7 grid gap-7 md:grid-cols-[minmax(0,1fr)_230px]">
          <div>
            <h3 className="text-[15px] font-semibold">Features</h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {p.features.map((f) => (
                <li key={f} className="relative pl-4 text-[15px] text-fg/90 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2 before:bg-subtle">
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-6">
            <div>
              <h3 className="text-[15px] font-semibold">Technology</h3>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {p.tech.map((t) => (
                  <li key={t} className="chip !text-fg/85">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-[15px] font-semibold">Links</h3>
              {p.links.length ? (
                <div className="mt-3 flex flex-col items-start gap-2">
                  {p.links.map((l) => (
                    <LinkButton key={l.href} link={l} onNavigate={onClose} size="" />
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-[14px] leading-snug text-muted">No public repository or live demo is listed for this project.</p>
              )}
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-line pt-5">
          <button type="button" className="btn btn-ghost btn-sm max-w-full" onClick={() => onMove((index - 1 + projects.length) % projects.length)}>
            <LuArrowLeft aria-hidden className="size-4 shrink-0" />
            <span className="truncate">{prev.title}</span>
          </button>
          <button type="button" className="btn btn-ghost btn-sm max-w-full" onClick={() => onMove((index + 1) % projects.length)}>
            <span className="truncate">{next.title}</span>
            <LuArrowRight aria-hidden className="size-4 shrink-0" />
          </button>
        </div>
      </div>
    </>
  );
}

export function Projects() {
  const [filter, setFilter] = useState<Filter>('all');
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const filters: Filter[] = ['all', 'completed', 'in-development', 'concept'];
  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: projects.length, completed: 0, 'in-development': 0, concept: 0 };
    for (const p of projects) c[p.status]++;
    return c;
  }, []);
  const visible = projects.filter((p) => filter === 'all' || p.status === filter);

  return (
    <Section
      id="projects"
      title="Projects"
      description="Software I've built or am building, and concepts I'm developing. Each project is labeled with its current status."
    >
      <div role="group" aria-label="Filter projects by status" className="scroll-x -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[14px] transition-colors ${
              filter === f ? 'border-blue/50 bg-blue/12 text-fg' : 'border-line bg-ink-850 text-muted hover:text-fg'
            }`}
          >
            {f === 'all' ? 'All projects' : statusLabels[f]}
            <span className="tabular text-[12.5px] text-subtle">{counts[f]}</span>
          </button>
        ))}
      </div>

      {visible.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {visible.map((p) => (
            <ProjectCard key={p.id} project={p} onOpen={() => setOpenIndex(projects.indexOf(p))} />
          ))}
        </div>
      ) : (
        <div className="tile flex flex-col items-center px-6 py-14 text-center">
          <p className="text-[16px] font-medium">No projects with this status yet</p>
          <p className="mt-1 text-[14.5px] text-muted">Projects marked {statusLabels[filter as ProjectStatus].toLowerCase()} will appear here.</p>
          <button type="button" className="btn btn-secondary btn-sm mt-5" onClick={() => setFilter('all')}>
            Show all projects
          </button>
        </div>
      )}

      <Modal open={openIndex !== null} onClose={() => setOpenIndex(null)} labelledBy="project-dialog-title">
        {openIndex !== null && <ProjectDetail index={openIndex} onClose={() => setOpenIndex(null)} onMove={setOpenIndex} />}
      </Modal>
    </Section>
  );
}
