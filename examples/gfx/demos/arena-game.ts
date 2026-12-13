// The neon arena's game: a ship, waves of geometric enemies, shots, sparks,
// score, lives and short rounds, stepped at a fixed rate with no GPU call, so
// tests/gfx/checks/arena.js runs whole rounds with no adapter. Every value
// lives in the module's typed arrays, so a step hook allocates nothing; the
// drawing (arena-draw.ts) reads the last two steps' places and blends them.
//
// The world is ARENA_W by ARENA_H units with the origin at its top left. A
// step reads one control (CTRL: move, aim, fire) that arena-run.ts fills from
// the action map or the attract-mode bot, and writes what it did to the
// event list (EVENTS) for the sound and rumble.

/** The game's steps a second. */
export const ARENA_STEPS_PER_SECOND: f64 = 60.0
/** The arena's width in world units. */
export const ARENA_W: f64 = 800.0
/** The arena's height in world units. */
export const ARENA_H: f64 = 450.0
/** The lives a round starts with. */
export const ARENA_LIVES: f64 = 3.0

/** The most enemies alive at once. */
export const ENEMY_MAX: i32 = 48
/** The most shots in flight. */
export const SHOT_MAX: i32 = 32
/** The most sparks: bursts past this are cut, so a frame's sprites stay bounded. */
export const SPARK_MAX: i32 = 96
/** The sparks one burst asks for, at most. */
export const SPARK_BURST: i32 = 12

/** An enemy that heads for the ship. */
export const KIND_DIAMOND: i32 = 0
/** An enemy that drifts and bounces off the walls. */
export const KIND_SQUARE: i32 = 1
/** A fast enemy that darts at where the ship was. */
export const KIND_DART: i32 = 2

/** A shot left the ship. */
export const EV_SHOT: i32 = 1
/** A shot hit an enemy that lived. */
export const EV_HIT: i32 = 2
/** An enemy died. */
export const EV_EXPLODE: i32 = 3
/** A new wave began. */
export const EV_WAVE: i32 = 4
/** The ship was hit and lost a life. */
export const EV_SHIP_HIT: i32 = 5
/** The ship lost its last life: the round is over. */
export const EV_DEATH: i32 = 6

// RUN: the round's state.
/** The steps the game has run. */
export const RUN_STEPS: i32 = 0
/** The round's score. */
export const RUN_SCORE: i32 = 1
/** The lives left. */
export const RUN_LIVES: i32 = 2
/** The wave, from 1. */
export const RUN_WAVE: i32 = 3
/** 1 once the ship has lost its last life, until the next round starts. */
export const RUN_OVER: i32 = 4
/** Steps until the next wave (while the arena is clear) or round (while over). */
export const RUN_WAIT: i32 = 5
/** Steps until the ship may fire again. */
export const RUN_COOLDOWN: i32 = 6
/** Steps the ship is still safe after a hit. */
export const RUN_SAFE: i32 = 7
/** The random state, 1 to 2^31 - 2. */
export const RUN_SEED: i32 = 8
/** The rounds ended. */
export const RUN_ROUNDS: i32 = 9
/** The enemies destroyed this round. */
export const RUN_KILLS: i32 = 10
/** The highest score of any round. */
export const RUN_BEST: i32 = 11
/** The steps the current round has run. */
export const RUN_ROUND_STEPS: i32 = 12
/** The camera shake, 0 to 1, that a hit sets and the drawing eases out. */
export const RUN_SHAKE: i32 = 13
/** The most sparks a burst was cut by, summed: bursts are capped. */
export const RUN_SPARKS_CUT: i32 = 14
const RUN_WORDS: i32 = 15
/** The round's state; RUN_ names each word. */
export const RUN = new Float64Array(15)

