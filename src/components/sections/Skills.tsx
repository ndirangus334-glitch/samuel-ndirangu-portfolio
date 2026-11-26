import { useRef, useState, type KeyboardEvent } from 'react';
import { projects, skillCategories } from '../../data/portfolio';
import { Section } from '../ui/primitives';

/** Which projects list a skill (by technology name or explicit mapping). */
const extraUsage: Record<string, string[]> = {
  'AI model evaluation': ['ai-model-evaluation'],
  'Quality assessment': ['ai-model-evaluation'],
  'Data processing': ['farm-fresh-predict'],
  'Web application development': ['smart-farm', 'rental-platform'],
  Supabase: ['smart-farm'],
};
function usedIn(skill: string) {
  return projects.filter((p) => p.tech.some((t) => t.toLowerCase() === skill.toLowerCase()) || extraUsage[skill]?.includes(p.id));
}

export function Skills() {
  const [activeId, setActiveId] = useState(skillCategories[0].id);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = skillCategories.find((c) => c.id === activeId) ?? skillCategories[0];

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const keys: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    let next = index;
    if (e.key in keys) next = (index + keys[e.key] + skillCategories.length) % skillCategories.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = skillCategories.length - 1;
    else return;
    e.preventDefault();
    setActiveId(skillCategories[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <Section id="skills" title="Technical skills" description="Choose a category to see the skills in it and where I have used them.">
      <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8">
        <div
          role="tablist"
          aria-label="Skill categories"
          aria-orientation="vertical"
          className="scroll-x -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 lg:pb-0"
        >
          {skillCategories.map((c, i) => {
            const selected = c.id === activeId;
            return (
              <button
                key={c.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role="tab"
                id={`skills-tab-${c.id}`}
                aria-selected={selected}
                aria-controls="skills-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveId(c.id)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={`flex min-h-12 shrink-0 items-center justify-between gap-4 rounded-xl border px-4 text-left text-[15px] transition-colors lg:border-transparent ${
                  selected ? 'border-blue/40 bg-white/[0.06] text-fg' : 'border-line text-muted hover:text-fg'
                }`}
              >
                <span className="whitespace-nowrap">{c.name}</span>
                <span className="tabular text-[13px] text-subtle">{c.skills.length}</span>
              </button>
            );
          })}
        </div>

        <div role="tabpanel" id="skills-panel" aria-labelledby={`skills-tab-${active.id}`} className="panel px-5 py-2 sm:px-7">
          <div key={active.id} className="fade-in">
            <p className="border-b border-line py-4 text-[15px] text-muted">{active.description}</p>
            {active.skills.every((s) => !s.detail) ? (
              <ul className="grid gap-x-8 py-2 sm:grid-cols-2">
                {active.skills.map((s) => (
                  <li key={s.name} className="border-b border-line py-3.5 text-[16px] font-medium">
                    {s.name}
                  </li>
                ))}
              </ul>
            ) : (
              <ul>
                {active.skills.map((s) => {
                  const used = usedIn(s.name);
                  return (
                    <li key={s.name} className="grid gap-1 border-b border-line py-4 last:border-b-0 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-6">
                      <p className="text-[16px] font-medium">{s.name}</p>
                      <div>
                        {s.detail && <p className="text-[15px] text-fg/80">{s.detail}</p>}
                        {s.where && <p className="mt-1 text-[13.5px] text-subtle">Used at {s.where}</p>}
                        {used.length > 0 && <p className="mt-1 text-[13.5px] text-subtle">Used in {used.map((p) => p.title).join(', ')}</p>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}
