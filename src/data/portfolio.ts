/**
 * All editable portfolio content lives here.
 * Change text, projects, skills, experience or links in this file and the
 * whole site (including the AI assistant) updates. The downloadable CV is the PDF
 * in /public named in profile.cv.
 */
import type { IconName } from '../components/ui/icons';

export const profile = {
  name: 'Samuel Ndirangu',
  initials: 'SN',
  title: 'Software Developer | AI Specialist',
  roles: ['Software Developer', 'AI Specialist'],
  location: 'Nairobi, Kenya',
  availability: 'Available for remote opportunities',
  headline: 'Building Software. Evaluating AI. Solving Problems.',
  intro:
    "I'm Samuel Ndirangu, a Software Developer and AI Specialist passionate about building intelligent applications, evaluating AI systems and creating practical technology solutions.",
  summary:
    'Software Developer and AI Training Specialist with a BSc in Information Technology and hands-on experience building AI-integrated web applications, providing IT support and network setup through two industrial attachments, and contributing to AI training and data annotation projects.',
  english: 'C2',
  remoteAssistanceYears: 'Two years',
  /** Put a photo in /public (e.g. /samuel.jpg) and set its path here to replace the abstract avatar. */
  avatarUrl: null as string | null,
  /** The CV visitors download. To update it, replace the PDF in /public (keep the name or change it here). */
  cv: {
    url: 'Samuel_Ndirangu_CV.pdf',
    fileName: 'Samuel_Ndirangu_CV.pdf',
  },
};

/** From Samuel's CV. */
export const education = {
  degree: 'Bachelor of Science in Information Technology (BSc. I.T)',
  short: 'BSc Information Technology',
  school: 'Kirinyaga University, Kenya',
  date: 'Graduated October 2026',
};
export const certifications = ['Google Ads Apps Certification'];
export const referees = 'Recommendation from Wamalwa Kijana Teaching and Referral Hospital available on request.';

export const contact = {
  email: 'ndirangus334@gmail.com',
  linkedin: 'https://www.linkedin.com/in/samuel-ndirangu-7b4986400/',
  linkedinLabel: 'linkedin.com/in/samuel-ndirangu',
  github: 'https://github.com/ndirangus334-glitch',
  githubLabel: 'github.com/ndirangus334-glitch',
  location: 'Nairobi, Kenya',
};

export type SectionId =
  | 'overview'
  | 'about'
  | 'skills'
  | 'projects'
  | 'ai-expertise'
  | 'evaluation-lab'
  | 'experience'
  | 'contact';

export const navItems: { id: SectionId; label: string; icon: IconName }[] = [
  { id: 'overview', icon: 'dashboard', label: 'Overview' },
  { id: 'about', icon: 'user', label: 'About Me' },
  { id: 'skills', icon: 'layers', label: 'Skills' },
  { id: 'projects', icon: 'folder', label: 'Projects' },
  { id: 'ai-expertise', icon: 'brain', label: 'AI Expertise' },
  { id: 'evaluation-lab', icon: 'flask', label: 'Evaluation Lab' },
  { id: 'experience', icon: 'route', label: 'Experience' },
  { id: 'contact', icon: 'mail', label: 'Contact' },
];

/** Profile indicators shown under the hero. These are stated facts, not computed statistics. */
export const metrics: { label: string; value: string; detail: string }[] = [
  { label: 'Education', value: 'BSc IT', detail: 'Kirinyaga University, 2026' },
  { label: 'English', value: 'C2', detail: 'Highest CEFR proficiency level' },
  { label: 'Builds', value: 'Software', detail: 'AI-integrated web applications' },
  { label: 'Trains and evaluates', value: 'AI systems', detail: 'Annotation, rating and quality checks' },
  { label: 'Supports', value: 'IT and networks', detail: 'Two industrial attachments' },
];