// SHIP: [x, y, previous x, previous y, facing x, facing y].
/** The ship's place now. */
export const SHIP_X: i32 = 0
/** The ship's place now. */
export const SHIP_Y: i32 = 1
/** The ship's place a step ago. */
export const SHIP_PX: i32 = 2
/** The ship's place a step ago. */
export const SHIP_PY: i32 = 3
/** The ship's facing, a unit vector. */
export const SHIP_AX: i32 = 4
/** The ship's facing, a unit vector. */
export const SHIP_AY: i32 = 5
/** The ship's place and facing; SHIP_ names each word. */
export const SHIP = new Float64Array(6)

// CTRL: the control one step reads: [move x, move y, aim x, aim y, fire].
/** The move's x, -1 to 1. */
export const CTRL_MX: i32 = 0
/** The move's y, -1 to 1, positive down. */
export const CTRL_MY: i32 = 1
/** The aim's x: a direction, any length; 0, 0 keeps the facing. */
export const CTRL_AX: i32 = 2
/** The aim's y. */
export const CTRL_AY: i32 = 3
/** 1 while fire is held. */
export const CTRL_FIRE: i32 = 4
/** The next step's control; CTRL_ names each word. */
export const CTRL = new Float64Array(5)

// An enemy's words: [alive, x, y, previous x, previous y, vx, vy, kind, hp, spin].
/** The words an enemy takes in ENEMIES. */
export const ENEMY_WORDS: i32 = 10
/** The enemies, ENEMY_WORDS each: alive, x, y, previous x, previous y, vx, vy, kind, hp, spin. */
export const ENEMIES = new Float64Array(480) // ENEMY_MAX * ENEMY_WORDS

// A shot's words: [alive, x, y, previous x, previous y, vx, vy, life].
/** The words a shot takes in SHOTS. */
export const SHOT_WORDS: i32 = 8
/** The shots, SHOT_WORDS each: alive, x, y, previous x, previous y, vx, vy, steps left. */
export const SHOTS = new Float64Array(256) // SHOT_MAX * SHOT_WORDS

// A spark's words: [alive, x, y, previous x, previous y, vx, vy, life, kind].
/** The words a spark takes in SPARKS. */
export const SPARK_WORDS: i32 = 9
/** The sparks, SPARK_WORDS each: alive, x, y, previous x, previous y, vx, vy, steps left, colour kind. */
export const SPARKS = new Float64Array(864) // SPARK_MAX * SPARK_WORDS

/** The most events one step records. */
export const EVENT_MAX: i32 = 16
/** The step's events: [count, then (kind, x, y) each]; a step clears it first. */
export const EVENTS = new Float64Array(49) // 1 + 3 * EVENT_MAX

const SHIP_SPEED: f64 = 4.0
const SHIP_RADIUS: f64 = 9.0
const SHOT_SPEED: f64 = 10.0
const SHOT_LIFE: f64 = 50.0
const SHOT_EVERY: f64 = 6.0
const SAFE_STEPS: f64 = 120.0
const WAVE_GAP: f64 = 60.0
const ROUND_GAP: f64 = 120.0
const MARGIN: f64 = 12.0

/** A random number in [0, 1), from the round's seed (a Park-Miller step, exact in f64). */
const random = (): f64 => {
  let s: f64 = RUN[RUN_SEED]
  s = (s * 16807.0) % 2147483647.0
  if (!(s >= 1.0)) {
    s = 1.0
  }
  RUN[RUN_SEED] = s
  return (s - 1.0) / 2147483646.0
}

/** Records an event of `kind` at `x`, `y`, when the step has room. */
const emit = (kind: i32, x: f64, y: f64): void => {
  const n: i32 = toI32(EVENTS[0])
  if (n < 0 || n >= EVENT_MAX) {
    return
  }
  const at: i32 = 1 + 3 * n
  if (at + 2 < EVENTS.length) {
    EVENTS[at] = toF64(kind)
    EVENTS[at + 1] = x
    EVENTS[at + 2] = y
    EVENTS[0] = toF64(n + 1)
  }
}

/** How many events this step recorded of `kind`. */
export const arenaEventCount = (kind: i32): i32 => {
  let count: i32 = 0
  const n: i32 = toI32(EVENTS[0])
  for (let i: i32 = 0; i < n && i < EVENT_MAX; i++) {
    const at: i32 = 1 + 3 * i
    if (at < EVENTS.length && toI32(EVENTS[at]) === kind) {
      count++
    }
  }
  return count
}

