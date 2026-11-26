import { aiExpertise, certifications, education, evaluationWorkflow, experience, experienceIntro, platforms } from '../../data/portfolio';
import { Section } from '../ui/primitives';

export function AIExpertise() {
  return (
    <Section
      id="ai-expertise"
      title="AI expertise"
      description="I help AI systems improve by evaluating their answers, labeling the data they learn from and checking quality against detailed guidelines."
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12">
        <div>
          <h3 className="text-[17px] font-semibold">How I evaluate a response</h3>
          <ol className="mt-4 border-t border-line">
            {evaluationWorkflow.map((step, i) => (
              <li key={step.title} className="grid grid-cols-[28px_minmax(0,1fr)] gap-2 border-b border-line py-3.5">
                <span className="pt-px text-[15px] tabular text-subtle">{i + 1}.</span>
                <div>
                  <p className="text-[15px] font-medium leading-snug">{step.title}</p>
                  <p className="mt-0.5 text-[14px] leading-snug text-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <a href="#evaluation-lab" className="btn btn-secondary mt-6">
            Try it in the Evaluation Lab
          </a>
        </div>

        <div>
          <h3 className="text-[17px] font-semibold">What I do</h3>
          <ul className="mt-4 grid border-t border-line sm:grid-cols-2 sm:gap-x-8">
            {aiExpertise.map((a) => (
              <li key={a.name} className="border-b border-line py-3.5">
                <p className="text-[15px] font-medium leading-snug">{a.name}</p>
                <p className="mt-0.5 text-[14px] leading-snug text-muted">{a.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-3 rounded-2xl border border-line bg-ink-850/70 p-5 sm:flex-row sm:items-center sm:gap-8">
        <div className="sm:w-72 sm:shrink-0">
          <h3 className="text-[15px] font-semibold">Platform and project experience</h3>
          <p className="mt-1 text-[13.5px] leading-snug text-muted">Platforms I've contributed to AI projects through. These are not employers.</p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[16px] font-medium text-fg/90">
          {platforms.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export function Experience() {
  return (
    <Section id="experience" title="Experience" description={experienceIntro}>
      <div className="mb-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="bg-ink-850 p-5">
          <p className="text-[13.5px] text-muted">Education</p>
          <p className="mt-1 text-[16.5px] font-semibold leading-snug">{education.degree}</p>
          <p className="mt-0.5 text-[14.5px] text-fg/80">
            {education.school}. {education.date}.
          </p>
        </div>
        <div className="bg-ink-850 p-5">
          <p className="text-[13.5px] text-muted">Certification</p>
          {certifications.map((c) => (
            <p key={c} className="mt-1 text-[16.5px] font-semibold leading-snug">
              {c}
            </p>
          ))}
        </div>
      </div>
      <ol className="relative ml-1.5 space-y-5 border-l border-line-strong">
        {experience.map((item) => (
          <li key={item.id} className="relative pl-7 sm:pl-9">
            <span aria-hidden className="absolute -left-[5px] top-7 size-[9px] rounded-full border border-blue-soft bg-ink-950" />
            <article className="panel p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-[18px] font-semibold leading-tight">{item.title}</h3>
                {item.period && <span className="whitespace-nowrap text-[14px] text-blue-soft">{item.period}</span>}
              </div>
              {item.organization && <p className="mt-1 text-[15px] text-fg/85">{item.organization}</p>}
              <p className="mt-2 max-w-[70ch] text-[15.5px] text-muted">{item.summary}</p>
              {item.points && (
                <ul className="mt-3 max-w-[75ch] space-y-1.5">
                  {item.points.map((pt) => (
                    <li key={pt} className="relative pl-4 text-[15px] leading-relaxed text-fg/85 before:absolute before:left-0 before:top-[0.75em] before:h-px before:w-2 before:bg-subtle">
                      {pt}
                    </li>
                  ))}
                </ul>
              )}
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {item.highlights.map((h) => (
                  <li key={h} className="chip">
                    {h}
                  </li>
                ))}
              </ul>
              {item.platforms && (
                <p className="mt-4 border-t border-line pt-4 text-[14px] text-muted">
                  Platform and project experience (not employers): <span className="text-fg/85">{item.platforms.join(', ')}</span>
                </p>
              )}
            </article>
          </li>
        ))}
      </ol>
    </Section>
  );
}
