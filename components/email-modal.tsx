'use client'

import { useEffect, useRef, useState } from 'react'
import { X, Copy, Check, ExternalLink } from 'lucide-react'
import {
  EMAIL_TEMPLATE,
  buildGmailHref,
  buildMailtoHref,
} from '@/lib/portfolio-data'

interface EmailModalProps {
  open: boolean
  onClose: () => void
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Fallback below
  }
  const ta = document.createElement('textarea')
  ta.value = text
  ta.style.position = 'fixed'
  ta.style.opacity = '0'
  document.body.appendChild(ta)
  ta.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  document.body.removeChild(ta)
  return ok
}

export function EmailModal({ open, onClose }: EmailModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const pressedOutsideRef = useRef(false)
  const [body, setBody] = useState<string>(EMAIL_TEMPLATE.body)
  const [copied, setCopied] = useState<'email' | 'body' | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      if (!dialog.open) {
        try {
          dialog.showModal()
        } catch {
          dialog.setAttribute('open', '')
        }
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  const handleCopy = async (key: 'email' | 'body', value: string) => {
    if (!(await copyText(value))) return
    setCopied(key)
    window.setTimeout(() => {
      setCopied((curr) => (curr === key ? null : curr))
    }, 1600)
  }

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>, el: HTMLDialogElement) => {
    const r = el.getBoundingClientRect()
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
  }

  const gmailHref = buildGmailHref(EMAIL_TEMPLATE.to, EMAIL_TEMPLATE.subject, body)
  const mailtoHref = buildMailtoHref(EMAIL_TEMPLATE.to, EMAIL_TEMPLATE.subject, body)

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="email-modal-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClose={() => {
        if (open) onClose()
      }}
      onPointerDown={(e) => {
        if (dialogRef.current) pressedOutsideRef.current = isOutside(e, dialogRef.current)
      }}
      onPointerUp={(e) => {
        if (dialogRef.current && pressedOutsideRef.current && isOutside(e, dialogRef.current)) {
          onClose()
        }
        pressedOutsideRef.current = false
      }}
      className="minimal-dialog m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl p-6 shadow-[0_24px_80px_rgba(0,0,0,0.65)]"
    >
      <div className="space-y-5">
        {/* Title + close */}
        <div className="flex items-center justify-between gap-3">
          <h2 id="email-modal-title" className="font-serif-editorial text-3xl text-white leading-none">
            Email Gaurav
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            autoFocus
            className="w-8 h-8 rounded-full text-[#9eb6d6] hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#7ec4f8] focus-visible:outline-offset-2"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Email row */}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#9ec4f0]/20 bg-[#050d20]/70 px-3.5 py-2.5">
          <span className="text-sm text-[#eef4fc] select-all truncate">{EMAIL_TEMPLATE.to}</span>
          <button
            type="button"
            onClick={() => handleCopy('email', EMAIL_TEMPLATE.to)}
            className="shrink-0 inline-flex items-center gap-1.5 text-xs text-[#9ec4f0] hover:text-white transition-colors"
          >
            {copied === 'email' ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                Copy
              </>
            )}
          </button>
        </div>

        {/* Minimal draft message */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[#9eb6d6]">
            <span>Draft message</span>
            <button
              type="button"
              onClick={() => handleCopy('body', body)}
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              {copied === 'body' ? (
                <>
                  <Check className="w-3 h-3" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" aria-hidden="true" />
                  Copy draft
                </>
              )}
            </button>
          </div>
          <textarea
            rows={6}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            aria-label="Draft email body"
            className="w-full rounded-xl border border-[#9ec4f0]/18 bg-[#050d20]/70 px-3.5 py-3 text-sm leading-relaxed text-[#eef4fc] resize-none drawer-scroll focus:border-[#7ec4f8]/60 focus:outline-none"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5 pt-1">
          <a
            href={gmailHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#7ec4f8] hover:bg-[#9ed4fb] text-[#051126] px-4 py-2.5 text-sm font-medium transition-colors"
          >
            <span>Open in Gmail</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <a
            href={mailtoHref}
            className="flex-1 inline-flex items-center justify-center rounded-xl border border-[#9ec4f0]/28 hover:border-[#9ec4f0]/60 text-[#eef4fc] px-4 py-2.5 text-sm transition-colors"
          >
            Mail App
          </a>
        </div>
      </div>
    </dialog>
  )
}