/** An enemy's radius by its kind. */
export const enemyRadius = (kind: i32): f64 => {
  if (kind === KIND_DART) {
    return 8.0
  }
  return kind === KIND_SQUARE ? 12.0 : 11.0
}

/** An enemy's points by its kind. */
const enemyPoints = (kind: i32): f64 => {
  if (kind === KIND_DART) {
    return 150.0
  }
  return kind === KIND_SQUARE ? 100.0 : 50.0
}

/** Sparks at `x`, `y` of colour `kind`, `n` asked, cut to the free slots. */
const burst = (x: f64, y: f64, kind: f64, n: i32): void => {
  let left: i32 = n
  for (let i: i32 = 0; i < SPARK_MAX && left > 0; i++) {
    const at: i32 = i * SPARK_WORDS
    if (at >= 0 && at + 8 < SPARKS.length && SPARKS[at] === 0.0) {
      const angle: f64 = random() * 6.283185307179586
      const speed: f64 = 1.5 + random() * 3.0
      SPARKS[at] = 1.0
      SPARKS[at + 1] = x
      SPARKS[at + 2] = y
      SPARKS[at + 3] = x
      SPARKS[at + 4] = y
      SPARKS[at + 5] = Math.cos(angle) * speed
      SPARKS[at + 6] = Math.sin(angle) * speed
      SPARKS[at + 7] = 20.0 + Math.floor(random() * 15.0)
      SPARKS[at + 8] = kind
      left--
    }
  }
  RUN[RUN_SPARKS_CUT] = RUN[RUN_SPARKS_CUT] + toF64(left)
}

/** Starts wave `RUN_WAVE`: 3 + 2 a wave enemies from the arena's edges, away from the ship. */
const spawnWave = (): void => {
  const wave: f64 = RUN[RUN_WAVE]
  const count: i32 = toI32(Math.min(3.0 + 2.0 * wave, toF64(ENEMY_MAX)))
  let made: i32 = 0
  for (let i: i32 = 0; i < ENEMY_MAX && made < count; i++) {
    const at: i32 = i * ENEMY_WORDS
    if (at >= 0 && at + 9 < ENEMIES.length && ENEMIES[at] === 0.0) {
      // An edge point at least 200 units from the ship: try a few, keep the last.
      let x: f64 = 0.0
      let y: f64 = 0.0
      for (let t: i32 = 0; t < 6; t++) {
        const side: f64 = Math.floor(random() * 4.0)
        const along: f64 = random()
        x = MARGIN + along * (ARENA_W - 2.0 * MARGIN)
        y = MARGIN + along * (ARENA_H - 2.0 * MARGIN)
        if (side === 0.0) {
          x = MARGIN
        } else if (side === 1.0) {
          x = ARENA_W - MARGIN
        } else if (side === 2.0) {
          y = MARGIN
        } else {
          y = ARENA_H - MARGIN
        }
        const dx: f64 = x - SHIP[SHIP_X]
        const dy: f64 = y - SHIP[SHIP_Y]
        if (dx * dx + dy * dy > 40000.0) {
          t = 6
        }
      }
      const pick: f64 = random()
      let kind: i32 = KIND_DIAMOND
      if (wave >= 2.0 && pick < 0.3) {
        kind = KIND_SQUARE
      } else if (wave >= 3.0 && pick < 0.5) {
        kind = KIND_DART
      }
      const angle: f64 = random() * 6.283185307179586
      ENEMIES[at] = 1.0
      ENEMIES[at + 1] = x
      ENEMIES[at + 2] = y
      ENEMIES[at + 3] = x
      ENEMIES[at + 4] = y
      ENEMIES[at + 5] = Math.cos(angle) * 1.6
      ENEMIES[at + 6] = Math.sin(angle) * 1.6
      ENEMIES[at + 7] = toF64(kind)
      ENEMIES[at + 8] = kind === KIND_SQUARE ? 3.0 : 1.0
      ENEMIES[at + 9] = random() * 6.283185307179586
      made++
    }
  }
  emit(EV_WAVE, ARENA_W * 0.5, ARENA_H * 0.5)
}

