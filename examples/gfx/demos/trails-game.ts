// smoke: skip the module has no main; trails.ts links it, and tests/gfx.js runs that
// The neon trails' game: four runners cross a square grid a cell at a time,
// each leaving a wall of light behind it, and a runner that meets a wall, a
// block or the arena's edge is out. It is stepped at a fixed rate with no GPU
// call, so tests/gfx/checks/trails.js runs whole rounds with no adapter. Every
// value lives in the module's typed arrays, made once when it loads;
// the drawing (trails-draw.ts) reads the tables and blends the last two steps.
//
// The arena is TRAILS_GRID cells a side, a cell one world unit, its centre the
// world's origin. All four runners move in step: every TRAILS_MOVE_STEPS steps
// each arrives at the cell it claimed, takes its turn, and claims the next. A
// step reads one control (CTRL: the turn) that trails-run.ts fills from the
// action map or the attract-mode bot, and writes what it did to the event
// list (EVENTS) for the sound and rumble.

/** The game's steps a second. */
export const TRAILS_STEPS_PER_SECOND: f64 = 60.0
/** The arena's cells a side. */
export const TRAILS_GRID: i32 = 48
/** The runners: the player is runner 0. */
export const TRAILS_RUNNERS: i32 = 4
/** The segments a runner's trail keeps: an older one gives its slot to the newest. */
export const TRAILS_RING: i32 = 96
/** The steps a runner takes to cross one cell. */
export const TRAILS_MOVE_STEPS: i32 = 6
/** The blocks a round places. */
export const TRAILS_PROPS: i32 = 12
/** The steps a crashed runner's trail takes to fade. */
export const TRAILS_FADE_STEPS: f64 = 40.0

/** The player turned. */
export const EV_TURN: i32 = 1
/** A rival crashed. */
export const EV_RIVAL_DOWN: i32 = 2
/** The player crashed. */
export const EV_DOWN: i32 = 3
/** A round began. */
export const EV_ROUND: i32 = 4
/** The player outlasted every rival. */
export const EV_WON: i32 = 5

// RUN: the run's state.
/** The steps the game has run. */
export const RUN_STEPS: i32 = 0
/** The steps into the cell every runner is crossing. */
export const RUN_PHASE: i32 = 1
/** The round, from 1. */
export const RUN_ROUND: i32 = 2
/** The player's score: a point a cell, more for a rival's crash and a round won. */
export const RUN_SCORE: i32 = 3
/** The best score a round ended with. */
export const RUN_BEST: i32 = 4
/** The steps left before the next round starts, or 0 while one is played. */
export const RUN_OVER: i32 = 5
/** The runners still moving. */
export const RUN_ALIVE: i32 = 6
/** The step of the last crash, for the flash. */
export const RUN_FLASH: i32 = 7
/** The Park-Miller state. */
export const RUN_SEED: i32 = 8
/** The rounds the player has won. */
export const RUN_WINS: i32 = 9
/** The run's state, at the `RUN_` indices. */
export const RUN = new Float64Array(10)

// Whether the player took the round that is ending: 1 from the win to the next round's start.
const WON = new Float64Array(1)

/**
 * [0] the trails' epoch: it goes up at every round start and is never set
 * back, a reset included, so a segment the GPU still holds from an earlier
 * round never matches the round being drawn.
 */
export const EPOCH = new Float64Array(1)

// CTRL: what a step reads.
/** The turn asked for this step: below 0 left, above 0 right, 0 none. */
export const CTRL_TURN: i32 = 0
/** The control a step reads, at the `CTRL_` indices. */
export const CTRL = new Float64Array(1)

