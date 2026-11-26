import type { ReactNode } from 'react';
import type { Project } from '../../data/portfolio';

/**
 * Interface mockups for projects without screenshots. They show what each
 * product does with illustrative sample content; they are not screenshots of
 * a live system. Set `image` on a project to use a real screenshot instead.
 */
export function ProjectArt({ project, className = '' }: { project: Project; className?: string }) {
  if (project.image) {
    return <img src={project.image} alt={`${project.title} screenshot`} className={`h-full w-full object-cover ${className}`} />;
  }
  const Art = { farm: FarmMockup, predict: NotebookMockup, eval: EvalMockup, rental: RentalMockup, video: VideoMockup }[project.art];
  return (
    <svg
      viewBox="0 0 640 360"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`Interface mockup for ${project.title}`}
      className={`h-full w-full ${className}`}
      fontFamily="Geist, Inter, system-ui, sans-serif"
    >
      <rect width="640" height="360" fill="#0f141d" />
      <Art id={project.id} />
    </svg>
  );
}

const C = {
  panel: '#131a26',
  raised: '#1c2433',
  line: 'rgba(148,163,184,0.14)',
  fg: '#e8ecf3',
  muted: '#8b95a7',
  blue: '#3d7bff',
  blueSoft: '#7ea6ff',
  green: '#34d399',
  amber: '#f5b544',
  red: '#f87171',
  mint: '#7dd3c0',
};
const MONO = 'Geist Mono, ui-monospace, SFMono-Regular, Menlo, monospace';

function T({ x, y, size = 12, color = C.fg, weight = 400, anchor, mono, children }: { x: number; y: number; size?: number; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; mono?: boolean; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={size} fill={color} fontWeight={weight} textAnchor={anchor} fontFamily={mono ? MONO : undefined}>
      {children}
    </text>
  );
}

function FarmMockup(_: { id: string }) {
  const rows: [string, string, string, 'Low' | 'Medium' | 'High'][] = [
    ['Tomatoes', '320 kg', '2 days ago', 'Low'],
    ['Sukuma wiki', '85 kg', '3 days ago', 'Medium'],
    ['Avocados', '540 pcs', '1 day ago', 'Low'],
    ['Mangoes', '140 kg', '5 days ago', 'High'],
    ['Cabbages', '60 heads', 'Today', 'Low'],
  ];
  const risk = { Low: [C.green, 38], Medium: [C.amber, 56], High: [C.red, 42] } as const;
  return (
    <g>
      <rect width="640" height="44" fill={C.panel} />
      <line x1="0" x2="640" y1="44.5" y2="44.5" stroke={C.line} />
      <circle cx="26" cy="22" r="10" fill={C.green} fillOpacity="0.16" />
      <path d="M21 26c1-6 5-9 10-9-1 5-4 9-10 9Zm0 0 5-5" stroke={C.green} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <T x={44} y={27} size={13} weight={600}>Smart Farm</T>
      {[
        ['Dashboard', 150],
        ['Inventory', 232],
        ['Sales', 312],
        ['Market prices', 364],
      ].map(([label, x]) => (
        <T key={label} x={x as number} y={27} size={12} color={label === 'Inventory' ? C.fg : C.muted}>
          {label}
        </T>
      ))}
      <rect x="232" y="42" width="54" height="2" rx="1" fill={C.blue} />
      <rect x="490" y="12" width="130" height="21" rx="10.5" fill="#0f141d" stroke={C.line} />
      <T x={504} y={26} size={11} color={C.muted}>Search produce</T>

      <T x={24} y={80} size={17} weight={600}>Produce inventory</T>
      <rect x="510" y="62" width="106" height="28" rx="8" fill={C.blue} />
      <T x={563} y={80} size={12} weight={500} color="#fff" anchor="middle">+ Add produce</T>

      {[
        ['In stock', '1,240 kg', C.fg],
        ['Sold this week', '386 kg', C.fg],
        ['Spoilage alerts', '2 items', C.amber],
      ].map(([label, value, color], i) => (
        <g key={label} transform={`translate(${24 + i * 201} 104)`}>
          <rect width="190" height="50" rx="9" fill={C.panel} stroke={C.line} />
          <T x={14} y={20} size={11} color={C.muted}>{label}</T>
          <T x={14} y={40} size={16} weight={600} color={color}>{value}</T>
        </g>
      ))}

      <rect x="24" y="166" width="592" height="210" rx="10" fill={C.panel} stroke={C.line} />
      {[
        ['Produce', 42],
        ['Quantity', 230],
        ['Harvested', 338],
        ['Spoilage risk', 472],
      ].map(([label, x]) => (
        <T key={label} x={x as number} y={186} size={11} color={C.muted}>
          {label}
        </T>
      ))}
      {rows.map(([name, qty, date, level], i) => {
        const y = 196 + i * 32;
        const [color, w] = risk[level];
        return (
          <g key={name}>
            <line x1="24" x2="616" y1={y + 0.5} y2={y + 0.5} stroke={C.line} />
            <T x={42} y={y + 21} size={12.5}>{name}</T>
            <T x={230} y={y + 21} size={12.5} color="#cfd6e2">{qty}</T>
            <T x={338} y={y + 21} size={12.5} color={C.muted}>{date}</T>
            <rect x="472" y={y + 8} width={w} height="18" rx="9" fill={color} fillOpacity="0.15" />
            <T x={472 + w / 2} y={y + 21} size={11} color={color} anchor="middle" weight={500}>
              {level}
            </T>
          </g>
        );
      })}
    </g>
  );
}