/** Clears the arena's enemies, shots and sparks. */
const clearArena = (): void => {
  for (let i: i32 = 0; i < ENEMIES.length; i++) {
    ENEMIES[i] = 0.0
  }
  for (let i: i32 = 0; i < SHOTS.length; i++) {
    SHOTS[i] = 0.0
  }
  for (let i: i32 = 0; i < SPARKS.length; i++) {
    SPARKS[i] = 0.0
  }
}

/** Starts a round: three lives, score 0, the ship in the middle, wave 1. */
const startRound = (): void => {
  clearArena()
  RUN[RUN_SCORE] = 0.0
  RUN[RUN_LIVES] = ARENA_LIVES
  RUN[RUN_WAVE] = 1.0
  RUN[RUN_OVER] = 0.0
  RUN[RUN_WAIT] = 0.0
  RUN[RUN_COOLDOWN] = 0.0
  RUN[RUN_SAFE] = SAFE_STEPS
  RUN[RUN_KILLS] = 0.0
  RUN[RUN_ROUND_STEPS] = 0.0
  SHIP[SHIP_X] = ARENA_W * 0.5
  SHIP[SHIP_Y] = ARENA_H * 0.5
  SHIP[SHIP_PX] = SHIP[SHIP_X]
  SHIP[SHIP_PY] = SHIP[SHIP_Y]
  SHIP[SHIP_AX] = 1.0
  SHIP[SHIP_AY] = 0.0
  spawnWave()
}

/**
 * Starts the game afresh from `seed`: the first round, no score, no rounds ended.
 *
 * @param seed the random seed, any whole number; the same seed plays the same game
 */
export const arenaReset = (seed: f64): void => {
  for (let i: i32 = 0; i < RUN_WORDS && i < RUN.length; i++) {
    RUN[i] = 0.0
  }
  for (let i: i32 = 0; i < CTRL.length; i++) {
    CTRL[i] = 0.0
  }
  EVENTS[0] = 0.0
  const s: f64 = Math.abs(Math.floor(seed)) % 2147483646.0
  RUN[RUN_SEED] = s + 1.0
  startRound()
  EVENTS[0] = 0.0
}

/** The enemies alive. */
export const arenaEnemies = (): i32 => {
  let n: i32 = 0
  for (let i: i32 = 0; i < ENEMY_MAX; i++) {
    const at: i32 = i * ENEMY_WORDS
    if (at >= 0 && at < ENEMIES.length && ENEMIES[at] !== 0.0) {
      n++
    }
  }
  return n
}

/** The shots in flight. */
export const arenaShots = (): i32 => {
  let n: i32 = 0
  for (let i: i32 = 0; i < SHOT_MAX; i++) {
    const at: i32 = i * SHOT_WORDS
    if (at >= 0 && at < SHOTS.length && SHOTS[at] !== 0.0) {
      n++
    }
  }
  return n
}

/** The sparks alive. */
export const arenaSparks = (): i32 => {
  let n: i32 = 0
  for (let i: i32 = 0; i < SPARK_MAX; i++) {
    const at: i32 = i * SPARK_WORDS
    if (at >= 0 && at < SPARKS.length && SPARKS[at] !== 0.0) {
      n++
    }
  }
  return n
}

