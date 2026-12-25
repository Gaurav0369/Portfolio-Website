'use client'

import { Mail, Github, Linkedin } from 'lucide-react'
import { siHuggingface } from 'simple-icons'
import { CONTACT_LINKS, type ContactLinkItem } from '@/lib/portfolio-data'

function HuggingFaceLogo({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d={siHuggingface.path} />
    </svg>
  )
}

export function ContactIconGlyph({
  id,
  className = 'w-5 h-5',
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
      return <HuggingFaceLogo className={className} />
  }
}

export function TopContactBar({ onEmailClick }: { onEmailClick: () => void }) {
  return (
    <nav
      aria-label="Contact and profile links"
      className="hud-glass rounded-full px-2 py-1 sm:px-3.5 sm:py-1.5 flex items-center justify-center gap-0.5 sm:gap-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.38)]"
    >
      {CONTACT_LINKS.map((item) => {
        const cls =
          'group flex items-center gap-1.5 sm:gap-2 rounded-full px-2.5 sm:px-3.5 py-2 text-[#c8daf0] hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-[#7ec4f8] focus-visible:outline-offset-2'

        if (item.id === 'email') {
          return (
            <button
              key={item.id}
              type="button"
              onClick={onEmailClick}
              aria-label={item.ariaLabel}
              className={cls}
            >
              <ContactIconGlyph id={item.id} className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
              <span className="hidden sm:inline text-xs font-medium">{item.shortLabel}</span>
            </button>
          )
        }

        return (
          <a
            key={item.id}
            href={item.href}
            target={item.external ? '_blank' : undefined}
            rel={item.external ? 'noopener noreferrer' : undefined}
            aria-label={item.ariaLabel}
            className={cls}
          >
            <ContactIconGlyph id={item.id} className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
            <span className="hidden sm:inline text-xs font-medium">{item.shortLabel}</span>
          </a>
        )
      })}
    </nav>
  )
}