function NotebookMockup(_: { id: string }) {
  const actual = [6.1, 5.4, 7.2, 4.8, 6.6, 5.9, 3.9, 5.1, 6.8, 4.4];
  const predicted = [5.8, 5.6, 6.9, 5.1, 6.3, 6.1, 4.3, 5.0, 6.4, 4.7];
  const px = (i: number) => 112 + i * 52;
  const py = (v: number) => 330 - v * 19;
  return (
    <g>
      <rect width="640" height="38" fill={C.panel} />
      <path d="M12 38V12a6 6 0 0 1 6-6h184a6 6 0 0 1 6 6v26Z" fill="#0f141d" />
      <T x={26} y={27} size={12}>farm_fresh_predict.ipynb</T>
      <circle cx="560" cy="20" r="3.5" fill={C.green} />
      <T x={620} y={24} size={11} color={C.muted} anchor="end">Python 3</T>

      <T x={14} y={74} size={11} color={C.muted} mono>[4]:</T>
      <rect x="56" y="54" width="564" height="74" rx="8" fill={C.panel} stroke={C.line} />
      <text x="72" y="76" fontSize="12" fontFamily={MONO} fill={C.fg}>
        df = pd.<tspan fill={C.blueSoft}>read_csv</tspan>(<tspan fill={C.mint}>"produce_batches.csv"</tspan>)
      </text>
      <text x="72" y="96" fontSize="12" fontFamily={MONO} fill={C.fg}>
        model.<tspan fill={C.blueSoft}>fit</tspan>(X_train, y_train)
      </text>
      <text x="72" y="116" fontSize="12" fontFamily={MONO} fill={C.fg}>
        preds = model.<tspan fill={C.blueSoft}>predict</tspan>(X_test)
      </text>

      <T x={14} y={158} size={11} color={C.muted} mono>[4]:</T>
      <T x={72} y={158} size={12.5} weight={500}>Predicted vs. actual shelf life (days)</T>
      <line x1="452" x2="472" y1="154" y2="154" stroke={C.blue} strokeWidth="2.5" />
      <T x={478} y={158} size={11} color={C.muted}>Predicted</T>
      <circle cx="548" cy="154" r="3.5" fill={C.fg} />
      <T x={556} y={158} size={11} color={C.muted}>Actual</T>
      {[0, 2, 4, 6, 8].map((v) => (
        <g key={v}>
          <line x1="96" x2="606" y1={py(v)} y2={py(v)} stroke={C.line} />
          <T x={86} y={py(v) + 4} size={10} color={C.muted} anchor="end">
            {v}
          </T>
        </g>
      ))}
      <polyline points={predicted.map((v, i) => `${px(i)},${py(v)}`).join(' ')} fill="none" stroke={C.blue} strokeWidth="2.5" strokeLinejoin="round" />
      {actual.map((v, i) => (
        <circle key={i} cx={px(i)} cy={py(v)} r="3.5" fill={C.fg} />
      ))}
      {actual.map((_, i) => (
        <T key={i} x={px(i)} y={350} size={10} color={C.muted} anchor="middle">
          {i + 1}
        </T>
      ))}
    </g>
  );
}