/** Moves the ship by the control's move, held inside the walls, and turns it to the aim. */
const moveShip = (): void => {
  SHIP[SHIP_PX] = SHIP[SHIP_X]
  SHIP[SHIP_PY] = SHIP[SHIP_Y]
  // A move outside -1 to 1, NaN included, counts as none.
  let mx: f64 = CTRL[CTRL_MX] >= -1.0 && CTRL[CTRL_MX] <= 1.0 ? CTRL[CTRL_MX] : 0.0
  let my: f64 = CTRL[CTRL_MY] >= -1.0 && CTRL[CTRL_MY] <= 1.0 ? CTRL[CTRL_MY] : 0.0
  const len: f64 = Math.sqrt(mx * mx + my * my)
  if (len > 1.0) {
    mx = mx / len
    my = my / len
  }
  SHIP[SHIP_X] = Math.min(Math.max(SHIP[SHIP_X] + mx * SHIP_SPEED, MARGIN), ARENA_W - MARGIN)
  SHIP[SHIP_Y] = Math.min(Math.max(SHIP[SHIP_Y] + my * SHIP_SPEED, MARGIN), ARENA_H - MARGIN)
  const ax: f64 = CTRL[CTRL_AX]
  const ay: f64 = CTRL[CTRL_AY]
  const alen: f64 = Math.sqrt(ax * ax + ay * ay)
  if (alen > 0.0001 && alen < 1.0e12) {
    SHIP[SHIP_AX] = ax / alen
    SHIP[SHIP_AY] = ay / alen
  }
}

/** Fires a shot along the facing while fire is held and the gun is ready. */
const fire = (): void => {
  if (RUN[RUN_COOLDOWN] > 0.0) {
    RUN[RUN_COOLDOWN] = RUN[RUN_COOLDOWN] - 1.0
  }
  // Fire is held only at a number above 0, so a NaN or a negative holds nothing.
  if (!(CTRL[CTRL_FIRE] > 0.0) || RUN[RUN_COOLDOWN] > 0.0) {
    return
  }
  for (let i: i32 = 0; i < SHOT_MAX; i++) {
    const at: i32 = i * SHOT_WORDS
    if (at >= 0 && at + 7 < SHOTS.length && SHOTS[at] === 0.0) {
      const x: f64 = SHIP[SHIP_X] + SHIP[SHIP_AX] * 12.0
      const y: f64 = SHIP[SHIP_Y] + SHIP[SHIP_AY] * 12.0
      SHOTS[at] = 1.0
      SHOTS[at + 1] = x
      SHOTS[at + 2] = y
      SHOTS[at + 3] = x
      SHOTS[at + 4] = y
      SHOTS[at + 5] = SHIP[SHIP_AX] * SHOT_SPEED
      SHOTS[at + 6] = SHIP[SHIP_AY] * SHOT_SPEED
      SHOTS[at + 7] = SHOT_LIFE
      RUN[RUN_COOLDOWN] = SHOT_EVERY
      emit(EV_SHOT, x, y)
      return
    }
  }
}

/** Moves the enemies by their kinds. */
const moveEnemies = (): void => {
  const sx: f64 = SHIP[SHIP_X]
  const sy: f64 = SHIP[SHIP_Y]
  const pace: f64 = 1.0 + 0.08 * Math.min(RUN[RUN_WAVE], 10.0)
  for (let i: i32 = 0; i < ENEMY_MAX; i++) {
    const at: i32 = i * ENEMY_WORDS
    if (at >= 0 && at + 9 < ENEMIES.length && ENEMIES[at] !== 0.0) {
      const x: f64 = ENEMIES[at + 1]
      const y: f64 = ENEMIES[at + 2]
      ENEMIES[at + 3] = x
      ENEMIES[at + 4] = y
      const kind: i32 = toI32(ENEMIES[at + 7])
      let vx: f64 = ENEMIES[at + 5]
      let vy: f64 = ENEMIES[at + 6]
      const dx: f64 = sx - x
      const dy: f64 = sy - y
      const d: f64 = Math.max(Math.sqrt(dx * dx + dy * dy), 0.001)
      if (kind === KIND_DIAMOND) {
        // Steers toward the ship.
        vx = vx * 0.92 + (dx / d) * 0.12 * pace
        vy = vy * 0.92 + (dy / d) * 0.12 * pace
      } else if (kind === KIND_DART) {
        // Darts in bursts: a lunge every 90 steps, a glide between.
        if (toI32(RUN[RUN_STEPS] + toF64(i) * 7.0) % 90 === 0) {
          vx = (dx / d) * 4.2 * pace
          vy = (dy / d) * 4.2 * pace
        } else {
          vx = vx * 0.97
          vy = vy * 0.97
        }
      }
      let nx: f64 = x + vx
      let ny: f64 = y + vy
      if (nx < MARGIN || nx > ARENA_W - MARGIN) {
        vx = -vx
        nx = Math.min(Math.max(nx, MARGIN), ARENA_W - MARGIN)
      }
      if (ny < MARGIN || ny > ARENA_H - MARGIN) {
        vy = -vy
        ny = Math.min(Math.max(ny, MARGIN), ARENA_H - MARGIN)
      }
      ENEMIES[at + 1] = nx
      ENEMIES[at + 2] = ny
      ENEMIES[at + 5] = vx
      ENEMIES[at + 6] = vy
      ENEMIES[at + 9] = ENEMIES[at + 9] + (kind === KIND_SQUARE ? 0.03 : 0.08)
    }
  }
}