export const techStrip = [
  'Python',
  'JavaScript',
  'React',
  'Supabase',
  'AI',
  'Machine Learning',
  'Data Annotation',
  'API Integration',
  'Network setup',
  'Structured cabling',
  'Hardware maintenance',
  'End-user support',
];

export const about = {
  paragraphs: [
    "I'm a software developer and AI training specialist based in Nairobi, Kenya, and a graduate of Kirinyaga University with a BSc in Information Technology.",
    'On the software side, I build AI-integrated web applications with Python, JavaScript and React: connecting APIs, processing data, and debugging and optimizing code until it runs reliably.',
    'I also contribute to AI training and data annotation projects. That work covers evaluating model responses, annotating images and video, transcription, data labeling and assessing AI-generated content against detailed guidelines.',
    'My IT experience comes from two industrial attachments: in the IT department at Wamalwa Kijana Teaching and Referral Hospital, where I configured network devices, installed cabling, patch panels and Starlink internet and supported staff, and at the National Employment Authority. I have also spent two years providing remote virtual assistance: research synthesis, digital administration and client communication.',
  ],
  interests: [
    'AI-integrated web applications',
    'AI evaluation and model quality',
    'Agricultural technology',
    'Data processing',
    'Property technology',
    'Technical documentation',
  ],
  approach: [
    {
      title: 'Accuracy before speed',
      body: 'Check the facts, the code and the numbers before calling something done.',
    },
    {
      title: 'Reasoning in writing',
      body: 'Explain decisions clearly so others can review them and build on them.',
    },
    {
      title: 'Remote-ready',
      body: 'Work independently, communicate proactively and keep people informed.',
    },
  ],
};

export interface Skill {
  name: string;
  /** What the skill is used for. Optional: tool lists can be names only. */
  detail?: string;
  /** Where it was used, from the CV (shown as "Used at ..."). */
  where?: string;
}
export interface SkillCategory {
  id: string;
  name: string;
  description: string;
  skills: Skill[];
}