function EvalMockup(_: { id: string }) {
  const codeA = ['def second_largest(nums):', '    distinct = set(nums)', '    if len(distinct) < 2:', '        return None', '    distinct.remove(max(distinct))', '    return max(distinct)'];
  const codeB = ['def second_largest(nums):', '    nums.sort()', '    return nums[-2]'];
  const scaleRow = (y: number, selected: number, color: string) =>
    [1, 2, 3, 4, 5].map((n) => (
      <g key={n}>
        <rect x={118 + (n - 1) * 30} y={y} width="24" height="20" rx="5" fill={n === selected ? color : '#0f141d'} stroke={n === selected ? color : C.line} />
        <T x={130 + (n - 1) * 30} y={y + 14} size={11} anchor="middle" color={n === selected ? '#fff' : C.muted} weight={500}>
          {n}
        </T>
      </g>
    ));
  return (
    <g>
      <rect width="640" height="44" fill={C.panel} />
      <line x1="0" x2="640" y1="44.5" y2="44.5" stroke={C.line} />
      <T x={20} y={27} size={13} weight={600}>Evaluation task 1 of 3</T>
      <rect x="178" y="13" width="108" height="20" rx="10" fill="none" stroke={C.line} />
      <T x={232} y={27} size={11} color={C.muted} anchor="middle">Code generation</T>
      <T x={620} y={27} size={11} color={C.amber} anchor="end">Sample data</T>

      <rect x="20" y="56" width="600" height="50" rx="8" fill={C.panel} stroke={C.line} />
      <T x={34} y={74} size={10.5} color={C.muted}>Prompt</T>
      <T x={34} y={94} size={12.5}>Write a Python function that returns the second-largest distinct value in a list.</T>

      {[
        { x: 20, label: 'A', color: C.blue, words: '31 words' },
        { x: 326, label: 'B', color: '#8e6cff', words: '47 words' },
      ].map((r) => (
        <g key={r.label}>
          <rect x={r.x} y="116" width="294" height="146" rx="8" fill={C.panel} stroke={C.line} />
          <rect x={r.x + 12} y="126" width="18" height="18" rx="4" fill={r.color} fillOpacity="0.2" />
          <T x={r.x + 21} y={139} size={11} weight={600} anchor="middle" color={r.color === C.blue ? C.blueSoft : '#b39dff'}>
            {r.label}
          </T>
          <T x={r.x + 38} y={139} size={12} weight={600}>Response {r.label}</T>
          <T x={r.x + 282} y={139} size={10.5} color={C.muted} anchor="end">{r.words}</T>
        </g>
      ))}
      {codeA.map((line, i) => (
        <text key={i} x="34" y={168 + i * 16} fontSize="11" fontFamily={MONO} fill="#cfd6e2" xmlSpace="preserve" style={{ whiteSpace: 'pre' }}>
          {line}
        </text>
      ))}
      <T x={340} y={168} size={11.5} color="#cfd6e2">Sure! Here's a simple solution:</T>
      {codeB.map((line, i) => (
        <text key={i} x="340" y={190 + i * 16} fontSize="11" fontFamily={MONO} fill="#cfd6e2" xmlSpace="preserve" style={{ whiteSpace: 'pre' }}>
          {line}
        </text>
      ))}
      <T x={340} y={250} size={11.5} color="#cfd6e2">This sorts the list and returns nums[-2].</T>

      <rect x="20" y="272" width="600" height="80" rx="8" fill={C.panel} stroke={C.line} />
      <T x={34} y={294} size={12} weight={600}>Accuracy</T>
      <T x={34} y={318} size={11} color={C.muted}>Response A</T>
      {scaleRow(304, 5, C.blue)}
      <T x={34} y={344} size={11} color={C.muted}>Response B</T>
      {scaleRow(330, 2, '#8e6cff')}
      <T x={452} y={300} size={10.5} color={C.muted}>Preferred</T>
      <rect x="452" y="310" width="150" height="26" rx="13" fill={C.green} fillOpacity="0.14" />
      <T x={527} y={327} size={12} color={C.green} anchor="middle" weight={500}>Response A, strongly</T>
    </g>
  );
}