/** Moves the shots and hits the enemies they reach. */
const moveShots = (): void => {
  for (let i: i32 = 0; i < SHOT_MAX; i++) {
    const at: i32 = i * SHOT_WORDS
    if (at >= 0 && at + 7 < SHOTS.length && SHOTS[at] !== 0.0) {
      SHOTS[at + 3] = SHOTS[at + 1]
      SHOTS[at + 4] = SHOTS[at + 2]
      const x: f64 = SHOTS[at + 1] + SHOTS[at + 5]
      const y: f64 = SHOTS[at + 2] + SHOTS[at + 6]
      SHOTS[at + 1] = x
      SHOTS[at + 2] = y
      SHOTS[at + 7] = SHOTS[at + 7] - 1.0
      if (SHOTS[at + 7] <= 0.0 || x < 0.0 || x > ARENA_W || y < 0.0 || y > ARENA_H) {
        SHOTS[at] = 0.0
      } else {
        hitEnemy(at, x, y)
      }
    }
  }
}

/** The shot at `shot`, at `x`, `y`, against every enemy: the first it reaches takes it. */
const hitEnemy = (shot: i32, x: f64, y: f64): void => {
  for (let e: i32 = 0; e < ENEMY_MAX; e++) {
    const at: i32 = e * ENEMY_WORDS
    if (at >= 0 && at + 9 < ENEMIES.length && ENEMIES[at] !== 0.0 && shot >= 0 && shot < SHOTS.length) {
      const kind: i32 = toI32(ENEMIES[at + 7])
      const r: f64 = enemyRadius(kind) + 3.0
      const dx: f64 = ENEMIES[at + 1] - x
      const dy: f64 = ENEMIES[at + 2] - y
      if (dx * dx + dy * dy < r * r) {
        SHOTS[shot] = 0.0
        ENEMIES[at + 8] = ENEMIES[at + 8] - 1.0
        if (ENEMIES[at + 8] <= 0.0) {
          ENEMIES[at] = 0.0
          RUN[RUN_SCORE] = RUN[RUN_SCORE] + enemyPoints(kind)
          RUN[RUN_KILLS] = RUN[RUN_KILLS] + 1.0
          burst(ENEMIES[at + 1], ENEMIES[at + 2], toF64(kind), SPARK_BURST)
          emit(EV_EXPLODE, ENEMIES[at + 1], ENEMIES[at + 2])
        } else {
          // A hit pushes it back along the shot.
          ENEMIES[at + 5] = ENEMIES[at + 5] + SHOTS[shot + 5] * 0.2
          ENEMIES[at + 6] = ENEMIES[at + 6] + SHOTS[shot + 6] * 0.2
          burst(x, y, toF64(kind), 3)
          emit(EV_HIT, x, y)
        }
        return
      }
    }
  }
}

