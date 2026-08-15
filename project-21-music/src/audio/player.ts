import { composeTrack } from './synth'
import type { Note } from './synth'
import type { Track } from '../types'

/** Browser-only Web Audio player that synthesizes a track from its seed. */
export class SynthPlayer {
  private ctx: AudioContext | null = null
  private gainNode: GainNode | null = null
  private sources: AudioScheduledSourceNode[] = []
  private current: Track | null = null
  private sourceStartAt = 0
  private ctxStartAt = 0
  private endTimer: number | null = null
  private duration = 0
  private volumeValue = 0.8

  onEnded: (() => void) | null = null

  get isPlaying(): boolean {
    return (
      this.endTimer !== null &&
      this.current !== null &&
      this.ctx !== null &&
      this.ctx.state === 'running'
    )
  }

  get position(): number {
    if (this.current === null) return 0
    if (this.isPlaying && this.ctx !== null) {
      return Math.min(this.duration, this.sourceStartAt + (this.ctx.currentTime - this.ctxStartAt))
    }
    return Math.min(this.duration, this.sourceStartAt)
  }

  private ensureContext(): void {
    if (this.ctx !== null) return
    this.ctx = new AudioContext()
    this.gainNode = this.ctx.createGain()
    this.gainNode.gain.value = this.volumeValue
    this.gainNode.connect(this.ctx.destination)
  }

  private clearSources(): void {
    for (const source of this.sources) {
      try {
        source.stop()
      } catch {
        // already stopped
      }
      try {
        source.disconnect()
      } catch {
        // not connected
      }
    }
    this.sources = []
    if (this.endTimer !== null) {
      window.clearTimeout(this.endTimer)
      this.endTimer = null
    }
  }

  private scheduleNote(note: Note, at: number): void {
    if (this.ctx === null || this.gainNode === null) return
    const osc = this.ctx.createOscillator()
    osc.type = note.wave
    osc.frequency.value = note.freq
    const envelope = this.ctx.createGain()
    envelope.gain.setValueAtTime(0.0001, at)
    envelope.gain.exponentialRampToValueAtTime(note.gain, at + 0.02)
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + note.dur)
    osc.connect(envelope)
    envelope.connect(this.gainNode)
    osc.start(at)
    osc.stop(at + note.dur + 0.05)
    this.sources.push(osc)
  }

  play(track: Track, from = 0): void {
    this.clearSources()
    this.ensureContext()
    if (this.ctx === null) return
    void this.ctx.resume()
    this.current = track
    this.duration = track.duration
    const { notes } = composeTrack(track.seed)
    const now = this.ctx.currentTime
    const fromClamped = Math.max(0, Math.min(from, track.duration - 0.05))
    this.sourceStartAt = fromClamped
    this.ctxStartAt = now
    for (const note of notes) {
      if (note.at + note.dur <= fromClamped) continue
      this.scheduleNote(note, now + (note.at - fromClamped))
    }
    const remainingMs = Math.max(0, (track.duration - fromClamped) * 1000)
    this.endTimer = window.setTimeout(() => {
      this.clearSources()
      this.current = null
      this.onEnded?.()
    }, remainingMs)
  }

  pause(): void {
    if (this.current === null) return
    this.sourceStartAt = this.position
    this.clearSources()
  }

  seek(to: number): void {
    if (this.current === null) return
    const target = Math.max(0, Math.min(to, this.duration))
    if (this.isPlaying) {
      this.play(this.current, target)
    } else {
      this.sourceStartAt = target
    }
  }

  setVolume(value: number): void {
    this.volumeValue = value
    if (this.ctx !== null && this.gainNode !== null) {
      this.gainNode.gain.setTargetAtTime(value, this.ctx.currentTime, 0.02)
    }
  }

  destroy(): void {
    this.clearSources()
    this.onEnded = null
    void this.ctx?.close().catch(() => {})
    this.ctx = null
    this.gainNode = null
    this.current = null
  }
}
