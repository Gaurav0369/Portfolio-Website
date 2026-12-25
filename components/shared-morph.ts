'use client'

/**
 * Universal compositor-locked FLIP shared-element morph between the Mars
 * boarding pass and the Halo Overview sector + top contact pill.
 * Uses the Web Animations API (widely supported) so the live WebGL or Canvas2D
 * Halo background keeps animating smoothly underneath in every browser.
 */

export const MORPH_KEYS = [
  'role',
  'name',
  'summary',
  'contact-email',
  'contact-github',
  'contact-linkedin',
  'contact-huggingface',
] as const

export type MorphKey = (typeof MORPH_KEYS)[number]

export interface MorphHandle {
  cancel: () => void
}

function measureVisibleRects(attr: 'data-morph-source' | 'data-morph-target') {
  const map = new Map<MorphKey, { el: HTMLElement; rect: DOMRect }>()
  for (const key of MORPH_KEYS) {
    const el = document.querySelector<HTMLElement>(`[${attr}="${key}"]`)
    if (!el) continue
    map.set(key, { el, rect: el.getBoundingClientRect() })
  }
  return map
}

function cloneForMorph(el: HTMLElement, rect: DOMRect) {
  const clone = el.cloneNode(true) as HTMLElement
  clone.removeAttribute('id')
  clone.removeAttribute('tabindex')
  clone.removeAttribute('data-morph-source')
  clone.removeAttribute('data-morph-target')
  clone.setAttribute('aria-hidden', 'true')

  const cs = window.getComputedStyle(el)
  const layoutW = el.offsetWidth || rect.width
  const layoutH = el.offsetHeight || rect.height
  const restScale = layoutW > 0 ? rect.width / layoutW : 1
  const cx = rect.left + rect.width * 0.5
  const cy = rect.top + rect.height * 0.5

  clone.style.position = 'fixed'
  clone.style.left = `${cx - layoutW * 0.5}px`
  clone.style.top = `${cy - layoutH * 0.5}px`
  clone.style.width = `${layoutW}px`
  clone.style.height = `${layoutH}px`
  clone.style.margin = '0'
  clone.style.padding = cs.padding
  clone.style.pointerEvents = 'none'
  clone.style.visibility = 'visible'
  clone.style.opacity = '1'
  clone.style.transformOrigin = 'center center'
  clone.style.willChange = 'transform, opacity'
  clone.style.boxSizing = 'border-box'
  clone.style.fontFamily = cs.fontFamily
  clone.style.fontSize = cs.fontSize
  clone.style.fontWeight = cs.fontWeight
  clone.style.lineHeight = cs.lineHeight
  clone.style.letterSpacing = cs.letterSpacing
  clone.style.textTransform = cs.textTransform
  clone.style.textAlign = cs.textAlign
  clone.style.color = cs.color
  clone.style.textShadow = cs.textShadow
  clone.style.display = cs.display === 'inline' ? 'inline-block' : cs.display
  clone.style.alignItems = cs.alignItems
  clone.style.justifyContent = cs.justifyContent
  clone.style.whiteSpace = cs.whiteSpace

  return { clone, restScale }
}

function centerDelta(from: DOMRect, to: DOMRect) {
  return {
    dx: from.left + from.width * 0.5 - (to.left + to.width * 0.5),
    dy: from.top + from.height * 0.5 - (to.top + to.height * 0.5),
  }
}