// RUNNERS: a runner's words.
/** The cell the runner left, across. */
export const R_CX: i32 = 0
/** The cell the runner left, along. */
export const R_CZ: i32 = 1
/** The cell the runner is crossing to, across. */
export const R_NX: i32 = 2
/** The cell the runner is crossing to, along. */
export const R_NZ: i32 = 3
/** The heading: 0 is +x, 1 is +z, 2 is -x, 3 is -z. */
export const R_DIR: i32 = 4
/** 1 while the runner moves. */
export const R_ALIVE: i32 = 5
/** The turn kept for the next cell: -1 left, 1 right, 0 none. */
export const R_TURN: i32 = 6
/** The segments the runner has appended this round. */
export const R_SERIAL: i32 = 7
/** The step the runner crashed at, or 0. */
export const R_DEAD: i32 = 8
/** The words a runner takes. */
export const RUNNER_WORDS: i32 = 9
/** The runners, `RUNNER_WORDS` each. */
export const RUNNERS = new Float64Array(36) // TRAILS_RUNNERS * RUNNER_WORDS

// SEGS: a trail segment's words, a runner's ring after the last's.
/** The segment's start, across, in world units. */
export const SEG_X0: i32 = 0
/** The segment's start, along. */
export const SEG_Z0: i32 = 1
/** The segment's end, across. */
export const SEG_X1: i32 = 2
/** The segment's end, along. */
export const SEG_Z1: i32 = 3
/** The step the segment was appended at. */
export const SEG_BIRTH: i32 = 4
// The cell the segment starts in, as an index into CELLS: the cell its slot
// frees when a newer segment takes it.
const SEG_CELL: i32 = 5
/** The words a segment takes. */
export const SEG_WORDS: i32 = 6
/** Every runner's ring of segments. */
export const SEGS = new Float64Array(2304) // TRAILS_RUNNERS * TRAILS_RING * SEG_WORDS

// PROPS: a block's words.
/** The block's centre, across, in world units. */
export const PROP_X: i32 = 0
/** The block's centre, along. */
export const PROP_Z: i32 = 1
/** The block's height, or 0 for a block the round did not place. */
export const PROP_H: i32 = 2
/** The block's tint, 0 to 1. */
export const PROP_TINT: i32 = 3
/** The words a block takes. */
export const PROP_WORDS: i32 = 4
/** The blocks, `PROP_WORDS` each. */
export const PROPS = new Float64Array(48) // TRAILS_PROPS * PROP_WORDS

// CAM: the chase camera's heading.
/** The heading in radians after the last step. */
export const CAM_YAW: i32 = 0
/** The heading before the last step. */
export const CAM_PREV: i32 = 1
/** The camera's heading, at the `CAM_` indices. */
export const CAM = new Float64Array(2)

/** The most events one step records. */
export const EVENT_MAX: i32 = 16
/** [0] the events the last step recorded, then `kind, x, z` for each. */
export const EVENTS = new Float64Array(49) // 1 + 3 * EVENT_MAX

// What each cell holds: 0 nothing, 1 a block, 2 + r runner r's trail.
const CELLS = new Float64Array(2304) // TRAILS_GRID * TRAILS_GRID
// The steps between a round's end and the next round's start.
const OVER_STEPS: f64 = 110.0
// How far a rival looks along a heading before it chooses.
const LOOK: i32 = 10
// The share of the way to its heading the camera turns each step.
const CAM_EASE: f64 = 0.14
// The radians the camera drifts each step once the player is out.
const CAM_DRIFT: f64 = 0.006
// The segments a runner may append in one round: past it the runner draws no
// more trail. At ten cells a second that is over a day of one round.
const SERIAL_MAX: i32 = 1000000
const HALF_PI: f64 = 1.5707963267948966
const TWO_PI: f64 = 6.283185307179586
// Half the arena, less half a cell: a cell's centre is its index less this.
const CENTRE: f64 = 23.5

// The next value in 0 to 1 of the round's Park-Miller sequence.
const random = (): f64 => {
  let s: f64 = RUN[RUN_SEED]
  s = (s * 16807.0) % 2147483647.0
  if (!(s >= 1.0)) {
    s = 1.0
  }
  RUN[RUN_SEED] = s
  return (s - 1.0) / 2147483646.0
}

