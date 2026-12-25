'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Play, Pause } from 'lucide-react'
import {
  PORTFOLIO_PROFILE,
  PORTFOLIO_SECTORS,
} from '@/lib/portfolio-data'
import { TopContactBar } from '@/components/contact-icons'
import { StarWarsCrawl } from '@/components/star-wars-crawl'

const BASE_PLATFORM_TILT_DEG = 30
const BASE_PLATFORM_SCALE = 0.84
const RIB_STEP_PX = 64

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

interface StarParticle {
  x: number
  y: number
  r: number
  speed: number
  alpha: number
  twinklePhase: number
  twinkleSpeed: number
  color: string
}

interface NebulaCloud {
  xFrac: number
  yFrac: number
  rxFrac: number
  ryFrac: number
  color: string
  speed: number
}

export function SpacePortfolio() {
  const starCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const crawlStageRef = useRef<HTMLDivElement | null>(null)
  const crawlPivotRef = useRef<HTMLDivElement | null>(null)
  const deckRibsRef = useRef<HTMLDivElement | null>(null)
  const platformRef = useRef<HTMLDivElement | null>(null)
  const crawlContentRef = useRef<HTMLDivElement | null>(null)
  const sectionRefs = useRef<(HTMLElement | null)[]>([])

  const hudProgressRef = useRef<HTMLDivElement | null>(null)
  const hudTiltRef = useRef<HTMLDivElement | null>(null)
  const hudSectorNumRef = useRef<HTMLDivElement | null>(null)
  const hudProgressBarRef = useRef<HTMLDivElement | null>(null)

  const targetScrollPxRef = useRef(0)
  const maxScrollPxRef = useRef(2200)
  const autoPilotRef = useRef(false)

  const [activeSectorIdx, setActiveSectorIdx] = useState(0)
  const [autoPilot, setAutoPilot] = useState(false)

  useEffect(() => {
    autoPilotRef.current = autoPilot
  }, [autoPilot])

  const jumpToSector = useCallback((idx: number) => {
    const el = sectionRefs.current[idx]
    if (!el) return
    if (idx === 0) {
      targetScrollPxRef.current = 0
    } else {
      const leadOffset = window.innerHeight * 0.24
      targetScrollPxRef.current = clamp(el.offsetTop - leadOffset, 0, maxScrollPxRef.current)
    }
    setActiveSectorIdx(idx)
  }, [])

  // Zero-dependency Mass Effect: Andromeda Heleus Cluster 2D Canvas + continuous 3D platform
  useEffect(() => {
    const starCanvas = starCanvasRef.current
    const crawlStage = crawlStageRef.current
    const crawlPivot = crawlPivotRef.current
    const deckRibs = deckRibsRef.current
    const platform = platformRef.current
    const crawlContent = crawlContentRef.current
    if (!starCanvas || !crawlStage || !crawlPivot || !deckRibs || !platform || !crawlContent) {
      return
    }

    const ctx = starCanvas.getContext('2d')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let vw = window.innerWidth
    let vh = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    // Andromeda star palette: ice white, cyan, warm amber/gold, soft violet
    const palette = ['#f8fafc', '#cffafe', '#67e8f9', '#fde68a', '#f59e0b', '#c4b5fd']
    let stars: StarParticle[] = []

    const nebulas: NebulaCloud[] = [
      { xFrac: 0.14, yFrac: 0.3, rxFrac: 0.34, ryFrac: 0.42, color: 'rgba(109, 40, 217, 0.22)', speed: 0.03 },
      { xFrac: 0.86, yFrac: 0.26, rxFrac: 0.32, ryFrac: 0.38, color: 'rgba(217, 119, 6, 0.17)', speed: 0.025 },
      { xFrac: 0.28, yFrac: 0.68, rxFrac: 0.36, ryFrac: 0.34, color: 'rgba(14, 165, 233, 0.16)', speed: 0.04 },
      { xFrac: 0.78, yFrac: 0.72, rxFrac: 0.3, ryFrac: 0.35, color: 'rgba(139, 92, 246, 0.15)', speed: 0.035 },
      { xFrac: 0.5, yFrac: 0.14, rxFrac: 0.38, ryFrac: 0.24, color: 'rgba(34, 211, 238, 0.14)', speed: 0.02 },
    ]

    const seedSpace = () => {
      stars = Array.from({ length: 240 }, () => ({
        x: Math.random() * vw,
        y: Math.random() * vh,
        r: Math.random() < 0.14 ? 1.9 : 0.6 + Math.random() * 1.0,
        speed: 0.06 + Math.random() * 0.3,
        alpha: 0.32 + Math.random() * 0.65,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.008 + Math.random() * 0.018,
        color: palette[Math.floor(Math.random() * palette.length)],
      }))
    }

    const resizeCanvas = () => {
      vw = window.innerWidth
      vh = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      starCanvas.width = Math.floor(vw * dpr)
      starCanvas.height = Math.floor(vh * dpr)
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      seedSpace()
    }
    resizeCanvas()

    const updateMaxScroll = () => {
      const contentH = crawlContent.scrollHeight
      maxScrollPxRef.current = Math.max(0, contentH - window.innerHeight * 0.72)
      targetScrollPxRef.current = Math.min(targetScrollPxRef.current, maxScrollPxRef.current)
    }
    updateMaxScroll()

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateMaxScroll) : null
    resizeObserver?.observe(crawlContent)

    let smoothScrollPx = targetScrollPxRef.current
    let isDragging = false
    let dragStartX = 0
    let dragStartY = 0
    let tiltOffsetX = 0
    let tiltOffsetY = 0
    let lastTouchY = 0
    let lastReportedSector = -1
    let isDisposed = false
    let rafId = 0
    let time = 0

    const clampScroll = (val: number) => clamp(val, 0, maxScrollPxRef.current)

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      targetScrollPxRef.current = clampScroll(targetScrollPxRef.current + e.deltaY * 1.1)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault()
        targetScrollPxRef.current = clampScroll(
          targetScrollPxRef.current + (e.key === 'PageDown' ? 420 : 120)
        )
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        targetScrollPxRef.current = clampScroll(
          targetScrollPxRef.current - (e.key === 'PageUp' ? 420 : 120)
        )
      } else if (e.key === 'Home') {
        e.preventDefault()
        targetScrollPxRef.current = 0
      } else if (e.key === 'End') {
        e.preventDefault()
        targetScrollPxRef.current = maxScrollPxRef.current
      }
    }

    const mouse = { x: 0, y: 0 }

    const onPointerMove = (e: PointerEvent) => {
      mouse.x = (e.clientX / vw) * 2 - 1
      mouse.y = -(e.clientY / vh) * 2 + 1

      if (isDragging) {
        const dx = e.clientX - dragStartX
        const dy = e.clientY - dragStartY
        tiltOffsetX = clamp(tiltOffsetX + dx * 0.03, -8, 8)
        tiltOffsetY = clamp(tiltOffsetY - dy * 0.04, -14, 14)
        dragStartX = e.clientX
        dragStartY = e.clientY
      }
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      const target = e.target as HTMLElement
      if (target.closest('a, button')) return
      isDragging = true
      dragStartX = e.clientX
      dragStartY = e.clientY
      crawlStage.style.cursor = 'grabbing'
    }

    const onPointerUp = () => {
      isDragging = false
      crawlStage.style.cursor = ''
    }

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        lastTouchY = e.touches[0].clientY
      }
    }

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        const currentY = e.touches[0].clientY
        const deltaY = lastTouchY - currentY
        targetScrollPxRef.current = clampScroll(targetScrollPxRef.current + deltaY * 1.25)
        lastTouchY = currentY
      }
    }

    const onResize = () => {
      resizeCanvas()
      updateMaxScroll()
    }

    const renderAndromedaSky = (scrollPx: number) => {
      if (!ctx) return

      // Deep Heleus void gradient
      const bg = ctx.createLinearGradient(0, 0, 0, vh)
      bg.addColorStop(0, '#03050d')
      bg.addColorStop(0.5, '#070a19')
      bg.addColorStop(1, '#040611')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, vw, vh)

      // Swirling Andromeda nebula dust bands (violet, cyan, warm amber-gold)
      nebulas.forEach((n) => {
        const cx = n.xFrac * vw - mouse.x * 14 * n.speed * 10
        const cy =
          (((n.yFrac * vh - scrollPx * n.speed) % (vh * 1.4)) + vh * 1.4) % (vh * 1.4) -
          vh * 0.2
        const r = Math.max(vw * n.rxFrac, vh * n.ryFrac)
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
        g.addColorStop(0, n.color)
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, vw, vh)
      })

      // Subtle Tempest Galaxy Map orbital rings sweeping across deep background
      const ringCx = vw * 0.84 - mouse.x * 12
      const ringCy = vh * 0.34 - (scrollPx * 0.015) % 80
      ctx.save()
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.11)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.ellipse(ringCx, ringCy, vw * 0.22, vw * 0.065, -0.22, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.10)'
      ctx.beginPath()
      ctx.ellipse(ringCx, ringCy, vw * 0.28, vw * 0.09, -0.22, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()

      // Distant Andromeda planet silhouette + atmospheric cyan/amber rim crescent (top right!)
      const planetR = Math.min(vw, vh) * 0.22
      const planetX = vw * 0.87 - mouse.x * 10
      const planetY = vh * 0.26 - scrollPx * 0.012
      const atmo = ctx.createRadialGradient(
        planetX - planetR * 0.25,
        planetY + planetR * 0.12,
        planetR * 0.72,
        planetX,
        planetY,
        planetR * 1.42
      )
      atmo.addColorStop(0, 'rgba(34, 211, 238, 0.38)')
      atmo.addColorStop(0.45, 'rgba(245, 158, 11, 0.14)')
      atmo.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = atmo
      ctx.beginPath()
      ctx.arc(planetX, planetY, planetR * 1.42, 0, Math.PI * 2)
      ctx.fill()

      const body = ctx.createRadialGradient(
        planetX - planetR * 0.45,
        planetY - planetR * 0.25,
        planetR * 0.1,
        planetX,
        planetY,
        planetR
      )
      body.addColorStop(0, '#10254a')
      body.addColorStop(0.45, '#070f22')
      body.addColorStop(1, '#03050c')
      ctx.fillStyle = body
      ctx.beginPath()
      ctx.arc(planetX, planetY, planetR, 0, Math.PI * 2)
      ctx.fill()

      // Crisp solar-amber/cyan rim highlight along sunlit limb
      ctx.save()
      ctx.strokeStyle = 'rgba(165, 243, 252, 0.48)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(planetX, planetY, planetR, Math.PI * 0.92, Math.PI * 1.56)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.42)'
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.arc(planetX, planetY, planetR + 1.5, Math.PI * 1.12, Math.PI * 1.42)
      ctx.stroke()
      ctx.restore()

      // Faint left-side Andromeda gas-giant / Scourge wisp
      const leftRingCx = vw * 0.12 - mouse.x * 8
      const leftRingCy = vh * 0.56 - (scrollPx * 0.01) % 60
      ctx.save()
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.09)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.ellipse(leftRingCx, leftRingCy, vw * 0.18, vw * 0.055, 0.28, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()

      // Twinkling parallax starfield
      stars.forEach((s) => {
        const sy = (((s.y - scrollPx * s.speed) % vh) + vh) % vh
        const sx = s.x + mouse.x * -12 * s.speed
        const twinkle = reducedMotion ? 1 : 0.72 + Math.sin(time * s.twinkleSpeed + s.twinklePhase) * 0.28
        ctx.globalAlpha = s.alpha * twinkle
        ctx.fillStyle = s.color
        ctx.beginPath()
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.globalAlpha = 1
    }

    const animate = () => {
      if (isDisposed) return
      rafId = window.requestAnimationFrame(animate)

      if (document.hidden) return
      time += 1

      if (autoPilotRef.current) {
        targetScrollPxRef.current += reducedMotion ? 0.55 : 0.95
        if (targetScrollPxRef.current > maxScrollPxRef.current + 120) {
          targetScrollPxRef.current = 0
        }
      }

      smoothScrollPx +=
        (targetScrollPxRef.current - smoothScrollPx) * (reducedMotion ? 0.25 : 0.1)

      if (!isDragging) {
        tiltOffsetX *= 0.93
        tiltOffsetY *= 0.93
      }

      const pScale = reducedMotion ? 0.1 : 1
      const tiltDeg = clamp(BASE_PLATFORM_TILT_DEG + tiltOffsetY, 16, 44)
      const yawDeg = clamp(-mouse.x * 1.4 * pScale - tiltOffsetX * 0.6, -7, 7)
      const responsiveScale =
        vw < 640 ? 0.78 : vw < 1024 ? 0.82 : BASE_PLATFORM_SCALE

      crawlPivot.style.transform = `scale(${responsiveScale}) rotateX(${tiltDeg.toFixed(2)}deg) rotateY(${yawDeg.toFixed(2)}deg)`
      platform.style.transform = `translate3d(0, ${(-smoothScrollPx).toFixed(1)}px, 0)`

      const ribOffsetY = ((-smoothScrollPx) % RIB_STEP_PX).toFixed(1)
      deckRibs.style.backgroundPosition = `0 ${ribOffsetY}px, 10px ${ribOffsetY}px, calc(100% - 10px) ${ribOffsetY}px, 50% ${ribOffsetY}px`

      renderAndromedaSky(smoothScrollPx)

      // Track active Sector
      const readLine = smoothScrollPx + vh * 0.34
      let currentIdx = 0
      for (let i = 0; i < sectionRefs.current.length; i++) {
        const el = sectionRefs.current[i]
        if (el && el.offsetTop <= readLine) {
          currentIdx = i
        }
      }
      if (currentIdx !== lastReportedSector) {
        lastReportedSector = currentIdx
        setActiveSectorIdx(currentIdx)
      }

      const maxS = Math.max(1, maxScrollPxRef.current)
      const pct = clamp((smoothScrollPx / maxS) * 100, 0, 100)
      if (hudProgressRef.current) {
        hudProgressRef.current.textContent = `${Math.round(pct)}%`
      }
      if (hudTiltRef.current) {
        hudTiltRef.current.textContent = `${Math.round(tiltDeg)}°`
      }
      if (hudSectorNumRef.current) {
        hudSectorNumRef.current.textContent = `${PORTFOLIO_SECTORS[currentIdx].index} / 0${PORTFOLIO_SECTORS.length}`
      }
      if (hudProgressBarRef.current) {
        hudProgressBarRef.current.style.height = `${pct.toFixed(1)}%`
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointermove', onPointerMove)
    crawlStage.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', onPointerUp)
    crawlStage.addEventListener('touchstart', onTouchStart, { passive: true })
    crawlStage.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('resize', onResize)

    animate()

    return () => {
      isDisposed = true
      window.cancelAnimationFrame(rafId)
      resizeObserver?.disconnect()
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointermove', onPointerMove)
      crawlStage.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      crawlStage.removeEventListener('touchstart', onTouchStart)
      crawlStage.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const activeSector = PORTFOLIO_SECTORS[activeSectorIdx] ?? PORTFOLIO_SECTORS[0]

  return (
    <div className="relative w-full min-h-screen bg-[#040610] text-slate-100">
      {/* Top Header: Brand (left) | Large Contact Icons (center top) | Auto-Pilot (right) */}
      <header className="fixed top-0 left-0 right-0 z-30 px-2.5 sm:px-5 pt-2.5 sm:pt-3.5 pointer-events-none">
        <div className="max-w-[1680px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-center gap-2 lg:gap-4">
          <div className="hidden lg:flex items-center justify-start pointer-events-auto">
            <div className="hud-glass rounded-xl px-3.5 py-2 flex items-center gap-3 border border-cyan-300/25">
              <span className="w-2 h-2 rounded-full bg-amber-400 pulse-dot" aria-hidden="true" />
              <div className="leading-tight">
                <div className="text-xs font-semibold tracking-[0.16em] text-white">
                  {PORTFOLIO_PROFILE.labTitle}
                </div>
                <div className="text-[10px] tracking-[0.12em] text-cyan-300/90 uppercase">
                  Sector {activeSector.index} · {activeSector.navLabel}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center pointer-events-auto">
            <TopContactBar />
          </div>

          <div className="flex items-center justify-center lg:justify-end gap-2 pointer-events-auto">
            <button
              type="button"
              onClick={() => setAutoPilot((prev) => !prev)}
              className={`hud-glass rounded-xl px-3.5 py-2 text-[10px] sm:text-[11px] tracking-[0.12em] uppercase transition-all inline-flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-cyan-300 focus-visible:outline-offset-2 ${
                autoPilot
                  ? 'border-amber-400/70 text-amber-200 shadow-[0_0_16px_rgba(245,158,11,0.3)]'
                  : 'border-cyan-300/25 text-slate-100 hover:text-white hover:border-cyan-300/75'
              }`}
            >
              {autoPilot ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                  <span>Pause Pilot</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                  <span>Auto-Pilot</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main>
        <div className="fixed inset-0 w-screen h-screen-safe overflow-hidden">
          {/* Mass Effect: Andromeda Heleus Cluster 2D Canvas Background */}
          <canvas
            ref={starCanvasRef}
            className="fixed inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          />

          <div className="horizon-glow" aria-hidden="true" />
          <div className="scanline-overlay" aria-hidden="true" />

          {/* Continuous 3D Elevated Initiative Space Platform */}
          <div
            ref={crawlStageRef}
            className="crawl-stage"
            aria-label="Interactive 3D space platform portfolio"
          >
            <div ref={crawlPivotRef} className="crawl-pivot">
              <div className="platform-deck-bg" aria-hidden="true">
                <div ref={deckRibsRef} className="platform-deck-ribs" />
              </div>

              <div ref={platformRef} className="space-platform">
                <StarWarsCrawl
                  ref={crawlContentRef}
                  sectionRefs={sectionRefs}
                  onBackToTop={() => jumpToSector(0)}
                />
              </div>
            </div>
          </div>

          {/* Left Compact Initiative Gauge */}
          <aside
            aria-label="Platform progress"
            className="fixed left-4 top-1/2 -translate-y-1/2 z-10 pointer-events-none hidden xl:flex flex-col items-start"
          >
            <div className="hud-glass rounded-xl px-3 py-3.5 flex flex-col gap-2.5 text-[9px] tracking-[0.14em] text-slate-400 w-28 border border-cyan-300/25">
              <div>
                <div className="text-slate-500">PROGRESS</div>
                <div
                  ref={hudProgressRef}
                  className="text-cyan-300 font-semibold text-xs mt-0.5 tabular-nums"
                >
                  0%
                </div>
              </div>
              <div className="h-px bg-slate-700/50" />
              <div>
                <div className="text-slate-500">TILT</div>
                <div
                  ref={hudTiltRef}
                  className="text-amber-300 font-semibold text-xs mt-0.5 tabular-nums"
                >
                  {BASE_PLATFORM_TILT_DEG}°
                </div>
              </div>
              <div className="h-px bg-slate-700/50" />
              <div>
                <div className="text-slate-500">SECTOR</div>
                <div
                  ref={hudSectorNumRef}
                  className="text-white font-semibold text-xs mt-0.5 tabular-nums"
                >
                  01 / 0{PORTFOLIO_SECTORS.length}
                </div>
              </div>
              <div className="w-full h-24 bg-slate-950/90 rounded-full overflow-hidden border border-cyan-400/25 relative mt-1">
                <div
                  ref={hudProgressBarRef}
                  className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-violet-600 via-cyan-400 to-amber-300 transition-all duration-75"
                  style={{ height: '0%' }}
                />
              </div>
            </div>
          </aside>

          {/* Bottom 4-Sector Navigation + Hint */}
          <footer className="fixed bottom-2.5 sm:bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 w-full px-3 pointer-events-none">
            <nav
              aria-label="Portfolio sectors"
              className="bg-[#040610]/94 border border-cyan-300/25 shadow-[0_12px_36px_rgba(0,0,0,0.8)] rounded-xl p-1 flex flex-wrap justify-center items-center gap-1 pointer-events-auto max-w-full"
            >
              {PORTFOLIO_SECTORS.map((sec, idx) => {
                const isActive = idx === activeSectorIdx
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => jumpToSector(idx)}
                    className={
                      isActive
                        ? 'px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[10px] tracking-[0.1em] uppercase bg-cyan-500/85 text-[#030712] font-semibold shadow-[0_0_14px_rgba(34,211,238,0.45)] transition-all focus-visible:outline-2 focus-visible:outline-cyan-300 focus-visible:outline-offset-2'
                        : 'px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[10px] tracking-[0.1em] uppercase text-slate-300 hover:text-white hover:bg-cyan-500/15 transition-all focus-visible:outline-2 focus-visible:outline-cyan-300 focus-visible:outline-offset-2'
                    }
                  >
                    <span
                      className={`hidden sm:inline mr-1 ${
                        isActive ? 'text-[#042f40]' : 'text-amber-300/85'
                      }`}
                    >
                      {sec.index}
                    </span>
                    {sec.navLabel}
                  </button>
                )
              })}
            </nav>

            <div className="bg-[#040610]/92 border border-slate-700/60 rounded-full px-3.5 py-1 text-[9px] sm:text-[10px] tracking-[0.14em] text-slate-300/95 uppercase whitespace-nowrap">
              Scroll down to travel ↑ <span className="mx-1.5 text-amber-400">·</span> Jump by Sector{' '}
              <span className="hidden sm:inline">
                <span className="mx-1.5 text-cyan-400">·</span> Drag background to tilt
              </span>
            </div>
          </footer>
        </div>
      </main>
    </div>
  )
}