export const skillCategories: SkillCategory[] = [
  {
    id: 'programming',
    name: 'Programming',
    description: 'Languages used for application logic, scripting and data work.',
    skills: [
      { name: 'Python', detail: 'Scripting, data processing and backend logic.' },
      { name: 'JavaScript', detail: 'Interactive front ends and browser-side logic.' },
    ],
  },
  {
    id: 'frontend',
    name: 'Frontend',
    description: 'Building the interfaces people use.',
    skills: [
      { name: 'React', detail: 'Component-based interfaces and dashboards.' },
      { name: 'HTML', detail: 'Semantic, accessible page structure.' },
      { name: 'CSS', detail: 'Responsive layouts and visual styling.' },
    ],
  },
  {
    id: 'ai',
    name: 'AI and Machine Learning',
    description: 'Training-data and evaluation work that helps AI systems improve.',
    skills: [
      { name: 'AI model evaluation', detail: 'Rating and comparing model responses against a rubric.' },
      { name: 'Data annotation', detail: 'Labeling data to project guidelines for model training.' },
      { name: 'Image evaluation', detail: 'Judging image outputs and answering visual questions.' },
      { name: 'Video annotation', detail: 'Tagging objects and events across video.' },
      { name: 'Transcription', detail: 'Turning audio into accurate, formatted text.' },
      { name: 'Data labeling', detail: 'Applying consistent categories to raw data.' },
      { name: 'Quality assessment', detail: 'Checking work against guidelines and flagging issues.' },
    ],
  },
  {
    id: 'engineering',
    name: 'Software Engineering',
    description: 'The practices that turn code into working products.',
    skills: [
      { name: 'API integration', detail: 'Connecting applications to external services and data.' },
      { name: 'Debugging', detail: 'Tracing faults to their source and fixing them.' },
      { name: 'Web application development', detail: 'Building AI-integrated web apps end to end.' },
      { name: 'Data processing', detail: 'Cleaning and transforming data for use in applications.' },
      { name: 'Technical documentation', detail: 'Writing guides and notes that others can follow.' },
    ],
  },
  {
    id: 'it-support',
    name: 'IT Support and Networking',
    description: 'Hands-on network setup, hardware maintenance and end-user support from two industrial attachments.',
    skills: [
      { name: 'Router and switch configuration', detail: 'Configuring network devices and managing administrator settings and user roles.', where: 'Hospital IT attachment, 2025' },
      { name: 'Static IP assignment', detail: 'Manually assigning IP addresses to new computers joining the network.', where: 'Hospital IT attachment, 2025' },
      { name: 'Ethernet termination', detail: 'Terminating and testing ethernet endpoints with crimping tools and network testers.', where: 'Hospital IT attachment, 2025' },
      { name: 'Structured cabling', detail: 'Installing patch panels and network cabinets.', where: 'Hospital IT attachment, 2025' },
      { name: 'Starlink setup', detail: 'Installing Starlink internet.', where: 'Hospital IT attachment, 2025' },
      { name: 'Hardware repair and upgrades', detail: 'Replacing UPS batteries and RAM, upgrading HDDs to SSDs, and setting up power access points and UPS units.', where: 'Hospital IT attachment, 2025' },
      { name: 'Microsoft Office', detail: 'Installing and setting up Microsoft Office for staff.', where: 'both industrial attachments' },
      { name: 'User login troubleshooting', detail: 'Resolving user login issues in a hospital management system.', where: 'Hospital IT attachment, 2025' },
      { name: 'Desktop and printer support', detail: 'Setting up new desktops, installing software, and troubleshooting desktops and printers.', where: 'both industrial attachments' },
    ],
  },
  {
    id: 'hardware-tools',
    name: 'Hardware Tools',
    description: 'Tools used for network installation and hardware maintenance.',
    skills: [
      { name: 'Network cable tester' },
      { name: 'Crimping tool' },
      { name: 'Punch-down tool' },
      { name: 'Cable stripper' },
      { name: 'Screwdriver set' },
      { name: 'Multimeter' },
      { name: 'Anti-static wrist strap' },
    ],
  },
  {
    id: 'software-tools',
    name: 'Software Tools',
    description: 'Software used for setup, diagnostics and support.',
    skills: [
      { name: 'Printer reset software' },
      { name: 'Command Prompt (ping, ipconfig)' },
      { name: 'Windows installation media (bootable USB)' },
      { name: 'Microsoft Office' },
      { name: 'Antivirus software' },
      { name: 'Remote desktop tools' },
      { name: 'Starlink app' },
    ],
  },
];

export const aiExpertise: { name: string; detail: string }[] = [
  { name: 'AI response evaluation', detail: 'Judging model answers for accuracy, relevance and usefulness.' },
  { name: 'Model response rating', detail: 'Scoring responses on defined scales with consistent standards.' },
  { name: 'Instruction-following evaluation', detail: 'Checking every explicit constraint in a prompt was met.' },
  { name: 'AI-generated content assessment', detail: 'Reviewing generated text and media for quality and safety issues.' },
  { name: 'Visual question answering', detail: 'Answering and checking questions about images and charts.' },
  { name: 'Image and video annotation', detail: 'Marking objects, scenes and events to guideline.' },
  { name: 'Transcription', detail: 'Accurate transcripts with consistent formatting.' },
  { name: 'Data labeling', detail: 'Categorizing raw data so models can learn from it.' },
  { name: 'Quality assurance', detail: 'Reviewing work against guidelines before it ships.' },
];

/** Platforms and projects contributed through. Listed as project experience, not as employers. */
export const platforms = ['Outlier', 'Remotasks', 'Prolific', 'CrowdGen', 'Atlas Capture'];

export const evaluationWorkflow = [
  { title: 'Read the prompt', body: 'Note every explicit instruction and the intended reader.' },
  { title: 'Check each response', body: 'Verify facts, run through code and recompute numbers.' },
  { title: 'Apply the rubric', body: 'Score each criterion on its own, without letting one leak into another.' },
  { title: 'Compare and decide', body: 'Pick the stronger response and say how strong the preference is.' },
  { title: 'Write the rationale', body: 'Explain the decision so a reviewer can audit it.' },
];

