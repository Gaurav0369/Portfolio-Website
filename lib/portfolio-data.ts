export type IconKey =
  | 'sparkles'
  | 'brain'
  | 'bot'
  | 'workflow'
  | 'wrench'
  | 'search'
  | 'sliders'
  | 'cpu'
  | 'layers'
  | 'shield'
  | 'shieldCheck'
  | 'shieldAlert'
  | 'terminal'
  | 'message'
  | 'zap'
  | 'server'
  | 'image'
  | 'video'
  | 'audio'
  | 'wand'
  | 'flame'
  | 'eye'
  | 'scan'
  | 'code'
  | 'database'
  | 'cloud'
  | 'container'
  | 'git'
  | 'gauge'
  | 'hardDrive'
  | 'lock'
  | 'sprout'
  | 'trending'
  | 'users'
  | 'clock'
  | 'target'
  | 'cctv'
  | 'wallet'
  | 'activity'
  | 'userCheck'
  | 'graduation'
  | 'briefcase'
  | 'folder'
  | 'book'
  | 'award'
  | 'network'
  | 'microscope'

export interface HighlightItem {
  text: string
  icon: IconKey
}

export interface NodeMetric {
  label: string
  value: string
  icon: IconKey
}

export interface NodeLink {
  label: string
  url: string
}

export interface SkillItem {
  name: string
  icon: IconKey
}

export interface SkillGroup {
  title: string
  icon: IconKey
  items: SkillItem[]
}

export interface PortfolioNode {
  id: string
  title: string
  roleOrType: string
  year: string
  icon: IconKey
  summary?: string
  highlights: HighlightItem[]
  metrics?: NodeMetric[]
  stack?: SkillItem[]
  links?: NodeLink[]
}

export interface PortfolioSector {
  id: string
  index: string
  navLabel: string
  bannerTitle: string
  subtitle: string
  icon: IconKey
  accentHex: string
  isHero?: boolean
  nodes: PortfolioNode[]
}

export interface ContactLinkItem {
  id: 'email' | 'github' | 'linkedin' | 'huggingface'
  label: string
  shortLabel: string
  href: string
  ariaLabel: string
  value: string
  external?: boolean
  accentClass: string
}

const CONTACT_EMAIL = 'gauravch2261@gmail.com'
const EMAIL_SUBJECT = 'Portfolio Inquiry & Updated Resume Request'
const EMAIL_BODY = [
  'Hi Gaurav,',
  '',
  'I came across your portfolio and would love to learn more about your work and experience.',
  'Could you please share your updated resume and any additional details?',
  '',
  'Name:',
  'Company / Role (optional):',
  '',
  'Thanks!',
].join('\n')

