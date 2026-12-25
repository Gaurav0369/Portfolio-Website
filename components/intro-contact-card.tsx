'use client'

import { ChevronUp, Orbit } from 'lucide-react'
import { CONTACT_LINKS, PORTFOLIO_PROFILE } from '@/lib/portfolio-data'
import { ContactIconGlyph } from '@/components/contact-icons'
import { QrCodeSvg } from '@/components/qr-code-svg'

interface IntroContactCardProps {
  visible: boolean
  onEnter: () => void
  onEmailClick: () => void
}

export function IntroContactCard({
  visible,
  onEnter,
  onEmailClick,
}: IntroContactCardProps) {
  return (
    <div
      aria-hidden={!visible}
      className={`intro-gate fixed inset-0 z-40 flex flex-col items-center justify-center px-3.5 sm:px-6 ${
        visible ? 'intro-gate-open' : 'intro-gate-closed'
      }`}
    >
      {/* NASA Mars Boarding-Pass Inspired Asymmetric Ticket */}
      <article
        aria-label="Portfolio boarding pass"
        className="mars-pass relative w-full max-w-[356px] sm:max-w-[660px] flex flex-col sm:flex-row rounded-2xl overflow-hidden"
      >
        {/* Main Left Section (~68%) */}
        <div className="relative flex-1 p-4 sm:p-7 flex flex-col justify-between gap-3.5 sm:gap-5 text-left">
          {/* Subtle top mission accent bar */}
          <div className="flex items-center justify-between gap-3 border-b border-[#9ec4f0]/20 pb-2.5 sm:pb-3">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full border border-[#9ec4f0]/40 bg-[#0d244d]/70 flex items-center justify-center text-[#9ed4fb]">
                <Orbit className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="font-mono-tech text-[10px] tracking-[0.22em] text-[#dce9fa] uppercase font-medium">
                Boarding Pass
              </span>
            </div>
            <span
              data-morph-source="role"
              className="inline-block w-fit font-mono-tech text-[9.5px] tracking-[0.18em] text-[#9ec4f0] uppercase"
            >
              {PORTFOLIO_PROFILE.role}
            </span>
          </div>

          {/* Passenger / Name + 1-line intro */}
          <div className="space-y-1.5 sm:space-y-2">
            <div className="font-mono-tech text-[9px] tracking-[0.2em] text-[#8aa9cf] uppercase">
              Passenger
            </div>
            <h1
              data-morph-source="name"
              className="w-fit font-serif-editorial text-[38px] sm:text-[54px] text-white leading-[0.94] tracking-tight"
            >
              {PORTFOLIO_PROFILE.name}
            </h1>
            <p
              data-morph-source="summary"
              className="w-fit text-[11.5px] sm:text-[13px] leading-relaxed text-[#c9ddf5] pt-0.5 max-w-[38ch]"
            >
              {PORTFOLIO_PROFILE.summary}
            </p>
          </div>

          {/* Minimal flight/mission metadata strip */}
          <div className="grid grid-cols-3 gap-3 border-t border-[#9ec4f0]/18 pt-2.5 sm:pt-3.5">
            <div>
              <div className="font-mono-tech text-[8.5px] tracking-[0.16em] text-[#8aa9cf] uppercase">
                From
              </div>
              <div className="font-mono-tech text-[11px] font-medium text-white mt-0.5">
                EARTH
              </div>
            </div>
            <div>
              <div className="font-mono-tech text-[8.5px] tracking-[0.16em] text-[#8aa9cf] uppercase">
                Route
              </div>
              <div className="font-mono-tech text-[11px] font-medium text-[#9ed4fb] mt-0.5">
                HALO → 04
              </div>
            </div>
            <div>
              <div className="font-mono-tech text-[8.5px] tracking-[0.16em] text-[#8aa9cf] uppercase">
                Status
              </div>
              <div className="font-mono-tech text-[11px] font-medium text-white mt-0.5">
                OPEN
              </div>
            </div>
          </div>
        </div>

        {/* Perforated tear-line with semicircular ticket notches */}
        <div className="pass-perforation" aria-hidden="true">
          <span className="pass-notch pass-notch-a" />
          <span className="pass-notch pass-notch-b" />
        </div>

        {/* Right Asymmetric Stub (~32%): Logo-only Contacts + Sci-Fi QR */}
        <div className="relative sm:w-[204px] p-4 sm:px-5 sm:py-6 bg-[#040d21]/55 flex flex-col justify-between gap-3 sm:gap-4">
          <div className="space-y-2 sm:space-y-2.5">
            <div className="font-mono-tech text-[9px] tracking-[0.22em] text-[#8aa9cf] uppercase text-center sm:text-left">
              Links
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-2 gap-2">
              {CONTACT_LINKS.map((item) => {
                const cls =
                  'flex items-center justify-center h-10 sm:h-12 rounded-xl border border-[#9ec4f0]/18 bg-[#081736]/70 hover:bg-[#112c5e]/85 hover:border-[#9ec4f0]/50 text-[#9ed4fb] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-[#7ec4f8] focus-visible:outline-offset-2'

                const glyph = (
                  <span
                    data-morph-source={`contact-${item.id}`}
                    className="inline-flex items-center justify-center w-5 h-5"
                  >
                    <ContactIconGlyph id={item.id} className="w-full h-full shrink-0" />
                  </span>
                )

                if (item.id === 'email') {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={onEmailClick}
                      tabIndex={visible ? 0 : -1}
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
                    tabIndex={visible ? 0 : -1}
                    title={item.label}
                    aria-label={item.ariaLabel}
                    className={cls}
                  >
                    {glyph}
                  </a>
                )
              })}
            </div>
          </div>

          {/* Compact sci-fi QR frame (hidden Easter egg) */}
          <div className="flex items-center justify-center sm:justify-between gap-2.5 pt-0.5 sm:pt-1">
            <QrCodeSvg className="w-[56px] h-[56px] sm:w-[72px] sm:h-[72px]" />
            <div className="flex flex-col gap-0.5 font-mono-tech text-[8.5px] tracking-[0.16em] text-[#8aa9cf]/90 uppercase text-left">
              <span className="text-[#cde4fa]">GC-AI-2026</span>
              <span className="text-[#7ec4f8]/80">SCAN</span>
            </div>
          </div>
        </div>
      </article>

      {/* Swipe-up prompt (also clickable on desktop/keyboard) */}
      <button
        id="board-pass-cta"
        type="button"
        onClick={onEnter}
        tabIndex={visible ? 0 : -1}
        aria-label="Swipe up or click to enter the Halo portfolio"
        className="mt-5 sm:mt-9 group inline-flex flex-col items-center gap-1 text-[#b7d3f5] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-[#7ec4f8] focus-visible:outline-offset-4 rounded-full px-4 py-2"
      >
        <ChevronUp className="w-5 h-5 swipe-hint-arrow" aria-hidden="true" />
        <span className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.22em] uppercase">
          Swipe up to board
        </span>
      </button>
    </div>
  )
}
