import { about, profile } from '../../data/portfolio';
import { Section } from '../ui/primitives';

/** Portrait frame. Shows the photo when profile.avatarUrl is set, otherwise a quiet initials placeholder. */
function Portrait() {
  if (profile.avatarUrl) {
    return <img src={profile.avatarUrl} alt={profile.name} className="aspect-[4/5] w-full rounded-2xl object-cover" />;
  }
  return (
    <div
      role="img"
      aria-label={`Portrait placeholder for ${profile.name}`}
      className="relative grid aspect-[4/5] w-full place-items-center overflow-hidden rounded-2xl border border-line bg-ink-850"
      style={{
        backgroundImage: 'repeating-linear-gradient(135deg, rgb(148 163 184 / 0.05) 0 1px, transparent 1px 12px)',
      }}
    >
      <span className="text-[88px] font-light leading-none tracking-[-0.04em] text-fg/80">{profile.initials}</span>
    </div>
  );
}

export function About() {
  return (
    <Section id="about" title="About me" description="Software developer, AI training specialist and IT graduate, based in Nairobi.">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-12">
        <div>
          <div className="mx-auto max-w-[340px] lg:mx-0">
            <Portrait />
            <p className="mt-3 text-[14.5px] text-fg/90">{profile.name}</p>
            <p className="text-[14px] text-muted">
              {profile.title}, {profile.location}
            </p>
          </div>
        </div>

        <div>
          <div className="space-y-4 text-[16.5px] leading-[1.7] text-fg/85">
            {about.paragraphs.map((p, i) => (
              <p key={i} className={i === 0 ? 'text-[18px] text-fg' : ''}>
                {p}
              </p>
            ))}
          </div>

          <h3 className="mt-10 text-[15px] font-semibold">How I work</h3>
          <ul className="mt-3 grid gap-6 border-t border-line pt-5 sm:grid-cols-3">
            {about.approach.map((a) => (
              <li key={a.title}>
                <p className="text-[15px] font-medium">{a.title}</p>
                <p className="mt-1 text-[14.5px] leading-snug text-muted">{a.body}</p>
              </li>
            ))}
          </ul>

          <h3 className="mt-10 text-[15px] font-semibold">Technical interests</h3>
          <p className="mt-3 border-t border-line pt-5 text-[15.5px] leading-relaxed text-fg/85">{about.interests.join(', ')}.</p>
        </div>
      </div>
    </Section>
  );
}
