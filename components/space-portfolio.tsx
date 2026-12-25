'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Play, Pause, Volume2, VolumeX, Cpu } from 'lucide-react'
import { PORTFOLIO_SECTORS } from '@/lib/portfolio-data'
import { TopContactBar } from '@/components/contact-icons'
import { EmailModal } from '@/components/email-modal'
import { IntroContactCard } from '@/components/intro-contact-card'
import { buildHaloRows } from '@/components/star-wars-crawl'
import { createGpuHaloRenderer, type GpuHaloRenderer } from '@/components/halo-gpu-canvas'
import { startSharedElementMorph, type MorphHandle } from '@/components/shared-morph'
import {
  createAmbientSpaceAudio,
  type AmbientSpaceAudio,
} from '@/components/ambient-space-audio'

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

interface RingCloud {
  u: number
  v: number
  w: number
  h: number
  alpha: number
  dark?: boolean
}

export function SpacePortfolio() {
  const starCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const crawlStageRef = useRef<HTMLDivElement | null>(null)
  const rowRefs = useRef<(HTMLDivElement | null)[]>([])

  const hudProgressRef = useRef<HTMLSpanElement | null>(null)
  const hudSpeedRef = useRef<HTMLSpanElement | null>(null)
  const hudProgressFillRef = useRef<HTMLDivElement | null>(null)
  const hudHorizonRef = useRef<SVGGElement | null>(null)
  const hudAngleTextRef = useRef<HTMLSpanElement | null>(null)

  const targetScrollRef = useRef(0)
  const rowOffsetsRef = useRef<number[]>([])
  const rowTopsRef = useRef<number[]>([])
  const rowBotsRef = useRef<number[]>([])
  const rowWidthsRef = useRef<number[]>([])
  const rowHeightsRef = useRef<number[]>([])
  const rowHiddenRef = useRef<boolean[]>([])
  const sectorTargetScrollRef = useRef<number[]>([0, 0, 0, 0])
  const maxScrollRef = useRef(1800)
  const autoPilotRef = useRef(false)
  const emailModalOpenRef = useRef(false)
  const enteredRef = useRef(false)
  const enterLockUntilRef = useRef(0)
  const morphHandleRef = useRef<MorphHandle | null>(null)
  const snapOverviewRef = useRef<(() => void) | null>(null)
  const measureRowsRef = useRef<(() => void) | null>(null)
  const rowsRef = useRef<ReturnType<typeof buildHaloRows>>([])
  const ambientAudioRef = useRef<AmbientSpaceAudio | null>(null)

  const [entered, setEntered] = useState(false)
  const [activeSectorIdx, setActiveSectorIdx] = useState(0)
  const [autoPilot, setAutoPilot] = useState(false)
  const [audioEnabled, setAudioEnabled] = useState(false)
  const [emailModalOpen, setEmailModalOpen] = useState(false)
  const [useGpu, setUseGpu] = useState(true)
  const [gpuAvailable, setGpuAvailable] = useState(true)
  const [isMobileLayout, setIsMobileLayout] = useState(false)

  useEffect(() => {
    ambientAudioRef.current = createAmbientSpaceAudio()
    return () => {
      ambientAudioRef.current?.dispose()
      ambientAudioRef.current = null
    }
  }, [])

  const toggleAudio = useCallback(() => {
    const audio = ambientAudioRef.current
    if (!audio) return
    if (audio.isPlaying()) {
      audio.stop()
      setAudioEnabled(false)
    } else {
      setAudioEnabled(true)
      audio.start().catch(() => {
        setAudioEnabled(false)
      })
    }
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const sync = () => setIsMobileLayout(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    autoPilotRef.current = autoPilot
  }, [autoPilot])

  useEffect(() => {
    emailModalOpenRef.current = emailModalOpen
  }, [emailModalOpen])

  useEffect(() => {
    enteredRef.current = entered
  }, [entered])

  const transitionGate = useCallback((nextEntered: boolean, routeFocus = true) => {
    if (enteredRef.current === nextEntered) return
    morphHandleRef.current?.cancel()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (nextEntered) {
      targetScrollRef.current = sectorTargetScrollRef.current[0] ?? 0
      enterLockUntilRef.current = performance.now() + 850
    } else {
      enterLockUntilRef.current = performance.now() + 600
      setAutoPilot(false)
    }
    enteredRef.current = nextEntered

    morphHandleRef.current = startSharedElementMorph({
      direction: nextEntered ? 'enter' : 'exit',
      reducedMotion: reduced,
      applyState: () => {
        setEntered(nextEntered)
      },
      beforeMeasureTarget: () => {
        if (nextEntered) {
          snapOverviewRef.current?.()
        }
      },
      onComplete: () => {
        morphHandleRef.current = null
        if (!routeFocus || emailModalOpenRef.current) return
        if (nextEntered) {
          document.getElementById('overview-heading')?.focus({ preventScroll: true })
        } else {
          document.getElementById('board-pass-cta')?.focus({ preventScroll: true })
        }
      },
    })
  }, [])

  const enterHalo = useCallback(() => {
    transitionGate(true, true)
  }, [transitionGate])

  const jumpToSector = useCallback((idx: number) => {
    const dest = sectorTargetScrollRef.current[idx] ?? 0
    targetScrollRef.current = clamp(dest, sectorTargetScrollRef.current[0] ?? 0, maxScrollRef.current)
    setActiveSectorIdx(idx)
  }, [])

  const rows = useMemo(
    () => buildHaloRows(() => jumpToSector(0), isMobileLayout),
    [jumpToSector, isMobileLayout]
  )

  useEffect(() => {
    rowsRef.current = rows
    rowHiddenRef.current = []
    measureRowsRef.current?.()
  }, [rows])

  useEffect(() => {
    const canvas = starCanvasRef.current
    const crawlStage = crawlStageRef.current
    if (!canvas || !crawlStage) return

    // Try native GPU WebGL shader first; cleanly mount a fresh Canvas2D canvas if unavailable or lost!
    let gpu: GpuHaloRenderer | null = null
    if (useGpu) {
      gpu = createGpuHaloRenderer(canvas, () => {
        setGpuAvailable(false)
        setUseGpu(false)
      })
      if (!gpu) {
        setGpuAvailable(false)
        setUseGpu(false)
        return
      }
    }
    const ctx = gpu ? null : canvas.getContext('2d')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let vw = window.innerWidth
    let vh = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const palette = ['#f4f8ff', '#dbeafe', '#bae6fd', '#9ec5f0']
    let stars: StarParticle[] = []
    let galaxyCanvas: HTMLCanvasElement | null = null

    // Photorealistic procedural Milky Way arm using multi-octave fBM value noise
    // Pre-rendered once at resize for locked 60fps with zero external image dependencies!
    const buildGalaxyArm = () => {
      const pad = 120
      const gw = vw + pad * 2
      const gh = vh + pad * 2
      const gc = document.createElement('canvas')
      gc.width = gw
      gc.height = gh
      const gctx = gc.getContext('2d')
      if (!gctx) return null

      // Render nebula density field at 0.35× scale and upscale smoothly for fast, silky astrophotography gradients
      const scale = 0.35
      const nw = Math.max(240, Math.floor(gw * scale))
      const nh = Math.max(180, Math.floor(gh * scale))
      const nc = document.createElement('canvas')
      nc.width = nw
      nc.height = nh
      const nctx = nc.getContext('2d')
      if (!nctx) return gc

      // Deterministic fast hash + smooth 2D value noise
      const hash = (ix: number, iy: number) => {
        let n = ix * 374761393 + iy * 668265263
        n = (n ^ (n >> 13)) * 1274126177
        return ((n ^ (n >> 16)) >>> 0) / 4294967295
      }
      const smooth = (t: number) => t * t * (3 - 2 * t)
      const vnoise = (x: number, y: number) => {
        const ix = Math.floor(x)
        const iy = Math.floor(y)
        const fx = smooth(x - ix)
        const fy = smooth(y - iy)
        const a = hash(ix, iy)
        const b = hash(ix + 1, iy)
        const c = hash(ix, iy + 1)
        const d = hash(ix + 1, iy + 1)
        return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
      }
      const fbm = (x: number, y: number, octaves: number) => {
        let val = 0
        let amp = 0.5
        let freq = 1
        for (let o = 0; o < octaves; o++) {
          val += amp * vnoise(x * freq, y * freq)
          freq *= 2.04
          amp *= 0.5
        }
        return val
      }

      const img = nctx.createImageData(nw, nh)
      const data = img.data
      const angle = -0.44
      const cosA = Math.cos(angle)
      const sinA = Math.sin(angle)

      for (let py = 0; py < nh; py++) {
        for (let px = 0; px < nw; px++) {
          // Normalized coords centered around galactic band
          const u0 = (px / nw - 0.5) * 1.15
          const v0 = (py / nh - 0.44) * 1.15

          // Rotate into diagonal Milky Way spine coordinates
          const u = u0 * cosA - v0 * sinA
          const v = u0 * sinA + v0 * cosA

          // Slight natural S-curve of the spiral arm
          const spine = Math.sin(u * 3.1) * 0.045
          const distFromSpine = v - spine

          // Domain-warped fractal clouds for organic astrophotography filaments
          const warpX = fbm(u * 3.4 + 1.7, v * 3.4 + 4.3, 4) - 0.5
          const warpY = fbm(u * 3.4 + 9.2, v * 3.4 + 2.8, 4) - 0.5
          const cloud = fbm(u * 5.2 + warpX * 1.5, distFromSpine * 6.5 + warpY * 1.5, 5)
          const fine = fbm(u * 13.0 + warpX * 2.2, distFromSpine * 14.0 + warpY * 2.0, 4)

          // Broad outer galactic envelope & tight bright core spine
          const broadEnv = Math.exp(-(distFromSpine * distFromSpine) / 0.055)
          const tightEnv = Math.exp(-(distFromSpine * distFromSpine) / 0.012)
          const coreEnv = Math.exp(-(u * u) / 0.16) * Math.exp(-(distFromSpine * distFromSpine) / 0.018)

          // Carve dramatic dark molecular dust lanes straight down the Milky Way rift!
          const dustNoise = fbm(u * 6.2 + warpY * 1.8 + 14.1, distFromSpine * 9.5 + warpX * 1.2 + 5.7, 5)
          const dustBand = Math.exp(-(distFromSpine * distFromSpine) / 0.0075)
          const dustMask = clamp(1 - Math.max(0, dustNoise - 0.34) * 2.55 * dustBand, 0.08, 1)

          // Ionized teal-cyan / sapphire gas filaments + subtle warm core glow
          const gas = (broadEnv * 0.65 + tightEnv * 0.72) * Math.pow(clamp(cloud * 1.22, 0, 1), 1.45)
          const wisps = tightEnv * Math.pow(clamp(fine * 1.25, 0, 1), 2.1) * 0.8
          const glow = (gas + wisps) * dustMask
          const coreGlow = coreEnv * Math.pow(clamp(cloud * 1.15, 0, 1), 1.25) * dustMask

          // Realistic deep-space astrophotography color grading (sapphire -> ice-cyan -> soft ivory core)
          const r = glow * 92 + wisps * 115 + coreGlow * 225
          const g = glow * 168 + wisps * 185 + coreGlow * 208
          const b = glow * 238 + wisps * 220 + coreGlow * 192
          const a = clamp((glow * 0.92 + coreGlow * 0.52) * 235, 0, 235)

          const idx = (py * nw + px) * 4
          data[idx] = clamp(r, 0, 255)
          data[idx + 1] = clamp(g, 0, 255)
          data[idx + 2] = clamp(b, 0, 255)
          data[idx + 3] = a
        }
      }

      nctx.putImageData(img, 0, 0)

      gctx.save()
      gctx.imageSmoothingEnabled = true
      gctx.imageSmoothingQuality = 'high'
      gctx.drawImage(nc, 0, 0, gw, gh)

      // Logarithmic pinpoint astrophotography starfield concentrated tightly along the spiral arm
      gctx.translate(gw * 0.5, gh * 0.44)
      gctx.rotate(-angle)
      const spectral = ['#e6f1ff', '#ffffff', '#cfe8ff', '#fff4e0', '#b9d8ff', '#a6e4ff']

      for (let i = 0; i < 2400; i++) {
        const u = (Math.random() - 0.5) * 1.28
        const gauss = (Math.random() + Math.random() + Math.random() + Math.random()) / 4 - 0.5
        const spine = Math.sin(u * 3.1) * 0.045
        const v = spine + gauss * (0.38 - Math.abs(u) * 0.1)
        const sx = u * gw
        const sy = v * gh
        // Power-law brightness distribution: tons of faint pinpoints, very few bright stars
        const mag = Math.pow(Math.random(), 4.2)
        const sr = 0.28 + mag * 1.9
        const alpha = 0.16 + mag * 0.84
        const col = spectral[Math.floor(Math.random() * spectral.length)]

        gctx.globalAlpha = alpha
        gctx.fillStyle = col
        gctx.beginPath()
        gctx.arc(sx, sy, sr, 0, Math.PI * 2)
        gctx.fill()

        // Delicate halo bloom on the brightest foreground stars
        if (mag > 0.78) {
          const haloR = sr * 6.5
          const hg = gctx.createRadialGradient(sx, sy, 0, sx, sy, haloR)
          hg.addColorStop(0, 'rgba(220, 238, 255, 0.42)')
          hg.addColorStop(0.4, 'rgba(130, 190, 248, 0.12)')
          hg.addColorStop(1, 'rgba(0, 0, 0, 0)')
          gctx.globalAlpha = 1
          gctx.fillStyle = hg
          gctx.beginPath()
          gctx.arc(sx, sy, haloR, 0, Math.PI * 2)
          gctx.fill()

          // Subtle astrophotography 4-point diffraction spikes
          gctx.strokeStyle = 'rgba(215, 235, 255, 0.28)'
          gctx.lineWidth = 0.6
          gctx.beginPath()
          gctx.moveTo(sx - haloR * 0.9, sy)
          gctx.lineTo(sx + haloR * 0.9, sy)
          gctx.moveTo(sx, sy - haloR * 0.9)
          gctx.lineTo(sx, sy + haloR * 0.9)
          gctx.stroke()
        }
      }

      gctx.restore()
      return gc
    }

    // Cloud/ocean swirls mapped directly inside the curved Halo ribbon
    const ringClouds: RingCloud[] = [
      { u: -0.26, v: 0.06, w: 0.54, h: 0.14, alpha: 0.28 },
      { u: 0.28, v: 0.18, w: 0.44, h: 0.16, alpha: 0.36, dark: true },
      { u: 0.06, v: 0.31, w: 0.68, h: 0.12, alpha: 0.22 },
      { u: -0.32, v: 0.44, w: 0.48, h: 0.17, alpha: 0.34, dark: true },
      { u: 0.22, v: 0.57, w: 0.58, h: 0.15, alpha: 0.24 },
      { u: -0.06, v: 0.71, w: 0.6, h: 0.14, alpha: 0.3, dark: true },
      { u: 0.3, v: 0.84, w: 0.44, h: 0.12, alpha: 0.26 },
      { u: -0.2, v: 0.95, w: 0.52, h: 0.11, alpha: 0.22 },
    ]

    const seedStars = () => {
      stars = Array.from({ length: 280 }, () => ({
        x: Math.random() * vw,
        y: Math.random() * vh,
        r: Math.random() < 0.12 ? 1.7 : 0.45 + Math.random() * 0.95,
        speed: 0.04 + Math.random() * 0.18,
        alpha: 0.26 + Math.random() * 0.68,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.006 + Math.random() * 0.014,
        color: palette[Math.floor(Math.random() * palette.length)],
      }))
    }

    const measureRows = () => {
      const currentRows = rowsRef.current
      const isMobileNow = vw < 640
      let cursor = 0
      const tops: number[] = []
      const bots: number[] = []
      const offsets: number[] = []
      const widths: number[] = []
      const heights: number[] = []
      const sectorFirst: number[] = [0, -1, -1, -1]

      for (let i = 0; i < currentRows.length; i++) {
        const el = rowRefs.current[i]
        if (!el) continue
        const row = currentRows[i]
        const nextRow = currentRows[i + 1]
        const w = el.offsetWidth
        const h = el.offsetHeight
        widths[i] = w
        heights[i] = h
        tops[i] = cursor
        bots[i] = cursor + h
        const center = cursor + h * 0.5
        offsets[i] = center
        if (sectorFirst[row.sectorIdx] === -1) {
          if (row.isHeading && nextRow && nextRow.sectorIdx === row.sectorIdx) {
            const nextEl = rowRefs.current[i + 1]
            const nextH = nextEl ? nextEl.offsetHeight : 160
            const gapAfterHeading = isMobileNow ? 10 : 14
            sectorFirst[row.sectorIdx] =
              cursor + Math.min(h + gapAfterHeading + nextH * 0.44, vh * 0.36)
          } else {
            sectorFirst[row.sectorIdx] = center
          }
        }
        const gap = row.isHeading
          ? isMobileNow
            ? 10
            : 12
          : nextRow && nextRow.sectorIdx !== row.sectorIdx
          ? isMobileNow
            ? 28
            : 36
          : isMobileNow
          ? 18
          : 22
        cursor += h + gap
      }

      rowTopsRef.current = tops
      rowBotsRef.current = bots
      rowOffsetsRef.current = offsets
      rowWidthsRef.current = widths
      rowHeightsRef.current = heights
      // Frame Overview Hero + Skills cleanly above the bottom sector nav on both mobile and desktop!
      const heroBot = bots[0] ?? 0
      const skillsTop = tops[1] ?? heroBot
      const skillsBot = bots[1] ?? skillsTop
      const overviewStart =
        currentRows.length > 1
          ? Math.min((heroBot + skillsTop) * 0.5 + (isMobileNow ? 62 : 44), skillsBot * 0.7)
          : offsets[0] ?? 0
      sectorTargetScrollRef.current = sectorFirst.map((val, idx) =>
        idx === 0 ? overviewStart : val >= 0 ? val : offsets[offsets.length - 1] ?? 0
      )
      maxScrollRef.current = Math.max(
        overviewStart,
        offsets[offsets.length - 1] ?? cursor
      )
      targetScrollRef.current = clamp(
        targetScrollRef.current,
        overviewStart,
        maxScrollRef.current
      )
    }
    measureRowsRef.current = measureRows

    const resize = () => {
      vw = window.innerWidth
      vh = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (gpu) {
        gpu.resize(vw, vh, dpr)
      } else {
        canvas.width = Math.floor(vw * dpr)
        canvas.height = Math.floor(vh * dpr)
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        seedStars()
        galaxyCanvas = buildGalaxyArm()
      }
      measureRows()
    }

    resize()
    if (document.fonts?.ready) {
      document.fonts.ready.then(measureRows)
    }

    let ro: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measureRows)
      ro.observe(crawlStage)
    }

    const minScroll = () => sectorTargetScrollRef.current[0] ?? 0
    if (!enteredRef.current && targetScrollRef.current === 0) {
      targetScrollRef.current = minScroll()
    } else {
      targetScrollRef.current = clamp(targetScrollRef.current, minScroll(), maxScrollRef.current)
    }
    let smoothScroll = targetScrollRef.current
    let smoothSpeed = 0
    let smoothMouseX = 0
    let isDragging = false
    let dragStartX = 0
    let tiltOffsetX = 0
    let isTouchDragging = false
    let touchStartedAtTop = false
    let touchIgnore = false
    let touchStartY = 0
    let lastTouchY = 0
    let lastTouchTime = 0
    let touchVelPxPerMs = 0
    let momentumVel = 0 // px per 16.667ms frame
    let lastReportedSector = 0
    let lastPctText = ''
    let lastSpeedText = ''
    let lastAngleText = ''
    let isDisposed = false
    let rafId = 0
    let time = 0

    const clampScroll = (val: number) => clamp(val, minScroll(), maxScrollRef.current)

    const onWheel = (e: WheelEvent) => {
      if (emailModalOpenRef.current) return
      e.preventDefault()
      momentumVel = 0
      // Swallow lingering trackpad/touch momentum right after boarding so Overview stays cleanly framed!
      if (performance.now() < enterLockUntilRef.current) return
      const rawDelta =
        e.deltaMode === 1
          ? e.deltaY * 24
          : e.deltaMode === 2
          ? e.deltaY * vh * 0.85
          : e.deltaY
      if (!enteredRef.current) {
        if (rawDelta > 18) {
          transitionGate(true, false)
        }
        return
      }
      const floor = minScroll()
      if (targetScrollRef.current <= floor + 1 && rawDelta < -42) {
        transitionGate(false, false)
        return
      }
      targetScrollRef.current = clampScroll(targetScrollRef.current + rawDelta * 1.0)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (emailModalOpenRef.current) return
      momentumVel = 0
      if (performance.now() < enterLockUntilRef.current) return
      if (!enteredRef.current) {
        if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ' || e.key === 'Enter') {
          if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement) return
          e.preventDefault()
          transitionGate(true, true)
        }
        return
      }
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault()
        targetScrollRef.current = clampScroll(
          targetScrollRef.current + (e.key === 'PageDown' ? 360 : 110)
        )
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        const floor = minScroll()
        if (targetScrollRef.current <= floor + 1 && e.key === 'ArrowUp') {
          transitionGate(false, true)
          return
        }
        targetScrollRef.current = clampScroll(
          targetScrollRef.current - (e.key === 'PageUp' ? 360 : 110)
        )
      } else if (e.key === 'Home') {
        e.preventDefault()
        targetScrollRef.current = minScroll()
      } else if (e.key === 'End') {
        e.preventDefault()
        targetScrollRef.current = maxScrollRef.current
      }
    }

    const mouse = { x: 0 }

    const onPointerMove = (e: PointerEvent) => {
      if (emailModalOpenRef.current || e.pointerType !== 'mouse') return
      if (vw < 640) {
        mouse.x = 0
        return
      }
      mouse.x = (e.clientX / vw) * 2 - 1
      if (isDragging) {
        const dx = e.clientX - dragStartX
        tiltOffsetX = clamp(tiltOffsetX + dx * 0.04, -18, 18)
        dragStartX = e.clientX
      }
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      const target = e.target as HTMLElement
      if (target.closest('a, button, dialog')) return
      isDragging = true
      dragStartX = e.clientX
      crawlStage.style.cursor = 'grabbing'
    }

    const onPointerUp = () => {
      isDragging = false
      crawlStage.style.cursor = ''
    }

    const onTouchStart = (e: TouchEvent) => {
      if (emailModalOpenRef.current) {
        touchIgnore = true
        return
      }
      const target = e.target as HTMLElement | null
      if (target?.closest('dialog, [data-native-scroll]')) {
        touchIgnore = true
        return
      }
      if (e.touches.length === 1) {
        touchIgnore = false
        isTouchDragging = true
        momentumVel = 0
        touchVelPxPerMs = 0
        touchStartY = e.touches[0].clientY
        lastTouchY = touchStartY
        lastTouchTime = performance.now()
        touchStartedAtTop = targetScrollRef.current <= minScroll() + 2
      }
    }

    const onTouchMove = (e: TouchEvent) => {
      if (emailModalOpenRef.current || touchIgnore || e.touches.length !== 1) return
      // Block browser pull-to-refresh and iOS rubber-band overscroll
      if (e.cancelable) e.preventDefault()
      if (performance.now() < enterLockUntilRef.current) return
      const cy = e.touches[0].clientY
      const now = performance.now()
      if (!enteredRef.current) {
        if (touchStartY - cy > 38) {
          isTouchDragging = false
          transitionGate(true, false)
        }
        return
      }
      const dy = lastTouchY - cy
      const dtMs = Math.max(1, now - lastTouchTime)
      const instVel = dy / dtMs
      touchVelPxPerMs = touchVelPxPerMs * 0.45 + instVel * 0.55

      // Only return to boarding pass on a deliberate pull-down that STARTED at the very top
      if (touchStartedAtTop && cy - touchStartY > 130 && dy < 0) {
        isTouchDragging = false
        momentumVel = 0
        transitionGate(false, false)
        return
      }
      targetScrollRef.current = clampScroll(targetScrollRef.current + dy * 1.08)
      lastTouchY = cy
      lastTouchTime = now
    }

    const onTouchEnd = () => {
      if (!isTouchDragging) return
      isTouchDragging = false
      const stale = performance.now() - lastTouchTime > 90
      if (!stale && enteredRef.current && !emailModalOpenRef.current) {
        momentumVel = clamp(touchVelPxPerMs * 16.667 * 1.15, -72, 72)
      }
      touchVelPxPerMs = 0
    }

    // Sweeping concave Halo curve matching reference silhouette (exact match with halo-gpu-canvas.tsx!)
    const haloHalfWidthAt = (yFrac: number) => {
      const yf = clamp(yFrac, 0, 1.08)
      if (vw < 640) {
        const topHalf = vw * 0.28
        const bottomHalf = vw * 0.54
        return topHalf + (bottomHalf - topHalf) * Math.pow(yf, 1.55)
      }
      const topHalf = Math.min(vw * 0.145, 185)
      const bottomHalf = Math.min(vw * 0.47, 600)
      return topHalf + (bottomHalf - topHalf) * Math.pow(yf, 1.8)
    }

    // Smooth C∞ perspective mapping along the concave Halo surface (strictly monotonic, 1:1 near center)
    const mapHaloY = (d: number, isMobile: boolean) => {
      const focal = isMobile ? 0.47 : 0.48
      const k = isMobile ? 0.38 : 0.54
      const eps = 0.25
      const negPart = 0.5 * (Math.sqrt(d * d + eps * eps) - d - eps)
      return focal + d / (1 + k * negPart)
    }

    const renderSpaceAndHalo = (scrollPx: number, effMouseX: number, effTiltX: number) => {
      if (!ctx) return

      // 1. Deep cosmos space background (no sky horizon, no mountains!)
      const bg = ctx.createLinearGradient(0, 0, 0, vh)
      bg.addColorStop(0, '#020510')
      bg.addColorStop(0.5, '#050e24')
      bg.addColorStop(1, '#030816')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, vw, vh)

      // 2. Farthest layer: Milky Way spiral galaxy arm (barely shifts — massive cosmic distance!)
      if (galaxyCanvas) {
        const pad = 120
        const gx = -pad - (effMouseX * 4 + effTiltX * 0.12)
        const gy = -pad - clamp(scrollPx * 0.022, 0, 70)
        ctx.drawImage(galaxyCanvas, gx, gy)
      }

      // Soft distant cosmic glow in lower space where Halo emerges from infinity
      const centerX = vw * 0.5 - effMouseX * 10 + effTiltX * 0.55
      const emergeGlow = ctx.createRadialGradient(
        centerX,
        vh * 0.96,
        vh * 0.05,
        centerX,
        vh * 0.96,
        vw * 0.48
      )
      emergeGlow.addColorStop(0, 'rgba(92, 164, 232, 0.28)')
      emergeGlow.addColorStop(0.55, 'rgba(28, 68, 132, 0.12)')
      emergeGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = emergeGlow
      ctx.fillRect(0, 0, vw, vh)

      // 3. Starfield with true depth parallax: fainter distant stars barely move, brighter closer stars move more!
      stars.forEach((s) => {
        const sy = (((s.y - scrollPx * s.speed) % vh) + vh) % vh
        const starShift = (effMouseX * 26 - effTiltX * 0.4) * (s.speed * 1.1)
        const sx = (((s.x - starShift) % vw) + vw) % vw
        const tw = reducedMotion
          ? 1
          : 0.72 + Math.sin(time * s.twinkleSpeed + s.twinklePhase) * 0.28
        ctx.globalAlpha = s.alpha * tw
        ctx.fillStyle = s.color
        ctx.beginPath()
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.globalAlpha = 1

      // 4. Concave curved Halo ringworld soaring straight up through deep space!
      const sampleSteps = 34
      const buildHaloPath = () => {
        ctx.beginPath()
        for (let i = 0; i <= sampleSteps; i++) {
          const yf = i / sampleSteps
          const x = centerX - haloHalfWidthAt(yf)
          if (i === 0) ctx.moveTo(x, yf * vh)
          else ctx.lineTo(x, yf * vh)
        }
        for (let i = sampleSteps; i >= 0; i--) {
          const yf = i / sampleSteps
          const x = centerX + haloHalfWidthAt(yf)
          ctx.lineTo(x, yf * vh)
        }
        ctx.closePath()
      }

      ctx.save()
      buildHaloPath()
      ctx.clip()

      // Curved atmospheric depth gradient along the inner Halo wall (fades into top deep space)
      const surfaceGrad = ctx.createLinearGradient(0, vh, 0, 0)
      surfaceGrad.addColorStop(0, 'rgba(54, 109, 168, 0.94)')
      surfaceGrad.addColorStop(0.32, 'rgba(27, 65, 116, 0.92)')
      surfaceGrad.addColorStop(0.68, 'rgba(13, 34, 74, 0.85)')
      surfaceGrad.addColorStop(0.9, 'rgba(5, 14, 36, 0.56)')
      surfaceGrad.addColorStop(1, 'rgba(5, 14, 36, 0.3)')
      ctx.fillStyle = surfaceGrad
      ctx.fillRect(0, 0, vw, vh)

      // Scrolling procedural cloud swirls & ocean bands mapped onto the curved ring
      const scrollPhase = scrollPx * 0.00055
      ringClouds.forEach((c) => {
        const vRaw = ((((c.v - scrollPhase) % 1.24) + 1.24) % 1.24) - 0.12
        const yf = clamp(vRaw, 0, 1)
        const hw = haloHalfWidthAt(yf)
        const cx = centerX + c.u * hw
        const cy = vRaw * vh
        const rx = hw * c.w
        const ry = vh * c.h * (0.28 + 0.72 * Math.pow(yf, 1.3))
        const fade = clamp(Math.sin(yf * Math.PI * 0.94), 0.14, 1)

        ctx.save()
        ctx.translate(cx, cy)
        ctx.scale(1, ry / Math.max(1, rx))
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
        if (c.dark) {
          g.addColorStop(0, `rgba(3, 10, 26, ${(c.alpha * fade).toFixed(3)})`)
          g.addColorStop(1, 'rgba(3, 10, 26, 0)')
        } else {
          g.addColorStop(0, `rgba(176, 220, 255, ${(c.alpha * fade).toFixed(3)})`)
          g.addColorStop(1, 'rgba(110, 172, 228, 0)')
        }
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(0, 0, rx, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      })

      // Strongly arched latitude ribs hugging the concave cylinder bowl
      const ribCount = 10
      ctx.lineWidth = 1
      for (let i = 0; i < ribCount; i++) {
        const vBase = (i / ribCount - (scrollPhase % 1) + 1) % 1
        const yf = Math.pow(vBase, 0.74)
        const y = yf * vh
        const hw = haloHalfWidthAt(yf)
        const arcDip = 18 + yf * 62
        const alpha = (0.07 + yf * 0.18) * clamp(yf * 2.2, 0, 1)
        ctx.strokeStyle = `rgba(186, 226, 255, ${alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.moveTo(centerX - hw, y)
        ctx.quadraticCurveTo(centerX, y + arcDip, centerX + hw, y)
        ctx.stroke()
      }

      // Inner rim curvature shading
      const rimShade = ctx.createLinearGradient(
        centerX - haloHalfWidthAt(0.75),
        0,
        centerX + haloHalfWidthAt(0.75),
        0
      )
      rimShade.addColorStop(0, 'rgba(176, 222, 255, 0.28)')
      rimShade.addColorStop(0.14, 'rgba(6, 16, 40, 0.08)')
      rimShade.addColorStop(0.5, 'rgba(2, 8, 24, 0.26)')
      rimShade.addColorStop(0.86, 'rgba(6, 16, 40, 0.08)')
      rimShade.addColorStop(1, 'rgba(176, 222, 255, 0.28)')
      ctx.fillStyle = rimShade
      ctx.fillRect(0, 0, vw, vh)

      ctx.restore()

      // Luminous curved left & right Halo edges (soft fade into distant top space)
      ctx.save()
      const rimStroke = ctx.createLinearGradient(0, vh, 0, 0)
      rimStroke.addColorStop(0, 'rgba(198, 230, 255, 0.58)')
      rimStroke.addColorStop(0.75, 'rgba(198, 230, 255, 0.48)')
      rimStroke.addColorStop(1, 'rgba(198, 230, 255, 0.2)')
      ctx.shadowColor = 'rgba(130, 198, 255, 0.48)'
      ctx.shadowBlur = 16
      ctx.strokeStyle = rimStroke
      ctx.lineWidth = 1.6
      ctx.beginPath()
      for (let i = 0; i <= sampleSteps; i++) {
        const yf = i / sampleSteps
        const x = centerX - haloHalfWidthAt(yf)
        if (i === 0) ctx.moveTo(x, yf * vh)
        else ctx.lineTo(x, yf * vh)
      }
      ctx.stroke()
      ctx.beginPath()
      for (let i = 0; i <= sampleSteps; i++) {
        const yf = i / sampleSteps
        const x = centerX + haloHalfWidthAt(yf)
        if (i === 0) ctx.moveTo(x, yf * vh)
        else ctx.lineTo(x, yf * vh)
      }
      ctx.stroke()
      ctx.restore()
    }

    // Exact Halo-locked centered trapezoid:
    // Both top & bottom card edges sample haloHalfWidthAt directly and share the EXACT same centerline
    // as the GPU/Canvas2D Halo (`haloShiftX`), so cards NEVER spill out, drift off-center, or break the Halo shape!
    const updateHaloRows = (scrollPx: number, haloShiftX: number) => {
      const currentRows = rowsRef.current
      const isMobile = vw < 640
      const railFill = isMobile ? 0.88 : 0.86
      let closestIdx = 0
      let closestDist = Infinity

      for (let i = 0; i < currentRows.length; i++) {
        const el = rowRefs.current[i]
        if (!el) continue
        const naturalY = rowOffsetsRef.current[i] ?? 0
        const natTop = rowTopsRef.current[i] ?? naturalY - 60
        const natBot = rowBotsRef.current[i] ?? naturalY + 60
        const w = Math.max(1, rowWidthsRef.current[i] ?? (isMobile ? 324 : 620))
        const h = Math.max(1, rowHeightsRef.current[i] ?? 120)
        const delta = naturalY - scrollPx

        const dist = Math.abs(delta)
        if (dist < closestDist) {
          closestDist = dist
          closestIdx = currentRows[i].sectorIdx
        }

        const yTop = mapHaloY((natTop - scrollPx) / vh, isMobile) * vh
        const yBot = mapHaloY((natBot - scrollPx) / vh, isMobile) * vh
        const screenY = (yTop + yBot) * 0.5
        const yf = screenY / vh

        const topFade = yf < 0.2 ? clamp((yf - 0.02) / 0.18, 0, 1) : 1
        const botFade = yf > 0.9 ? clamp((1.1 - yf) / 0.2, 0, 1) : 1
        const opacity = topFade * botFade

        if (opacity < 0.015) {
          if (!rowHiddenRef.current[i]) {
            el.style.opacity = '0'
            el.style.visibility = 'hidden'
            el.style.pointerEvents = 'none'
            rowHiddenRef.current[i] = true
          }
          continue
        }
        rowHiddenRef.current[i] = false

        const hScaled = Math.max(4, yBot - yTop)
        const railTop = haloHalfWidthAt(yTop / vh)
        const railBot = haloHalfWidthAt(yBot / vh)
        // Mobile untouched; on laptop/desktop, slightly soften the trapezoid slant while keeping all 4 corners strictly inside the Halo rails
        const wTop = Math.max(24, railTop * (isMobile ? railFill : 0.9))
        const wBotFull = Math.max(wTop, railBot * railFill)
        const wBot = isMobile ? wBotFull : wTop + (wBotFull - wTop) * 0.65
        const wAvg = (wTop + wBot) * 0.5

        if (reducedMotion) {
          const avgScale = clamp(wAvg / (w * 0.5), 0.4, 1.08)
          el.style.transform = `translate3d(calc(-50% + ${haloShiftX.toFixed(1)}px), ${(screenY - h * 0.5).toFixed(1)}px, 0) scale3d(${avgScale.toFixed(3)}, ${avgScale.toFixed(3)}, 1)`
        } else {
          // Exact projective homography locked directly onto the Halo's top & bottom rail widths
          const sX = (4 * wTop * wBot) / (w * (wBot + wTop))
          const sY = hScaled / h
          const tY = ((hScaled * 0.5) * (wTop - wBot)) / (wBot + wTop)
          const k = ((2 / h) * (wBot - wTop)) / (wBot + wTop)

          el.style.transform = `translate3d(calc(-50% + ${haloShiftX.toFixed(1)}px), ${(screenY - h * 0.5).toFixed(1)}px, 0) matrix3d(${sX.toFixed(5)},0,0,0,0,${sY.toFixed(5)},0,${(-k).toFixed(6)},0,0,1,0,0,${tY.toFixed(2)},0,1)`
        }

        el.style.opacity = opacity.toFixed(3)
        el.style.visibility = 'visible'
        el.style.pointerEvents = opacity > 0.35 ? 'auto' : 'none'
        el.style.zIndex = String(Math.round(100 - Math.abs(yf - 0.5) * 60))
      }

      if (closestIdx !== lastReportedSector) {
        lastReportedSector = closestIdx
        setActiveSectorIdx(closestIdx)
      }
    }

    // Expose synchronous overview snap so shared-element morph measures the exact resting matrix3d rect
    snapOverviewRef.current = () => {
      const floor = minScroll()
      targetScrollRef.current = floor
      smoothScroll = floor
      smoothSpeed = 0
      momentumVel = 0
      smoothMouseX = 0
      tiltOffsetX = 0
      rowHiddenRef.current = []
      measureRows()
      updateHaloRows(floor, 0)
    }

    let lastTs = performance.now()
    const animate = (now: number) => {
      if (isDisposed) return
      rafId = window.requestAnimationFrame(animate)
      if (document.hidden) {
        lastTs = now
        return
      }
      const dt = Math.min((now - lastTs) / 16.667, 2.5)
      lastTs = now
      time += dt

      // Inertial touch flick deceleration after finger lift
      if (!isTouchDragging && Math.abs(momentumVel) > 0.08 && enteredRef.current && !emailModalOpenRef.current) {
        targetScrollRef.current = clampScroll(targetScrollRef.current + momentumVel * dt)
        if (targetScrollRef.current <= minScroll() || targetScrollRef.current >= maxScrollRef.current) {
          momentumVel = 0
        } else {
          momentumVel *= Math.pow(0.94, dt)
        }
      } else if (Math.abs(momentumVel) <= 0.08) {
        momentumVel = 0
      }

      if (autoPilotRef.current && enteredRef.current && !emailModalOpenRef.current && !isTouchDragging) {
        targetScrollRef.current += (reducedMotion ? 0.5 : 0.88) * dt
        if (targetScrollRef.current > maxScrollRef.current + 120) {
          targetScrollRef.current = minScroll()
        }
      }

      // Snappy finger tracking during touch drag; silky smooth damping during coast/wheel
      const prev = smoothScroll
      const baseLerp = reducedMotion ? 0.3 : isTouchDragging ? 0.44 : 0.19
      const lerpFactor = 1 - Math.pow(1 - baseLerp, dt)
      smoothScroll += (targetScrollRef.current - smoothScroll) * lerpFactor
      if (Math.abs(targetScrollRef.current - smoothScroll) < 0.05) {
        smoothScroll = targetScrollRef.current
      }
      const instSpeed = (Math.abs(smoothScroll - prev) / Math.max(dt, 0.2)) * 0.12
      smoothSpeed += (instSpeed - smoothSpeed) * (1 - Math.pow(0.8, dt))

      const mouseLerp = 1 - Math.pow(0.92, dt)
      smoothMouseX += (mouse.x - smoothMouseX) * mouseLerp

      if (!isDragging) {
        tiltOffsetX *= Math.pow(0.92, dt)
      }

      const isMobFrame = vw < 640
      const effMouseX = isMobFrame ? 0 : smoothMouseX
      const effTiltX = isMobFrame ? 0 : tiltOffsetX
      const haloShiftX = -effMouseX * 10 + effTiltX * 0.55

      const pScale = reducedMotion ? 0 : 1
      const rollDeg = clamp((-effMouseX * 8 - effTiltX * 0.5) * pScale, -16, 16)

      if (gpu) {
        gpu.render({
          time: reducedMotion ? 0 : time / 60,
          scrollPx: smoothScroll,
          speed: reducedMotion ? 0 : smoothSpeed,
          mouseX: effMouseX,
          tiltX: effTiltX,
          width: vw,
          height: vh,
        })
      } else {
        renderSpaceAndHalo(smoothScroll, effMouseX, effTiltX)
      }
      updateHaloRows(smoothScroll, haloShiftX)

      // Skip hidden desktop-only HUD DOM writes on mobile/tablet
      if (vw >= 1024) {
        const minS = minScroll()
        const span = Math.max(1, maxScrollRef.current - minS)
        const pct = clamp(((smoothScroll - minS) / span) * 100, 0, 100)
        const pctText = `${Math.round(pct)}%`
        const speedText = `${smoothSpeed.toFixed(1)}×`
        if (pctText !== lastPctText && hudProgressRef.current) {
          hudProgressRef.current.textContent = pctText
          lastPctText = pctText
        }
        if (speedText !== lastSpeedText && hudSpeedRef.current) {
          hudSpeedRef.current.textContent = speedText
          lastSpeedText = speedText
        }
        if (hudProgressFillRef.current) {
          hudProgressFillRef.current.style.transform = `scaleY(${(pct / 100).toFixed(4)})`
        }

        if (hudHorizonRef.current) {
          hudHorizonRef.current.setAttribute(
            'transform',
            `rotate(${(-rollDeg).toFixed(2)} 32 32)`
          )
        }
        const rRound = Math.round(rollDeg)
        const angleText = `${rRound > 0 ? '+' : ''}${rRound}°`
        if (angleText !== lastAngleText && hudAngleTextRef.current) {
          hudAngleTextRef.current.textContent = angleText
          lastAngleText = angleText
        }
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointermove', onPointerMove)
    crawlStage.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('touchcancel', onTouchEnd, { passive: true })
    window.addEventListener('resize', resize)

    rafId = window.requestAnimationFrame(animate)

    return () => {
      isDisposed = true
      window.cancelAnimationFrame(rafId)
      snapOverviewRef.current = null
      measureRowsRef.current = null
      morphHandleRef.current?.cancel()
      morphHandleRef.current = null
      ro?.disconnect()
      gpu?.dispose()
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointermove', onPointerMove)
      crawlStage.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchEnd)
      window.removeEventListener('resize', resize)
    }
  }, [useGpu, transitionGate])

  return (
    <div className="fixed inset-0 w-full h-screen-safe overflow-hidden bg-[#020510] text-[#eef4fc]">
      {/* Responsive top bar (revealed once user enters Halo view) */}
      <header
        className={`fixed top-0 left-0 right-0 z-30 px-2.5 sm:px-6 pt-[max(0.625rem,env(safe-area-inset-top))] sm:pt-4 pointer-events-none halo-ui-layer ${
          entered ? 'halo-ui-visible' : 'halo-ui-hidden'
        }`}
      >
        <div className="max-w-5xl mx-auto grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:gap-2">
          <div className={`flex justify-start ${entered ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <button
              type="button"
              disabled={!gpuAvailable}
              onClick={() => setUseGpu((prev) => !prev)}
              aria-pressed={!useGpu}
              aria-label={
                !gpuAvailable
                  ? 'Running in 2D compatibility mode (WebGL unavailable)'
                  : useGpu
                  ? 'Switch to non-GPU 2D renderer'
                  : 'Switch to GPU WebGL renderer'
              }
              title={
                !gpuAvailable
                  ? 'WebGL unavailable — using 2D fallback'
                  : useGpu
                  ? 'Using GPU WebGL — click to preview 2D fallback'
                  : 'Using 2D fallback — click to return to GPU WebGL'
              }
              className={`hud-glass rounded-full px-2.5 sm:px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#7ec4f8] focus-visible:outline-offset-2 disabled:opacity-60 ${
                !useGpu ? 'text-white border-[#7ec4f8]/50' : 'text-[#c8daf0] hover:text-white'
              }`}
            >
              <Cpu className={`w-3.5 h-3.5 ${!useGpu ? 'text-[#7ec4f8]' : ''}`} aria-hidden="true" />
              <span className="font-mono-tech text-[10.5px] sm:text-xs">{useGpu ? 'GPU' : '2D'}</span>
            </button>
          </div>
          <div className={`flex justify-center ${entered ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <TopContactBar onEmailClick={() => setEmailModalOpen(true)} />
          </div>
          <div className={`flex justify-end items-center gap-1 sm:gap-2 ${entered ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <button
              type="button"
              onClick={toggleAudio}
              aria-pressed={audioEnabled}
              aria-label={audioEnabled ? 'Turn sound off' : 'Turn sound on'}
              title={audioEnabled ? 'Sound On' : 'Sound Off'}
              className={`hud-glass rounded-full px-2.5 sm:px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#7ec4f8] focus-visible:outline-offset-2 ${
                audioEnabled ? 'text-white border-[#7ec4f8]/50' : 'text-[#c8daf0] hover:text-white'
              }`}
            >
              {audioEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#7ec4f8]" aria-hidden="true" />
                  <span className="hidden sm:inline">Sound On</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Sound Off</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setAutoPilot((prev) => !prev)}
              aria-label={autoPilot ? 'Pause Auto-Pilot' : 'Start Auto-Pilot'}
              className={`hud-glass rounded-full px-2.5 sm:px-3.5 py-2 text-xs font-medium inline-flex items-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#7ec4f8] focus-visible:outline-offset-2 ${
                autoPilot ? 'text-white border-[#7ec4f8]/50' : 'text-[#c8daf0] hover:text-white'
              }`}
            >
              {autoPilot ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#7ec4f8]" aria-hidden="true" />
                  <span className="hidden sm:inline">Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Auto-Pilot</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main>
        <div className="fixed inset-0 w-screen h-screen-safe overflow-hidden">
          {/* Deep space + centered concave curved Halo ringworld canvas */}
          <canvas
            key={useGpu ? 'gpu' : '2d'}
            ref={starCanvasRef}
            className="fixed inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          />

          {/* Aligned curved-Halo portfolio rows */}
          <div
            ref={crawlStageRef}
            className={`crawl-stage halo-ui-layer ${
              entered ? 'halo-ui-visible' : 'halo-ui-hidden'
            }`}
            aria-label="Interactive curved Halo portfolio"
          >
            {rows.map((row, idx) => (
              <div
                key={row.id}
                ref={(el) => {
                  rowRefs.current[idx] = el
                }}
                className="halo-row"
              >
                {row.render()}
              </div>
            ))}
          </div>

          {/* Left side: Circular filling progress bar + SEPARATE speed pill */}
          <aside
            aria-label="Progress and speed"
            className={`fixed left-5 top-1/2 -translate-y-1/2 z-20 pointer-events-none hidden lg:flex flex-col items-center gap-3 halo-ui-layer ${
              entered ? 'halo-ui-visible' : 'halo-ui-hidden'
            }`}
          >
            {/* Circular filling progress gauge */}
            <div className="relative w-16 h-16 rounded-full overflow-hidden border border-[#9ec4f0]/30 bg-[#050e24]/80 shadow-[0_8px_28px_rgba(0,0,0,0.45)] flex items-center justify-center">
              <div
                ref={hudProgressFillRef}
                className="absolute inset-0 origin-bottom bg-gradient-to-t from-[#2b6ec2] via-[#5ba8ee] to-[#b4e0ff] will-change-transform"
                style={{ transform: 'scaleY(0)' }}
              />
              <span
                ref={hudProgressRef}
                className="relative z-10 font-mono-tech text-[11px] font-medium text-white tabular-nums drop-shadow-[0_1px_4px_rgba(2,8,22,0.9)]"
              >
                0%
              </span>
            </div>

            {/* Separate Speed indicator */}
            <div className="hud-glass rounded-xl px-3 py-1.5 text-center shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
              <div className="font-mono-tech text-[8px] tracking-[0.14em] text-[#9eb6d6] uppercase">
                Speed
              </div>
              <span
                ref={hudSpeedRef}
                className="font-mono-tech text-xs font-medium text-[#bae6fd] tabular-nums"
              >
                0.0×
              </span>
            </div>

            {/* Fighter-jet style artificial horizon angle indicator */}
            <div className="hud-glass rounded-2xl p-2 flex flex-col items-center gap-1 shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
              <svg
                viewBox="0 0 64 64"
                className="w-14 h-14 overflow-hidden rounded-full"
                aria-hidden="true"
              >
                <defs>
                  <clipPath id="hud-horizon-clip">
                    <circle cx="32" cy="32" r="28" />
                  </clipPath>
                </defs>
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  fill="rgba(5, 14, 36, 0.72)"
                  stroke="rgba(158, 197, 240, 0.35)"
                  strokeWidth="1"
                />
                {/* Moving pitch ladder & horizon line */}
                <g clipPath="url(#hud-horizon-clip)">
                  <g ref={hudHorizonRef}>
                    {/* Subtle ground half tint */}
                    <rect
                      x="-20"
                      y="32"
                      width="104"
                      height="64"
                      fill="rgba(59, 127, 209, 0.22)"
                    />
                    {/* Horizon line */}
                    <line
                      x1="-12"
                      y1="32"
                      x2="76"
                      y2="32"
                      stroke="rgba(186, 230, 253, 0.88)"
                      strokeWidth="1.2"
                    />
                    {/* Pitch ladder ticks (+10, -10) */}
                    <line
                      x1="20"
                      y1="22"
                      x2="44"
                      y2="22"
                      stroke="rgba(158, 197, 240, 0.55)"
                      strokeWidth="0.9"
                    />
                    <line
                      x1="24"
                      y1="14"
                      x2="40"
                      y2="14"
                      stroke="rgba(158, 197, 240, 0.35)"
                      strokeWidth="0.8"
                    />
                    <line
                      x1="20"
                      y1="42"
                      x2="44"
                      y2="42"
                      stroke="rgba(158, 197, 240, 0.55)"
                      strokeWidth="0.9"
                    />
                    <line
                      x1="24"
                      y1="50"
                      x2="40"
                      y2="50"
                      stroke="rgba(158, 197, 240, 0.35)"
                      strokeWidth="0.8"
                    />
                  </g>
                </g>
                {/* Fixed fighter-jet aircraft reticle */}
                <path
                  d="M16 32 H26 L29 35 L32 32 L35 35 L38 32 H48"
                  fill="none"
                  stroke="#eef4fc"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Top bank reference tick */}
                <path d="M32 4 V9" stroke="rgba(158, 197, 240, 0.7)" strokeWidth="1.1" />
              </svg>
              <span
                ref={hudAngleTextRef}
                className="font-mono-tech text-[10px] font-medium text-[#bae6fd] tabular-nums leading-none"
              >
                0°
              </span>
            </div>
          </aside>

          {/* Bottom sector indicator (only place sectors appear, scrollable on narrow phones) */}
          <footer
            className={`fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] sm:bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none max-w-[calc(100vw-20px)] halo-ui-layer ${
              entered ? 'halo-ui-visible' : 'halo-ui-hidden'
            }`}
          >
            <nav
              data-native-scroll="true"
              aria-label="Portfolio sectors"
              className={`hud-glass rounded-full p-1 flex items-center gap-0.5 sm:gap-1 shadow-[0_12px_36px_rgba(0,0,0,0.42)] overflow-x-auto touch-pan-x ${
                entered ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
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
                        ? 'px-2.5 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-medium bg-[#7ec4f8] text-[#051126] transition-colors whitespace-nowrap shrink-0'
                        : 'px-2.5 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs text-[#b7cce6] hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0'
                    }
                  >
                    {sec.navLabel}
                  </button>
                )
              })}
            </nav>
          </footer>
        </div>
      </main>

      {/* First-screen minimal sci-fi intro & contact card */}
      <IntroContactCard
        visible={!entered}
        onEnter={enterHalo}
        onEmailClick={() => setEmailModalOpen(true)}
      />

      <EmailModal open={emailModalOpen} onClose={() => setEmailModalOpen(false)} />
    </div>
  )
}
