// examples/gfx/demos/harness.ts's statistics over synthetic frame times, one
// line a case, which tests/gfx/checks/harness.js pins: the median (the middle
// time, or the mean of the middle two), the 1% low (1000 over the mean of the
// slowest ceil(n / 100) times) and the 99th percentile by nearest rank. Then
// one frame offscreen, after which adapterName copies the adapter's name
// whole into a 256-byte buffer and only its first 4 bytes into a 4-byte one.
// Then three frames offscreen on the real clock, the second stalled by a busy
// wait of 300 ms: frameTimeMs answers 0 on the first and more than 250 on the
// third, so the loop's clamp of a long frame does not reach it.
// It answers 77 when no GPU adapter answers, which the check reads as a skip.
import { adapterName, App, frameTimeMs, GFX_EXIT_NO_ADAPTER, runApp } from "nish/gfx"
import { monotonicNanos } from "nish:process"
import { demoStat, frameStats, STAT_LOW1_FPS, STAT_MEDIAN_MS, STAT_P99_MS } from "../../../examples/gfx/demos/harness.ts"

const TIMES = new Float64Array(300)

/** Prints `name`, then the statistics of the first `count` of TIMES. */
const line = (name: string, count: i32): void => {
  frameStats(TIMES, count)
  console.log(
    `${name} median ${demoStat(STAT_MEDIAN_MS)} low1 ${demoStat(STAT_LOW1_FPS)} p99 ${demoStat(STAT_P99_MS)}`
  )
}

/** Sets TIMES[0..n) to `ms`. */
const fill = (n: i32, ms: f64): void => {
  for (let i: i32 = 0; i < n && i < TIMES.length; i++) {
    TIMES[i] = ms
  }
}

/** The frame: nothing is drawn but the clear. */
const blank = (alpha: f64): void => {}

// What each stalled-run frame read from frameTimeMs, and the frames so far.
const SEEN = new Float64Array(3)
const SEEN_COUNT = new Float64Array(1)

// How long the second frame of the stalled run busy-waits, in ms: past the
// loop's 250 ms clamp.
const STALL_MS: f64 = 300.0

/** A frame of the stalled run: records frameTimeMs, and stalls the second. */
const stalled = (alpha: f64): void => {
  const n: i32 = toI32(SEEN_COUNT[0])
  if (n >= 0 && n < SEEN.length) {
    SEEN[n] = frameTimeMs()
  }
  SEEN_COUNT[0] = SEEN_COUNT[0] + 1.0
  if (n === 1) {
    const began: f64 = toF64(monotonicNanos()) / 1000000.0
    while (toF64(monotonicNanos()) / 1000000.0 - began < STALL_MS) {}
  }
}

export const main = (): i32 => {
  // 1 to 100 ms, shuffled by a stride of 37: an even count.
  for (let i: i32 = 0; i < 100 && i < TIMES.length; i++) {
    TIMES[i] = toF64(((i * 37) % 100) + 1)
  }
  line("hundred", 100)
  // An odd count, out of order.
  TIMES[0] = 5.0
  TIMES[1] = 1.0
  TIMES[2] = 4.0
  TIMES[3] = 2.0
  TIMES[4] = 3.0
  line("five", 5)
  // 300 frames of 10 ms but 3 of 40 ms: the slowest 1% is those 3.
  fill(300, 10.0)
  TIMES[17] = 40.0
  TIMES[150] = 40.0
  TIMES[299] = 40.0
  line("spikes", 300)
  // No frames, and a count past the array: read as the array's length.
  line("empty", 0)
  line("past", 100000)

  const app = new App(blank)
  app.offscreen = true
  app.width = 64
  app.height = 64
  app.frames = 1
  const status = runApp(app)
  if (status === GFX_EXIT_NO_ADAPTER) {
    return status
  }
  const whole = new Array<u8>(256)
  const short = new Array<u8>(4)
  const n: i32 = adapterName(whole)
  const m: i32 = adapterName(short)
  let same: boolean = m === 4
  for (let i: i32 = 0; i < 4 && i < short.length && i < whole.length; i++) {
    same = same && short[i] === whole[i]
  }
  console.log(`adapter whole ${n > 4 && n <= 256 ? "fits" : `${n}`} short ${m} prefix ${same}`)

  const slow = new App(stalled)
  slow.offscreen = true
  slow.width = 64
  slow.height = 64
  slow.frames = 3
  const slowStatus = runApp(slow)
  console.log(`frame time first ${SEEN[0]} stalled ${SEEN[2] > 250.0 ? "over 250" : `${SEEN[2]}`} drawn ${SEEN_COUNT[0]}`)
  return status !== 0 ? status : slowStatus
}
