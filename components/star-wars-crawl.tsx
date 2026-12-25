'use client'

import { ExternalLink, ArrowUp } from 'lucide-react'
import {
  PORTFOLIO_PROFILE,
  PORTFOLIO_SECTORS,
  SKILL_GROUPS,
  type PortfolioNode,
} from '@/lib/portfolio-data'
import { TechIcon } from '@/components/tech-icon'

export interface HaloRowDef {
  id: string
  sectorIdx: number
  isHeading?: boolean
  render: () => React.ReactNode
}

function SectorHeading({ title }: { title: string }) {
  return (
    <header className="space-y-1.5 text-center py-0.5">
      <div className="sector-divider" aria-hidden="true" />
      <h2 className="font-serif-editorial text-3xl sm:text-5xl text-white leading-none tracking-tight drop-shadow-[0_4px_20px_rgba(4,12,32,0.85)]">
        {title}
      </h2>
    </header>
  )
}

function MinimalCard({ node }: { node: PortfolioNode }) {
  const hasFooter =
    (node.metrics && node.metrics.length > 0) ||
    (node.tech && node.tech.length > 0) ||
    (node.links && node.links.length > 0)

  return (
    <article className="minimal-card rounded-2xl p-3.5 sm:p-5 flex flex-col gap-2 sm:gap-2.5 transition-colors hover:border-[#9ec4f0]/42 h-full">
      <div className="flex items-baseline justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-serif-editorial text-[22px] sm:text-[26px] text-white leading-tight">
            {node.title}
          </h3>
          <p className="text-[11.5px] sm:text-xs text-[#9ec4f0] mt-0.5">{node.roleOrType}</p>
        </div>
        <span className="shrink-0 font-mono-tech text-[10px] sm:text-[11px] text-[#9eb6d6]">
          {node.year}
        </span>
      </div>

      <ul className="space-y-1 text-[12px] sm:text-[13px] leading-snug text-[#d7e5f7]">
        {node.highlights.map((bullet, bIdx) => (
          <li key={bIdx} className="flex items-start gap-2">
            <span
              className="w-1 h-1 rounded-full bg-[#7ec4f8] shrink-0 mt-1.5"
              aria-hidden="true"
            />
            <span>{bullet}</span>
          </li>
        ))}
      </ul>

      {hasFooter && (
        <div className="mt-auto space-y-2 pt-0.5">
          {node.metrics && node.metrics.length > 0 && (
            <div className="flex flex-wrap gap-x-3.5 gap-y-1 text-[11px] sm:text-xs text-[#9eb6d6]">
              {node.metrics.map((m) => (
                <span key={m.label}>
                  <strong className="font-medium text-white">{m.value}</strong> {m.label}
                </span>
              ))}
            </div>
          )}

          {node.tech && node.tech.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5">
              {node.tech.map((t) => (
                <span
                  key={t.name}
                  title={t.name}
                  aria-label={t.name}
                  className="text-[#b9d4f2] hover:text-white transition-colors"
                >
                  <TechIcon name={t.icon} className="w-4 h-4" />
                </span>
              ))}
            </div>
          )}

          {node.links && node.links.length > 0 && (
            <div>
              {node.links.map((lnk) => (
                <a
                  key={lnk.label}
                  href={lnk.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9ed4fb] hover:text-white underline-offset-4 hover:underline transition-colors"
                >
                  <span>{lnk.label}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  )
}

export function buildHaloRows(
  onBackToTop: () => void,
  isMobile = false
): HaloRowDef[] {
  const experienceSector = PORTFOLIO_SECTORS[1]
  const projectsSector = PORTFOLIO_SECTORS[2]
  const educationSector = PORTFOLIO_SECTORS[3]

  // On mobile, emit every project card as its own row so vertical spacing & warp flow continuously.
  // On desktop, pair projects side-by-side in 2 columns to keep scroll tight and balanced.
  const projectRows: PortfolioNode[][] = []
  if (isMobile) {
    projectsSector.nodes.forEach((node) => projectRows.push([node]))
  } else {
    for (let i = 0; i < projectsSector.nodes.length; i += 2) {
      projectRows.push(projectsSector.nodes.slice(i, i + 2))
    }
  }

  return [
    {
      id: 'overview-hero',
      sectorIdx: 0,
      render: () => (
        <div className="text-center space-y-2 py-1 px-1">
          <p
            data-morph-target="role"
            className="w-fit mx-auto font-mono-tech text-[10px] sm:text-[11px] tracking-[0.24em] text-[#b4d6fa] uppercase"
          >
            {PORTFOLIO_PROFILE.role}
          </p>
          <h1
            id="overview-heading"
            tabIndex={-1}
            data-morph-target="name"
            className="w-fit mx-auto font-serif-editorial text-5xl sm:text-7xl text-white leading-[0.95] tracking-tight drop-shadow-[0_6px_28px_rgba(4,12,32,0.8)] outline-none"
          >
            {PORTFOLIO_PROFILE.name}
          </h1>
          <p
            data-morph-target="summary"
            className="w-fit mx-auto text-xs sm:text-[15px] leading-relaxed text-[#dce9fa] max-w-lg drop-shadow-[0_2px_16px_rgba(4,12,32,0.85)]"
          >
            {PORTFOLIO_PROFILE.summary}
          </p>
        </div>
      ),
    },
    {
      id: 'overview-skills',
      sectorIdx: 0,
      render: () => (
        <div className="minimal-card rounded-2xl p-3.5 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
          {SKILL_GROUPS.map((group) => (
            <div key={group.title} className="space-y-1.5 sm:space-y-2">
              <h2 className="font-mono-tech text-[9.5px] sm:text-[10px] tracking-[0.14em] text-[#9ec4f0] uppercase">
                {group.title}
              </h2>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {group.items.map((skill) => (
                  <span
                    key={skill.name}
                    title={skill.name}
                    className="inline-flex items-center gap-1 sm:gap-1.5 rounded-lg border border-[#9ec4f0]/16 bg-[#061229]/75 px-1.5 sm:px-2 py-0.5 sm:py-1 text-[10.5px] sm:text-[11px] text-[#dce8f7]"
                  >
                    <TechIcon name={skill.icon} className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#9ed4fb] shrink-0" />
                    <span>{skill.name}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      id: 'experience-heading',
      sectorIdx: 1,
      isHeading: true,
      render: () => <SectorHeading title={experienceSector.navLabel} />,
    },
    {
      id: 'experience-card',
      sectorIdx: 1,
      render: () => <MinimalCard node={experienceSector.nodes[0]} />,
    },
    {
      id: 'projects-heading',
      sectorIdx: 2,
      isHeading: true,
      render: () => <SectorHeading title={projectsSector.navLabel} />,
    },
    ...projectRows.map((pair, idx) => ({
      id: `projects-row-${idx}`,
      sectorIdx: 2,
      render: () => (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 items-stretch">
          {pair.map((node) => (
            <MinimalCard key={node.id} node={node} />
          ))}
        </div>
      ),
    })),
    {
      id: 'education-heading',
      sectorIdx: 3,
      isHeading: true,
      render: () => <SectorHeading title={educationSector.navLabel} />,
    },
    {
      id: 'education-card',
      sectorIdx: 3,
      render: () => <MinimalCard node={educationSector.nodes[0]} />,
    },
    {
      id: 'back-to-top',
      sectorIdx: 3,
      render: () => (
        <div className="text-center py-1">
          <button
            type="button"
            onClick={onBackToTop}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#9ec4f0]/30 bg-[#08142e]/78 hover:bg-[#08142e]/95 hover:border-[#9ec4f0]/60 px-4 py-2 text-xs text-[#d7e5f7] hover:text-white transition-colors"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to top</span>
          </button>
        </div>
      ),
    },
  ]
}
