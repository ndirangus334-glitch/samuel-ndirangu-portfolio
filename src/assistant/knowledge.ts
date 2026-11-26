/**
 * The assistant's knowledge base. Every answer is built from data/portfolio.ts,
 * so the assistant can never say anything the portfolio doesn't.
 */
import {
  about,
  aiExpertise,
  certifications,
  contact,
  education,
  experience,
  platforms,
  profile,
  projects,
  referees,
  skillCategories,
  statusLabels,
  type Project,
} from '../data/portfolio';

export interface ReplyAction {
  label: string;
  /** "#section-id" scrolls the page; https:// opens a new tab; "cv" downloads the CV. */
  href: string;
}

export interface AssistantReply {
  paragraphs: string[];
  bullets?: string[];
  actions?: ReplyAction[];
  /** False when the answer is "that information isn't in the portfolio". */
  grounded: boolean;
}

export interface Intent {
  id: string;
  /** Phrases matched at a word start; weight defaults to 1. */
  patterns: (string | [string, number])[];
  reply: () => AssistantReply;
}

const listSkills = (id: string) => skillCategories.find((c) => c.id === id)?.skills.map((s) => s.name) ?? [];
/** Lower-cases a leading capital unless the word is an acronym ("API integration"). */
const lowerFirst = (s: string) => (/^[A-Z][A-Z]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
const join = (items: string[]) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

const byId = (id: string) => projects.find((p) => p.id === id) ?? projects[0];

function projectReply(p: Project): AssistantReply {
  const link = p.links[0];
  return {
    paragraphs: [`${p.title} (${statusLabels[p.status]}${p.year ? `, ${p.year}` : ''}). ${p.description}`, `Technologies: ${join(p.tech)}.`],
    bullets: p.features,
    actions: [
      { label: 'See all projects', href: '#projects' },
      ...(link ? [{ label: link.label, href: link.href }] : []),
    ],
    grounded: true,
  };
}

export const contactReply = (): AssistantReply => ({
  paragraphs: [`The best way to reach Samuel is by email at ${contact.email}. You can also find him on LinkedIn and GitHub.`],
  actions: [
    { label: 'Go to Contact', href: '#contact' },
    { label: 'LinkedIn', href: contact.linkedin },
    { label: 'GitHub', href: contact.github },
  ],
  grounded: true,
});

export const intents: Intent[] = [
  {
    id: 'about',
    patterns: [['who is', 2], ["who's", 2], ['about samuel', 2], ['tell me about', 2], ['introduce', 2], ['summary', 1], ['background', 1], ['samuel', 0.5], ['about him', 2]],
    reply: () => ({
      paragraphs: [
        `Samuel Ndirangu is a ${profile.roles.join(' and ')} based in ${profile.location}.`,
        profile.summary,
        `He is ${profile.availability.toLowerCase()}.`,
      ],
      actions: [{ label: 'Read About Me', href: '#about' }],
      grounded: true,
    }),
  },
  {
    id: 'languages',
    patterns: [['programming language', 3], ['languages does', 2], ['language does', 2], ['code in', 2], ['coding', 1], ['tech stack', 2], ['stack', 1], ['technolog', 1], ['frameworks', 1], ['software development', 1.5], ['developer', 1], ['frontend', 1], ['front end', 1], ['web app', 1]],
    reply: () => ({
      paragraphs: [
        `Samuel programs in ${join(listSkills('programming'))}. On the frontend he works with ${join(listSkills('frontend'))}.`,
        `His software engineering work covers ${join(listSkills('engineering').map(lowerFirst))}.`,
      ],
      actions: [{ label: 'Explore Skills', href: '#skills' }],
      grounded: true,
    }),
  },
  {
    id: 'skills',
    patterns: [['skills', 2], ['good at', 2], ['abilities', 2], ['strengths', 2], ['capabilit', 1], ['what can he do', 2]],
    reply: () => ({
      paragraphs: [`Samuel's skills fall into ${['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][skillCategories.length] ?? skillCategories.length} groups:`],
      bullets: skillCategories.map((c) => `${c.name}: ${c.skills.map((s) => s.name).join(', ')}`),
      actions: [{ label: 'Explore Skills', href: '#skills' }],
      grounded: true,
    }),
  },
  {
    id: 'ai',
    patterns: [['ai training', 3], ['ai experience', 3], ['annotat', 2], ['label', 1.5], ['evaluat', 1.5], ['rating', 1.5], ['rlhf', 2], ['transcri', 2], ['ai', 1], ['machine learning', 1.5], ['model', 1], ['data quality', 1.5], ['quality assurance', 1.5]],
    reply: () => ({
      paragraphs: [
        `Samuel contributes to AI training and data annotation projects, through platforms including ${join(platforms)}. His AI experience includes:`,
      ],
      bullets: aiExpertise.map((a) => a.name),
      actions: [
        { label: 'See AI Expertise', href: '#ai-expertise' },
        { label: 'Try the Evaluation Lab', href: '#evaluation-lab' },
      ],
      grounded: true,
    }),
  },
  {
    id: 'platforms',
    patterns: [['outlier', 3], ['remotasks', 3], ['prolific', 3], ['crowdgen', 3], ['atlas', 3], ['platform', 2], ['employer', 2], ['companies', 2], ['company', 1.5], ['worked for', 2], ['work for', 2]],
    reply: () => ({
      paragraphs: [
        `Samuel's AI training and annotation work has been through platforms and projects including ${join(platforms)}.`,
        'These are listed as platform and project experience, not as employers. The portfolio does not list employers.',
      ],
      actions: [{ label: 'See Experience', href: '#experience' }],
      grounded: true,
    }),
  },
  {
    id: 'projects',
    patterns: [['project', 2], ['built', 1.5], ['build', 1], ['portfolio', 1], ['work samples', 2], ['made', 1], ['created', 1], ['apps', 1]],
    reply: () => ({
      paragraphs: [`Samuel has ${['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'][projects.length] ?? projects.length} projects in this portfolio:`],
      bullets: projects.map((p) => `${p.title} (${statusLabels[p.status]}): ${p.description}`),
      actions: [{ label: 'Explore Projects', href: '#projects' }],
      grounded: true,
    }),
  },
  { id: 'project-smart-farm', patterns: [['smart farm', 4], ['farm produce', 4], ['farm management', 4], ['spoilage', 4], ['inventory', 2], ['supabase', 3]], reply: () => projectReply(byId('smart-farm')) },
  { id: 'project-predict', patterns: [['farm fresh', 4], ['predict', 3], ['fresh predict', 4]], reply: () => projectReply(byId('farm-fresh-predict')) },
  { id: 'project-video', patterns: [['video', 4], ['scheduling', 4], ['real-time', 2], ['edf', 4], ['llf', 4], ['rms', 4], ['round robin', 4], ['fcfs', 4], ['benchmark', 3], ['latency', 3], ['throughput', 3]], reply: () => projectReply(byId('video-analysis')) },
  { id: 'project-eval', patterns: [['model evaluation project', 4], ['evaluation project', 4], ['evaluation lab', 4], ['demo', 1.5]], reply: () => projectReply(byId('ai-model-evaluation')) },
  { id: 'project-rental', patterns: [['rental', 4], ['landlord', 4], ['tenant', 4], ['property', 3], ['real estate', 3]], reply: () => projectReply(byId('rental-platform')) },
  {
    id: 'tools',
    patterns: [['hardware tool', 4], ['software tool', 4], ['crimp', 4], ['multimeter', 4], ['cable tester', 4], ['punch-down', 4], ['punch down', 4], ['tools', 2], ['command prompt', 4], ['ipconfig', 4], ['bootable', 4], ['antivirus', 4], ['remote desktop', 4], ['printer', 3]],
    reply: () => {
      const cat = (id: string) => skillCategories.find((c) => c.id === id)?.skills.map((x) => x.name) ?? [];
      return {
        paragraphs: ['From his CV, the tools Samuel works with are:'],
        bullets: [`Hardware: ${cat('hardware-tools').join(', ')}`, `Software: ${cat('software-tools').join(', ')}`],
        actions: [{ label: 'Explore Skills', href: '#skills' }],
        grounded: true,
      };
    },
  },
  {
    id: 'remote',
    patterns: [['remote', 3], ['virtual assist', 4], ['work from home', 3], ['wfh', 3], ['distributed', 2], ['online work', 2]],
    reply: () => ({
      paragraphs: [
        `Yes. Samuel has ${profile.remoteAssistanceYears.toLowerCase()} of remote virtual assistance experience, covering research synthesis, digital administration and client communication.`,
        `His AI training work is also done remotely, through platforms such as ${join(platforms.slice(0, 3))}. He is ${profile.availability.toLowerCase()}.`,
      ],
      actions: [{ label: 'See Experience', href: '#experience' }],
      grounded: true,
    }),
  },
  {
    id: 'contact',
    patterns: [['contact', 3], ['email', 3], ['e-mail', 3], ['reach', 2], ['get in touch', 3], ['linkedin', 3], ['github', 3], ['message him', 2], ['connect', 1.5], ['hire', 2], ['talk to', 1.5]],
    reply: contactReply,
  },
  {
    id: 'location',
    patterns: [['where', 2], ['location', 3], ['based', 2], ['live', 1.5], ['nairobi', 3], ['kenya', 3], ['country', 2], ['city', 2]],
    reply: () => ({
      paragraphs: [`Samuel is based in ${profile.location}, and he is ${profile.availability.toLowerCase()}.`],
      grounded: true,
    }),
  },
  {
    id: 'english',
    patterns: [['english', 3], ['speak', 3], ['spoken', 3], ['c2', 3], ['fluent', 2], ['proficien', 1.5], ['cefr', 3]],
    reply: () => ({
      paragraphs: [`Samuel's English proficiency is ${profile.english}, the highest level on the CEFR scale.`],
      grounded: true,
    }),
  },
  {
    id: 'experience',
    patterns: [['experience', 1], ['years', 2], ['how long', 2], ['career', 2], ['worked', 1], ['work history', 2]],
    reply: () => ({
      paragraphs: ["Samuel's experience includes:"],
      bullets: experience.map(
        (e) => `${e.title}${e.organization ? `, ${e.organization}` : ''}${e.period ? ` (${e.period})` : ''}: ${e.summary}`,
      ),
      actions: [{ label: 'See Experience', href: '#experience' }],
      grounded: true,
    }),
  },
  {
    id: 'it',
    patterns: [['attachment', 4], ['attachee', 4], ['internship', 3], ['it support', 4], ['infrastructure', 4], ['technical support', 4], ['tech support', 4], ['helpdesk', 3], ['help desk', 3], ['network', 3], ['networking', 3], ['hardware', 3], ['router', 3], ['cabling', 3], ['starlink', 3], ['hospital', 3]],
    reply: () => {
      const items = experience.filter((e) => e.id.startsWith('attachment'));
      return {
        paragraphs: [
          'Samuel has IT support and networking experience from two industrial attachments:',
        ],
        bullets: items.map((e) => `${e.organization} (${e.period}): ${e.summary}`),
        actions: [{ label: 'See Experience', href: '#experience' }],
        grounded: true,
      };
    },
  },
  {
    id: 'education',
    patterns: [['education', 4], ['degree', 4], ['university', 4], ['college', 3], ['school', 3], ['study', 3], ['studied', 3], ['graduat', 4], ['bachelor', 4], ['kirinyaga', 4], ['qualification', 3]],
    reply: () => ({
      paragraphs: [`Samuel holds a ${education.degree} from ${education.school}. ${education.date}.`],
      actions: [{ label: 'Download CV', href: 'cv' }],
      grounded: true,
    }),
  },
  {
    id: 'certifications',
    patterns: [['certif', 4], ['accredit', 3]],
    reply: () => ({
      paragraphs: [`Samuel's CV lists the ${join(certifications)}. He also holds a ${education.short} degree from ${education.school}.`],
      grounded: true,
    }),
  },
  {
    id: 'references',
    patterns: [['reference', 4], ['referee', 4], ['recommendation', 4]],
    reply: () => ({ paragraphs: [referees], actions: [{ label: 'Go to Contact', href: '#contact' }], grounded: true }),
  },
  {
    id: 'availability',
    patterns: [['available', 3], ['availability', 3], ['open to', 2], ['looking for', 2], ['opportunit', 2], ['job', 1.5], ['freelance', 1.5]],
    reply: () => ({
      paragraphs: [
        `Samuel is ${profile.availability.toLowerCase()}, in software development and in AI training and evaluation. The portfolio doesn't list rates or a start date, so it's best to ask him directly.`,
      ],
      actions: [{ label: 'Contact Samuel', href: '#contact' }],
      grounded: true,
    }),
  },
  {
    id: 'cv',
    patterns: [['cv', 4], ['resume', 4], ['résumé', 4], ['curriculum', 4]],
    reply: () => ({
      paragraphs: ["You can download Samuel's CV as a PDF."],
      actions: [{ label: 'Download CV', href: 'cv' }],
      grounded: true,
    }),
  },
  {
    id: 'interests',
    patterns: [['interest', 3], ['passion', 3], ['passionate', 3], ['enjoy', 2], ['approach', 2], ['how does he work', 3]],
    reply: () => ({
      paragraphs: [
        `Samuel is interested in ${join(about.interests.map((i) => i.toLowerCase()))}.`,
        `His approach: ${about.approach.map((a) => `${a.title.toLowerCase()} (${a.body.replace(/\.$/, '').toLowerCase()})`).join('; ')}.`,
      ],
      actions: [{ label: 'Read About Me', href: '#about' }],
      grounded: true,
    }),
  },
  {
    id: 'self',
    patterns: [['who are you', 4], ['what are you', 4], ['how do you work', 4], ['are you ai', 4], ['are you real', 4], ['chatgpt', 3], ['are you a bot', 4], ['what can you do', 4]],
    reply: () => ({
      paragraphs: [
        "I'm a portfolio assistant that answers questions using only the information on this site. I run locally in your browser and don't call an external AI service.",
        "If something isn't covered in the portfolio, I'll say so rather than guess.",
      ],
      grounded: true,
    }),
  },
];

/** Topics the portfolio deliberately does not cover. */
export const unavailableTopics: { patterns: string[]; topic: string }[] = [
  { patterns: ['salary', 'rate', 'rates', 'pay', 'paid', 'price', 'pricing', 'charge', 'charges', 'cost', 'fee', 'fees', 'budget', 'compensation'], topic: 'rates or pay' },
  { patterns: ['how old', 'age', 'birthday', 'born'], topic: 'personal details such as age' },
  { patterns: ['married', 'wife', 'husband', 'girlfriend', 'family', 'kids', 'children', 'religion', 'church'], topic: 'personal life' },
  { patterns: ['hobby', 'hobbies', 'free time', 'weekends', 'favorite', 'favourite'], topic: 'hobbies or personal preferences' },
  { patterns: ['clients', 'testimonial*', 'reviews'], topic: 'clients, reviews or testimonials' },
  { patterns: ['phone', 'whatsapp', 'call him', 'telephone', 'mobile number'], topic: 'a phone number' },
  { patterns: ['timezone', 'time zone', 'working hours', 'start date', 'notice period'], topic: 'working hours or start dates' },
  { patterns: ['nationality', 'visa', 'visas', 'relocat*', 'citizen*'], topic: 'nationality, visas or relocation' },
];

/** Technologies the portfolio does NOT list, so the assistant can say so instead of guessing. */
export const unlistedTech: Record<string, string> = {
  java: 'Java',
  typescript: 'TypeScript',
  'c++': 'C++',
  'c#': 'C#',
  rust: 'Rust',
  golang: 'Go',
  php: 'PHP',
  ruby: 'Ruby',
  swift: 'Swift',
  kotlin: 'Kotlin',
  angular: 'Angular',
  vue: 'Vue',
  svelte: 'Svelte',
  'next.js': 'Next.js',
  nextjs: 'Next.js',
  'node.js': 'Node.js',
  nodejs: 'Node.js',
  django: 'Django',
  flask: 'Flask',
  fastapi: 'FastAPI',
  sql: 'SQL',
  mysql: 'MySQL',
  postgres: 'PostgreSQL',
  postgresql: 'PostgreSQL',
  mongodb: 'MongoDB',
  firebase: 'Firebase',
  aws: 'AWS',
  azure: 'Azure',
  gcp: 'Google Cloud',
  'google cloud': 'Google Cloud',
  docker: 'Docker',
  kubernetes: 'Kubernetes',
  tensorflow: 'TensorFlow',
  pytorch: 'PyTorch',
  'scikit-learn': 'scikit-learn',
  pandas: 'pandas',
  numpy: 'NumPy',
  flutter: 'Flutter',
  'react native': 'React Native',
  android: 'Android',
  ios: 'iOS',
  figma: 'Figma',
  'power bi': 'Power BI',
  tableau: 'Tableau',
  blockchain: 'blockchain',
  solidity: 'Solidity',
  laravel: 'Laravel',
  wordpress: 'WordPress',
  tailwind: 'Tailwind CSS',
};

/** Technologies the portfolio DOES list, with where each appears. */
export const listedTech: Record<string, string> = {
  python: 'Python is one of his programming languages, and he uses it in Smart Farm Produce Management System and Farm Fresh Predict.',
  javascript: 'JavaScript is one of his programming languages, and he uses it in Smart Farm Produce Management System.',
  react: 'React is part of his frontend skills, and he uses it in Smart Farm Produce Management System.',
  html: 'HTML is part of his frontend skills.',
  css: 'CSS is part of his frontend skills.',
  supabase: 'Supabase is part of the Smart Farm Produce Management System stack.',
  api: 'API integration is one of his software engineering skills.',
  'microsoft office': 'Microsoft Office is part of his IT support skills: he installed and set it up for staff during both industrial attachments.',
  windows: 'He uses Windows installation media (bootable USB) and Command Prompt tools such as ping and ipconfig, according to his CV.',
};

/** Plain-text knowledge for a future server-side AI integration (see api/assistant.example.ts). */
export function buildKnowledgeText(): string {
  return [
    `Name: ${profile.name}`,
    `Title: ${profile.title}`,
    `Location: ${profile.location}`,
    `Availability: ${profile.availability}`,
    `Summary: ${profile.summary}`,
    `English proficiency: ${profile.english}`,
    `Remote virtual assistance: ${profile.remoteAssistanceYears} (research synthesis, digital administration, client communication)`,
    `Education: ${education.degree}, ${education.school}, ${education.date}`,
    `Certifications: ${certifications.join(', ')}`,
    `References: ${referees}`,
    `About: ${about.paragraphs.join(' ')}`,
    `Skills: ${skillCategories.map((c) => `${c.name}: ${c.skills.map((s) => s.name).join(', ')}`).join('; ')}`,
    `AI experience: ${aiExpertise.map((a) => a.name).join(', ')}`,
    `Platforms (project experience, not employers): ${platforms.join(', ')}`,
    `Experience: ${experience.map((e) => `${e.title}${e.organization ? `, ${e.organization}` : ''}${e.period ? ` (${e.period})` : ''}: ${e.summary}`).join(' | ')}`,
    `Projects: ${projects
      .map((p) => `${p.title} [${statusLabels[p.status]}]: ${p.description} Features: ${p.features.join(', ')}. Tech: ${p.tech.join(', ')}.${p.links.length ? ` Links: ${p.links.map((l) => l.href).join(', ')}` : ''}`)
      .join(' | ')}`,
    `Contact: email ${contact.email}, LinkedIn ${contact.linkedin}, GitHub ${contact.github}`,
  ].join('\n');
}