function RentalMockup({ id }: { id: string }) {
  const windows: [number, number, boolean][] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) windows.push([138 + c * 32, 74 + r * 24, (r * 4 + c) % 3 === 0]);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24344f" />
          <stop offset="1" stopColor="#151d2b" />
        </linearGradient>
        <clipPath id={`${id}-photo`}>
          <path d="M20 180V32a12 12 0 0 1 12-12h336a12 12 0 0 1 12 12v148Z" />
        </clipPath>
      </defs>
      <rect x="20" y="20" width="360" height="320" rx="12" fill={C.panel} stroke={C.line} />
      <g clipPath={`url(#${id}-photo)`}>
        <rect x="20" y="20" width="360" height="160" fill={`url(#${id}-sky)`} />
        <rect x="270" y="98" width="78" height="82" fill="#1d2638" />
        {[0, 1, 2].map((r) => (
          <rect key={r} x="282" y={110 + r * 22} width="54" height="10" rx="2" fill="#2a3550" />
        ))}
        <rect x="124" y="60" width="140" height="120" fill="#2b3752" />
        <rect x="118" y="54" width="152" height="8" fill="#364462" />
        {windows.map(([x, y, lit], i) => (
          <rect key={i} x={x} y={y} width="20" height="14" rx="2" fill={lit ? C.amber : '#1a2235'} fillOpacity={lit ? 0.55 : 1} />
        ))}
        <rect x="180" y="156" width="28" height="24" fill="#1a2235" />
        <rect x="20" y="174" width="360" height="6" fill="#182030" />
        <rect x="76" y="140" width="5" height="36" fill="#3b2f22" />
        <circle cx="78" cy="132" r="22" fill="#1f5c46" />
        <circle cx="64" cy="142" r="14" fill="#1b5240" />
      </g>
      <T x={36} y={208} size={15} weight={600}>2-bedroom apartment</T>
      <T x={36} y={228} size={12} color={C.muted}>Kilimani, Nairobi</T>
      <text x="36" y="256" fontSize="16" fontWeight="600" fill={C.blueSoft}>
        KES 55,000<tspan fontSize="12" fontWeight="400" fill={C.muted}> / month</tspan>
      </text>
      {[
        ['2 bedrooms', 36, 78],
        ['1 bathroom', 120, 76],
        ['Parking', 202, 58],
      ].map(([label, x, w]) => (
        <g key={label as string}>
          <rect x={x as number} y="268" width={w as number} height="20" rx="10" fill="none" stroke={C.line} />
          <T x={(x as number) + (w as number) / 2} y={282} size={11} color="#cfd6e2" anchor="middle">
            {label}
          </T>
        </g>
      ))}
      <rect x="36" y="300" width="328" height="28" rx="8" fill={C.blue} />
      <T x={200} y={318} size={12} weight={500} color="#fff" anchor="middle">Apply to rent</T>

      <rect x="396" y="20" width="224" height="320" rx="12" fill={C.panel} stroke={C.line} />
      <T x={412} y={44} size={12.5} weight={600}>Property assistant</T>
      <T x={412} y={61} size={10.5} color={C.muted}>Answers from this listing</T>
      <line x1="396" x2="620" y1="74.5" y2="74.5" stroke={C.line} />
      <rect x="478" y="88" width="128" height="44" rx="10" fill={C.blue} />
      <T x={490} y={106} size={11} color="#fff">Is there parking</T>
      <T x={490} y={122} size={11} color="#fff">for tenants?</T>
      <rect x="410" y="144" width="170" height="62" rx="10" fill={C.raised} />
      <T x={422} y={162} size={11}>Yes. The listing includes</T>
      <T x={422} y={178} size={11}>one parking space per</T>
      <T x={422} y={194} size={11}>unit.</T>
      <rect x="474" y="218" width="132" height="28" rx="10" fill={C.blue} />
      <T x={486} y={236} size={11} color="#fff">When can I move in?</T>
      <rect x="410" y="258" width="52" height="26" rx="10" fill={C.raised} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={426 + i * 10} cy="271" r="2.5" fill={C.muted} />
      ))}
      <rect x="410" y="298" width="196" height="30" rx="8" fill="#0f141d" stroke={C.line} />
      <T x={422} y={317} size={11} color={C.muted}>Ask about this property</T>
    </g>
  );
}