const emit = (kind: i32, x: f64, z: f64): void => {
  const n: i32 = toI32(EVENTS[0])
  if (n < 0 || n >= EVENT_MAX) {
    return
  }
  const at: i32 = 1 + 3 * n
  if (at + 2 < EVENTS.length) {
    EVENTS[at] = toF64(kind)
    EVENTS[at + 1] = x
    EVENTS[at + 2] = z
    EVENTS[0] = toF64(n + 1)
  }
}

/**
 * How many of the last step's events are of one kind.
 *
 * @param kind an `EV_` kind
 * @returns the count
 */
export const trailsEventCount = (kind: i32): i32 => {
  let count: i32 = 0
  const n: i32 = toI32(EVENTS[0])
  for (let i: i32 = 0; i < n && i < EVENT_MAX; i++) {
    const at: i32 = 1 + 3 * i
    if (at < EVENTS.length && toI32(EVENTS[at]) === kind) {
      count = count + 1
    }
  }
  return count
}

// What the cell holds, or 1 for a cell past the arena's edge.
const cellAt = (cx: i32, cz: i32): f64 => {
  if (cx < 0 || cx >= TRAILS_GRID || cz < 0 || cz >= TRAILS_GRID) {
    return 1.0
  }
  const at: i32 = cz * TRAILS_GRID + cx
  if (at >= 0 && at < CELLS.length) {
    return CELLS[at]
  }
  return 1.0
}

const setCell = (cx: i32, cz: i32, value: f64): void => {
  if (cx < 0 || cx >= TRAILS_GRID || cz < 0 || cz >= TRAILS_GRID) {
    return
  }
  const at: i32 = cz * TRAILS_GRID + cx
  if (at >= 0 && at < CELLS.length) {
    CELLS[at] = value
  }
}

// The cell one step on from `c` when the heading moves it: `up` is the
// heading that adds one, `down` the one that takes one. A cell off the arena
// stays where it is.
const stepped = (c: i32, dir: i32, up: i32, down: i32): i32 => {
  if (c < 0 || c >= TRAILS_GRID) {
    return c
  }
  if (dir === up) {
    return c + 1
  }
  if (dir === down) {
    return c - 1
  }
  return c
}

// The heading a quarter turn from `dir`: right for a turn above 0, left below.
const turned = (dir: i32, turn: i32): i32 => {
  if (dir < 0 || dir > 3) {
    return 0
  }
  return turn > 0 ? (dir + 1) % 4 : (dir + 3) % 4
}

// The free cells in a row from a cell along a heading, up to LOOK.
const reach = (cx: i32, cz: i32, dir: i32): i32 => {
  let x: i32 = cx
  let z: i32 = cz
  for (let i: i32 = 0; i < LOOK; i++) {
    if (x < 0 || x >= TRAILS_GRID || z < 0 || z >= TRAILS_GRID) {
      return i
    }
    x = stepped(x, dir, 0, 2)
    z = stepped(z, dir, 1, 3)
    if (cellAt(x, z) !== 0.0) {
      return i
    }
  }
  return LOOK
}

// The turn a runner that steers itself takes at a cell: it keeps its heading
// while the way is clear, turns to the roomier side when it is not, and now
// and then wanders. Each runner turns at its own distance from a wall.
const choose = (r: i32, cx: i32, cz: i32, dir: i32): i32 => {
  const ahead: i32 = reach(cx, cz, dir)
  const left: i32 = reach(cx, cz, turned(dir, -1))
  const right: i32 = reach(cx, cz, turned(dir, 1))
  const roll: f64 = random()
  const pick: f64 = random()
  let turning: boolean = ahead <= r % 3
  if (!turning && roll < 0.035 && (left >= 4 || right >= 4)) {
    turning = true
  }
  if (!turning || (left === 0 && right === 0)) {
    return 0
  }
  if (left > right) {
    return -1
  }
  if (right > left) {
    return 1
  }
  return pick < 0.5 ? -1 : 1
}

