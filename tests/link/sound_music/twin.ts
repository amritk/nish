// A song next to the same notes started by hand: two worlds that must sound the
// same, sample by sample.
import { Drum, drumKit, drumNote, Instrument } from "nish/sound/instruments"
import { SoundWorld } from "nish/sound/mixer"
import { Music, Song } from "nish/sound/music"
import { sampleAt } from "../sound_measure"

/** The level of a note with no mark. */
export const USUAL: f64 = 0.75
/** The most that rounding makes two sums of one set of notes differ by. */
const ROUNDING: f64 = 0.00001

/** The lengths of the frames of a game that never runs evenly. */
const nextSize = (size: i32): i32 => {
  switch (size) {
    case 800:
      return 801
    case 801:
      return 367
    case 367:
      return 1600
    case 1600:
      return 128
    case 128:
      return 2933
    default:
      return 800
  }
}

/** The frame of step `k` of a beat's 48, worked out in whole numbers from a whole tempo. */
export const frameOf = (k: f64, tempo: f64): f64 => {
  const over: f64 = 2.0 * tempo * 48.0
  return Math.floor((5760000.0 * k + tempo * 48.0) / over)
}

class Due {
  readonly at: f64
  readonly level: f64
  readonly note: i32
  readonly pan: f64

  constructor(at: f64, note: i32, level: f64, pan: f64) {
    this.at = at
    this.note = note
    this.level = level
    this.pan = pan
  }
}

/** `music` in `world`, and the notes it should play in `other`. */
export class Twin {
  readonly music: Music
  readonly world: SoundWorld
  private readonly other: SoundWorld
  private readonly played: Instrument
  private readonly due: Due[] = []
  private next: i32 = 0
  private size: i32 = 800
  private readonly a: f32[] = new Array<f32>(8192)
  private readonly b: f32[] = new Array<f32>(8192)
  /** The largest difference there has been. */
  far: f64 = 0.0
  /** The loudest sample there has been. */
  peak: f64 = 0.0

  constructor(world: SoundWorld, song: Song) {
    this.world = world
    this.music = new Music(world, song)
    this.other = new SoundWorld(480000)
    this.played = drumKit()
    this.played.renderAll(this.other)
  }

  /** Expect a drum on a frame. Give them in order. */
  expect(at: f64, drum: Drum, level: f64, pan: f64 = 0.0): void {
    this.due.push(new Due(at, drumNote(drum), level, pan))
  }

  /** Mix both worlds up to the frame `to`, in frames of a game or less. */
  run(to: f64, updated: boolean = true): void {
    while (this.world.now() < to) {
      this.size = nextSize(this.size)
      const left = toI32(to - this.world.now())
      this.step(left < this.size ? left : this.size, updated)
    }
  }

  /** Mix both worlds by one frame of the game, of at most 4,096 samples. */
  step(frames: i32, updated: boolean = true): void {
    const { other, due, played } = this
    if (updated) {
      this.music.update(frames)
    }
    let i = this.next
    while (i >= 0 && i < toI32(due.length) && due[i].at < other.now() + toF64(frames)) {
      const one = due[i]
      other.playNote(played.soundOf(one.note), 0, one.at, 1.0, one.level, one.pan)
      i++
    }
    this.next = i
    this.world.mix(this.a, frames)
    other.mix(this.b, frames)
    for (let k: i32 = 0; k < 8192 && k / 2 < frames; k++) {
      this.far = Math.max(this.far, Math.abs(sampleAt(this.a, k) - sampleAt(this.b, k)))
      this.peak = Math.max(this.peak, Math.abs(sampleAt(this.a, k)))
    }
  }

  /** Whether something played, and it was what was expected, all of it. */
  same(): boolean {
    return this.far <= ROUNDING && this.peak > 0.05 && this.next === toI32(this.due.length)
  }
}
