// bench/gfx-terrain: the terrain demo's renderer (examples/gfx/demos/terrain-sim.ts)
// drawing into its own buffer, with nothing presented, so it needs no GPU.
// It makes the maps at `--side` texels a side (default 2048), draws `--frames`
// frames (default 30) of `--size` (default 1920x1080) at the camera's place
// `--time` seconds along its path (default 30, the same every frame) and
// prints the last frame's hash and the frames' wall time:
//
//   main [--side N] [--size WxH] [--frames N] [--time T] [--grid]
//
// The figures are the render alone: no upload, no present and no pixel-art
// chain, which the demo adds on the GPU. The hash is FNV-1a over the frame's
// 0xRRGGBB pixels; bench/gfx-terrain/frame.c, its C twin, prints the same
// hash for the same flags, which is how bench/gfx-terrain/run.mjs and
// tests/gfx/checks/terrain.js hold the two to one another. `--grid` adds the
// frame as 16 by 9 cells of each one's mean `r,g,b`, the form the demo's
// `--grid` prints, which tests/gfx/checks/terrain.js compares with the demo's
// `--style none --scale 1` frame. Making the maps is not timed. The thread
// count is NISH_NUM_THREADS's (every core by default). bench/run.mjs counts
// one 320x180 frame of a 256-texel map under `--instructions`.
import { argv } from "nish:process"
import {
  TERRAIN_HEIGHT_MAX,
  TERRAIN_SIDE_MAX,
  TERRAIN_SIDE_MIN,
  TERRAIN_WIDTH_MAX,
  terrainInit,
  terrainRender,
} from "../../examples/gfx/demos/terrain-sim.ts"

/** The frames when `--frames` is not given. */
const FRAMES: i32 = 30
/** Where the camera is on its path when `--time` is not given, in seconds. */
const TIME: f64 = 30.0
/** The horizon's lift the demo starts at (examples/gfx/demos/terrain.ts PITCH_BASE). */
const PITCH: f64 = 0.06
/** The grid's cells across and down, as the demo's `--grid` prints them. */
const COLUMNS: i32 = 16
const ROWS: i32 = 9
/** Where the frames go: the largest the renderer draws. */
const TARGET = new Int32Array(8294400)

/** The number after flag `name` in `args`, or `fallback`. */
const flagNumber = (args: string[], name: string, fallback: f64): f64 => {
  for (let i: i32 = 1; i < toI32(args.length) - 1; i++) {
    if (args[i] === name) {
      const v: f64 = Number(args[i + 1])
      return v >= 0.0 && v <= 1.0e9 ? v : -1.0
    }
  }
  return fallback
}

/** The text after flag `name` in `args`, or `fallback`. */
const flagText = (args: string[], name: string, fallback: string): string => {
  for (let i: i32 = 1; i < toI32(args.length) - 1; i++) {
    if (args[i] === name) {
      return args[i + 1]
    }
  }
  return fallback
}

/** Whether flag `name` is in `args`. */
const flagGiven = (args: string[], name: string): boolean => {
  for (let i: i32 = 1; i < toI32(args.length); i++) {
    if (args[i] === name) {
      return true
    }
  }
  return false
}

/** FNV-1a over the first `count` pixels of TARGET, each as its three bytes, red first. */
const hashOf = (count: i32): u32 => {
  let h: u32 = 2166136261
  for (let i: i32 = 0; i < count && i < TARGET.length; i++) {
    const p: i32 = TARGET[i]
    h = (h ^ toU32((p >> 16) & 255)) * 16777619
    h = (h ^ toU32((p >> 8) & 255)) * 16777619
    h = (h ^ toU32(p & 255)) * 16777619
  }
  return h
}