// Gives every cell runner `r`'s trail holds back.
const freeTrail = (r: i32): void => {
  const mine: f64 = toF64(2 + r)
  for (let i: i32 = 0; i < CELLS.length; i++) {
    if (CELLS[i] === mine) {
      CELLS[i] = 0.0
    }
  }
}

// Appends runner `r`'s segment from one cell to the next into its ring. The
// slot it takes held the ring's oldest segment, whose cell is free again.
const append = (r: i32, cx: i32, cz: i32, nx: i32, nz: i32): void => {
  if (r < 0 || r >= TRAILS_RUNNERS) {
    return
  }
  if (cx < 0 || cx >= TRAILS_GRID || cz < 0 || cz >= TRAILS_GRID) {
    return
  }
  const base: i32 = r * RUNNER_WORDS
  if (base + R_SERIAL >= RUNNERS.length) {
    return
  }
  const serial: i32 = toI32(RUNNERS[base + R_SERIAL])
  if (serial < 0 || serial >= SERIAL_MAX) {
    return
  }
  const slot: i32 = serial % TRAILS_RING
  if (slot < 0 || slot >= TRAILS_RING) {
    return
  }
  const at: i32 = (r * TRAILS_RING + slot) * SEG_WORDS
  if (at < 0 || at + SEG_CELL >= SEGS.length) {
    return
  }
  if (serial >= TRAILS_RING) {
    const old: i32 = toI32(SEGS[at + SEG_CELL])
    if (old >= 0 && old < CELLS.length && CELLS[old] === toF64(2 + r)) {
      CELLS[old] = 0.0
    }
  }
  SEGS[at + SEG_X0] = toF64(cx) - CENTRE
  SEGS[at + SEG_Z0] = toF64(cz) - CENTRE
  SEGS[at + SEG_X1] = toF64(nx) - CENTRE
  SEGS[at + SEG_Z1] = toF64(nz) - CENTRE
  SEGS[at + SEG_BIRTH] = RUN[RUN_STEPS]
  SEGS[at + SEG_CELL] = toF64(cz * TRAILS_GRID + cx)
  RUNNERS[base + R_SERIAL] = toF64(serial + 1)
}

// Puts runner `r` on a cell with a heading, its first segment begun.
const place = (r: i32, cx: i32, cz: i32, dir: i32): void => {
  if (r < 0 || r >= TRAILS_RUNNERS) {
    return
  }
  const base: i32 = r * RUNNER_WORDS
  if (base + R_DEAD >= RUNNERS.length) {
    return
  }
  const nx: i32 = stepped(cx, dir, 0, 2)
  const nz: i32 = stepped(cz, dir, 1, 3)
  RUNNERS[base + R_CX] = toF64(cx)
  RUNNERS[base + R_CZ] = toF64(cz)
  RUNNERS[base + R_NX] = toF64(nx)
  RUNNERS[base + R_NZ] = toF64(nz)
  RUNNERS[base + R_DIR] = toF64(dir)
  RUNNERS[base + R_ALIVE] = 1.0
  RUNNERS[base + R_TURN] = 0.0
  RUNNERS[base + R_SERIAL] = 0.0
  RUNNERS[base + R_DEAD] = 0.0
  setCell(cx, cz, toF64(2 + r))
  setCell(nx, nz, toF64(2 + r))
  append(r, cx, cz, nx, nz)
}

