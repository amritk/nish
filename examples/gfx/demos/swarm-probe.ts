// The draw-cap probe's timers (scratch branch only): each frame's sim step,
// SpriteBatch fill, batch end and the interval since the last frame began,
// in milliseconds, kept in arrays made once, then each one's median and p95.
import { monotonicNanos } from "nish:process"

// The frames the probe keeps at most.
const PROBE_CAP: i32 = 16384
// The columns a frame keeps: sim, fill, end, interval, frame body.
const PROBE_COLUMNS: i32 = 5
const PROBE = new Float64Array(16384 * 5)
// [0] frames seen, [1] frames kept, [2] warm-up frames, [3] last frame's start, [4] probing (1) or not.
const PROBE_STATE = new Float64Array(5)
const SORTED = new Float64Array(16384)

/** Now in milliseconds. */
export const probeNow = (): f64 => toF64(monotonicNanos()) / 1000000.0

/** Starts probing after `warm` frames. */
export const probeStart = (warm: i32): void => {
  PROBE_STATE[2] = toF64(warm)
  PROBE_STATE[4] = 1.0
}

/** Whether `--probe` is on. */
export const probing = (): boolean => PROBE_STATE[4] !== 0.0

/** Records a frame that began at `t0`, with its marks `t1` (sim done), `t2` (fill done) and `t3` (end done). */
export const probeFrame = (t0: f64, t1: f64, t2: f64, t3: f64): void => {
  const seen: f64 = PROBE_STATE[0]
  const last: f64 = PROBE_STATE[3]
  PROBE_STATE[0] = seen + 1.0
  PROBE_STATE[3] = t0
  if (seen <= PROBE_STATE[2]) {
    return
  }
  const kept: i32 = toI32(PROBE_STATE[1])
  if (kept < 0 || kept >= PROBE_CAP) {
    return
  }
  const at: i32 = kept * PROBE_COLUMNS
  if (at >= 0 && at + 4 < PROBE.length) {
    PROBE[at] = t1 - t0
    PROBE[at + 1] = t2 - t1
    PROBE[at + 2] = t3 - t2
    PROBE[at + 3] = t0 - last
    PROBE[at + 4] = t3 - t0
  }
  PROBE_STATE[1] = toF64(kept + 1)
}

/** Column `c`'s value at quantile `q` over the kept frames. */
const quantile = (c: i32, q: f64): f64 => {
  const n: i32 = toI32(PROBE_STATE[1])
  for (let i: i32 = 0; i < n && i < SORTED.length; i++) {
    const at: i32 = i * PROBE_COLUMNS + c
    SORTED[i] = at >= 0 && at < PROBE.length ? PROBE[at] : 0.0
  }
  // Insertion sort: a few hundred values, once.
  for (let i: i32 = 1; i < n && i < SORTED.length; i++) {
    const v: f64 = SORTED[i]
    let j: i32 = i - 1
    while (j >= 0 && SORTED[j] > v) {
      if (j + 1 < SORTED.length) {
        SORTED[j + 1] = SORTED[j]
      }
      j = j - 1
    }
    const to: i32 = j + 1
    if (to >= 0 && to < SORTED.length) {
      SORTED[to] = v
    }
  }
  if (n <= 0) {
    return 0.0
  }
  const k: i32 = toI32(Math.floor(q * toF64(n - 1)))
  return k >= 0 && k < SORTED.length ? SORTED[k] : 0.0
}

/** A value to three decimals. */
const ms = (v: f64): string => `${Math.round(v * 1000.0) / 1000.0}`

/** Prints the probe's line: the kept frames, then each column's median and p95. */
export const probeReport = (drawn: i32, cap: i32): void => {
  const names: string[] = ["sim", "fill", "end", "interval", "body"]
  const parts: string[] = []
  for (let c: i32 = 0; c < PROBE_COLUMNS; c++) {
    const name: string = c < names.length ? names[c] : "?"
    parts.push(`"${name}Med":${ms(quantile(c, 0.5))},"${name}P95":${ms(quantile(c, 0.95))}`)
  }
  // The upload loop writes 256-record chunks of 16 floats, up to the drawn records and the framebuffer's.
  const chunks: f64 = Math.ceil((toF64(drawn) + 1.0) / 256.0)
  console.log(
    `probe {"frames":${toI32(PROBE_STATE[1])},"drawn":${drawn},"cap":${cap},"uploadBytes":${chunks * 16384.0},${parts.join(",")}}`
  )
}
