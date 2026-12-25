export type IconKey =
  | 'python'
  | 'pytorch'
  | 'huggingface'
  | 'opencv'
  | 'sklearn'
  | 'pydantic'
  | 'langchain'
  | 'langgraph'
  | 'ollama'
  | 'fastapi'
  | 'docker'
  | 'aws'
  | 'linux'
  | 'git'
  | 'sql'
  | 'yolo'
  | 'mcp'
  | 'truenas'
  | 'nextcloud'
  | 'immich'
  | 'sparkles'
  | 'bot'
  | 'workflow'
  | 'wrench'
  | 'search'
  | 'sliders'
  | 'cpu'
  | 'layers'
  | 'shield'
  | 'message'
  | 'zap'
  | 'server'
  | 'image'
  | 'video'
  | 'audio'
  | 'wand'
  | 'eye'
  | 'database'
  | 'activity'

export interface NodeMetric {
  label: string
  value: string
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
  items: SkillItem[]
}

export interface PortfolioNode {
  id: string
  title: string
  roleOrType: string
  year: string
  highlights: string[]
  metrics?: NodeMetric[]
  tech?: SkillItem[]
  links?: NodeLink[]
}

export interface PortfolioSector {
  id: string
  index: string
  navLabel: string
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
}

const CONTACT_EMAIL = 'gauravch2261@gmail.com'
const EMAIL_SUBJECT = 'Portfolio Inquiry & Updated Resume Request'
const EMAIL_BODY = [
  'Hi Gaurav,',
  '',
  'I saw your portfolio and would love to learn more and see your updated resume.',
  '',
  'Name:',
  'Role / Company:',
  '',
  'Thanks!',
].join('\n')

export const EMAIL_TEMPLATE = {
  to: CONTACT_EMAIL,
  subject: EMAIL_SUBJECT,
  body: EMAIL_BODY,
} as const

export function buildMailtoHref(to: string, subject: string, body: string) {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export function buildGmailHref(to: string, subject: string, body: string) {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    to
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export const PORTFOLIO_PROFILE = {
  name: 'Gaurav Chauhan',
  role: 'AI Engineer',
  summary:
    'Production LLMs, agentic AI, MCP, fine-tuning, open-source inference & GenAI workflows (image, video, sound, ComfyUI).',
  email: CONTACT_EMAIL,
  githubUrl: 'https://github.com/Gaurav0369',
  linkedinUrl: 'https://www.linkedin.com/in/gauravch0369/',
  huggingfaceUrl: 'https://huggingface.co/Guardian0369',
} as const

export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: 'AI & LLMs',
    items: [
      { name: 'GenAI', icon: 'sparkles' },
      { name: 'Agents', icon: 'bot' },
      { name: 'MCP', icon: 'mcp' },
      { name: 'RAG', icon: 'search' },
      { name: 'Fine-Tuning', icon: 'sliders' },
      { name: 'LoRA', icon: 'cpu' },
      { name: 'Distillation', icon: 'layers' },
      { name: 'AI Security', icon: 'shield' },
      { name: 'Prompting', icon: 'message' },
    ],
  },
  {
    title: 'Inference & Media',
    items: [
      { name: 'Ollama', icon: 'ollama' },
      { name: 'ComfyUI', icon: 'wand' },
      { name: 'Image', icon: 'image' },
      { name: 'Video', icon: 'video' },
      { name: 'Sound', icon: 'audio' },
      { name: 'Serving', icon: 'zap' },
    ],
  },
  {
    title: 'ML & Frameworks',
    items: [
      { name: 'PyTorch', icon: 'pytorch' },
      { name: 'Hugging Face', icon: 'huggingface' },
      { name: 'OpenCV', icon: 'opencv' },
      { name: 'YOLO', icon: 'yolo' },
      { name: 'Scikit-Learn', icon: 'sklearn' },
      { name: 'PydanticAI', icon: 'pydantic' },
      { name: 'FastMCP', icon: 'mcp' },
      { name: 'LangChain', icon: 'langchain' },
      { name: 'LangGraph', icon: 'langgraph' },
    ],
  },
  {
    title: 'Backend & Infra',
    items: [
      { name: 'Python', icon: 'python' },
      { name: 'SQL', icon: 'sql' },
      { name: 'FastAPI', icon: 'fastapi' },
      { name: 'Docker', icon: 'docker' },
      { name: 'AWS', icon: 'aws' },
      { name: 'Linux', icon: 'linux' },
      { name: 'Git', icon: 'git' },
      { name: 'ETL', icon: 'database' },
      { name: 'Real-Time', icon: 'activity' },
    ],
  },
]

export const CONTACT_LINKS: ContactLinkItem[] = [
  {
    id: 'email',
    label: 'Email',
    shortLabel: 'Email',
    href: buildMailtoHref(CONTACT_EMAIL, EMAIL_SUBJECT, EMAIL_BODY),
    ariaLabel: 'Email Gaurav to request details and updated resume',
    value: 'Request details & resume',
  },
  {
    id: 'github',
    label: 'GitHub',
    shortLabel: 'GitHub',
    href: PORTFOLIO_PROFILE.githubUrl,
    ariaLabel: 'GitHub profile (opens in new tab)',
    value: 'github.com/Gaurav0369',
    external: true,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    shortLabel: 'LinkedIn',
    href: PORTFOLIO_PROFILE.linkedinUrl,
    ariaLabel: 'LinkedIn profile (opens in new tab)',
    value: 'linkedin.com/in/gauravch0369',
    external: true,
  },
  {
    id: 'huggingface',
    label: 'Hugging Face',
    shortLabel: 'Models',
    href: PORTFOLIO_PROFILE.huggingfaceUrl,
    ariaLabel: 'Hugging Face profile (opens in new tab)',
    value: 'huggingface.co/Guardian0369',
    external: true,
  },
]