/** Ages the sparks. */
const moveSparks = (): void => {
  for (let i: i32 = 0; i < SPARK_MAX; i++) {
    const at: i32 = i * SPARK_WORDS
    if (at >= 0 && at + 8 < SPARKS.length && SPARKS[at] !== 0.0) {
      SPARKS[at + 3] = SPARKS[at + 1]
      SPARKS[at + 4] = SPARKS[at + 2]
      SPARKS[at + 1] = SPARKS[at + 1] + SPARKS[at + 5]
      SPARKS[at + 2] = SPARKS[at + 2] + SPARKS[at + 6]
      SPARKS[at + 5] = SPARKS[at + 5] * 0.93
      SPARKS[at + 6] = SPARKS[at + 6] * 0.93
      SPARKS[at + 7] = SPARKS[at + 7] - 1.0
      if (SPARKS[at + 7] <= 0.0) {
        SPARKS[at] = 0.0
      }
    }
  }
}

/** The ship against the enemies: one that touches it, while it is not safe, takes a life. */
const hitShip = (): void => {
  if (RUN[RUN_SAFE] > 0.0) {
    RUN[RUN_SAFE] = RUN[RUN_SAFE] - 1.0
    return
  }
  const sx: f64 = SHIP[SHIP_X]
  const sy: f64 = SHIP[SHIP_Y]
  for (let e: i32 = 0; e < ENEMY_MAX; e++) {
    const at: i32 = e * ENEMY_WORDS
    if (at >= 0 && at + 9 < ENEMIES.length && ENEMIES[at] !== 0.0) {
      const r: f64 = enemyRadius(toI32(ENEMIES[at + 7])) + SHIP_RADIUS - 3.0
      const dx: f64 = ENEMIES[at + 1] - sx
      const dy: f64 = ENEMIES[at + 2] - sy
      if (dx * dx + dy * dy < r * r) {
        loseLife()
        return
      }
    }
  }
}

/** The ship is hit: a life goes, the enemies near it are blown away, and the camera shakes. */
const loseLife = (): void => {
  const sx: f64 = SHIP[SHIP_X]
  const sy: f64 = SHIP[SHIP_Y]
  RUN[RUN_LIVES] = RUN[RUN_LIVES] - 1.0
  RUN[RUN_SAFE] = SAFE_STEPS
  RUN[RUN_SHAKE] = 1.0
  for (let e: i32 = 0; e < ENEMY_MAX; e++) {
    const at: i32 = e * ENEMY_WORDS
    if (at >= 0 && at + 9 < ENEMIES.length && ENEMIES[at] !== 0.0) {
      const dx: f64 = ENEMIES[at + 1] - sx
      const dy: f64 = ENEMIES[at + 2] - sy
      if (dx * dx + dy * dy < 120.0 * 120.0) {
        ENEMIES[at] = 0.0
        burst(ENEMIES[at + 1], ENEMIES[at + 2], ENEMIES[at + 7], 4)
      }
    }
  }
  burst(sx, sy, 3.0, SPARK_BURST)
  if (RUN[RUN_LIVES] <= 0.0) {
    RUN[RUN_LIVES] = 0.0
    RUN[RUN_OVER] = 1.0
    RUN[RUN_WAIT] = ROUND_GAP
    RUN[RUN_ROUNDS] = RUN[RUN_ROUNDS] + 1.0
    emit(EV_DEATH, sx, sy)
  } else {
    emit(EV_SHIP_HIT, sx, sy)
  }
}

/** Raises the best score to the score, which a shot still flying after the round ends can raise too. */
const keepBest = (): void => {
  if (RUN[RUN_SCORE] > RUN[RUN_BEST]) {
    RUN[RUN_BEST] = RUN[RUN_SCORE]
  }
}

/**
 * Runs one step from CTRL: the ship moves and fires, the shots, enemies and
 * sparks move, the hits land, and a cleared arena starts the next wave. A
 * round over waits ROUND_GAP steps and starts the next. EVENTS holds what the
 * step did.
 */
