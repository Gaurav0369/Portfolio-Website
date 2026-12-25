'use client'

/**
 * Original, copyright-free cinematic sci-fi ambient theme synthesized in real time
 * via the Web Audio API (zero external audio files, zero network/console errors).
 *
 * Designed to evoke expansive space-exploration title themes:
 *  - Lush sweeping minor-9th / suspended analog pad swells
 *  - Warm pulsing low-pass arpeggio bed for gentle forward motion
 *  - Deep breathing sub-bass foundation
 *  - Delicate crystalline high-register melodic motifs
 *  - Shimmering cold-starlight air bed + wide stereo ping-pong delay & hall reverb
 *
 * Note: To play your own local licensed audio file instead, drop it at
 * `public/audio/theme.mp3` and set `CUSTOM_THEME_URL = '/audio/theme.mp3'`.
 */

const CUSTOM_THEME_URL: string | null = null

export interface AmbientSpaceAudio {
  start: () => Promise<void>
  stop: () => void
  isPlaying: () => boolean
  dispose: () => void
}

function midiToHz(midi: number) {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

// Expansive cinematic sci-fi progression (Am9 -> Fmaj7#11 -> Dm9 -> Em7sus4)
// Hopeful yet vast, melancholic, and weightless.
const THEME_BARS: {
  root: number
  pad: number[]
  arp: number[]
  lead: { midi: number; beat: number; len: number; vel: number }[]
}[] = [
  {
    root: 33, // A1
    pad: [45, 52, 59, 60, 64, 71], // A2 E3 B3 C4 E4 B4
    arp: [57, 64, 67, 71, 64, 60, 64, 67],
    lead: [
      { midi: 76, beat: 0.5, len: 3.8, vel: 0.11 }, // E5
      { midi: 74, beat: 4.5, len: 2.2, vel: 0.085 }, // D5
      { midi: 72, beat: 6.2, len: 3.2, vel: 0.095 }, // C5
    ],
  },
  {
    root: 29, // F1
    pad: [41, 48, 55, 57, 64, 69], // F2 C3 G3 A3 E4 A4
    arp: [53, 60, 64, 67, 60, 57, 60, 64],
    lead: [
      { midi: 71, beat: 0.6, len: 3.4, vel: 0.105 }, // B4
      { midi: 72, beat: 4.0, len: 2.4, vel: 0.09 }, // C5
      { midi: 76, beat: 6.0, len: 3.4, vel: 0.11 }, // E5
    ],
  },
  {
    root: 38, // D2
    pad: [50, 57, 60, 64, 65, 72], // D3 A3 C4 E4 F4 C5
    arp: [50, 57, 62, 65, 64, 60, 57, 62],
    lead: [
      { midi: 79, beat: 0.8, len: 3.6, vel: 0.1 }, // G5
      { midi: 76, beat: 4.4, len: 2.2, vel: 0.085 }, // E5
      { midi: 74, beat: 6.3, len: 3.2, vel: 0.095 }, // D5
    ],
  },
  {
    root: 40, // E2
    pad: [40, 47, 52, 57, 62, 67], // E2 B2 E3 A3 D4 G4
    arp: [52, 59, 62, 67, 64, 59, 57, 62],
    lead: [
      { midi: 74, beat: 0.5, len: 3.2, vel: 0.095 }, // D5
      { midi: 71, beat: 3.8, len: 2.8, vel: 0.09 }, // B4
      { midi: 69, beat: 6.4, len: 3.0, vel: 0.085 }, // A4
    ],
  },
]

const BAR_DURATION_SEC = 8.4
const BAR_OVERLAP_SEC = 3.2
const ARP_STEP_SEC = BAR_DURATION_SEC / 16
const MASTER_VOLUME = 0.44

function buildHallImpulse(ctx: AudioContext, durationSec = 5.2, decay = 2.65) {
  const rate = ctx.sampleRate
  const length = Math.floor(rate * durationSec)
  const impulse = ctx.createBuffer(2, length, rate)
  const preDelaySamples = Math.floor(rate * 0.036)

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch)
    let lp = 0
    for (let i = preDelaySamples; i < length; i++) {
      const t = (i - preDelaySamples) / Math.max(1, length - preDelaySamples)
      const env = Math.pow(1 - t, decay) * Math.min(1, (i - preDelaySamples) / (rate * 0.055))
      const white = Math.random() * 2 - 1
      lp = lp * 0.64 + white * 0.36
      data[i] = lp * env * 0.52
    }
  }
  return impulse
}

function buildAirNoiseBuffer(ctx: AudioContext) {
  const length = ctx.sampleRate * 4
  const buf = ctx.createBuffer(2, length, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    for (let i = 0; i < length; i++) {
      d[i] = Math.random() * 2 - 1
    }
  }
  return buf
}