// Places the round's blocks, each two cells a side, off the two lanes the
// runners start along. A block that finds no room in its tries is left out.
const placeProps = (): void => {
  for (let p: i32 = 0; p < TRAILS_PROPS; p++) {
    const at: i32 = p * PROP_WORDS
    if (at + PROP_TINT >= PROPS.length) {
      return
    }
    PROPS[at + PROP_H] = 0.0
    for (let tries: i32 = 0; tries < 8; tries++) {
      const cx: i32 = toI32(Math.floor(3.0 + random() * 41.0))
      const cz: i32 = toI32(Math.floor(3.0 + random() * 41.0))
      const height: f64 = 0.8 + random() * 2.4
      const tint: f64 = random()
      if (cx < 3 || cx > 44 || cz < 3 || cz > 44) {
        return
      }
      const lane: boolean = (cx >= 21 && cx <= 25) || (cz >= 21 && cz <= 25)
      const taken: boolean =
        cellAt(cx, cz) !== 0.0 ||
        cellAt(cx + 1, cz) !== 0.0 ||
        cellAt(cx, cz + 1) !== 0.0 ||
        cellAt(cx + 1, cz + 1) !== 0.0
      if (!lane && !taken && PROPS[at + PROP_H] === 0.0) {
        setCell(cx, cz, 1.0)
        setCell(cx + 1, cz, 1.0)
        setCell(cx, cz + 1, 1.0)
        setCell(cx + 1, cz + 1, 1.0)
        PROPS[at + PROP_X] = toF64(cx) + 0.5 - CENTRE
        PROPS[at + PROP_Z] = toF64(cz) + 0.5 - CENTRE
        PROPS[at + PROP_H] = height
        PROPS[at + PROP_TINT] = tint
      }
    }
  }
}

// Starts a round: clears the arena, places the blocks and the four runners,
// each at the middle of an edge and heading for the centre.
const startRound = (): void => {
  for (let i: i32 = 0; i < CELLS.length; i++) {
    CELLS[i] = 0.0
  }
  EPOCH[0] = EPOCH[0] + 1.0
  WON[0] = 0.0
  RUN[RUN_ROUND] = RUN[RUN_ROUND] + 1.0
  RUN[RUN_PHASE] = 0.0
  RUN[RUN_OVER] = 0.0
  RUN[RUN_ALIVE] = toF64(TRAILS_RUNNERS)
  RUN[RUN_FLASH] = 0.0
  placeProps()
  place(0, 24, 5, 1)
  place(1, 42, 24, 2)
  place(2, 23, 42, 3)
  place(3, 5, 23, 0)
  CAM[CAM_YAW] = HALF_PI
  CAM[CAM_PREV] = HALF_PI
  emit(EV_ROUND, 0.0, 0.0)
}

/**
 * Starts a run from a seed: the same seed and the same controls play the
 * same run.
 *
 * @param seed the Park-Miller seed; its whole part is used
 */
export const trailsReset = (seed: f64): void => {
  for (let i: i32 = 0; i < RUN.length; i++) {
    RUN[i] = 0.0
  }
  CTRL[CTRL_TURN] = 0.0
  EVENTS[0] = 0.0
  const s: f64 = Math.abs(Math.floor(seed)) % 2147483646.0
  RUN[RUN_SEED] = s + 1.0
  startRound()
}

// Takes runner `r` out where it stands.
const crash = (r: i32, cx: i32, cz: i32): void => {
  if (r < 0 || r >= TRAILS_RUNNERS) {
    return
  }
  const base: i32 = r * RUNNER_WORDS
  if (base + R_DEAD >= RUNNERS.length) {
    return
  }
  RUNNERS[base + R_ALIVE] = 0.0
  RUNNERS[base + R_DEAD] = RUN[RUN_STEPS]
  RUNNERS[base + R_NX] = toF64(cx)
  RUNNERS[base + R_NZ] = toF64(cz)
  RUN[RUN_ALIVE] = RUN[RUN_ALIVE] - 1.0
  RUN[RUN_FLASH] = RUN[RUN_STEPS]
  freeTrail(r)
  if (r === 0) {
    emit(EV_DOWN, toF64(cx) - CENTRE, toF64(cz) - CENTRE)
  } else {
    emit(EV_RIVAL_DOWN, toF64(cx) - CENTRE, toF64(cz) - CENTRE)
    if (RUNNERS[R_ALIVE] === 1.0) {
      RUN[RUN_SCORE] = RUN[RUN_SCORE] + 25.0
    }
  }
}

