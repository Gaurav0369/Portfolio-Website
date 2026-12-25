'use client'

import { forwardRef } from 'react'
import {
  Activity,
  Award,
  BookOpen,
  Bot,
  BrainCircuit,
  Briefcase,
  Cctv,
  Clock,
  Cloud,
  Code2,
  Container,
  Cpu,
  Database,
  ExternalLink,
  Eye,
  Flame,
  FolderGit2,
  Gauge,
  GitBranch,
  GraduationCap,
  HardDrive,
  Image as ImageIcon,
  Layers,
  Lock,
  MessageSquareCode,
  Microscope,
  Network,
  RotateCcw,
  ScanEye,
  Search,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Target,
  Terminal,
  TrendingUp,
  UserCheck,
  Users,
  Video,
  Volume2,
  Wallet,
  Wand2,
  Workflow,
  Wrench,
  Zap,
} from 'lucide-react'
import {
  PORTFOLIO_PROFILE,
  PORTFOLIO_SECTORS,
  SKILL_GROUPS,
  type IconKey,
} from '@/lib/portfolio-data'

function IconGlyph({
  name,
  className = 'w-3.5 h-3.5',
}: {
  name: IconKey
  className?: string
}) {
  switch (name) {
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />
    case 'brain':
      return <BrainCircuit className={className} aria-hidden="true" />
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
    case 'shieldCheck':
      return <ShieldCheck className={className} aria-hidden="true" />
    case 'shieldAlert':
      return <ShieldAlert className={className} aria-hidden="true" />
    case 'terminal':
      return <Terminal className={className} aria-hidden="true" />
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
    case 'flame':
      return <Flame className={className} aria-hidden="true" />
    case 'eye':
      return <Eye className={className} aria-hidden="true" />
    case 'scan':
      return <ScanEye className={className} aria-hidden="true" />
    case 'code':
      return <Code2 className={className} aria-hidden="true" />
    case 'database':
      return <Database className={className} aria-hidden="true" />
    case 'cloud':
      return <Cloud className={className} aria-hidden="true" />
    case 'container':
      return <Container className={className} aria-hidden="true" />
    case 'git':
      return <GitBranch className={className} aria-hidden="true" />
    case 'gauge':
      return <Gauge className={className} aria-hidden="true" />
    case 'hardDrive':
      return <HardDrive className={className} aria-hidden="true" />
    case 'lock':
      return <Lock className={className} aria-hidden="true" />
    case 'sprout':
      return <Sprout className={className} aria-hidden="true" />
    case 'trending':
      return <TrendingUp className={className} aria-hidden="true" />
    case 'users':
      return <Users className={className} aria-hidden="true" />
    case 'clock':
      return <Clock className={className} aria-hidden="true" />
    case 'target':
      return <Target className={className} aria-hidden="true" />
    case 'cctv':
      return <Cctv className={className} aria-hidden="true" />
    case 'wallet':
      return <Wallet className={className} aria-hidden="true" />
    case 'activity':
      return <Activity className={className} aria-hidden="true" />
    case 'userCheck':
      return <UserCheck className={className} aria-hidden="true" />
    case 'graduation':
      return <GraduationCap className={className} aria-hidden="true" />
    case 'briefcase':
      return <Briefcase className={className} aria-hidden="true" />
    case 'folder':
      return <FolderGit2 className={className} aria-hidden="true" />
    case 'book':
      return <BookOpen className={className} aria-hidden="true" />
    case 'award':
      return <Award className={className} aria-hidden="true" />
    case 'network':
      return <Network className={className} aria-hidden="true" />
    case 'microscope':
      return <Microscope className={className} aria-hidden="true" />
  }
}

interface StarWarsCrawlProps {
  onBackToTop: () => void
  sectionRefs: React.MutableRefObject<(HTMLElement | null)[]>
}