/** The frame in TARGET, `width` by `height`, as COLUMNS by ROWS cells of each one's mean `r,g,b`. */
const gridOf = (wide: i32, high: i32): string => {
  const width: i32 = wide & 4095
  const height: i32 = high & 4095
  const lines: string[] = []
  for (let row: i32 = 0; row < ROWS; row++) {
    const cells: string[] = []
    const y0: i32 = toI32(Math.floor((toF64(row) * toF64(height)) / toF64(ROWS)))
    const y1: i32 = toI32(Math.floor((toF64(row + 1) * toF64(height)) / toF64(ROWS)))
    for (let column: i32 = 0; column < COLUMNS; column++) {
      const x0: i32 = toI32(Math.floor((toF64(column) * toF64(width)) / toF64(COLUMNS)))
      const x1: i32 = toI32(Math.floor((toF64(column + 1) * toF64(width)) / toF64(COLUMNS)))
      let r: f64 = 0.0
      let g: f64 = 0.0
      let b: f64 = 0.0
      let n: f64 = 0.0
      for (let y: i32 = y0; y < y1; y++) {
        for (let x: i32 = x0; x < x1; x++) {
          const at: i32 = (y & 4095) * width + (x & 4095)
          if (at < TARGET.length) {
            const p: i32 = TARGET[at]
            r = r + toF64((p >> 16) & 255)
            g = g + toF64((p >> 8) & 255)
            b = b + toF64(p & 255)
            n = n + 1.0
          }
        }
      }
      const d: f64 = n > 0.0 ? n : 1.0
      cells.push(`${Math.round(r / d)},${Math.round(g / d)},${Math.round(b / d)}`)
    }
    lines.push(cells.join(" "))
  }
  return lines.join("\n")
}

/** Draws one frame: a function of its own, so what the frame makes is released when it returns. */
const drawOne = (width: i32, height: i32, time: f64): boolean =>
  terrainRender(TARGET, width, height, time, 0.0, PITCH)

export const main = (): i32 => {
  const args = argv
  const side: f64 = flagNumber(args, "--side", toF64(TERRAIN_SIDE_MAX))
  const frames: f64 = flagNumber(args, "--frames", toF64(FRAMES))
  const time: f64 = flagNumber(args, "--time", TIME)
  const size: string = flagText(args, "--size", "1920x1080")
  const x: i32 = size.indexOf("x")
  let width: f64 = -1.0
  let height: f64 = -1.0
  if (x > 0 && x < size.length) {
    width = Number(size.substring(0, x))
    height = Number(size.substring(x + 1, size.length))
  }
  if (
    !(width >= 1.0 && width <= toF64(TERRAIN_WIDTH_MAX) && Math.floor(width) === width) ||
    !(height >= 1.0 && height <= toF64(TERRAIN_HEIGHT_MAX) && Math.floor(height) === height)
  ) {
    console.error(`--size takes WxH, 1x1 up to ${TERRAIN_WIDTH_MAX}x${TERRAIN_HEIGHT_MAX}, not ${size}`)
    return 2
  }
  if (!(frames >= 1.0 && frames <= 100000.0 && Math.floor(frames) === frames)) {
    console.error("--frames takes a whole 1 to 100000")
    return 2
  }
  if (!(time >= 0.0 && time <= 100000.0)) {
    console.error("--time takes seconds, 0 to 100000")
    return 2
  }
  if (!terrainInit(toI32(side))) {
    console.error(`--side takes a power of two, ${TERRAIN_SIDE_MIN} to ${TERRAIN_SIDE_MAX}`)
    return 2
  }
  const w: i32 = toI32(width) & 4095
  const h: i32 = toI32(height) & 4095
  const n: i32 = toI32(frames)
  const start: i64 = Arena.mark()
  let after: i64 = start
  const t0: i64 = monotonicNanos()
  for (let f: i32 = 0; f < n; f++) {
    if (!drawOne(w, h, time)) {
      console.error("terrain: the frame was not drawn")
      return 1
    }
    if (f === 0) {
      after = Arena.mark()
    }
  }
  const t1: i64 = monotonicNanos()
  const held: f64 = toF64(Arena.mark()) - toF64(after)
  const ms: f64 = (toF64(t1) - toF64(t0)) / 1.0e6
  const per: f64 = ms / frames
  const mpps: f64 = per > 0.0 ? (width * height) / (per * 1000.0) : 0.0
  console.log(
    `terrain side ${toI32(side)} size ${w}x${h} frames ${n} hash ${hashOf(w * h)} ms ${ms} per-frame ${per} mpps ${mpps} held ${held}`
  )
  if (flagGiven(args, "--grid")) {
    console.log(gridOf(w, h))
  }
  return 0
}
