// The full mix of a game under an instruction count: 64 sounds that go round
// the listener in a hall, off the ground and five walls (std/sound/room.ts),
// while a song of seven tracks plays (std/sound/music.ts). bench/sound-room.ts
// and bench/sound-music.ts count each half with the other left out; this is
// both at once, in blocks of 128 samples, which is what the budget of
// docs/BENCHMARKS.md is on. It prints a checksum of the samples.
//
// `sound-full <blocks>` plays that many blocks instead of the counted number,
// so that bench/sound-wasm.mjs can take the cost of one block from the
// difference of two runs. `sound-full time` prints what a frame costs in
// nanoseconds, by what plays. A frame lasts 20,833 nanoseconds, so 208 is one
// hundredth of the core.
import { drumKit, Instrument, Timbre } from "nish/sound/instruments"
import { SOUND_HEARD, SOUND_NOW, SOUND_RATE, SoundWorld } from "nish/sound/mixer"
import { Music, Song, SongError } from "nish/sound/music"
import { Noise } from "nish/sound/parts"
import { ROOM_WALLS, Room } from "nish/sound/room"

const n: i32 = 1500 // bench:n
const FRAMES: i32 = 128
/** The blocks a row plays before its clock starts, so that every voice sounds and the reverb is full. */
const WARM_BLOCKS: i32 = 1500
/** Sixteen seconds: every bar of the song once. */
const TIMED_BLOCKS: i32 = 6000
/** The steps of the circles that the sounds go round, a power of two. */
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

/** A second of noise, that never repeats itself inside the second. */
const noise = (seed: i32): f32[] => {
  const samples = new Array<f32>(SOUND_RATE)
  const hiss = new Noise(SOUND_RATE, seed)
  hiss.pink(samples)
  return samples
}

/** A hall with the song, as many sounds going round the listener as asked for, and the block it is mixed into. */
class Scene {
  private readonly world: SoundWorld
  readonly music: Music
  private readonly voices: i32[] = []
  private readonly sines: f64[] = []
  private readonly out: Float32Array = new Float32Array(FRAMES * 2)

  /** The sounds go round 2 to 10 metres off, and the walls stand 12 metres off. */
  constructor(band: Band, song: Song, sounds: i32) {
    const world = new SoundWorld(60 * SOUND_RATE)
    this.world = world
    band.render(world)
    this.music = new Music(world, song)
    for (let i: i32 = 0; i < STEPS; i++) {
      // Kept as an f32, because two libms can differ in the last bit of a sine.
      // Sounds on one circle are equally loud but for that bit, so it would
      // choose which of them gives way to a note, and the samples with it.
      this.sines.push(toF64(toF32(Math.sin((toF64(i) * 2.0 * Math.PI) / toF64(STEPS)))))
    }
    const first = world.addLoop(noise(1), 0)
    const second = world.addLoop(noise(2), 0)
    world.setRoom(Room.Hall, 0.0)
    world.setGround(-1.7)
    for (let i: i32 = 0; i < ROOM_WALLS; i++) {
      // A fifth of a circle from one to the next.
      const nx = this.sines[(i * 205) & (STEPS - 1)]
      const nz = this.sines[(i * 205 + STEPS / 4) & (STEPS - 1)]
      world.setWall(i, nx * -12.0, 0.0, nz * -12.0, nx, 0.0, nz)
    }
    for (let i: i32 = 0; i < sounds; i++) {
      this.voices.push(
        world.playAt(i % 2 === 0 ? first : second, this.right(i, 0), 0.5, this.back(i, 0), 0.2, SOUND_NOW)
      )
    }
  }

  /** Play one block, after every sound has taken a step round its circle. */
  play(turn: i32): void {
    const { world, music, voices, out } = this
    let i: i32 = 0
    for (const voice of voices) {
      world.moveTo(voice, this.right(i, turn), 0.5, this.back(i, turn))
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

  private right(i: i32, turn: i32): f64 {
    return this.sines[(i * 97 + turn) & (STEPS - 1)] * (2.0 + toF64(i % 9))
  }

  private back(i: i32, turn: i32): f64 {
    return this.sines[(i * 97 + turn + STEPS / 4) & (STEPS - 1)] * (2.0 + toF64(i % 9))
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

const time = (): Result<f64, SongError> => {
  let total: f64 = timeScene("a hall and five walls, the song", 0, true).orReturn()
  total += timeScene(`a hall and five walls, ${SOUND_HEARD} moving`, SOUND_HEARD, false).orReturn()
  total += timeScene(
    `a hall and five walls, ${SOUND_HEARD} moving and the song`,
    SOUND_HEARD,
    true
  ).orReturn()
  return Ok(total)
}

/** What is counted: the song made, then `blocks` blocks with everything playing. */
const count = (blocks: i32): Result<f64, SongError> => {
  const band = new Band()
  const scene = new Scene(band, write(band).orReturn(), SOUND_HEARD)
  let total: f64 = 0.0
  scene.music.play("road")
  for (let turn: i32 = 0; turn < blocks; turn++) {
    if (turn === 100) {
      // From the song's second bar on, every layer plays.
      scene.music.goTo("fight")
    }
    scene.play(turn)
    total += scene.check()
  }
  return Ok(total)
}

const run = (): Result<f64, SongError> => {
  if (process.argv.length < 2) {
    return count(n)
  }
  return process.argv[1] === "time" ? time() : count(parseInt(process.argv[1]))
}

export const main = (): i32 => {
  const done = run()
  if (done.isErr()) {
    console.log(done.error.message)
    return 1
  }
  console.log(`${toI64(done.value * 1000.0)}`)
  return 0
}
