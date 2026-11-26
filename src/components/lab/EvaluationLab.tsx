import { useRef, useState, type KeyboardEvent } from 'react';
import { LuArrowRight, LuCircle, LuCircleCheck, LuEye, LuEyeOff, LuInfo, LuMessageSquareText, LuRotateCcw, LuUser } from 'react-icons/lu';
import { criteria, evalTasks, scale, type ChartContext, type CriterionId, type EvalTask } from '../../data/evaluations';
import { RichText, wordCount } from '../../lib/richText';
import { Section } from '../ui/primitives';

type Side = 'a' | 'b';
type Scores = Partial<Record<CriterionId, Partial<Record<Side, number>>>>;

const sideStyle: Record<Side, { badge: string; on: string; text: string }> = {
  a: { badge: 'bg-blue/15 text-blue-soft ring-blue/30', on: 'bg-blue text-white ring-blue', text: 'text-blue-soft' },
  b: { badge: 'bg-violet/15 text-violet-soft ring-violet/30', on: 'bg-violet text-white ring-violet', text: 'text-violet-soft' },
};
const label = (s: Side) => s.toUpperCase();
const sign = (n: number) => (n > 0 ? 1 : n < 0 ? -1 : 0);

function Chart({ chart }: { chart: ChartContext }) {
  const max = Math.max(...chart.bars.map((b) => b.value));
  return (
    <figure className="mt-4 rounded-xl border border-line bg-ink-950/60 p-4">
      <figcaption className="text-[13px] text-muted">{chart.title}</figcaption>
      <div
        role="img"
        aria-label={`Bar chart. ${chart.bars.map((b) => `${b.label}: ${b.value} ${chart.unit}`).join(', ')}.`}
        className="mt-3 flex h-44 items-end gap-2 border-b border-line-strong sm:gap-4"
      >
        {chart.bars.map((b) => {
          const h = (b.value / max) * 82;
          return (
            <div key={b.label} className="relative flex h-full flex-1 items-end justify-center">
              <span className="absolute text-[12.5px] font-medium tabular text-fg/90" style={{ bottom: `calc(${h}% + 4px)` }}>
                {b.value}
              </span>
              <div className="w-full max-w-11 rounded-t-md bg-linear-to-t from-blue/45 to-blue-soft/85" style={{ height: `${h}%` }} />
            </div>
          );
        })}
      </div>
      <div aria-hidden className="mt-2 flex gap-2 sm:gap-4">
        {chart.bars.map((b) => (
          <span key={b.label} className="flex-1 text-center text-[12.5px] text-muted">
            {b.label}
          </span>
        ))}
      </div>
    </figure>
  );
}

function Context({ task }: { task: EvalTask }) {
  if (!task.context) return null;
  if (task.context.kind === 'chart') return <Chart chart={task.context} />;
  return (
    <blockquote className="mt-4 rounded-xl border border-line bg-ink-950/60 p-4">
      <p className="flex items-center gap-2 text-[13px] text-muted">
        <LuMessageSquareText aria-hidden className="size-4" />
        {task.context.from}
      </p>
      <p className="mt-2 text-[15px] leading-relaxed text-fg/90">{task.context.text}</p>
    </blockquote>
  );
}

