// examples/gfx/demos/ballpark-game.ts: the ballpark's ball, its count and its
// camera (WP117 S5). Nothing here reads the input or the clock, so a page that
// draws one frame plays the same game as the one in a window.
//
// The ball is on the tee until it is hit. It then rides its curve at one speed,
// because nish/gfx/curve measures by distance, and once it is down the count
// goes up by one and the scoreboard is painted again, until the count is the
// most the board has room for. The ball lies there for a moment, and is back on
// the tee.
// smoke: skip the module has no main; ballpark.ts links it, and tests/gfx.js runs that
import { ballparkFlight, ballparkFlown } from "./ballpark-place.ts"
import { BALLPARK_MOST_RUNS, ballparkRepaint } from "./ballpark-pictures.ts"
import { ballparkBall, ballparkDraw, ballparkFrames, ballparkSetup } from "./ballpark-scene.ts"

/** How fast the ball flies, in metres a second. */
const SPEED: f64 = 21.0
/** How long it lies where it landed, in seconds. */
const REST: f64 = 0.9

/** Where the camera swings round, how far off and how high it is, and the height it looks at. */
const MIDDLE: f64 = -14.0
const AWAY: f64 = 29.0
const HIGH: f64 = 6.2
const LOOK: f64 = 2.9
/** How far it swings to each side, in radians. */
const SWING: f64 = 0.3
/** How quickly it swings: there and back takes about a minute. */
const PACE: f64 = 0.1

const GAME = new Float64Array(6)
/** Whether the scene was made. */
const READY: i32 = 0
/** What the ball is doing: TEE, FLYING or DOWN. */
const PHASE: i32 = 1
/** How far it has flown, in metres. */
const FLOWN: i32 = 2
/** How long it has been down, in seconds. */
const LAIN: i32 = 3
/** The home runs on the board. */
const RUNS: i32 = 4
/** 1 once the scoreboard could not be painted again. */
const STALE: i32 = 5

const TEE: f64 = 0.0
const FLYING: f64 = 1.0
const DOWN: f64 = 2.0

const BALL = new Float32Array(3)
const EYE = new Float64Array(3)
const AT = new Float64Array(3)

/** Puts the ball where it has flown to. */
const moved = (): void => {
  ballparkFlown(GAME[FLOWN], BALL)
  ballparkBall(BALL)
}

/** Makes the scene, with the ball on the tee and no home runs, before the first frame. */
export const ballparkGameSetup = (): void => {
  GAME[READY] = ballparkSetup() ? 1.0 : 0.0
  GAME[PHASE] = TEE
  GAME[FLOWN] = 0.0
  GAME[LAIN] = 0.0
  GAME[RUNS] = 0.0
  GAME[STALE] = 0.0
  moved()
}

/** Hits the ball. One that is not on the tee flies on: it is not hit twice. */
export const ballparkHit = (): void => {
  if (GAME[PHASE] === TEE) {
    GAME[PHASE] = FLYING
  }
}

/** The ball is down: one more home run and the scoreboard painted again, unless the board is full. */
const landed = (): void => {
  GAME[PHASE] = DOWN
  GAME[LAIN] = 0.0
  if (GAME[RUNS] < toF64(BALLPARK_MOST_RUNS)) {
    GAME[RUNS] = GAME[RUNS] + 1.0
    if (!ballparkRepaint(toI32(GAME[RUNS]))) {
      GAME[STALE] = 1.0
    }
  }
}

/**
 * Moves the ball on.
 *
 * @param seconds the time since the last step, which `nish/gfx` holds to a quarter of a second
 */
export const ballparkGameStep = (seconds: f64): void => {
  if (GAME[PHASE] === FLYING) {
    GAME[FLOWN] = Math.min(GAME[FLOWN] + SPEED * seconds, ballparkFlight())
    if (GAME[FLOWN] >= ballparkFlight()) {
      landed()
    }
  } else if (GAME[PHASE] === DOWN) {
    GAME[LAIN] = GAME[LAIN] + seconds
    if (GAME[LAIN] >= REST) {
      GAME[PHASE] = TEE
      GAME[FLOWN] = 0.0
    }
  }
  moved()
}

/**
 * Draws the ballpark as the camera sees it. The camera swings slowly from one
 * side to the other, so that the fence and the scoreboard stay in front of it.
 *
 * @param time the camera's clock, in seconds
 * @param width the picture's width in pixels
 * @param height the picture's height in pixels
 */
export const ballparkGameDraw = (time: f64, width: f64, height: f64): void => {
  if (GAME[READY] === 0.0) {
    return
  }
  const turn: f64 = SWING * Math.sin(time * PACE)
  EYE[0] = AWAY * Math.sin(turn)
  EYE[1] = HIGH
  EYE[2] = MIDDLE + AWAY * Math.cos(turn)
  AT[0] = 0.0
  AT[1] = LOOK
  AT[2] = MIDDLE
  // A tall window opens the lens, so that a phone keeps the scoreboard in
  // view for most of the swing. The fence's ends are mostly outside it.
  const tall: f64 = Math.max(height / Math.max(width, 1.0), 1.0)
  ballparkDraw(EYE, AT, Math.min(2.0 * Math.atan2(0.44 * tall, 1.0), 1.9))
}

/** Whether the scene was made and the scoreboard shows every home run there was. */
export const ballparkGameSound = (): boolean => GAME[READY] !== 0.0 && GAME[STALE] === 0.0

/**
 * The game as the `--held` line has it.
 *
 * @returns one line of JSON: whether the scene was made, how far the ball has
 * flown, where it is, the home runs on the board and the scenes drawn
 */
export const ballparkGameHeld = (): string =>
  `{"ready":${GAME[READY]},"flown":${GAME[FLOWN]},"ball":[${BALL[0]},${BALL[1]},${BALL[2]}],"runs":${GAME[RUNS]},"scenes":${ballparkFrames()}}`