export const PORTFOLIO_SECTORS: PortfolioSector[] = [
  {
    id: 'overview',
    index: '01',
    navLabel: 'Overview',
    isHero: true,
    nodes: [],
  },
  {
    id: 'experience',
    index: '02',
    navLabel: 'Experience',
    nodes: [
      {
        id: 'gangakoshi',
        title: 'GangaKoshi Agritech',
        roleOrType: 'AI Engineer',
        year: 'Sep 2023 – Present',
        highlights: [
          'AI farming assistant serving 10,000+ farmers',
          'LLM APIs cutting manual effort by 60%+',
          'Real-time weather, soil & catalog ETL pipelines',
          'E-commerce AI recs (+25% conversion)',
          'Crop disease CV models (PyTorch, OpenCV)',
        ],
        metrics: [
          { label: 'farmers', value: '10k+' },
          { label: 'effort cut', value: '60%+' },
          { label: 'conversion', value: '+25%' },
        ],
        tech: [
          { name: 'Python', icon: 'python' },
          { name: 'PyTorch', icon: 'pytorch' },
          { name: 'OpenCV', icon: 'opencv' },
          { name: 'FastAPI', icon: 'fastapi' },
          { name: 'SQL', icon: 'sql' },
          { name: 'AWS', icon: 'aws' },
          { name: 'Docker', icon: 'docker' },
        ],
        links: [{ label: 'gangakoshi.com', url: 'https://www.gangakoshi.com/' }],
      },
    ],
  },
  {
    id: 'projects',
    index: '03',
    navLabel: 'Projects',
    nodes: [
      {
        id: 'purple-hollow',
        title: 'Purple Hollow',
        roleOrType: 'LLM Guardrails',
        year: '2025–26',
        highlights: [
          'Fine-tuned Firewall-Gemma-3-4b via LoRA',
          '2,100+ reasoning samples · 50+ domains',
          'Prompt-injection, jailbreak & PII defense',
        ],
        metrics: [{ label: 'compute', value: '-80%' }],
        tech: [
          { name: 'PyTorch', icon: 'pytorch' },
          { name: 'Hugging Face', icon: 'huggingface' },
          { name: 'LoRA', icon: 'cpu' },
        ],
        links: [{ label: 'Hugging Face', url: 'https://huggingface.co/Guardian0369' }],
      },
      {
        id: 'research-armor',
        title: 'Research Armor',
        roleOrType: 'Autonomous AI Agent',
        year: '2025–26',
        highlights: [
          'Dynamic MCP discovery & Exa/Workspace tools',
          'Deterministic guardrails & HITL approvals',
          'Live audit & token-tracking dashboard',
        ],
        tech: [
          { name: 'PydanticAI', icon: 'pydantic' },
          { name: 'FastMCP', icon: 'mcp' },
          { name: 'FastAPI', icon: 'fastapi' },
        ],
        links: [
          { label: 'Live Dashboard', url: 'https://research-armor.onrender.com/dashboard' },
        ],
      },
      {
        id: 'vidur-fire-detection',
        title: 'Vidur',
        roleOrType: 'AI CCTV Fire Alarm',
        year: '2024',
        highlights: [
          'Custom YOLO fire & smoke detection',
          'Multi-camera instant alert API',
        ],
        metrics: [
          { label: 'accuracy', value: '92%' },
          { label: 'latency', value: '<1s' },
        ],
        tech: [
          { name: 'YOLO', icon: 'yolo' },
          { name: 'OpenCV', icon: 'opencv' },
          { name: 'PyTorch', icon: 'pytorch' },
          { name: 'FastAPI', icon: 'fastapi' },
        ],
        links: [
          {
            label: 'GitHub',
            url: 'https://github.com/Gaurav0369/Vidur-AI-CCTV-Fire-Alarm',
          },
        ],
      },
      {
        id: 'home-server',
        title: 'Home Server',
        roleOrType: 'Private Cloud',
        year: '2024',
        highlights: [
          'TrueNAS Scale · ZFS & RAID storage',
          'Nextcloud sync & Immich AI photos',
        ],
        metrics: [{ label: 'saved', value: '$120+/yr' }],
        tech: [
          { name: 'TrueNAS', icon: 'truenas' },
          { name: 'Nextcloud', icon: 'nextcloud' },
          { name: 'Immich', icon: 'immich' },
          { name: 'Docker', icon: 'docker' },
        ],
      },
    ],
  },
  {
    id: 'education',
    index: '04',
    navLabel: 'Education',
    nodes: [
      {
        id: 'muit-upgrad-btech',
        title: 'B.Tech CS (AI & ML)',
        roleOrType: 'MUIT, Noida · with UpGrad',
        year: '2020–24',
        highlights: [
          'Integrated degree in collaboration with UpGrad',
          'Specialized in AI, ML, Deep Learning, NLP & CV',
          'Applied LLM, vision & backend projects',
        ],
      },
    ],
  },
]