export function startSharedElementMorph(options: {
  direction: 'enter' | 'exit'
  reducedMotion: boolean
  applyState: () => void
  beforeMeasureTarget?: () => void
  onComplete?: () => void
}): MorphHandle {
  const { direction, reducedMotion, applyState, beforeMeasureTarget, onComplete } = options

  // Reduced motion or no WAAPI support: flip cleanly without spatial flight
  if (reducedMotion || typeof Element.prototype.animate !== 'function') {
    applyState()
    const id = window.requestAnimationFrame(() => onComplete?.())
    return {
      cancel: () => window.cancelAnimationFrame(id),
    }
  }

  let cancelled = false
  let raf1 = 0
  let raf2 = 0
  let overlay: HTMLDivElement | null = null
  const animations: Animation[] = []

  const root = document.documentElement
  const fromAttr = direction === 'enter' ? 'data-morph-source' : 'data-morph-target'
  const toAttr = direction === 'enter' ? 'data-morph-target' : 'data-morph-source'

  // Step 1: Capture exact FIRST positions while current view is live & settled
  const fromMap = measureVisibleRects(fromAttr)

  // Step 2: Hide originals during flight and disable wrapper translate offsets so LAST rects are exact
  root.classList.add('morph-in-flight')
  applyState()

  const cleanup = () => {
    window.cancelAnimationFrame(raf1)
    window.cancelAnimationFrame(raf2)
    animations.forEach((a) => {
      try {
        a.cancel()
      } catch {
        // Ignore already-finished animations
      }
    })
    overlay?.remove()
    overlay = null
    root.classList.remove('morph-in-flight')
  }

  // Step 3: Wait for React commit + Halo row transform sync, then measure LAST rects & play WAAPI
  raf1 = window.requestAnimationFrame(() => {
    if (cancelled) return
    beforeMeasureTarget?.()
    raf2 = window.requestAnimationFrame(() => {
      if (cancelled) return
      const toMap = measureVisibleRects(toAttr)

      overlay = document.createElement('div')
      overlay.className = 'fixed inset-0 z-[60] pointer-events-none overflow-hidden'
      overlay.setAttribute('aria-hidden', 'true')
      document.body.appendChild(overlay)

      const easing = 'cubic-bezier(0.22, 1, 0.36, 1)'
      const baseDuration = direction === 'enter' ? 620 : 520
      const pending: Promise<unknown>[] = []

      MORPH_KEYS.forEach((key) => {
        const fromEntry = fromMap.get(key)
        const toEntry = toMap.get(key)
        if (!fromEntry || !toEntry) return
        if (fromEntry.rect.width < 1 || fromEntry.rect.height < 1) return
        if (toEntry.rect.width < 1 || toEntry.rect.height < 1) return

        const isContact = key.startsWith('contact-')
        const contactOrder = isContact
          ? ['contact-email', 'contact-github', 'contact-linkedin', 'contact-huggingface'].indexOf(key)
          : 0
        const delay = isContact ? Math.max(0, contactOrder) * 24 : 0

        if (key === 'summary') {
          // Cross-fade two uniform-scale clones so different line wraps morph cleanly without squashing
          const { dx: dxToFrom, dy: dyToFrom } = centerDelta(fromEntry.rect, toEntry.rect)
          const { dx: dxFromTo, dy: dyFromTo } = centerDelta(toEntry.rect, fromEntry.rect)
          const { clone: oldClone, restScale: oldRest } = cloneForMorph(fromEntry.el, fromEntry.rect)
          const { clone: newClone, restScale: newRest } = cloneForMorph(toEntry.el, toEntry.rect)
          overlay!.appendChild(oldClone)
          overlay!.appendChild(newClone)

          const sOldToNew = oldRest * Math.min(toEntry.rect.width / fromEntry.rect.width, 1.3)
          const sNewFromOld = newRest * Math.min(fromEntry.rect.width / toEntry.rect.width, 1.3)

          const aOld = oldClone.animate(
            [
              { transform: `translate3d(0px, 0px, 0px) scale(${oldRest.toFixed(3)})`, opacity: 1 },
              {
                transform: `translate3d(${dxFromTo.toFixed(1)}px, ${dyFromTo.toFixed(1)}px, 0px) scale(${sOldToNew.toFixed(3)})`,
                opacity: 0,
              },
            ],
            { duration: baseDuration, easing, fill: 'forwards' }
          )
          const aNew = newClone.animate(
            [
              {
                transform: `translate3d(${dxToFrom.toFixed(1)}px, ${dyToFrom.toFixed(1)}px, 0px) scale(${sNewFromOld.toFixed(3)})`,
                opacity: 0,
              },
              { transform: `translate3d(0px, 0px, 0px) scale(${newRest.toFixed(3)})`, opacity: 1 },
            ],
            { duration: baseDuration, easing, fill: 'forwards' }
          )
          animations.push(aOld, aNew)
          pending.push(aOld.finished, aNew.finished)
          return
        }

        // Single crisp uniform-scale morph for Role, Name, and each Contact logo!
        const { dx, dy } = centerDelta(fromEntry.rect, toEntry.rect)
        const { clone, restScale } = cloneForMorph(toEntry.el, toEntry.rect)
        overlay!.appendChild(clone)

        const ratio = isContact
          ? fromEntry.rect.width / toEntry.rect.width
          : fromEntry.rect.height / toEntry.rect.height
        const startScale = Math.max(0.35, Math.min(2.6, ratio)) * restScale

        const fromColor = window.getComputedStyle(fromEntry.el).color
        const toColor = window.getComputedStyle(toEntry.el).color

        const anim = clone.animate(
          [
            {
              transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0px) scale(${startScale.toFixed(3)})`,
              color: fromColor,
              opacity: 1,
            },
            {
              transform: `translate3d(0px, 0px, 0px) scale(${restScale.toFixed(3)})`,
              color: toColor,
              opacity: 1,
            },
          ],
          { duration: baseDuration, delay, easing, fill: 'forwards' }
        )
        animations.push(anim)
        pending.push(anim.finished)
      })

      if (pending.length === 0) {
        cleanup()
        onComplete?.()
        return
      }

      Promise.allSettled(pending).then(() => {
        if (cancelled) return
        cleanup()
        onComplete?.()
      })
    })
  })

  return {
    cancel: () => {
      cancelled = true
      cleanup()
    },
  }
}