const MAILTO_HREF = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
  EMAIL_SUBJECT
)}&body=${encodeURIComponent(EMAIL_BODY)}`

export const PORTFOLIO_PROFILE = {
  name: 'Gaurav Chauhan',
  labTitle: 'GAURAV / AI LAB',
  role: 'AI Engineer',
  roleTagline: 'Production LLMs · Agentic AI · MCP · GenAI Workflows',
  summary:
    'AI Engineer building production LLM systems for real users, autonomous agentic AI, MCP tool ecosystems, fine-tuning, and reliable AI workflows — alongside inference of open-source models and GenAI workflows across image, video, sound, and ComfyUI.',
  highlights: [
    {
      text: 'Production LLM assistants & recommendation APIs serving real users at scale.',
      icon: 'message' as IconKey,
    },
    {
      text: 'Autonomous agentic AI with PydanticAI, FastMCP, dynamic MCP discovery & HITL approvals.',
      icon: 'bot' as IconKey,
    },
    {
      text: 'Fine-tuning & distillation of open-source models (LoRA, Gemma) for low-compute inference.',
      icon: 'cpu' as IconKey,
    },
    {
      text: 'Multimodal GenAI workflows across image, video, sound, and ComfyUI pipelines.',
      icon: 'wand' as IconKey,
    },
    {
      text: 'End-to-end delivery: ETL pipelines, FastAPI, computer vision, Docker, AWS & Linux.',
      icon: 'layers' as IconKey,
    },
  ],
  email: CONTACT_EMAIL,
  githubUrl: 'https://github.com/Gaurav0369',
  linkedinUrl: 'https://www.linkedin.com/in/gauravch0369/',
  huggingfaceUrl: 'https://huggingface.co/Guardian0369',
} as const

export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: 'AI & LLM Systems',
    icon: 'brain',
    items: [
      { name: 'Generative AI', icon: 'sparkles' },
      { name: 'AI Agents', icon: 'bot' },
      { name: 'Agentic AI', icon: 'workflow' },
      { name: 'MCP', icon: 'wrench' },
      { name: 'RAG', icon: 'search' },
      { name: 'Tool Calling', icon: 'terminal' },
      { name: 'Fine-Tuning', icon: 'sliders' },
      { name: 'LoRA', icon: 'cpu' },
      { name: 'Model Distillation', icon: 'layers' },
      { name: 'Prompt Engineering', icon: 'message' },
      { name: 'Multimodal AI', icon: 'eye' },
      { name: 'AI Workflows', icon: 'zap' },
      { name: 'AI Security', icon: 'shield' },
    ],
  },
  {
    title: 'Inference & GenAI Media',
    icon: 'wand',
    items: [
      { name: 'Open-Source Inference', icon: 'cpu' },
      { name: 'Ollama', icon: 'server' },
      { name: 'ComfyUI', icon: 'wand' },
      { name: 'Image Workflows', icon: 'image' },
      { name: 'Video Workflows', icon: 'video' },
      { name: 'Sound / Audio', icon: 'audio' },
      { name: 'Model Serving', icon: 'zap' },
    ],
  },
  {
    title: 'ML & Agent Frameworks',
    icon: 'network',
    items: [
      { name: 'PyTorch', icon: 'flame' },
      { name: 'Hugging Face', icon: 'sparkles' },
      { name: 'Computer Vision', icon: 'eye' },
      { name: 'OpenCV', icon: 'scan' },
      { name: 'YOLO', icon: 'target' },
      { name: 'NLP', icon: 'message' },
      { name: 'Scikit-Learn', icon: 'gauge' },
      { name: 'PydanticAI', icon: 'bot' },
      { name: 'FastMCP', icon: 'wrench' },
      { name: 'LangChain', icon: 'workflow' },
      { name: 'LangGraph', icon: 'network' },
    ],
  },
  {
    title: 'Backend & Data Infra',
    icon: 'server',
    items: [
      { name: 'Python', icon: 'code' },
      { name: 'SQL', icon: 'database' },
      { name: 'FastAPI', icon: 'zap' },
      { name: 'Docker', icon: 'container' },
      { name: 'AWS', icon: 'cloud' },
      { name: 'Linux', icon: 'terminal' },
      { name: 'Git', icon: 'git' },
      { name: 'ETL Pipelines', icon: 'layers' },
      { name: 'Real-Time Systems', icon: 'activity' },
      { name: 'Self-Hosting / ZFS', icon: 'hardDrive' },
    ],
  },
]

export const CONTACT_LINKS: ContactLinkItem[] = [
  {
    id: 'email',
    label: 'Email',
    shortLabel: 'Email',
    href: MAILTO_HREF,
    ariaLabel: 'Email Gaurav to request details and updated resume',
    value: 'Request details & updated resume via email',
    accentClass: 'hover:border-cyan-300 hover:bg-cyan-500/20 text-cyan-300',
  },
  {
    id: 'github',
    label: 'GitHub',
    shortLabel: 'GitHub',
    href: PORTFOLIO_PROFILE.githubUrl,
    ariaLabel: 'GitHub profile (opens in new tab)',
    value: 'github.com/Gaurav0369',
    external: true,
    accentClass: 'hover:border-slate-200 hover:bg-slate-400/20 text-slate-100',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    shortLabel: 'LinkedIn',
    href: PORTFOLIO_PROFILE.linkedinUrl,
    ariaLabel: 'LinkedIn profile (opens in new tab)',
    value: 'linkedin.com/in/gauravch0369',
    external: true,
    accentClass: 'hover:border-sky-400 hover:bg-sky-500/25 text-sky-300',
  },
  {
    id: 'huggingface',
    label: 'Hugging Face',
    shortLabel: 'Models',
    href: PORTFOLIO_PROFILE.huggingfaceUrl,
    ariaLabel: 'Hugging Face profile Guardian0369 (opens in new tab)',
    value: 'huggingface.co/Guardian0369',
    external: true,
    accentClass: 'hover:border-amber-400 hover:bg-amber-500/20 text-amber-300',
  },
]

export const PORTFOLIO_SECTORS: PortfolioSector[] = [
  {
    id: 'overview',
    index: '01',
    navLabel: 'Overview',
    bannerTitle: 'OVERVIEW',
    subtitle: 'Summary · Skills · Focus Tech Areas · Highlights',
    icon: 'sparkles',
    accentHex: '#22d3ee',
    isHero: true,
    nodes: [],
  },
  {
    id: 'experience',
    index: '02',
    navLabel: 'Experience',
    bannerTitle: 'EXPERIENCE',
    subtitle: 'Production AI Engineering & Real-World Impact',
    icon: 'briefcase',
    accentHex: '#0ea5e9',
    nodes: [
      {
        id: 'gangakoshi',
        title: 'GangaKoshi Agritech',
        roleOrType: 'AI Engineer',
        year: 'Sep 2023 – Present',
        icon: 'sprout',
        highlights: [
          {
            text: 'Architected an AI farming assistant delivering personalized advice to 10,000+ farmers using weather, soil, and agronomic data.',
            icon: 'sprout',
          },
          {
            text: 'Built LLM-powered recommendation APIs reducing manual consultation effort by 60%+.',
            icon: 'zap',
          },
          {
            text: 'Engineered scalable ETL pipelines unifying weather intelligence, soil data, and product catalogs in real time.',
            icon: 'database',
          },
          {
            text: 'Integrated AI recommendations into e-commerce, boosting conversion by 25%+.',
            icon: 'trending',
          },
          {
            text: 'Fine-tuned computer vision models (PyTorch, OpenCV) for crop disease detection.',
            icon: 'scan',
          },
        ],
        metrics: [
          { label: 'Farmers', value: '10,000+', icon: 'users' },
          { label: 'Effort Cut', value: '-60%+', icon: 'clock' },
          { label: 'Conversion', value: '+25%+', icon: 'trending' },
        ],
        stack: [
          { name: 'LLMs', icon: 'sparkles' },
          { name: 'PyTorch', icon: 'flame' },
          { name: 'OpenCV', icon: 'scan' },
          { name: 'ETL', icon: 'layers' },
          { name: 'FastAPI', icon: 'zap' },
          { name: 'SQL', icon: 'database' },
          { name: 'AWS', icon: 'cloud' },
          { name: 'Docker', icon: 'container' },
        ],
        links: [
          { label: 'GangaKoshi Website', url: 'https://www.gangakoshi.com/' },
        ],
      },
    ],
  },
  {
    id: 'projects',
    index: '03',
    navLabel: 'Projects',
    bannerTitle: 'PROJECTS',
    subtitle: 'Agents · LLMs · Computer Vision · Systems',
    icon: 'folder',
    accentHex: '#38bdf8',
    nodes: [
      {
        id: 'purple-hollow',
        title: 'Purple Hollow',
        roleOrType: 'LLM Guardrail Infrastructure & Open Models',
        year: '2025 – 2026',
        icon: 'shieldCheck',
        highlights: [
          {
            text: "Fine-tuned & distilled 'Firewall-Gemma-3-4b-it' with LoRA — 80%+ less compute.",
            icon: 'cpu',
          },
          {
            text: 'Curated 2,100+ reasoning samples across 50+ domains; open-sourced on Hugging Face.',
            icon: 'database',
          },
          {
            text: 'Protects LLM apps from prompt injection, jailbreaks & PII leakage.',
            icon: 'shield',
          },
        ],
        metrics: [
          { label: 'Compute', value: '-80%+', icon: 'gauge' },
          { label: 'Dataset', value: '2,100+ rows', icon: 'database' },
        ],
        stack: [
          { name: 'LoRA', icon: 'cpu' },
          { name: 'Gemma-3-4b', icon: 'sparkles' },
          { name: 'Distillation', icon: 'layers' },
          { name: 'PyTorch', icon: 'flame' },
        ],
        links: [
          { label: 'Hugging Face Models', url: 'https://huggingface.co/Guardian0369' },
        ],
      },
      {
        id: 'research-armor',
        title: 'Research Armor',
        roleOrType: 'Autonomous AI Research Agent',
        year: '2025 – 2026',
        icon: 'bot',
        highlights: [
          {
            text: 'Dynamic MCP tool discovery using PydanticAI, FastMCP, and FastAPI.',
            icon: 'wrench',
          },
          {
            text: 'Integrated Exa MCP + custom Workspace MCP for web research & safe local files.',
            icon: 'search',
          },
          {
            text: 'Deterministic guardrails, prompt-injection shield, HITL approvals & audit/token tracking dashboard.',
            icon: 'userCheck',
          },
        ],
        metrics: [
          { label: 'Approvals', value: 'HITL Live', icon: 'userCheck' },
          { label: 'Dashboard', value: 'Audit Policy', icon: 'activity' },
        ],
        stack: [
          { name: 'PydanticAI', icon: 'bot' },
          { name: 'FastMCP', icon: 'wrench' },
          { name: 'FastAPI', icon: 'zap' },
          { name: 'Exa MCP', icon: 'search' },
        ],
        links: [
          { label: 'Live Dashboard', url: 'https://research-armor.onrender.com/dashboard' },
        ],
      },
      {
        id: 'vidur-fire-detection',
        title: 'Vidur',
        roleOrType: 'AI CCTV Fire Alarm · Computer Vision',
        year: '2024',
        icon: 'flame',
        highlights: [
          {
            text: 'Custom-trained YOLO detects fire & smoke across live multi-camera CCTV feeds.',
            icon: 'cctv',
          },
          {
            text: 'Instant alert API with bounding-box confidence scores for 24/7 monitoring.',
            icon: 'zap',
          },
        ],
        metrics: [
          { label: 'Accuracy', value: '92%', icon: 'target' },
          { label: 'Latency', value: '< 1 sec', icon: 'zap' },
        ],
        stack: [
          { name: 'YOLO', icon: 'target' },
          { name: 'OpenCV', icon: 'scan' },
          { name: 'PyTorch', icon: 'flame' },
          { name: 'FastAPI', icon: 'zap' },
        ],
        links: [
          {
            label: 'Source Code',
            url: 'https://github.com/Gaurav0369/Vidur-AI-CCTV-Fire-Alarm',
          },
        ],
      },
      {
        id: 'home-server',
        title: 'Self-Hosted Home Server',
        roleOrType: 'Private Cloud Infrastructure',
        year: '2024',
        icon: 'hardDrive',
        highlights: [
          {
            text: 'Repurposed hardware running TrueNAS Scale with ZFS + RAID redundancy.',
            icon: 'database',
          },
          {
            text: 'Nextcloud private sync + Immich AI photo backup with face recognition.',
            icon: 'lock',
          },
        ],
        metrics: [
          { label: 'Saved', value: '$120+/yr', icon: 'wallet' },
          { label: 'Privacy', value: '100% Local', icon: 'lock' },
        ],
        stack: [
          { name: 'TrueNAS', icon: 'hardDrive' },
          { name: 'Nextcloud', icon: 'cloud' },
          { name: 'Immich', icon: 'image' },
          { name: 'Docker', icon: 'container' },
        ],
      },
    ],
  },
  {
    id: 'education',
    index: '04',
    navLabel: 'Education',
    bannerTitle: 'EDUCATION',
    subtitle: 'Computer Science Degree · Specialized in AI & ML',
    icon: 'graduation',
    accentHex: '#f59e0b',
    nodes: [
      {
        id: 'muit-upgrad-btech',
        title: 'B.Tech in Computer Science (AI & ML)',
        roleOrType: 'Maharishi University of Information Technology, Noida · in collaboration with UpGrad',
        year: '2020 – 2024',
        icon: 'graduation',
        highlights: [
          {
            text: 'Single integrated degree run jointly by Maharishi University of Information Technology and UpGrad.',
            icon: 'award',
          },
          {
            text: 'Specialized in AI & Machine Learning — Deep Learning, NLP, Computer Vision & Data Science.',
            icon: 'brain',
          },
          {
            text: 'Built applied LLM, computer vision, and backend projects alongside core CS coursework.',
            icon: 'code',
          },
        ],
      },
    ],
  },
]
