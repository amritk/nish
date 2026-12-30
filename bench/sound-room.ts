// The room of the 3D mixer (std/sound/room.ts) in blocks of 128 samples, under
// an instruction count: 64 sounds that go round the listener, of which eight
// echo off the ground and five walls, in rooms that keep changing. A change to
// one of the loops of the reverb or the echoes shows here as a count that
// moves. It prints a checksum of the samples.
//
// `sound-room time` prints instead what a frame costs in nanoseconds, by what
// the room holds. What the room adds is a row less the row "64 moving, no
// room". A frame lasts 20,833 nanoseconds, so 208 is one hundredth of the
// core. docs/BENCHMARKS.md keeps the figures.
import { SOUND_HEARD, SOUND_NOW, SoundWorld } from "nish/sound/mixer"
import { Noise } from "nish/sound/parts"
import { ROOM_WALLS, Reverb, Room } from "nish/sound/room"

const RATE: i32 = 48000
const FRAMES: i32 = 128
/** The blocks a row plays before its clock starts, so that every line of the reverb is full. */
const WARM_BLOCKS: i32 = 600
const TIMED_BLOCKS: i32 = 3000
/** The steps of the circles that the sounds go round, a power of two. */
const STEPS: i32 = 1024

/** A second of noise, that never repeats itself inside the second. */
const noise = (seed: i32): f32[] => {
  const samples = new Array<f32>(RATE)
  const hiss = new Noise(RATE, seed)
  hiss.pink(samples)
  return samples
}

/** The room of a turn, so that the counted run changes rooms and never settles in one. */
const roomOf = (turn: i32): Room => {
  switch (turn % 6) {
    case 0:
      return Room.Hall
    case 1:
      return Room.Street
    case 2:
      return Room.Container
    case 3:
      return Room.Tunnel
    case 4:
      return Room.SmallRoom
    default:
      return Room.OpenGround
  }
}

/** A world of moving voices in a room, and the block it is mixed into. */
class Scene {
  private readonly world: SoundWorld
  private readonly voices: i32[]
  private readonly sines: f64[]
  private readonly out: Float32Array

  /**
   * `placed` sounds go round the listener, 2 to 10 metres off, and `notes`
   * notes of a song play over them. `walls` planes stand 12 metres off.
   */
  constructor(room: Room, placed: i32, notes: i32, walls: i32) {
    this.world = new SoundWorld(4 * RATE)
    this.voices = []
    this.sines = new Array<f64>(STEPS)
    this.out = new Float32Array(FRAMES * 2)
    const { world, sines } = this
    for (let i: i32 = 0; i < STEPS && i < toI32(sines.length); i++) {
      sines[i] = Math.sin((toF64(i) * 2.0 * Math.PI) / toF64(STEPS))
    }
    const first = world.addLoop(noise(1), 0)
    const second = world.addLoop(noise(2), 0)
    world.setRoom(room, 0.0)
    world.setGround(-1.7)
    for (let i: i32 = 0; i < walls; i++) {
      // A fifth of a circle from one to the next.
      const nx = this.sines[(i * 205) & (STEPS - 1)]
      const nz = this.sines[(i * 205 + STEPS / 4) & (STEPS - 1)]
      world.setWall(i, nx * -12.0, 0.0, nz * -12.0, nx, 0.0, nz)
    }
    for (let i: i32 = 0; i < placed; i++) {
      this.voices.push(
        world.playAt(i % 2 === 0 ? first : second, this.right(i, 0), 0.5, this.back(i, 0), 0.2, SOUND_NOW)
      )
    }
    for (let i: i32 = 0; i < notes; i++) {
      const note = world.playNote(first, i % 2, SOUND_NOW, 0.5 + toF64(i % 12) * 0.1, 0.1, toF64(i % 3) - 1.0)
      world.setSend(note, 0.3)
    }
  }

  /** Play one block, after every sound has taken a step round its circle. */
  play(turn: i32): void {
    const { world, voices, out } = this
    let i: i32 = 0
    for (const voice of voices) {
      world.moveTo(voice, this.right(i, turn), 0.5, this.back(i, turn))
      i++
    }
    world.mix(out, FRAMES)
  }

  /** Start for another room, over `seconds`. */
  enter(room: Room, seconds: f64): void {
    this.world.setRoom(room, seconds)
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

const report = (name: string, from: f64): void => {
  const nanos: f64 = toF64(monotonicNanos()) - from
  console.log(`${name}: ${nanos / (toF64(TIMED_BLOCKS) * toF64(FRAMES))}`)
}

/** Print what a frame of one scene costs. With `changing`, the room is on its way to another in every block. */
const timeScene = (name: string, room: Room, placed: i32, notes: i32, walls: i32, changing: boolean): f64 => {
  const scene = new Scene(room, placed, notes, walls)
  let total: f64 = 0.0
  let from: f64 = 0.0
  for (let turn: i32 = 0; turn < WARM_BLOCKS + TIMED_BLOCKS; turn++) {
    if (turn === WARM_BLOCKS) {
      from = toF64(monotonicNanos())
    }
    if (changing && turn % 10 === 0) {
      scene.enter(roomOf(turn / 10), toF64(10 * FRAMES) / toF64(RATE))
    }
    scene.play(turn)
    total += scene.check()
  }
  report(name, from)
  return total
}

/** Print what a frame of the reverb costs with nothing else in the way. */
const timeReverb = (): f64 => {
  const reverb = new Reverb()
  reverb.change(Room.Hall, 0.0)
  const send = new Array<f32>(FRAMES)
  const left = new Array<f32>(FRAMES)
  const right = new Array<f32>(FRAMES)
  const hiss = new Noise(RATE, 5)
  hiss.pink(send)
  let total: f64 = 0.0
  let from: f64 = 0.0
  for (let turn: i32 = 0; turn < WARM_BLOCKS + TIMED_BLOCKS; turn++) {
    if (turn === WARM_BLOCKS) {
      from = toF64(monotonicNanos())
    }
    left.fill(0.0)
    right.fill(0.0)
    reverb.add(send, left, right, FRAMES)
    total += toF64(left[FRAMES - 1]) + toF64(right[0])
  }
  report("the reverb alone", from)
  return total
}

const time = (): f64 => {
  let total: f64 = timeReverb()
  total += timeScene("64 moving, no room", Room.None, SOUND_HEARD, 0, 0, false)
  total += timeScene("64 moving, a hall and the ground", Room.Hall, SOUND_HEARD, 0, 0, false)
  total += timeScene("64 moving, a hall and five walls", Room.Hall, SOUND_HEARD, 0, ROOM_WALLS, false)
  total += timeScene("64 moving, rooms that change", Room.Hall, SOUND_HEARD, 0, ROOM_WALLS, true)
  total += timeScene("48 moving and 16 notes, no room", Room.None, 48, 16, 0, false)
  total += timeScene("48 moving and 16 notes, five walls", Room.Hall, 48, 16, ROOM_WALLS, false)
  return total
}

export const main = (): i32 => {
  const n: i32 = 60 // bench:n
  if (process.argv.length > 1) {
    return time() > 1.0e30 ? 1 : 0
  }
  const scene = new Scene(Room.Hall, SOUND_HEARD - 2, 2, ROOM_WALLS)
  let total: f64 = 0.0
  for (let turn: i32 = 0; turn < n; turn++) {
    if (turn % 20 === 10) {
      scene.enter(roomOf(turn / 20), 0.03)
    }
    scene.play(turn)
    total += scene.check()
  }
  console.log(`${toI64(total * 1000.0)}`)
  return 0
}