// Runner `r` reaches the cell it claimed: it takes its turn, and claims the
// next cell or crashes into what holds it.
const arrive = (r: i32): void => {
  if (r < 0 || r >= TRAILS_RUNNERS) {
    return
  }
  const base: i32 = r * RUNNER_WORDS
  if (base + R_DEAD >= RUNNERS.length) {
    return
  }
  const cx: i32 = toI32(RUNNERS[base + R_NX])
  const cz: i32 = toI32(RUNNERS[base + R_NZ])
  RUNNERS[base + R_CX] = toF64(cx)
  RUNNERS[base + R_CZ] = toF64(cz)
  let dir: i32 = toI32(RUNNERS[base + R_DIR])
  if (dir < 0 || dir > 3) {
    dir = 0
  }
  const turn: i32 = r === 0 ? toI32(RUNNERS[base + R_TURN]) : choose(r, cx, cz, dir)
  RUNNERS[base + R_TURN] = 0.0
  if (turn !== 0) {
    dir = turned(dir, turn)
    RUNNERS[base + R_DIR] = toF64(dir)
    if (r === 0) {
      emit(EV_TURN, toF64(cx) - CENTRE, toF64(cz) - CENTRE)
    }
  }
  const nx: i32 = stepped(cx, dir, 0, 2)
  const nz: i32 = stepped(cz, dir, 1, 3)
  if (cellAt(nx, nz) !== 0.0) {
    crash(r, cx, cz)
    return
  }
  setCell(nx, nz, toF64(2 + r))
  RUNNERS[base + R_NX] = toF64(nx)
  RUNNERS[base + R_NZ] = toF64(nz)
  append(r, cx, cz, nx, nz)
  if (r === 0) {
    RUN[RUN_SCORE] = RUN[RUN_SCORE] + 1.0
  }
}

// Turns the camera a share of the way to the player's heading, the short way
// round, or lets it drift once the player is out.
const turnCamera = (): void => {
  CAM[CAM_PREV] = CAM[CAM_YAW]
  if (RUNNERS[R_ALIVE] !== 1.0) {
    CAM[CAM_YAW] = CAM[CAM_YAW] + CAM_DRIFT
    return
  }
  let gap: f64 = RUNNERS[R_DIR] * HALF_PI - CAM[CAM_YAW]
  gap = gap - Math.floor(gap / TWO_PI + 0.5) * TWO_PI
  CAM[CAM_YAW] = CAM[CAM_YAW] + gap * CAM_EASE
}

/**
 * Fills the control as the attract-mode bot would: the player's runner
 * steers itself as the rivals do. Call it before `trailsStep`.
 */
export const trailsBot = (): void => {
  CTRL[CTRL_TURN] = 0.0
  if (RUNNERS[R_ALIVE] !== 1.0 || toI32(RUN[RUN_PHASE]) !== TRAILS_MOVE_STEPS - 1) {
    return
  }
  let dir: i32 = toI32(RUNNERS[R_DIR])
  if (dir < 0 || dir > 3) {
    dir = 0
  }
  CTRL[CTRL_TURN] = toF64(choose(0, toI32(RUNNERS[R_NX]), toI32(RUNNERS[R_NZ]), dir))
}

/**
 * Runs one step: keeps the turn the control asks for, moves every runner,
 * and at each cell's end turns, claims and crashes them. A round ends when
 * the player is out or one runner is left, and the next starts a moment on.
 */