export const arenaStep = (): void => {
  EVENTS[0] = 0.0
  RUN[RUN_STEPS] = RUN[RUN_STEPS] + 1.0
  RUN[RUN_SHAKE] = Math.max(RUN[RUN_SHAKE] - 0.04, 0.0)
  if (RUN[RUN_OVER] !== 0.0) {
    // The round is over: the enemies keep moving, the ship is gone.
    SHIP[SHIP_PX] = SHIP[SHIP_X]
    SHIP[SHIP_PY] = SHIP[SHIP_Y]
    moveShots()
    moveEnemies()
    moveSparks()
    keepBest()
    RUN[RUN_WAIT] = RUN[RUN_WAIT] - 1.0
    if (RUN[RUN_WAIT] <= 0.0) {
      startRound()
    }
    return
  }
  RUN[RUN_ROUND_STEPS] = RUN[RUN_ROUND_STEPS] + 1.0
  moveShip()
  fire()
  moveShots()
  moveEnemies()
  moveSparks()
  hitShip()
  keepBest()
  if (RUN[RUN_OVER] === 0.0 && arenaEnemies() === 0) {
    if (RUN[RUN_WAIT] <= 0.0) {
      RUN[RUN_WAIT] = WAVE_GAP
    }
    RUN[RUN_WAIT] = RUN[RUN_WAIT] - 1.0
    if (RUN[RUN_WAIT] <= 0.0) {
      RUN[RUN_WAVE] = RUN[RUN_WAVE] + 1.0
      spawnWave()
    }
  }
}

/**
 * The attract-mode bot: fills CTRL to aim at and shoot the nearest enemy,
 * backing away from any that come close and otherwise circling the middle.
 */
export const arenaBot = (): void => {
  const sx: f64 = SHIP[SHIP_X]
  const sy: f64 = SHIP[SHIP_Y]
  let best: f64 = 1.0e18
  let tx: f64 = 0.0
  let ty: f64 = 0.0
  // The push away from every enemy close by, nearer ones harder.
  let fx: f64 = 0.0
  let fy: f64 = 0.0
  for (let e: i32 = 0; e < ENEMY_MAX; e++) {
    const at: i32 = e * ENEMY_WORDS
    if (at >= 0 && at + 9 < ENEMIES.length && ENEMIES[at] !== 0.0) {
      const dx: f64 = ENEMIES[at + 1] - sx
      const dy: f64 = ENEMIES[at + 2] - sy
      const d2: f64 = dx * dx + dy * dy
      if (d2 < best) {
        best = d2
        // Leads the target by its velocity over the shot's flight.
        const lead: f64 = Math.sqrt(d2) / SHOT_SPEED
        tx = dx + ENEMIES[at + 5] * lead
        ty = dy + ENEMIES[at + 6] * lead
      }
      if (d2 < 150.0 * 150.0) {
        const d: f64 = Math.max(Math.sqrt(d2), 1.0)
        fx = fx - ((dx / d) * (150.0 - d)) / 150.0
        fy = fy - ((dy / d) * (150.0 - d)) / 150.0
      }
    }
  }
  // Drifts toward the middle, round it, when nothing pushes.
  const t: f64 = RUN[RUN_STEPS] * 0.01
  const cx: f64 = ARENA_W * 0.5 + Math.cos(t) * 120.0 - sx
  const cy: f64 = ARENA_H * 0.5 + Math.sin(t) * 80.0 - sy
  const cd: f64 = Math.max(Math.sqrt(cx * cx + cy * cy), 1.0)
  const pull: f64 = Math.min(cd / 100.0, 1.0) * 0.5
  const mx: f64 = fx * 2.0 + (cx / cd) * pull
  const my: f64 = fy * 2.0 + (cy / cd) * pull
  const ml: f64 = Math.max(Math.sqrt(mx * mx + my * my), 1.0)
  CTRL[CTRL_MX] = mx / ml
  CTRL[CTRL_MY] = my / ml
  if (best < 1.0e18) {
    CTRL[CTRL_AX] = tx
    CTRL[CTRL_AY] = ty
    CTRL[CTRL_FIRE] = 1.0
  } else {
    CTRL[CTRL_AX] = 0.0
    CTRL[CTRL_AY] = 0.0
    CTRL[CTRL_FIRE] = 0.0
  }
}
