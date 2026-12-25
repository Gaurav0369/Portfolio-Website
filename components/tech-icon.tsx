'use client'

import {
  siPython,
  siPytorch,
  siHuggingface,
  siOpencv,
  siScikitlearn,
  siPydantic,
  siLangchain,
  siLanggraph,
  siOllama,
  siFastapi,
  siDocker,
  siLinux,
  siGit,
  siPostgresql,
  siYolo,
  siModelcontextprotocol,
  siTruenas,
  siNextcloud,
  siImmich,
  type SimpleIcon,
} from 'simple-icons'
import {
  Activity,
  Bot,
  Cpu,
  Database,
  Eye,
  Image as ImageIcon,
  Layers,
  MessageSquareCode,
  Search,
  Server,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Video,
  Volume2,
  Wand2,
  Workflow,
  Wrench,
  Zap,
} from 'lucide-react'
import type { IconKey } from '@/lib/portfolio-data'

function BrandSvg({
  icon,
  className = 'w-4 h-4',
}: {
  icon: SimpleIcon
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d={icon.path} />
    </svg>
  )
}

function AwsMark({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 13.5c3.5 2.5 10.5 2.5 14 0" />
      <path d="M16.5 12.2l2.8 1.2-1.2 2.8" />
      <text
        x="12"
        y="10.2"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontSize="6.5"
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
      >
        AWS
      </text>
    </svg>
  )
}

const BRAND_MAP: Partial<Record<IconKey, SimpleIcon>> = {
  python: siPython,
  pytorch: siPytorch,
  huggingface: siHuggingface,
  opencv: siOpencv,
  sklearn: siScikitlearn,
  pydantic: siPydantic,
  langchain: siLangchain,
  langgraph: siLanggraph,
  ollama: siOllama,
  fastapi: siFastapi,
  docker: siDocker,
  linux: siLinux,
  git: siGit,
  sql: siPostgresql,
  yolo: siYolo,
  mcp: siModelcontextprotocol,
  truenas: siTruenas,
  nextcloud: siNextcloud,
  immich: siImmich,
}

export function TechIcon({
  name,
  className = 'w-3.5 h-3.5',
}: {
  name: IconKey
  className?: string
}) {
  const brand = BRAND_MAP[name]
  if (brand) return <BrandSvg icon={brand} className={className} />
  if (name === 'aws') return <AwsMark className={className} />

  switch (name) {
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />
    case 'bot':
      return <Bot className={className} aria-hidden="true" />
    case 'workflow':
      return <Workflow className={className} aria-hidden="true" />
    case 'wrench':
      return <Wrench className={className} aria-hidden="true" />
    case 'search':
      return <Search className={className} aria-hidden="true" />
    case 'sliders':
      return <SlidersHorizontal className={className} aria-hidden="true" />
    case 'cpu':
      return <Cpu className={className} aria-hidden="true" />
    case 'layers':
      return <Layers className={className} aria-hidden="true" />
    case 'shield':
      return <Shield className={className} aria-hidden="true" />
    case 'message':
      return <MessageSquareCode className={className} aria-hidden="true" />
    case 'zap':
      return <Zap className={className} aria-hidden="true" />
    case 'server':
      return <Server className={className} aria-hidden="true" />
    case 'image':
      return <ImageIcon className={className} aria-hidden="true" />
    case 'video':
      return <Video className={className} aria-hidden="true" />
    case 'audio':
      return <Volume2 className={className} aria-hidden="true" />
    case 'wand':
      return <Wand2 className={className} aria-hidden="true" />
    case 'eye':
      return <Eye className={className} aria-hidden="true" />
    case 'database':
      return <Database className={className} aria-hidden="true" />
    case 'activity':
      return <Activity className={className} aria-hidden="true" />
    default:
      return <Sparkles className={className} aria-hidden="true" />
  }
}
