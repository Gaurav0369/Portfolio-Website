'use client'

import { Mail, Github, Linkedin } from 'lucide-react'
import { CONTACT_LINKS, type ContactLinkItem } from '@/lib/portfolio-data'

function HuggingFaceIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="11.5" r="7.5" />
      <circle cx="9.2" cy="9.8" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="14.8" cy="9.8" r="0.9" fill="currentColor" stroke="none" />
      <path d="M9 13.1c.9 1.2 2 1.7 3 1.7s2.1-.5 3-1.7" />
      <path d="M4.6 14.5c-1.1.4-1.8 1.5-1.4 2.7.4 1.1 1.5 1.7 2.8 1.4l2.1-.6" />
      <path d="M19.4 14.5c1.1.4 1.8 1.5 1.4 2.7-.4 1.1-1.5 1.7-2.8 1.4l-2.1-.6" />
    </svg>
  )
}

export function ContactIconGlyph({
  id,
  className = 'w-5 h-5 sm:w-6 sm:h-6',
}: {
  id: ContactLinkItem['id']
  className?: string
}) {
  switch (id) {
    case 'email':
      return <Mail className={className} aria-hidden="true" />
    case 'github':
      return <Github className={className} aria-hidden="true" />
    case 'linkedin':
      return <Linkedin className={className} aria-hidden="true" />
    case 'huggingface':
      return <HuggingFaceIcon className={className} />
  }
}

export function TopContactBar() {
  return (
    <nav
      aria-label="Direct contacts and profile links"
      className="hud-glass rounded-2xl px-2 py-1.5 sm:px-3 sm:py-2 flex items-center justify-center gap-1 sm:gap-2 shadow-[0_12px_40px_rgba(0,0,0,0.55)] border border-sky-400/30"
    >
      {CONTACT_LINKS.map((item) => (
        <a
          key={item.id}
          href={item.href}
          target={item.external ? '_blank' : undefined}
          rel={item.external ? 'noopener noreferrer' : undefined}
          aria-label={item.ariaLabel}
          title={`${item.label}: ${item.value}`}
          className={`group flex flex-col items-center justify-center rounded-xl border border-slate-700/60 bg-slate-950/60 min-w-[46px] min-h-[46px] sm:min-w-[60px] sm:min-h-[56px] px-1.5 sm:px-2.5 py-1.5 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-sky-300 focus-visible:outline-offset-2 ${item.accentClass}`}
        >
          <ContactIconGlyph
            id={item.id}
            className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-150 group-hover:scale-110"
          />
          <span className="mt-1 text-[9px] sm:text-[10px] font-medium tracking-[0.06em] uppercase text-slate-300 group-hover:text-white leading-none">
            {item.shortLabel}
          </span>
        </a>
      ))}
    </nav>
  )
}