function RatingRow({ side, value, criterionName, onChange }: { side: Side; value?: number; criterionName: string; onChange: (v: number) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = scale.find((s) => s.value === value);
  const onKey = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = Math.min(5, Math.max(1, (value ?? (step > 0 ? 0 : 6)) + step));
    onChange(next);
    refs.current[next - 1]?.focus();
  };
  return (
    <div className="mt-4">
      <div className="flex items-center justify-between text-[13.5px]">
        <span className="flex items-center gap-2 font-medium">
          <span className={`grid size-5 place-items-center rounded-md text-[12px] font-semibold ring-1 ${sideStyle[side].badge}`}>{label(side)}</span>
          Response {label(side)}
        </span>
        <span className={current ? 'text-fg/90' : 'text-subtle'}>{current ? `${current.value} of 5, ${current.label.toLowerCase()}` : 'Not rated'}</span>
      </div>
      <div role="radiogroup" aria-label={`Rate Response ${label(side)} for ${criterionName}`} onKeyDown={onKey} className="mt-2 grid grid-cols-5 gap-1.5">
        {scale.map((s, i) => {
          const on = value === s.value;
          return (
            <button
              key={s.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={`${s.value}, ${s.label}`}
              title={s.label}
              tabIndex={on || (!value && i === 0) ? 0 : -1}
              onClick={() => onChange(s.value)}
              className={`h-11 rounded-lg text-[15px] font-semibold tabular ring-1 transition-colors ${
                on ? sideStyle[side].on : 'bg-ink-900 text-muted ring-line hover:text-fg hover:ring-line-strong'
              }`}
            >
              {s.value}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ResponseCard({ task, side, criterion, yours, revealed }: { task: EvalTask; side: Side; criterion: CriterionId; yours?: number; revealed: boolean }) {
  const text = task.responses[side];
  const words = wordCount(text);
  const hasCode = text.includes('```');
  const ref = task.reference[criterion][side];
  return (
    <article className="tile flex flex-col overflow-hidden" aria-label={`Response ${label(side)}`}>
      <header className="flex items-center justify-between gap-2 border-b border-line bg-ink-900/50 px-4 py-2.5">
        <span className="flex items-center gap-2 text-[14px] font-medium">
          <span className={`grid size-6 place-items-center rounded-md text-[12px] font-semibold ring-1 ${sideStyle[side].badge}`}>{label(side)}</span>
          Response {label(side)}
        </span>
        <span className="text-[12.5px] tabular text-subtle">
          {words} words{hasCode ? ' plus code' : ''}
        </span>
      </header>
      <div className="flex-1 p-4 text-[14.5px] leading-relaxed text-fg/90">
        <RichText text={text} />
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2.5 text-[13px]">
        <span className="text-muted">{criteria.find((c) => c.id === criterion)?.name}</span>
        <span className="flex items-center gap-3 tabular">
          <span className="text-muted">
            You <b className="font-semibold text-fg">{yours ?? '–'}</b>
          </span>
          {revealed && (
            <span className="fade-in text-violet-soft">
              Evaluator <b className="font-semibold">{ref}</b>
            </span>
          )}
        </span>
      </footer>
    </article>
  );
}

function FinalComparison({ task, scores, onReset, onNext }: { task: EvalTask; scores: Scores; onReset: () => void; onNext: () => void }) {
  const ratedCriteria = criteria.filter((c) => scores[c.id]?.a && scores[c.id]?.b);
  const sum = (side: Side, mine: boolean) =>
    criteria.reduce((t, c) => t + (mine ? scores[c.id]?.[side] ?? 0 : task.reference[c.id][side]), 0);
  const agree = ratedCriteria.filter(
    (c) => sign((scores[c.id]!.a ?? 0) - (scores[c.id]!.b ?? 0)) === sign(task.reference[c.id].a - task.reference[c.id].b),
  ).length;
  const yourOverall = scores.overall?.a && scores.overall?.b ? sign(scores.overall.a - scores.overall.b) : ratedCriteria.length ? sign(sum('a', true) - sum('b', true)) : null;
  const yourText =
    yourOverall === null
      ? 'Rate at least one criterion for both responses to compare your judgement.'
      : yourOverall === 0
        ? 'Your ratings put the two responses level.'
        : `Your ratings favor Response ${yourOverall > 0 ? 'A' : 'B'}.`;
  const v = task.verdict;
  const verdictText = v.preferred === 'tie' ? 'The sample evaluator rates them about equal.' : `Response ${label(v.preferred)} is ${v.strength} preferred.`;
  const evaluatorDir = v.preferred === 'a' ? 1 : v.preferred === 'b' ? -1 : 0;

  return (
    <div id="lab-result" className="fade-in border-t border-line p-4 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <h3 className="text-[18px] font-semibold">Final comparison</h3>
          <p className="mt-1 text-[14px] text-muted">Scores out of 5 per criterion, shown as Response A / Response B.</p>
          <table className="mt-4 w-full border-separate border-spacing-0 text-[14px]">
            <thead>
              <tr className="text-left text-[12.5px] text-subtle">
                <th className="border-b border-line pb-2 font-medium">Criterion</th>
                <th className="border-b border-line pb-2 text-right font-medium">You</th>
                <th className="border-b border-line pb-2 text-right font-medium">Evaluator</th>
              </tr>
            </thead>
            <tbody>
              {criteria.map((c) => {
                const s = scores[c.id];
                const r = task.reference[c.id];
                return (
                  <tr key={c.id}>
                    <td className="border-b border-line py-2.5 pr-3">{c.name}</td>
                    <td className="whitespace-nowrap border-b border-line py-2.5 text-right tabular text-fg/90">
                      {s?.a ?? '–'} / {s?.b ?? '–'}
                    </td>
                    <td className="whitespace-nowrap border-b border-line py-2.5 text-right tabular text-violet-soft">
                      {r.a} / {r.b}
                    </td>
                  </tr>
                );
              })}
              <tr className="font-semibold">
                <td className="pt-3">Total (out of 25)</td>
                <td className="whitespace-nowrap pt-3 text-right tabular">
                  {ratedCriteria.length ? `${sum('a', true)} / ${sum('b', true)}` : '– / –'}
                </td>
                <td className="whitespace-nowrap pt-3 text-right tabular text-violet-soft">
                  {sum('a', false)} / {sum('b', false)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="tile flex flex-col p-5">
          <p className="text-[13px] text-muted">Sample evaluator verdict</p>
          <p className="mt-1 text-[20px] font-semibold leading-snug">{verdictText}</p>
          <div className="mt-4 space-y-2 text-[14.5px]">
            <p className="flex gap-2">
              <LuUser aria-hidden className="mt-0.5 size-4 shrink-0 text-blue-soft" />
              <span>
                {yourText}
                {yourOverall !== null && yourOverall === evaluatorDir && ' That matches the evaluator.'}
                {yourOverall !== null && yourOverall !== evaluatorDir && ' The evaluator saw it differently; the rationale below explains why.'}
              </span>
            </p>
            {ratedCriteria.length > 0 && (
              <p className="flex gap-2">
                <LuCircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-ok" />
                <span>
                  You agreed with the evaluator on which response was stronger for {agree} of {ratedCriteria.length} rated{' '}
                  {ratedCriteria.length === 1 ? 'criterion' : 'criteria'}.
                </span>
              </p>
            )}
          </div>
          <div className="mt-5 border-t border-line pt-4">
            <p className="text-[13px] font-medium text-violet-soft">Evaluator rationale</p>
            <p className="mt-2 text-[14.5px] leading-relaxed text-fg/90">{v.rationale}</p>
          </div>
          <div className="mt-auto flex flex-wrap gap-2 pt-5">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}>
              <LuRotateCcw aria-hidden className="size-4" />
              Reset this task
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onNext}>
              Next task
              <LuArrowRight aria-hidden className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EvaluationLab() {
  const [taskIndex, setTaskIndex] = useState(0);
  const [criterion, setCriterion] = useState<CriterionId>('accuracy');
  const [scores, setScores] = useState<Record<string, Scores>>({});
  const [revealed, setRevealed] = useState<Record<string, CriterionId[]>>({});
  const [results, setResults] = useState<Record<string, boolean>>({});
  const task = evalTasks[taskIndex];
  const s = scores[task.id] ?? {};
  const crit = criteria.find((c) => c.id === criterion)!;
  const isRevealed = (revealed[task.id] ?? []).includes(criterion);
  const ratedCount = criteria.filter((c) => s[c.id]?.a && s[c.id]?.b).length;
  const ref = task.reference[criterion];

  const rate = (side: Side, value: number) =>
    setScores((prev) => ({ ...prev, [task.id]: { ...prev[task.id], [criterion]: { ...prev[task.id]?.[criterion], [side]: value } } }));
  const toggleReveal = () =>
    setRevealed((prev) => {
      const list = prev[task.id] ?? [];
      return { ...prev, [task.id]: list.includes(criterion) ? list.filter((c) => c !== criterion) : [...list, criterion] };
    });
  const goTask = (i: number) => {
    setTaskIndex(i);
    setCriterion('accuracy');
  };
  const showResult = () => {
    setResults((prev) => ({ ...prev, [task.id]: true }));
    requestAnimationFrame(() => document.getElementById('lab-result')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
  };
  const reset = () => {
    setScores((p) => ({ ...p, [task.id]: {} }));
    setRevealed((p) => ({ ...p, [task.id]: [] }));
    setResults((p) => ({ ...p, [task.id]: false }));
    setCriterion('accuracy');
  };
  const critIndex = criteria.findIndex((c) => c.id === criterion);

  return (
    <Section
      id="evaluation-lab"
      title="Evaluation Lab"
      description="Compare two AI responses the way a professional evaluator would. Rate each criterion, then check your scores against a sample evaluator's ratings and rationale."
    >
      <div className="panel overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line bg-ink-900/70 px-3 py-3 sm:px-5">
          <div role="tablist" aria-label="Sample tasks" className="scroll-x flex max-w-full gap-1 overflow-x-auto">
            {evalTasks.map((t, i) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={i === taskIndex}
                onClick={() => goTask(i)}
                className={`flex h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-[14px] transition-colors ${
                  i === taskIndex ? 'bg-white/[0.07] text-fg ring-1 ring-white/10' : 'text-muted hover:text-fg'
                }`}
              >
                <span className="tabular text-subtle">Task {i + 1}</span>
                {t.tab}
              </button>
            ))}
          </div>
          <p className="flex items-center gap-2 rounded-full bg-warn/10 px-3 py-1 text-[12.5px] text-warn ring-1 ring-warn/25 xl:ml-auto">
            <LuInfo aria-hidden className="size-3.5 shrink-0" />
            Simulated demo with sample responses. No live AI model is assessed.
          </p>
        </div>

        <div className="grid xl:grid-cols-[minmax(0,1fr)_370px]">
          <div className="space-y-5 p-4 sm:p-6 xl:border-r xl:border-line">
            <div className="tile p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted">
                <span className="flex items-center gap-2">
                  <LuUser aria-hidden className="size-4" />
                  User prompt
                </span>
                <span className="chip">{task.category}</span>
              </div>
              <RichText text={task.prompt} className="mt-3 text-[15.5px] leading-relaxed text-fg" />
              <Context task={task} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {(['a', 'b'] as const).map((side) => (
                <ResponseCard key={`${task.id}-${side}`} task={task} side={side} criterion={criterion} yours={s[criterion]?.[side]} revealed={isRevealed} />
              ))}
            </div>
          </div>

          <aside aria-label="Rubric" className="border-t border-line bg-ink-900/40 p-4 sm:p-6 xl:border-t-0">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-semibold">Rubric</h3>
              <span className="text-[13px] tabular text-muted">{ratedCount} of 5 rated</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div className="h-full rounded-full bg-blue transition-[width] duration-500" style={{ width: `${(ratedCount / 5) * 100}%` }} />
            </div>

            <div role="tablist" aria-label="Evaluation criteria" className="mt-4 grid gap-1">
              {criteria.map((c) => {
                const done = !!(s[c.id]?.a && s[c.id]?.b);
                const selected = c.id === criterion;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setCriterion(c.id)}
                    className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-left text-[14.5px] transition-colors ${
                      selected ? 'bg-white/[0.07] text-fg ring-1 ring-white/10' : 'text-muted hover:bg-white/[0.03] hover:text-fg'
                    }`}
                  >
                    {done ? <LuCircleCheck aria-hidden className="size-4 shrink-0 text-ok" /> : <LuCircle aria-hidden className="size-4 shrink-0 text-subtle" />}
                    <span className="flex-1">{c.name}</span>
                    <span className="tabular text-[12.5px] text-subtle">
                      {s[c.id]?.a ?? '–'} / {s[c.id]?.b ?? '–'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="tile mt-4 p-4">
              <h4 className="text-[15.5px] font-semibold">{crit.name}</h4>
              <p className="mt-1 text-[13.5px] leading-snug text-muted">{crit.question}</p>
              {(['a', 'b'] as const).map((side) => (
                <RatingRow key={`${task.id}-${criterion}-${side}`} side={side} value={s[criterion]?.[side]} criterionName={crit.name} onChange={(v) => rate(side, v)} />
              ))}
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="btn btn-ghost btn-sm" onClick={toggleReveal} aria-expanded={isRevealed} aria-controls="lab-reference">
                  {isRevealed ? <LuEyeOff aria-hidden className="size-4" /> : <LuEye aria-hidden className="size-4" />}
                  {isRevealed ? 'Hide sample rating' : 'Reveal sample rating'}
                </button>
                {critIndex < criteria.length - 1 && (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setCriterion(criteria[critIndex + 1].id)}>
                    Next criterion
                    <LuArrowRight aria-hidden className="size-4" />
                  </button>
                )}
              </div>
              <div id="lab-reference" aria-live="polite">
                {isRevealed && (
                  <div className="fade-in mt-4 rounded-xl border border-violet/25 bg-violet/[0.07] p-3.5">
                    <div className="flex items-center justify-between gap-2 text-[13px]">
                      <span className="font-medium text-violet-soft">Sample evaluator</span>
                      <span className="tabular text-fg">
                        A <b>{ref.a}</b>
                        <span className="mx-1.5 text-subtle">/</span>B <b>{ref.b}</b>
                      </span>
                    </div>
                    <p className="mt-2 text-[14px] leading-relaxed text-fg/90">{ref.note}</p>
                  </div>
                )}
              </div>
            </div>

            <button type="button" className="btn btn-primary mt-4 w-full" onClick={showResult}>
              {ratedCount === 5 ? 'See final comparison' : `Show final comparison (${ratedCount} of 5 rated)`}
            </button>
          </aside>
        </div>

        {results[task.id] && <FinalComparison task={task} scores={s} onReset={reset} onNext={() => goTask((taskIndex + 1) % evalTasks.length)} />}
      </div>
    </Section>
  );
}
