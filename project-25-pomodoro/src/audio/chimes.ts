/** Web Audio chimes for phase transitions. */
let ctx: AudioContext | null = null

function context(): AudioContext | null {
  try {
    if (!ctx) ctx = new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function beep(audio: AudioContext, freq: number, when: number, duration = 0.18) {
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0.0001, when)
  gain.gain.exponentialRampToValueAtTime(0.18, when + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration)
  osc.connect(gain)
  gain.connect(audio.destination)
  osc.start(when)
  osc.stop(when + duration + 0.05)
}

/** Work ends: bright double-beep. Break ends: lower double-beep. */
export function playChime(phase: 'work' | 'break') {
  const audio = context()
  if (!audio) return
  const now = audio.currentTime
  if (phase === 'work') {
    beep(audio, 660, now)
    beep(audio, 880, now + 0.22)
  } else {
    beep(audio, 440, now)
    beep(audio, 550, now + 0.25)
  }
}