export function createAmbientSpaceAudio(): AmbientSpaceAudio {
  if (CUSTOM_THEME_URL) {
    let audioEl: HTMLAudioElement | null = null
    let playing = false
    let fadeTimer: number | null = null

    const clearFade = () => {
      if (fadeTimer !== null) {
        window.clearInterval(fadeTimer)
        fadeTimer = null
      }
    }

    return {
      async start() {
        if (!audioEl) {
          audioEl = new Audio(CUSTOM_THEME_URL!)
          audioEl.loop = true
          audioEl.volume = 0
          audioEl.preload = 'auto'
        }
        clearFade()
        await audioEl.play()
        playing = true
        fadeTimer = window.setInterval(() => {
          if (!audioEl) return clearFade()
          const next = Math.min(0.45, audioEl.volume + 0.03)
          audioEl.volume = next
          if (next >= 0.45) clearFade()
        }, 60)
      },
      stop() {
        playing = false
        clearFade()
        if (!audioEl) return
        fadeTimer = window.setInterval(() => {
          if (!audioEl) return clearFade()
          const next = Math.max(0, audioEl.volume - 0.04)
          audioEl.volume = next
          if (next <= 0.005) {
            audioEl.pause()
            clearFade()
          }
        }, 40)
      },
      isPlaying() {
        return playing
      },
      dispose() {
        clearFade()
        if (audioEl) {
          audioEl.pause()
          audioEl.src = ''
          audioEl = null
        }
        playing = false
      },
    }
  }

  let ctx: AudioContext | null = null
  let masterGain: GainNode | null = null
  let dryBus: GainNode | null = null
  let fxSend: GainNode | null = null
  let airGain: GainNode | null = null
  let playing = false
  let barIdx = 0
  let barTimer: number | null = null
  let noteTimers: number[] = []
  const activeNodes = new Set<AudioScheduledSourceNode>()

  const registerSource = (src: AudioScheduledSourceNode) => {
    activeNodes.add(src)
    src.onended = () => {
      activeNodes.delete(src)
    }
  }

  const ensureGraph = () => {
    if (ctx) return ctx
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    ctx = new AudioCtx()

    // Gentle mastering chain (soft glue compressor + master fade gain)
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -16
    comp.knee.value = 18
    comp.ratio.value = 2.8
    comp.attack.value = 0.06
    comp.release.value = 0.35

    masterGain = ctx.createGain()
    masterGain.gain.value = 0.0001
    comp.connect(masterGain)
    masterGain.connect(ctx.destination)

    dryBus = ctx.createGain()
    dryBus.gain.value = 0.72
    dryBus.connect(comp)

    // Wide cinematic reverb + stereo ping-pong delay FX bus
    fxSend = ctx.createGain()
    fxSend.gain.value = 1

    const convolver = ctx.createConvolver()
    convolver.buffer = buildHallImpulse(ctx)
    const reverbGain = ctx.createGain()
    reverbGain.gain.value = 0.62
    fxSend.connect(convolver)
    convolver.connect(reverbGain)
    reverbGain.connect(comp)

    const delayL = ctx.createDelay(1.5)
    delayL.delayTime.value = ARP_STEP_SEC * 3
    const delayR = ctx.createDelay(1.5)
    delayR.delayTime.value = ARP_STEP_SEC * 4
    const delayLp = ctx.createBiquadFilter()
    delayLp.type = 'lowpass'
    delayLp.frequency.value = 1900
    const fbL = ctx.createGain()
    fbL.gain.value = 0.32
    const fbR = ctx.createGain()
    fbR.gain.value = 0.28
    const delayMix = ctx.createGain()
    delayMix.gain.value = 0.32

    fxSend.connect(delayLp)
    delayLp.connect(delayL)
    delayL.connect(fbL)
    fbL.connect(delayR)
    delayR.connect(fbR)
    fbR.connect(delayL)

    if (ctx.createStereoPanner) {
      const panL = ctx.createStereoPanner()
      const panR = ctx.createStereoPanner()
      panL.pan.value = -0.62
      panR.pan.value = 0.62
      delayL.connect(panL)
      panL.connect(delayMix)
      delayR.connect(panR)
      panR.connect(delayMix)
    } else {
      delayL.connect(delayMix)
      delayR.connect(delayMix)
    }
    delayMix.connect(convolver)
    delayMix.connect(comp)

    // Subtle deep-space shimmer air bed (band-passed stereo pink-ish whisper)
    const airSrc = ctx.createBufferSource()
    airSrc.buffer = buildAirNoiseBuffer(ctx)
    airSrc.loop = true
    const airBp = ctx.createBiquadFilter()
    airBp.type = 'bandpass'
    airBp.frequency.value = 1150
    airBp.Q.value = 0.65
    airGain = ctx.createGain()
    airGain.gain.value = 0.012
    airSrc.connect(airBp)
    airBp.connect(airGain)
    airGain.connect(convolver)
    airSrc.start()
    registerSource(airSrc)

    return ctx
  }

  // Pulsing muted analog arpeggio pluck (signature sci-fi motion beneath pads)
  const triggerArpPluck = (midi: number, delaySec: number, accent: number) => {
    const id = window.setTimeout(() => {
      if (!playing || !ctx || !dryBus || !fxSend) return
      const now = ctx.currentTime
      const hz = midiToHz(midi)

      const osc1 = ctx.createOscillator()
      osc1.type = 'sawtooth'
      osc1.frequency.setValueAtTime(hz, now)

      const osc2 = ctx.createOscillator()
      osc2.type = 'triangle'
      osc2.frequency.setValueAtTime(hz * 0.5, now)

      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.Q.value = 2.4
      lp.frequency.setValueAtTime(280 + accent * 900, now)
      lp.frequency.exponentialRampToValueAtTime(220, now + 0.52)

      const env = ctx.createGain()
      env.gain.setValueAtTime(0.0001, now)
      env.gain.linearRampToValueAtTime(0.036 + accent * 0.022, now + 0.018)
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.62)

      osc1.connect(lp)
      osc2.connect(lp)
      lp.connect(env)

      const dryTap = ctx.createGain()
      dryTap.gain.value = 0.48
      env.connect(dryTap)
      dryTap.connect(dryBus)

      const wetTap = ctx.createGain()
      wetTap.gain.value = 0.72
      env.connect(wetTap)
      wetTap.connect(fxSend)

      osc1.start(now)
      osc2.start(now)
      osc1.stop(now + 0.66)
      osc2.stop(now + 0.66)
      registerSource(osc1)
      registerSource(osc2)
    }, delaySec * 1000)
    noteTimers.push(id)
  }

  // Sweeping starlight lead motif (soft expressive brassy-bell hybrid)
  const triggerLeadNote = (midi: number, delaySec: number, lenSec: number, vel: number) => {
    const id = window.setTimeout(() => {
      if (!playing || !ctx || !dryBus || !fxSend) return
      const now = ctx.currentTime
      const hz = midiToHz(midi)

      const oscMain = ctx.createOscillator()
      oscMain.type = 'triangle'
      oscMain.frequency.setValueAtTime(hz, now)

      const oscOct = ctx.createOscillator()
      oscOct.type = 'sine'
      oscOct.frequency.setValueAtTime(hz * 2, now)
      const octGain = ctx.createGain()
      octGain.gain.setValueAtTime(0.18, now)
      octGain.gain.exponentialRampToValueAtTime(0.001, now + lenSec * 0.6)

      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.setValueAtTime(2200, now)
      lp.frequency.exponentialRampToValueAtTime(720, now + lenSec)

      const env = ctx.createGain()
      env.gain.setValueAtTime(0.0001, now)
      env.gain.linearRampToValueAtTime(vel, now + 0.24)
      env.gain.exponentialRampToValueAtTime(0.0001, now + lenSec)

      oscMain.connect(lp)
      oscOct.connect(octGain)
      octGain.connect(lp)
      lp.connect(env)

      const dryTap = ctx.createGain()
      dryTap.gain.value = 0.28
      env.connect(dryTap)
      dryTap.connect(dryBus)
      env.connect(fxSend)

      oscMain.start(now)
      oscOct.start(now)
      oscMain.stop(now + lenSec + 0.15)
      oscOct.stop(now + lenSec + 0.15)
      registerSource(oscMain)
      registerSource(oscOct)
    }, delaySec * 1000)
    noteTimers.push(id)
  }

  const playBar = () => {
    if (!playing || !ctx || !dryBus || !fxSend) return
    const bar = THEME_BARS[barIdx % THEME_BARS.length]
    barIdx += 1

    const now = ctx.currentTime
    const totalDur = BAR_DURATION_SEC + BAR_OVERLAP_SEC

    // Sweeping cinematic low-pass filter opening across the full bar
    const padFilter = ctx.createBiquadFilter()
    padFilter.type = 'lowpass'
    padFilter.Q.value = 0.9
    padFilter.frequency.setValueAtTime(220, now)
    padFilter.frequency.exponentialRampToValueAtTime(1020, now + BAR_DURATION_SEC * 0.52)
    padFilter.frequency.exponentialRampToValueAtTime(280, now + totalDur)

    const padGain = ctx.createGain()
    padGain.gain.setValueAtTime(0.0001, now)
    padGain.gain.linearRampToValueAtTime(0.145, now + 2.4)
    padGain.gain.setValueAtTime(0.14, now + BAR_DURATION_SEC - 0.5)
    padGain.gain.linearRampToValueAtTime(0.0001, now + totalDur)

    padFilter.connect(padGain)
    padGain.connect(dryBus)
    const wetTap = ctx.createGain()
    wetTap.gain.value = 0.7
    padGain.connect(wetTap)
    wetTap.connect(fxSend)

    bar.pad.forEach((midi, idx) => {
      const hz = midiToHz(midi)
      const oscA = ctx!.createOscillator()
      oscA.type = idx < 3 ? 'sawtooth' : 'triangle'
      oscA.frequency.setValueAtTime(hz, now)
      oscA.detune.setValueAtTime(-6.5 + idx * 0.9, now)

      const oscB = ctx!.createOscillator()
      oscB.type = 'sawtooth'
      oscB.frequency.setValueAtTime(hz, now)
      oscB.detune.setValueAtTime(6.5 - idx * 0.7, now)

      const vGain = ctx!.createGain()
      vGain.gain.value = idx === 0 ? 0.34 : 0.2

      oscA.connect(vGain)
      oscB.connect(vGain)
      vGain.connect(padFilter)

      oscA.start(now)
      oscB.start(now)
      oscA.stop(now + totalDur + 0.15)
      oscB.stop(now + totalDur + 0.15)
      registerSource(oscA)
      registerSource(oscB)
    })

    // Breathing deep sub-bass pulse
    const subOsc = ctx.createOscillator()
    subOsc.type = 'sine'
    subOsc.frequency.setValueAtTime(midiToHz(bar.root), now)
    const subGain = ctx.createGain()
    subGain.gain.setValueAtTime(0.0001, now)
    subGain.gain.linearRampToValueAtTime(0.22, now + 1.8)
    subGain.gain.linearRampToValueAtTime(0.14, now + BAR_DURATION_SEC * 0.55)
    subGain.gain.linearRampToValueAtTime(0.2, now + BAR_DURATION_SEC * 0.85)
    subGain.gain.linearRampToValueAtTime(0.0001, now + totalDur)
    subOsc.connect(subGain)
    subGain.connect(dryBus)
    subOsc.start(now)
    subOsc.stop(now + totalDur + 0.15)
    registerSource(subOsc)

    // Schedule 16 pulsing synth arpeggio steps across the bar
    for (let step = 0; step < 16; step++) {
      const midi = bar.arp[step % bar.arp.length]
      const accent = step % 4 === 0 ? 1.0 : step % 2 === 0 ? 0.55 : 0.25
      triggerArpPluck(midi, step * ARP_STEP_SEC, accent)
    }

    // Schedule sweeping starlight lead phrases
    bar.lead.forEach((n) => {
      triggerLeadNote(n.midi, n.beat, n.len, n.vel)
    })

    barTimer = window.setTimeout(playBar, BAR_DURATION_SEC * 1000)
  }

  const clearTimers = () => {
    if (barTimer !== null) {
      window.clearTimeout(barTimer)
      barTimer = null
    }
    noteTimers.forEach((id) => window.clearTimeout(id))
    noteTimers = []
  }

  return {
    async start() {
      const audioCtx = ensureGraph()
      if (!audioCtx || !masterGain) return
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume()
      }
      if (playing) return
      playing = true
      const now = audioCtx.currentTime
      masterGain.gain.cancelScheduledValues(now)
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now)
      masterGain.gain.exponentialRampToValueAtTime(MASTER_VOLUME, now + 1.4)
      playBar()
    },
    stop() {
      if (!playing) return
      playing = false
      clearTimers()
      if (!ctx || !masterGain) return
      const now = ctx.currentTime
      masterGain.gain.cancelScheduledValues(now)
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now)
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5)
      const currentCtx = ctx
      window.setTimeout(() => {
        if (!playing && currentCtx.state === 'running') {
          currentCtx.suspend().catch(() => {})
        }
      }, 600)
    },
    isPlaying() {
      return playing
    },
    dispose() {
      playing = false
      clearTimers()
      activeNodes.forEach((node) => {
        try {
          node.stop()
        } catch {
          // Ignore already-stopped nodes
        }
      })
      activeNodes.clear()
      if (ctx) {
        ctx.close().catch(() => {})
        ctx = null
      }
      masterGain = null
      dryBus = null
      fxSend = null
      airGain = null
    },
  }
}
