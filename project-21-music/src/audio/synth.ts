export interface Note {
  at: number
  freq: number
  dur: number
  gain: number
  wave: OscillatorType
}

export interface Composed {
  notes: Note[]
  duration: number
}

function mulberry32(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const WAVES: OscillatorType[] = ['triangle', 'sine', 'square', 'sawtooth']

/** Minor-pentatonic semitone offsets relative to the root. */
const SCALE = [0, 3, 5, 7, 10]

function semitoneToFreq(semitone: number): number {
  return 440 * Math.pow(2, (semitone - 9) / 12)
}

/** Deterministic composition from a seed: melody over a minor-pentatonic scale with a per-bar bass. */
export function composeTrack(seed: number): Composed {
  const rand = mulberry32(seed)
  const bpm = 96 + Math.floor(rand() * 48)
  const bars = 8 + Math.floor(rand() * 4)
  const stepDur = 60 / bpm / 2
  const root = 24 + Math.floor(rand() * 6)
  const wave = WAVES[Math.floor(rand() * WAVES.length)]
  const noteGain = 0.06 + rand() * 0.08

  const notes: Note[] = []

  for (let bar = 0; bar < bars; bar++) {
    const barAt = bar * 8 * stepDur
    const bass = semitoneToFreq(root - 12)
    notes.push({ at: barAt, freq: bass, dur: stepDur * 3.5, gain: noteGain * 1.4, wave: 'sine' })

    for (let step = 0; step < 8; step++) {
      if (rand() < 0.22) continue
      const degree = Math.floor(rand() * SCALE.length)
      const octave = Math.floor(rand() * 2)
      const semitone = root + SCALE[degree] + octave * 12
      const at = barAt + step * stepDur
      notes.push({
        at,
        freq: semitoneToFreq(semitone),
        dur: stepDur * (0.82 + rand() * 0.3),
        gain: noteGain * (0.6 + rand() * 0.8),
        wave,
      })
    }
  }

  notes.sort((a, b) => a.at - b.at)
  return { notes, duration: bars * 8 * stepDur + 0.8 }
}
