// bench/gfx-raytrace: the ray tracer of examples/gfx/demos/raytrace.ts
// (examples/gfx/demos/raytrace-kernel.ts) refining one still frame into its
// own buffer, with nothing presented, so it needs no GPU. It traces
// `--samples` samples (default 16) of every pixel of a `--size` frame
// (default 640x360) from the demo's starting camera turned `--yaw` radians
// (default 0), tone maps the sum, and prints its hash and the samples' wall
// time:
//
//   main [--size WxH] [--samples N] [--yaw A] [--scalar] [--grid] [--cells CxR]
//
// The hash is FNV-1a over the tone-mapped frame's 0xRRGGBB pixels;
// bench/gfx-raytrace/frame.c, its C twin, prints the same hash for the same
// flags, which is how bench/gfx-raytrace/run.mjs and
// tests/gfx/checks/raytrace.js hold the two to one another. `--scalar` runs
// the sphere test a sphere at a time instead of in f32x4; the hash is the
// same. `--grid` adds the frame as `--cells` (default 16x9) cells of each
// one's mean `r,g,b`. The thread count is NISH_NUM_THREADS's (every core by
// default). bench/run.mjs counts 4 samples of a 160x90 frame under
// `--instructions`.
import { argv } from "nish:process"
import {
  RAYTRACE_HEIGHT_MAX,
  RAYTRACE_WIDTH_MAX,
  raytraceCamera,
  raytraceSample,
  raytraceSetSimd,
  raytraceTonemap,
} from "../../examples/gfx/demos/raytrace-kernel.ts"

/** The camera the demo starts at (examples/gfx/demos/raytrace.ts). */
const PITCH: f64 = 0.3
const DISTANCE: f64 = 7.0
/** Where the frame goes: the largest the tracer draws. */
const TARGET = new Int32Array(2073600)

/** The number after flag `name` in `args`, or `fallback`. */
const flagNumber = (args: string[], name: string, fallback: f64): f64 => {
  for (let i: i32 = 1; i < toI32(args.length) - 1; i++) {
    if (args[i] === name) {
      const v: f64 = Number(args[i + 1])
      return v >= -1.0e9 && v <= 1.0e9 ? v : -1.0e10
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

/** `WxH` as its two whole numbers, each 1 to `wide` and `high`, or -1 for either when it is not one. */
const sizeOf = (text: string, wide: i32, high: i32): i32[] => {
  const x: i32 = text.indexOf("x")
  let w: f64 = -1.0
  let h: f64 = -1.0
  if (x > 0 && x < text.length) {
    w = Number(text.substring(0, x))
    h = Number(text.substring(x + 1, text.length))
  }
  const good: boolean =
    w >= 1.0 && w <= toF64(wide) && Math.floor(w) === w && h >= 1.0 && h <= toF64(high) && Math.floor(h) === h
  return good ? [toI32(w), toI32(h)] : [-1, -1]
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

/** The frame in TARGET, `width` by `height`, as `columns` by `rows` cells of each one's mean `r,g,b`. */
const gridOf = (wide: i32, high: i32, columns: i32, rows: i32): string => {
  const width: i32 = wide & 4095
  const height: i32 = high & 4095
  const lines: string[] = []
  for (let row: i32 = 0; row < rows; row++) {
    const cells: string[] = []
    const y0: i32 = toI32(Math.floor((toF64(row) * toF64(height)) / toF64(rows)))
    const y1: i32 = toI32(Math.floor((toF64(row + 1) * toF64(height)) / toF64(rows)))
    for (let column: i32 = 0; column < columns; column++) {
      const x0: i32 = toI32(Math.floor((toF64(column) * toF64(width)) / toF64(columns)))
      const x1: i32 = toI32(Math.floor((toF64(column + 1) * toF64(width)) / toF64(columns)))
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

export const main = (): i32 => {
  const args = argv
  const size: string = flagText(args, "--size", "640x360")
  const dims = sizeOf(size, RAYTRACE_WIDTH_MAX, RAYTRACE_HEIGHT_MAX)
  const cells = sizeOf(flagText(args, "--cells", "16x9"), 256, 256)
  const samples: f64 = flagNumber(args, "--samples", 16.0)
  const yaw: f64 = flagNumber(args, "--yaw", 0.0)
  if (dims.length < 2 || dims[0] < 1) {
    console.error(`--size takes WxH, 1x1 up to ${RAYTRACE_WIDTH_MAX}x${RAYTRACE_HEIGHT_MAX}, not ${size}`)
    return 2
  }
  if (cells.length < 2 || cells[0] < 1) {
    console.error("--cells takes CxR, 1x1 up to 256x256")
    return 2
  }
  if (!(samples >= 1.0 && samples <= 100000.0 && Math.floor(samples) === samples)) {
    console.error("--samples takes a whole 1 to 100000")
    return 2
  }
  if (!(yaw >= -100.0 && yaw <= 100.0)) {
    console.error("--yaw takes radians, -100 to 100")
    return 2
  }
  const w: i32 = dims[0]
  const h: i32 = dims[1]
  const columns: i32 = cells.length >= 2 ? cells[0] : 1
  const rows: i32 = cells.length >= 2 ? cells[1] : 1
  if (w < 1 || w > RAYTRACE_WIDTH_MAX || h < 1 || h > RAYTRACE_HEIGHT_MAX) {
    return 2
  }
  const n: i32 = toI32(samples)
  const simd: boolean = !flagGiven(args, "--scalar")
  raytraceSetSimd(simd)
  raytraceCamera(yaw, PITCH, DISTANCE, w, h)
  const t0: i64 = monotonicNanos()
  for (let k: i32 = 0; k < n; k++) {
    if (!raytraceSample(w, h)) {
      console.error("raytrace: the sample was not traced")
      return 1
    }
  }
  const t1: i64 = monotonicNanos()
  if (!raytraceTonemap(TARGET, w, h)) {
    console.error("raytrace: the frame was not tone mapped")
    return 1
  }
  const ms: f64 = (toF64(t1) - toF64(t0)) / 1.0e6
  const per: f64 = ms / samples
  const mrays: f64 = per > 0.0 ? (toF64(w) * toF64(h)) / (per * 1000.0) : 0.0
  console.log(
    `raytrace size ${w}x${h} samples ${n} simd ${simd ? 1 : 0} hash ${hashOf(w * h)} ms ${ms} per-sample ${per} mpps ${mrays}`
  )
  if (flagGiven(args, "--grid")) {
    console.log(gridOf(w, h, columns, rows))
  }
  return 0
}