export interface ExperienceItem {
  id: string;
  title: string;
  /** Employer or organization, where there is one. */
  organization?: string;
  /** Dates or duration. Only shown when known. */
  period?: string;
  summary: string;
  /** Detailed duties, from the CV. */
  points?: string[];
  highlights: string[];
  platforms?: string[];
}

export const experienceIntro = 'IT industrial attachments, software projects, AI training work and remote assistance.';

export const experience: ExperienceItem[] = [
  {
    id: 'attachment-hospital',
    title: 'IT Attachee, Industrial Attachment',
    organization: 'Wamalwa Kijana Teaching and Referral Hospital, IT Department',
    period: 'May to July 2025',
    summary: 'Network setup, hardware maintenance and end-user support in a hospital IT department.',
    points: [
      'Configured routers and switches and managed administrator settings and user roles on network devices.',
      'Terminated and tested ethernet endpoints using crimping tools and network testers; installed patch panels, cabinets and Starlink internet.',
      'Manually assigned IP addresses to new computers joining the network.',
      'Troubleshot and resolved user login issues in the hospital management system.',
      'Set up new desktops and installed software, including Microsoft Office.',
      'Maintained hardware: replaced UPS batteries, upgraded HDDs to SSDs and replaced RAM; set up power access points and UPS units.',
      'Reset and troubleshot network and office printers using printer reset software.',
    ],
    highlights: [
      'Router and switch configuration',
      'Static IP assignment',
      'Ethernet termination and testing',
      'Structured cabling',
      'Starlink setup',
      'SSD, RAM and UPS upgrades',
      'User login troubleshooting',
      'Printer troubleshooting',
    ],
  },
  {
    id: 'attachment-nea',
    title: 'IT Attachee, Industrial Attachment',
    organization: 'National Employment Authority',
    period: 'May to August 2024',
    summary: 'Provided IT support to staff: software installation, Microsoft Office setup, and desktop and printer troubleshooting.',
    highlights: ['End-user support', 'Software installation', 'Microsoft Office setup', 'Desktop and printer troubleshooting'],
  },
  {
    id: 'software',
    title: 'Software development',
    summary: 'Building AI-integrated web applications: integrating APIs, processing data, and debugging and optimizing code.',
    highlights: ['Python', 'JavaScript', 'React', 'Supabase', 'API integration', 'Data processing'],
    points: [
      'Smart Farm Produce Management System (2026): built a full-stack, AI-integrated platform with spoilage prediction, market price trend analysis and a real-time analytics dashboard.',
      'Real-Time Video Analysis System (2025): engineered a real-time video frame processing system comparing five scheduling algorithms and benchmarking throughput and latency.',
    ],
  },  {
    id: 'ai-training',
    title: 'AI training and data annotation',
    summary:
      'Contributing to AI training projects: evaluating model responses, rating outputs, annotating images and video, transcription and quality assessment.',
    highlights: ['Response evaluation', 'Visual question answering', 'Instruction-following checks', 'Data labeling'],
    platforms,
  },
  {
    id: 'virtual-assistance',
    title: 'Remote virtual assistance',
    period: 'Two years',
    summary: 'Supporting clients remotely with research, administration and communication.',
    highlights: ['Research synthesis', 'Digital administration', 'Client communication'],
  },

];

export type ProjectStatus = 'completed' | 'in-development' | 'concept';

export const statusLabels: Record<ProjectStatus, string> = {
  completed: 'Completed',
  'in-development': 'In development',
  concept: 'Concept',
};

export interface ProjectLink {
  label: string;
  href: string;
  kind: 'github' | 'demo' | 'internal';
}

