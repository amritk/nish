// Written music (std/sound/music.ts, std/sound/instruments.ts) under an
// instruction count: a song of seven tracks in four layers is written and its
// instruments made, then it plays for a number of blocks of 128 samples while
// the section changes, a layer fades and a stinger plays. A change to how a
// pattern is read, a note is found or an instrument is made shows here as a
// count that moves. It prints a checksum of the samples.
//
// `sound-music time` prints instead what the song costs a frame, by itself and
// on top of 64 moving sounds, and how long each instrument takes to make. A
// frame lasts 20,833 nanoseconds, so 208 is one hundredth of the core.
// docs/BENCHMARKS.md keeps the figures.
import { drumKit, Instrument, Timbre } from "nish/sound/instruments"
import { SOUND_HEARD, SOUND_NOW, SOUND_RATE, SoundWorld } from "nish/sound/mixer"
import { Music, Song, SongError } from "nish/sound/music"
import { Noise } from "nish/sound/parts"

const n: i32 = 1500 // bench:n
const FRAMES: i32 = 128
/** The blocks a row plays before its clock starts, so that every voice sounds. */
const WARM_BLOCKS: i32 = 1500
/** Sixteen seconds: every bar of the song once. */
const TIMED_BLOCKS: i32 = 6000
/** The steps of the circle that the sounds go round, a power of two. */
const STEPS: i32 = 1024

/** The band: one instrument of every timbre. */
class Band {
  readonly bass: Instrument = new Instrument(Timbre.Bass, 28, 52, 1.0)
  readonly pluck: Instrument = new Instrument(Timbre.Pluck, 48, 72, 1.0)
  readonly pad: Instrument = new Instrument(Timbre.Pad, 48, 72, 2.0)
  readonly lead: Instrument = new Instrument(Timbre.Lead, 60, 84, 1.0)
  readonly keys: Instrument = new Instrument(Timbre.ElectricPiano, 48, 72, 1.0)
  readonly bells: Instrument = new Instrument(Timbre.Bells, 72, 96, 1.0)
  readonly kit: Instrument = drumKit()

  /** Make every sound. */
  render(world: SoundWorld): void {
    this.bass.renderAll(world)
    this.pluck.renderAll(world)
    this.pad.renderAll(world)
    this.lead.renderAll(world)
    this.keys.renderAll(world)
    this.bells.renderAll(world)
    this.kit.renderAll(world)
  }
}

/** Two sections of four bars at 120 beats a minute, with everything playing. */
const write = (band: Band): Result<Song, SongError> => {
  const song = new Song(120.0)
  song.swing(0.2, true)
  song.track("bass", band.bass, "calm", 0.8).orReturn()
  song.track("pad", band.pad, "calm", 0.3, -0.2).orReturn()
  song.track("keys", band.keys, "calm", 0.4, 0.3).orReturn()
  song.track("pluck", band.pluck, "busy", 0.4, -0.4).orReturn()
  song.track("drums", band.kit, "fight", 0.8).orReturn()
  song.track("lead", band.lead, "fight", 0.4, 0.1).orReturn()
  song.track("bells", band.bells, "busy", 0.2, 0.5).orReturn()
  song.stinger("win", band.bells, "top", "C5 E5 G5 C6+E6!").orReturn()

  song.section("road", 4).orReturn()
  song
    .part(
      "road",
      "bass",
      "A1! . A1 C2 . . E2 . | F1 . F1 . A1 . C2 .| G1 . . G1 . B1 . . | E1 . E2 . E1 . G#1 ."
    )
    .orReturn()
  song.part("road", "pad", "A3+C4+E4 | F3+A3+C4 | G3+B3+D4 | E3+G#3+B3").orReturn()
  song
    .part("road", "keys", ". A3+E4 . A3+C4 | . F3+C4 . A3+C4 | . G3+D4 . B3+D4 | . E3+B3 . G#3+D4")
    .orReturn()
  song.part("road", "drums", "k h h h s h k h k h k h s h o . | k h h? h s h k h k k h h s h s? s").orReturn()

  song.section("fight", 4).orReturn()
  song.part("fight", "bass", "A1 A1 A2 A1 A1 A1 G1 G1 | F1 F1 F2 F1 F1 F1 G1 G1").orReturn()
  song.part("fight", "pad", "A3+C4+E4 | F3+A3+C4").orReturn()
  song.part("fight", "pluck", "A3 C4 E4 A4 C5 A4 E4 C4 A3 C4 E4 A4 C5 A4 E4 C4").orReturn()
  song
    .part("fight", "drums", "k+x . h k s . h h k k h . s . k+o . | k . h k s . h h k k h l s t k+o .")
    .orReturn()
  song
    .part(
      "fight",
      "lead",
      "A4! . . C5 . B4 . A4 | . F4 . A4 . . G4 . | E5 . D5 . C5 . B4 . | A4 . . . - . . ."
    )
    .orReturn()
  song.part("fight", "bells", "E5 . . . | . . C6 .").orReturn()
  song.follow("road", "fight").orReturn()
  song.follow("fight", "road").orReturn()
  return Ok(song)
}