export const trailsStep = (): void => {
  EVENTS[0] = 0.0
  RUN[RUN_STEPS] = RUN[RUN_STEPS] + 1.0
  if (CTRL[CTRL_TURN] !== 0.0) {
    RUNNERS[R_TURN] = CTRL[CTRL_TURN] < 0.0 ? -1.0 : 1.0
  }
  if (RUN[RUN_OVER] > 0.0) {
    RUN[RUN_OVER] = RUN[RUN_OVER] - 1.0
    if (RUN[RUN_OVER] <= 0.0) {
      if (RUN[RUN_SCORE] > RUN[RUN_BEST]) {
        RUN[RUN_BEST] = RUN[RUN_SCORE]
      }
      // A crash after the round is won costs nothing: the score is kept.
      if (RUNNERS[R_ALIVE] !== 1.0 && WON[0] === 0.0) {
        RUN[RUN_SCORE] = 0.0
      }
      startRound()
      return
    }
  }
  const crossed: i32 = toI32(RUN[RUN_PHASE])
  const phase: i32 = crossed >= 0 && crossed < TRAILS_MOVE_STEPS ? crossed + 1 : TRAILS_MOVE_STEPS
  if (phase >= TRAILS_MOVE_STEPS) {
    RUN[RUN_PHASE] = 0.0
    for (let r: i32 = 0; r < TRAILS_RUNNERS; r++) {
      const base: i32 = r * RUNNER_WORDS
      if (base + R_ALIVE < RUNNERS.length && RUNNERS[base + R_ALIVE] === 1.0) {
        arrive(r)
      }
    }
  } else {
    RUN[RUN_PHASE] = toF64(phase)
  }
  if (RUN[RUN_OVER] === 0.0 && (RUNNERS[R_ALIVE] !== 1.0 || RUN[RUN_ALIVE] <= 1.0)) {
    RUN[RUN_OVER] = OVER_STEPS
    if (RUNNERS[R_ALIVE] === 1.0) {
      RUN[RUN_SCORE] = RUN[RUN_SCORE] + 100.0
      RUN[RUN_WINS] = RUN[RUN_WINS] + 1.0
      WON[0] = 1.0
      emit(EV_WON, 0.0, 0.0)
    }
  }
  turnCamera()
}

/**
 * Where a runner is across the arena, between the last two steps.
 *
 * @param r the runner
 * @param alpha how far past the last step the frame is, 0 to 1
 * @returns the world x
 */
export const trailsRunnerX = (r: i32, alpha: f64): f64 => {
  if (r < 0 || r >= TRAILS_RUNNERS) {
    return 0.0
  }
  const base: i32 = r * RUNNER_WORDS
  if (base + R_DEAD >= RUNNERS.length) {
    return 0.0
  }
  const t: f64 = RUNNERS[base + R_ALIVE] === 1.0 ? (RUN[RUN_PHASE] + alpha) / toF64(TRAILS_MOVE_STEPS) : 1.0
  return RUNNERS[base + R_CX] + (RUNNERS[base + R_NX] - RUNNERS[base + R_CX]) * t - CENTRE
}

/**
 * Where a runner is along the arena, between the last two steps.
 *
 * @param r the runner
 * @param alpha how far past the last step the frame is, 0 to 1
 * @returns the world z
 */
export const trailsRunnerZ = (r: i32, alpha: f64): f64 => {
  if (r < 0 || r >= TRAILS_RUNNERS) {
    return 0.0
  }
  const base: i32 = r * RUNNER_WORDS
  if (base + R_DEAD >= RUNNERS.length) {
    return 0.0
  }
  const t: f64 = RUNNERS[base + R_ALIVE] === 1.0 ? (RUN[RUN_PHASE] + alpha) / toF64(TRAILS_MOVE_STEPS) : 1.0
  return RUNNERS[base + R_CZ] + (RUNNERS[base + R_NZ] - RUNNERS[base + R_CZ]) * t - CENTRE
}
