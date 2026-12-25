'use client'

import { Mail, Github, Linkedin } from 'lucide-react'
import { siHuggingface } from 'simple-icons'
import { CONTACT_LINKS, type ContactLinkItem } from '@/lib/portfolio-data'

function HuggingFaceLogo({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`${className} scale-[0.88]`}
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
      className="hud-glass rounded-full p-1.5 flex items-center justify-center gap-1 sm:gap-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.38)]"
    >
      {CONTACT_LINKS.map((item) => {
        const cls =
          'group w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full text-[#c8daf0] hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-[#7ec4f8] focus-visible:outline-offset-2'

        const glyph = (
          <span
            data-morph-target={`contact-${item.id}`}
            className="inline-flex items-center justify-center w-[18px] h-[18px] sm:w-5 sm:h-5"
          >
            <ContactIconGlyph id={item.id} className="w-full h-full" />
          </span>
        )

        if (item.id === 'email') {
          return (
            <button
              key={item.id}
              type="button"
              onClick={onEmailClick}
              title={item.label}
              aria-label={item.ariaLabel}
              className={cls}
            >
              {glyph}
            </button>
          )
        }

        return (
          <a
            key={item.id}
            href={item.href}
            target={item.external ? '_blank' : undefined}
            rel={item.external ? 'noopener noreferrer' : undefined}
            title={item.label}
            aria-label={item.ariaLabel}
            className={cls}
          >
            {glyph}
          </a>
        )
      })}
    </nav>
  )
}