/** A world with the song, and as many sounds going round the listener as asked for. */
class Scene {
  private readonly world: SoundWorld
  readonly music: Music
  private readonly voices: i32[] = []
  private readonly sines: f64[] = []
  private readonly out: Float32Array = new Float32Array(FRAMES * 2)

  constructor(band: Band, song: Song, sounds: i32) {
    const world = new SoundWorld(60 * SOUND_RATE)
    this.world = world
    band.render(world)
    this.music = new Music(world, song)
    for (let i: i32 = 0; i < STEPS; i++) {
      this.sines.push(Math.sin((toF64(i) * 2.0 * Math.PI) / toF64(STEPS)) * 4.0)
    }
    const samples = new Array<f32>(SOUND_RATE)
    const hiss = new Noise(SOUND_RATE, 1)
    hiss.pink(samples)
    const wind = world.addLoop(samples, 0)
    for (let i: i32 = 0; i < sounds; i++) {
      this.voices.push(world.playAt(wind, this.circle(i, 0), 0.5, this.circle(i, STEPS / 4), 0.2, SOUND_NOW))
    }
  }

  /** Play one block. Every sound takes a step round its circle first. */
  play(turn: i32): void {
    const { world, music, voices, out } = this
    let i: i32 = 0
    for (const voice of voices) {
      world.moveTo(voice, this.circle(i, turn), 0.5, this.circle(i, turn + STEPS / 4))
      i++
    }
    music.update(FRAMES)
    world.mix(out, FRAMES)
  }

  /** The voices heard in the last block. */
  heard(): i32 {
    return this.world.heard()
  }

  /** A few of the block's samples, added up, so that none of the work is unused. */
  check(): f64 {
    const { out } = this
    let total: f64 = 0.0
    for (let i: i32 = 0; i < toI32(out.length) - 16; i += 17) {
      total += toF64(out[i])
    }
    return total
  }

  private circle(i: i32, turn: i32): f64 {
    return this.sines[(i * 97 + turn) & (STEPS - 1)]
  }
}

/** Print what a frame costs, with `sounds` going round and the song on or off. */
const timeScene = (name: string, sounds: i32, on: boolean): Result<f64, SongError> => {
  // An instrument belongs to the mixer it was made in, so each scene has its own.
  const band = new Band()
  const scene = new Scene(band, write(band).orReturn(), sounds)
  if (on) {
    scene.music.play("road")
  }
  let total: f64 = 0.0
  let heard: i32 = 0
  for (let turn: i32 = 0; turn < WARM_BLOCKS; turn++) {
    scene.play(turn)
  }
  const from: f64 = toF64(monotonicNanos())
  for (let turn: i32 = 0; turn < TIMED_BLOCKS; turn++) {
    scene.play(WARM_BLOCKS + turn)
    heard += scene.heard()
    total += scene.check()
  }
  const nanos: f64 = toF64(monotonicNanos()) - from
  console.log(
    `${name}, ${heard / TIMED_BLOCKS} heard on average: ${nanos / (toF64(TIMED_BLOCKS) * toF64(FRAMES))}`
  )
  return Ok(total)
}

/** Print how long an instrument takes to make, in milliseconds. */
const timeMaking = (name: string, instrument: Instrument): void => {
  const world = new SoundWorld(60 * SOUND_RATE)
  const from: f64 = toF64(monotonicNanos())
  instrument.renderAll(world)
  console.log(`making ${name}: ${(toF64(monotonicNanos()) - from) / 1000000.0} ms`)
}

const time = (): Result<f64, SongError> => {
  const band = new Band()
  timeMaking("the bass", band.bass)
  timeMaking("the plucked string", band.pluck)
  timeMaking("the pad", band.pad)
  timeMaking("the lead", band.lead)
  timeMaking("the electric piano", band.keys)
  timeMaking("the bells", band.bells)
  timeMaking("the drum kit", band.kit)
  const from: f64 = toF64(monotonicNanos())
  write(band).orReturn()
  console.log(`writing the song: ${(toF64(monotonicNanos()) - from) / 1000.0} us`)
  let total: f64 = timeScene("silence", 0, false).orReturn()
  total += timeScene("the song", 0, true).orReturn()
  total += timeScene(`${SOUND_HEARD} moving`, SOUND_HEARD, false).orReturn()
  total += timeScene(`${SOUND_HEARD} moving and the song`, SOUND_HEARD, true).orReturn()
  return Ok(total)
}

/** What is counted: the song made, a bar of each section, and a fade and a stinger every 200 blocks. */
const count = (): Result<f64, SongError> => {
  const band = new Band()
  const song = write(band).orReturn()
  const scene = new Scene(band, song, 0)
  const { music } = scene
  let total: f64 = 0.0
  music.play("road")
  for (let turn: i32 = 0; turn < n; turn++) {
    if (turn % 200 === 100) {
      music.fade("fight", turn % 400 === 100 ? 0.3 : 1.0, 1.0)
      music.sting("win")
    }
    if (turn === 100) {
      music.goTo("fight")
    }
    scene.play(turn)
    total += scene.check()
  }
  return Ok(total)
}

export const main = (): i32 => {
  const done = process.argv.length > 1 ? time() : count()
  if (done.isErr()) {
    console.log(done.error.message)
    return 1
  }
  console.log(`${toI64(done.value * 1000.0)}`)
  return 0
}