function VideoMockup({ id }: { id: string }) {
  const tabs = ['EDF', 'LLF', 'RMS', 'Round Robin', 'FCFS'];
  const widths = [40, 38, 40, 86, 46];
  let tx = 300;
  const queue: [string, string, string][] = [
    ['F0143', 'Decode', '4 ms'],
    ['F0142', 'Analyze', '6 ms'],
    ['F0144', 'Decode', '9 ms'],
    ['F0141', 'Encode', '11 ms'],
  ];
  const blocks: [number, number, string, string][] = [
    [0, 52, 'F0141', C.blue],
    [52, 70, 'F0142', '#8e6cff'],
    [122, 44, 'F0143', C.blue],
    [166, 88, 'F0142', '#8e6cff'],
    [254, 60, 'F0144', '#22d3ee'],
    [314, 56, 'F0141', C.blue],
    [370, 78, 'F0145', '#8e6cff'],
    [448, 52, 'F0143', C.blue],
  ];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-scene`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a3a58" />
          <stop offset="0.55" stopColor="#1b2536" />
          <stop offset="1" stopColor="#141b27" />
        </linearGradient>
        <clipPath id={`${id}-frame`}>
          <rect x="20" y="58" width="290" height="172" rx="8" />
        </clipPath>
      </defs>
      <rect width="640" height="44" fill={C.panel} />
      <line x1="0" x2="640" y1="44.5" y2="44.5" stroke={C.line} />
      <T x={20} y={27} size={13} weight={600}>Real-time video analysis</T>
      {tabs.map((t, i) => {
        const x = tx;
        tx += widths[i] + 6;
        return (
          <g key={t}>
            <rect x={x} y="12" width={widths[i]} height="21" rx="6" fill={i === 0 ? C.blue : 'none'} stroke={i === 0 ? C.blue : C.line} />
            <T x={x + widths[i] / 2} y={26.5} size={11} anchor="middle" color={i === 0 ? '#fff' : C.muted} weight={500}>
              {t}
            </T>
          </g>
        );
      })}

      <g clipPath={`url(#${id}-frame)`}>
        <rect x="20" y="58" width="290" height="172" fill={`url(#${id}-scene)`} />
        <path d="M20 190 L110 150 L210 150 L310 190 V230 H20 Z" fill="#232c3d" />
        <path d="M160 152 L150 230 M160 152 L170 230" stroke="#3b465c" strokeWidth="2" strokeDasharray="8 8" />
        <rect x="58" y="118" width="40" height="44" fill="#2f3a52" />
        <rect x="232" y="104" width="54" height="60" fill="#2a3449" />
        <rect x="124" y="166" width="46" height="22" rx="5" fill="#46536e" />
        <rect x="196" y="174" width="38" height="18" rx="4" fill="#3c4860" />
        <rect x="118" y="160" width="58" height="34" rx="3" fill="none" stroke={C.green} strokeWidth="1.5" />
        <rect x="118" y="148" width="40" height="12" fill={C.green} />
        <T x={121} y={157} size={9} color="#0f141d" weight={600}>object</T>
        <rect x="190" y="168" width="50" height="30" rx="3" fill="none" stroke={C.amber} strokeWidth="1.5" />
      </g>
      <rect x="20" y="58" width="290" height="172" rx="8" fill="none" stroke={C.line} />
      <rect x="30" y="68" width="74" height="18" rx="4" fill="#0f141d" fillOpacity="0.8" />
      <T x={37} y={81} size={10.5} mono>Frame 0142</T>

      <rect x="326" y="58" width="294" height="172" rx="8" fill={C.panel} stroke={C.line} />
      <T x={340} y={80} size={12} weight={600}>Frame queue</T>
      <T x={606} y={80} size={10.5} color={C.muted} anchor="end">Sorted by deadline</T>
      {['Frame', 'Stage', 'Deadline'].map((h, i) => (
        <T key={h} x={[340, 432, 606][i]} y={104} size={10.5} color={C.muted} anchor={i === 2 ? 'end' : 'start'}>
          {h}
        </T>
      ))}
      {queue.map(([f, stage, d], i) => (
        <g key={f}>
          <line x1="326" x2="620" y1={112.5 + i * 28} y2={112.5 + i * 28} stroke={C.line} />
          <T x={340} y={130 + i * 28} size={11.5} mono>{f}</T>
          <T x={432} y={130 + i * 28} size={11.5} color="#cfd6e2">{stage}</T>
          <T x={606} y={130 + i * 28} size={11.5} color="#cfd6e2" anchor="end">{d}</T>
        </g>
      ))}

      <rect x="20" y="244" width="600" height="104" rx="8" fill={C.panel} stroke={C.line} />
      <T x={34} y={266} size={12} weight={600}>Schedule timeline</T>
      <T x={606} y={266} size={10.5} color={C.muted} anchor="end">EDF, CPU 1</T>
      {blocks.map(([x, w, label, color], i) => (
        <g key={i}>
          <rect x={92 + x} y="282" width={w - 3} height="26" rx="4" fill={color} fillOpacity="0.28" stroke={color} strokeOpacity="0.7" />
          {w > 44 && (
            <T x={92 + x + (w - 3) / 2} y={299} size={10} anchor="middle" mono>
              {label}
            </T>
          )}
        </g>
      ))}
      <T x={34} y={299} size={10.5} color={C.muted}>CPU 1</T>
      {[0, 10, 20, 30, 40].map((t, i) => (
        <g key={t}>
          <line x1={92 + i * 125} x2={92 + i * 125} y1="314" y2="318" stroke={C.muted} />
          <T x={92 + i * 125} y={334} size={10} color={C.muted} anchor="middle">
            {t} ms
          </T>
        </g>
      ))}
    </g>
  );
}