export const StarWarsCrawl = forwardRef<HTMLDivElement, StarWarsCrawlProps>(
  function StarWarsCrawl({ onBackToTop, sectionRefs }, ref) {
    return (
      <div
        ref={ref}
        className="relative z-10 w-full mx-auto px-3 sm:px-6 pt-[28vh] sm:pt-[26vh] pb-[44vh] space-y-16 sm:space-y-20"
      >
        {PORTFOLIO_SECTORS.map((sector, sIdx) => (
          <section
            key={sector.id}
            id={`crawl-${sector.id}`}
            ref={(el) => {
              sectionRefs.current[sIdx] = el
            }}
            data-sector-idx={sIdx}
            className="space-y-5"
          >
            {/* Sector 01 · Overview */}
            {sector.isHero ? (
              <div className="space-y-5 py-2 sm:py-4">
                <div className="text-center space-y-2.5">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-cyan-300/45 bg-slate-950/70 text-[10px] tracking-[0.24em] text-cyan-200 uppercase">
                    <Sparkles className="w-3 h-3 text-amber-400" aria-hidden="true" />
                    <span>Sector 01 · Overview</span>
                  </div>

                  <h1 className="font-serif-editorial text-5xl sm:text-6xl text-white leading-[0.94] tracking-tight drop-shadow-[0_6px_32px_rgba(34,211,238,0.42)]">
                    {PORTFOLIO_PROFILE.name}
                  </h1>
                  <p className="text-[11px] sm:text-xs tracking-[0.18em] text-amber-300/95 uppercase font-medium">
                    {PORTFOLIO_PROFILE.role} · {PORTFOLIO_PROFILE.roleTagline}
                  </p>

                  <div className="h-px w-48 mx-auto bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent" />

                  <p className="text-xs sm:text-[13.5px] leading-relaxed text-slate-100/95 max-w-2xl mx-auto">
                    {PORTFOLIO_PROFILE.summary}
                  </p>
                </div>

                {/* Key Highlights with distinct visual icons */}
                <div className="crawl-card rounded-2xl p-4 sm:p-5 space-y-3">
                  <h2 className="text-[10px] sm:text-[11px] tracking-[0.2em] text-cyan-300 uppercase font-semibold flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                    Key Highlights
                  </h2>
                  <ul className="space-y-2">
                    {PORTFOLIO_PROFILE.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-100/95"
                      >
                        <span className="w-5 h-5 rounded-md border border-cyan-300/30 bg-cyan-500/10 text-cyan-300 flex items-center justify-center shrink-0 mt-0.5">
                          <IconGlyph name={item.icon} className="w-3 h-3" />
                        </span>
                        <span>{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* All Skills & Focus Tech Areas with visual icons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {SKILL_GROUPS.map((group) => (
                    <div
                      key={group.title}
                      className="crawl-card rounded-2xl p-4 space-y-3"
                    >
                      <h3 className="text-[10px] sm:text-[11px] tracking-[0.16em] text-cyan-300 uppercase font-semibold flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg border border-amber-400/35 bg-amber-500/10 text-amber-300 flex items-center justify-center shrink-0">
                          <IconGlyph name={group.icon} className="w-3.5 h-3.5" />
                        </span>
                        <span>{group.title}</span>
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {group.items.map((skill) => (
                          <span
                            key={skill.name}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] border border-cyan-300/25 bg-slate-950/75 text-slate-100"
                          >
                            <IconGlyph name={skill.icon} className="w-3 h-3 text-cyan-300" />
                            <span>{skill.name}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <p className="text-center text-[9px] sm:text-[10px] tracking-[0.2em] text-cyan-200/80 uppercase pt-1">
                  Scroll down to advance ↑ Experience, Projects &amp; Education
                </p>
              </div>
            ) : (
              <>
                {/* Sector Gate spanning left cyan & right amber platform rails */}
                <header className="space-y-2 pb-1">
                  <div className="sector-gate">
                    <span className="text-[10px] sm:text-[11px] tracking-[0.24em] text-cyan-200 uppercase font-semibold px-3.5 py-1 rounded-full border border-cyan-300/45 bg-[#050b1c]/92 whitespace-nowrap inline-flex items-center gap-2">
                      <IconGlyph name={sector.icon} className="w-3.5 h-3.5 text-amber-300" />
                      <span>
                        Sector {sector.index} · {sector.navLabel}
                      </span>
                    </span>
                  </div>
                  <div className="text-center space-y-1">
                    <h2 className="font-serif-editorial text-4xl sm:text-5xl text-white leading-none tracking-tight drop-shadow-[0_4px_26px_rgba(34,211,238,0.48)]">
                      {sector.bannerTitle}
                    </h2>
                    <p className="text-[10px] sm:text-[11px] tracking-[0.16em] text-amber-200/85 uppercase">
                      {sector.subtitle}
                    </p>
                  </div>
                </header>

                {/* Cards inside Sector */}
                <div
                  className={`grid gap-4 ${
                    sector.id === 'experience' || sector.id === 'education'
                      ? 'grid-cols-1'
                      : 'grid-cols-1 md:grid-cols-2'
                  }`}
                >
                  {sector.nodes.map((node) => (
                    <article
                      key={node.id}
                      className="crawl-card rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5 transition-colors hover:border-cyan-300/75"
                    >
                      {/* Card Header with distinct icon badge */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="w-9 h-9 rounded-xl border border-cyan-300/35 bg-cyan-500/12 text-cyan-300 flex items-center justify-center shrink-0 mt-0.5">
                            <IconGlyph name={node.icon} className="w-4.5 h-4.5" />
                          </span>
                          <div className="min-w-0">
                            <h3 className="font-serif-editorial text-2xl sm:text-[28px] text-white leading-tight">
                              {node.title}
                            </h3>
                            <p className="text-[11px] text-cyan-300 mt-0.5">{node.roleOrType}</p>
                          </div>
                        </div>
                        <span className="shrink-0 text-[9px] sm:text-[10px] tracking-[0.1em] uppercase px-2 py-1 rounded-md border border-amber-400/40 bg-amber-500/10 text-amber-200">
                          {node.year}
                        </span>
                      </div>

                      {/* Bullet Highlights with visual icons */}
                      <ul className="space-y-2">
                        {node.highlights.map((bullet, bIdx) => (
                          <li
                            key={bIdx}
                            className="flex items-start gap-2.5 text-[11.5px] leading-relaxed text-slate-100/92"
                          >
                            <span className="w-5 h-5 rounded-md border border-cyan-300/25 bg-cyan-500/10 text-cyan-300 flex items-center justify-center shrink-0 mt-0.5">
                              <IconGlyph name={bullet.icon} className="w-3 h-3" />
                            </span>
                            <span>{bullet.text}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Compact KPI Pills (only when genuinely high-value & non-repetitive) */}
                      {node.metrics && node.metrics.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-0.5">
                          {node.metrics.map((m) => (
                            <div
                              key={m.label}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-500/8 px-2.5 py-1.5 text-[10px]"
                            >
                              <IconGlyph name={m.icon} className="w-3 h-3 text-amber-300" />
                              <span className="text-slate-400 uppercase tracking-[0.06em]">
                                {m.label}:
                              </span>
                              <span className="font-semibold text-amber-200">{m.value}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Tech Stack Chips with icons (omitted on Education!) */}
                      {node.stack && node.stack.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {node.stack.map((tech) => (
                            <span
                              key={tech.name}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] border border-cyan-300/25 bg-slate-950/70 text-slate-100"
                            >
                              <IconGlyph name={tech.icon} className="w-2.5 h-2.5 text-cyan-300" />
                              <span>{tech.name}</span>
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Unique External Link (only when not already pinned in top header!) */}
                      {node.links && node.links.length > 0 && (
                        <div className="mt-auto pt-1 flex flex-wrap gap-2">
                          {node.links.map((lnk) => (
                            <a
                              key={lnk.label}
                              href={lnk.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/85 hover:bg-cyan-400 text-[#030712] text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors"
                            >
                              <span>{lnk.label}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            </a>
                          ))}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
        ))}

        {/* Minimal End-of-Deck Marker */}
        <footer className="text-center space-y-3 pt-4">
          <div className="sector-gate">
            <span className="text-[10px] tracking-[0.24em] text-amber-300/90 uppercase font-medium px-3 py-1 rounded-full border border-amber-400/35 bg-[#050b1c]/90 whitespace-nowrap">
              End of Sectors · Links Pinned Above
            </span>
          </div>
          <button
            type="button"
            onClick={onBackToTop}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-cyan-300/40 bg-cyan-500/10 hover:bg-cyan-500/25 text-cyan-100 text-[11px] uppercase tracking-[0.12em] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
            <span>Return to Sector 01</span>
          </button>
        </footer>
      </div>
    )
  }
)
