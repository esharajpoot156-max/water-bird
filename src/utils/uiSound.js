// Shared Web Audio API sound utility for Water Bird (zero external files, ultra-lightweight)
let audioCtx = null
let soundEnabled = true
let lastBtnSoundAt = 0

export function isSoundEnabled() {
  return soundEnabled
}

export function setSoundEnabled(next) {
  soundEnabled = Boolean(next)
}

export function unlockUiAudio() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    if (!audioCtx) {
      audioCtx = new AudioCtx()
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {})
    }
    return audioCtx
  } catch {
    return null
  }
}

// Soft crystalline water-drop "plip" chime for each rolling partner logo
export function playWaterTick() {
  if (!soundEnabled) return
  try {
    const ctx = audioCtx
    if (!ctx || ctx.state !== 'running') return
    const now = ctx.currentTime

    // Main rising droplet sine tone
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(520, now)
    osc.frequency.exponentialRampToValueAtTime(1080, now + 0.048)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(0.055, now + 0.005)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.072)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.08)

    // Delicate soft harmonic overtone shimmer
    const overtone = ctx.createOscillator()
    const overGain = ctx.createGain()
    overtone.type = 'sine'
    overtone.frequency.setValueAtTime(1560, now)
    overtone.frequency.exponentialRampToValueAtTime(1320, now + 0.045)

    overGain.gain.setValueAtTime(0.0001, now)
    overGain.gain.linearRampToValueAtTime(0.014, now + 0.004)
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05)

    overtone.connect(overGain)
    overGain.connect(ctx.destination)
    overtone.start(now)
    overtone.stop(now + 0.055)
  } catch {
    // ignore Web Audio restrictions
  }
}

// Clean minimal glass UI pop for button clicks across the whole site
export function playButtonPop() {
  if (!soundEnabled) return
  const nowMs = performance.now()
  if (nowMs - lastBtnSoundAt < 85) return
  lastBtnSoundAt = nowMs

  try {
    const ctx = unlockUiAudio()
    if (!ctx || ctx.state !== 'running') return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(1120, now)
    osc.frequency.exponentialRampToValueAtTime(590, now + 0.032)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(0.052, now + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.048)
  } catch {
    // ignore Web Audio restrictions
  }
}