export interface Project {
  id: string;
  title: string;
  description: string;
  features: string[];
  tech: string[];
  status: ProjectStatus;
  /** Extra context shown in the detail view. */
  statusNote?: string;
  links: ProjectLink[];
  /** Year from the CV, where known. */
  year?: string;
  /** Built-in interface mockup used when there is no screenshot. */
  art: 'farm' | 'predict' | 'eval' | 'rental' | 'video';
  /** Put a screenshot in /public and set its path here to replace the illustration. */
  image?: string;
}

export const projects: Project[] = [
  {
    id: 'smart-farm',
    title: 'Smart Farm Produce Management System',
    description:
      'A full-stack, AI-integrated farm management platform that helps smallholder farmers manage produce inventory, sales and agricultural information, and reduce post-harvest losses.',
    features: [
      'Inventory management',
      'Produce tracking',
      'Sales management',
      'Real-time analytics dashboard',
      'AI-powered spoilage prediction',
      'Market price trend analysis',
    ],
    tech: ['React', 'JavaScript', 'Python', 'Supabase', 'AI-powered analytics'],
    status: 'completed',
    year: '2026',
    links: [],
    art: 'farm',
  },
  {
    id: 'farm-fresh-predict',
    title: 'Farm Fresh Predict',
    description:
      'An agricultural technology project exploring AI-assisted produce prediction and data-driven agricultural insights.',
    features: ['AI-assisted produce prediction', 'Data-driven agricultural insights', 'Data processing pipeline'],
    tech: ['Python', 'AI', 'Data processing'],
    status: 'in-development',
    links: [{ label: 'View on GitHub', href: 'https://github.com/ndirangus334-glitch/farm-fresh-predict', kind: 'github' }],
    art: 'predict',
  },
  {
    id: 'video-analysis',
    title: 'Real-Time Video Analysis System',
    description:
      'A real-time video frame processing system that compares five CPU scheduling algorithms and benchmarks their throughput and latency under varying workloads.',
    features: [
      'Real-time video frame processing',
      'Five scheduling algorithms compared: EDF, LLF, RMS, Round Robin and FCFS',
      'Throughput and latency benchmarking',
      'Testing under varying workloads',
    ],
    tech: ['Python', 'Scheduling algorithms'],
    status: 'completed',
    year: '2025',
    links: [],
    art: 'video',
  },
  {
    id: 'ai-model-evaluation',
    title: 'AI Model Evaluation',
    description: 'A demonstration of professional experience evaluating AI-generated responses.',
    features: [
      'Response comparison',
      'Accuracy assessment',
      'Relevance assessment',
      'Instruction-following evaluation',
      'Quality rating',
      'Written evaluation rationale',
    ],
    tech: ['AI evaluation', 'Quality assurance', 'Data assessment'],
    status: 'completed',
    statusNote: 'Try it in the Evaluation Lab on this site. It uses sample data, not a live model.',
    links: [{ label: 'Open the Evaluation Lab', href: '#evaluation-lab', kind: 'internal' }],
    art: 'eval',
  },
  {
    id: 'rental-platform',
    title: 'AI-Powered Rental Platform',
    description:
      'A property rental platform concept designed to simplify communication between landlords and prospective tenants.',
    features: [
      'Property discovery',
      'Landlord and tenant interfaces',
      'AI-powered property information assistant',
      'Property management',
      'Application workflow',
    ],
    tech: ['Web development', 'AI integration'],
    status: 'concept',
    links: [],
    art: 'rental',
  },
];

/** Assistant configuration. Switch mode to 'remote' once a secure backend endpoint exists (see api/assistant.example.ts). */
export const assistantConfig = {
  name: "Samuel's AI Portfolio Assistant",
  mode: 'local' as 'local' | 'remote',
  endpoint: '/api/assistant',
  suggestedQuestions: [
    'Who is Samuel?',
    'What programming languages does he use?',
    'What AI training experience does he have?',
    'What projects has he built?',
    'Does he have remote work experience?',
    'How can I contact him?',
  ],
};
