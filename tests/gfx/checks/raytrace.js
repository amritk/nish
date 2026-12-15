// WP101 S4's checks: examples/gfx/demos/raytrace.ts, glass, mirror and matte
// spheres on a checker floor traced on the CPU (raytrace-kernel.ts) in bands
// of rows on every core, four pixels at a time with simd, and refined to a
// clean image. With no GPU first: bench/gfx-raytrace/main.ts, which calls the
// demo's kernel, answers one hash with simd and without, on one thread and on
// three, and its C twin bench/gfx-raytrace/frame.c, built as
// bench/gfx-raytrace/run.mjs builds it, answers the same hash.
// Then the demo: a still 320x180 frame refined for 16 samples matches
// tests/gfx/grids/raytrace.txt on a 64x36 grid, and builds with the glass's
// refraction turned inside out, the matte spheres casting no shadow, or the
// bands starting a row apart miss this run's grid. A 1920x1080 run whose
// moving frames cost 200 ms drops to half size in GFX_FRAMEBUFFER and has no
// present refused, and a build that draws its half-size frames at full size
// into GFX_FRAMEBUFFER has them refused. A 64x36 run at the same cost drops
// only after three moving frames miss in a row, and reads back its moving
// frame as exact 2 by 2 blocks; the unhalved build draws no blocks, and a
// build that drops on the first miss and lands each frame on its aim fails
// both the drop and the ease. A driven 16x9 run whose `--cost-after` prices
// fall to 5 ms and rise to 200 ms again returns to divisor 1 only after
// eight moving frames fit in a row, then drops again only after three fresh
// misses and returns again only after eight fresh fits: the same build,
// returning on the first fit, fails the first, and builds whose switches
// keep their misses or their fits fail the second and the third. A second
// run, its fits at 12 ms broken by one 14 ms frame, returns only 8 fits
// after that frame: builds that keep the count across it, or whose
// MEET_SHARE is 1.0 or 0.7, fail it. Under the
// drive script (a mouse drag, the
// wheel, a pinch, a touch drag and keys) no frame moves the camera further
// than the ease allows, the pose a second after the script matches at 60
// and at 120 frames a second, and the divisor never flips. The same script
// at 10 frames a second ends on the 60 Hz pose, and a build whose DT_MAX is
// 0.05 does not. The mouse drag's release leaves a glide no longer than
// SPIN_MAX allows, and a build with no cap glides further. A moving 320x180
// frame is one steady sample, with few pixels outside their neighbours'
// range, and a build that draws its random choices has several times as
// many. The page's
// frame (demos/raytrace.wasm on three workers) matches the native one at
// 320x180. Each check reads the program's printed lines and exit status,
// never a tool's message. docs/security/gfx.md cites each check by its exact
// name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { pathToFileURL } from "node:url"
import { demoKit } from "../demo-kit.js"
import { gridDifference } from "../grid.js"
import { gfxPrefix } from "./game.js"

const DEMOS = path.join("examples", "gfx", "demos")
const DEMO = path.join(DEMOS, "raytrace.ts")
const BENCH = path.join("bench", "gfx-raytrace")

// The hash runs: two samples a pixel of a 64x36 frame.
const HASH_RUN = ["--size", "64x36", "--samples", "2"]

// bench/gfx-raytrace/run.mjs's flags for frame.c, threaded.
const C_FLAGS = ["-O3", "-ffp-contract=off", "-DRAYTRACE_PTHREADS", "-pthread"]

// The grid run: the camera held at the orbit's start, 16 frames refining it.
const GRID = ["--offscreen", "--size", "320x180", "--time", "0", "--grid"]
// Each cell averages 5 by 5 pixels of a frame traced the same way on every
// host, so a host's libm moves a cell's mean by less.
const TOLERANCE = 3

// Each kernel mutant, by what it changes, and its edit to raytrace-kernel.ts.
const KERNEL_MUTANTS = [
  [
    "glass",
    "its glass refracting inside out",
    [
      "const eta: f32 = outside ? 1.0 / GLASS_ETA : GLASS_ETA",
      "const eta: f32 = outside ? GLASS_ETA : 1.0 / GLASS_ETA",
    ],
  ],
  [
    "shadow",
    "its matte and mirror spheres casting no shadow",
    ["return k === GLASS ? GLASS_SHADOW : 0.0", "return k === GLASS ? GLASS_SHADOW : 1.0"],
  ],
  [
    "band",
    "its bands of rows starting a row apart, not two",
    ["const y0: i32 = band * BAND_ROWS", "const y0: i32 = band * (BAND_ROWS - 1)"],
  ],
]

// A channel never differs by more than this, so a grid within it of the
// golden has the golden's shape: rows, cells and three channels a cell.
const ANY_COLOUR = 255

// The simd path's mutant: its nearest hit never the fourth sphere. The
// scalar path keeps it, so the grid misses only where simd draws.
const SIMD_MUTANT = ["const t3: f32 = extract(t, 3)", "const t3: f32 = FAR"]

// A run whose moving frames cost 200 ms at full size: three misses drop the
// divisor to 2, so the rest draw at half size into GFX_FRAMEBUFFER.
const BOUND_RUN = ["--offscreen", "--size", "1920x1080", "--drive", "--frame-cost", "200", "--frames", "12"]
// The mutant: the half-size frame drawn at the full 1920x1080 into the
// 960x540 GFX_FRAMEBUFFER.
const UNHALVED = [
  [
    "const hw: i32 = toI32(Math.min(Math.ceil(toF64(nw) / 2.0), toF64(GFX_FRAMEBUFFER_MAX_WIDTH)))",
    "const hw: i32 = nw",
  ],
  [
    "const hh: i32 = toI32(Math.min(Math.ceil(toF64(nh) / 2.0), toF64(GFX_FRAMEBUFFER_MAX_HEIGHT)))",
    "const hh: i32 = nh",
  ],
]

// The block run: 64x36, so its frame is small enough to read back whole,
// moving under the drive script at the bound run's cost. Its frames 7 to 9
// move and miss, so frame 10 draws at half size, 32x18 upscaled nearest.
const BLOCK_RUN = ["--offscreen", "--size", "64x36", "--drive", "--frame-cost", "200", "--trace", "--pixels"]
const BLOCK_FRAMES = 30
const BLOCK_W = 64
const BLOCK_H = 36
// A half-size frame of the scene shows far more colours than this; a blank
// or one-colour frame would be blocks too.
const BLOCK_COLOURS = 16
// raytrace-run.ts's MISS_LIMIT: moving frames that miss in a row before the drop.
const MISS_LIMIT = 3
// raytrace-run.ts's MEET_LIMIT: moving frames that fit in a row before the return.
const MEET_LIMIT = 8
// The mutant: the divisor drops on the first miss and returns on the first
// fit, and the ease lands every frame on its aim. The drop check reads only
// the trace's divisor column before the first drop, the return check only
// the fits from FIT_FROM to the first return, and the ease check only its
// pose and aim columns, so each fails on its own edit.
const ABRUPT = [
  [
    "return Math.abs(aim - next) < SNAP ? aim : next",
    "return Math.abs(aim - next) < SNAP ? aim : next * 0.0 + aim",
  ],
  ["const MISS_LIMIT: f64 = 3.0", "const MISS_LIMIT: f64 = 1.0"],
  ["const MEET_LIMIT: f64 = 8.0", "const MEET_LIMIT: f64 = 1.0"],
]

// The return run: driven at 16x9, its moving frames priced at 200 ms, then
// at 5 ms (a quarter of that, 1.25 ms, fits the budget's MEET_SHARE) from
// FIT_FROM, at 200 ms again from MISS_FROM and at 5 ms again from FIT_AGAIN.
// Frames 6 to 8 miss, so frame 9 drops; frames 12 to 19 fit, so frame 20
// returns; frames 20 to 22 miss, so frame 23 drops; frames 23 to 30 fit, so
// frame 31 returns. Every frame from 6 on moves, so each count runs unbroken.
const FIT_FROM = 12
const MISS_FROM = 20
const FIT_AGAIN = 23
const RETURN_RUN = [
  ...["--offscreen", "--size", "16x9", "--drive", "--frame-cost", "200", "--trace"],
  ...[
    "--cost-after",
    `${FIT_FROM}`,
    "5",
    "--cost-after",
    `${MISS_FROM}`,
    "200",
    "--cost-after",
    `${FIT_AGAIN}`,
    "5",
  ],
]
const RETURN_FRAMES = 40
// The break run: priced as the return run to its drop at frame 9, then at
// 12 ms (a fit for a share from 0.72 up) from FIT_FROM, at 14 ms (a fit only
// for a share from 0.84 up) for frame BREAK_AT alone, and at 12 ms again
// after it. At MEET_SHARE 0.8, frames 12 to 15 fit, frame 16 does not and
// empties the count, and frames 17 to 24 fit, so frame 25 returns.
const BREAK_AT = 16
const BREAK_RUN = [
  ...["--offscreen", "--size", "16x9", "--drive", "--frame-cost", "200", "--trace"],
  ...["--cost-after", `${FIT_FROM}`, "12", "--cost-after", `${BREAK_AT}`, "14"],
  ...["--cost-after", `${BREAK_AT + 1}`, "12"],
]
// The mutants: a frame that does not fit keeps the count, so the return
// comes 4 fits after the break; the share is 1.0, so the 14 ms frame fits
// and the return comes at frame 20; or the share is 0.7, so no 12 ms frame
// fits and the divisor never returns.
const NONFIT_KEEPS = [
  [
    "STATE[MEETS] = ms * 4.0 <= budget * MEET_SHARE ? STATE[MEETS] + 1.0 : 0.0",
    "STATE[MEETS] = ms * 4.0 <= budget * MEET_SHARE ? STATE[MEETS] + 1.0 : STATE[MEETS]",
  ],
]
const SHARE_WIDE = [["const MEET_SHARE: f64 = 0.8", "const MEET_SHARE: f64 = 1.0"]]
const SHARE_NARROW = [["const MEET_SHARE: f64 = 0.8", "const MEET_SHARE: f64 = 0.7"]]
// The mutants: a switch keeps the misses, so the second drop comes on the
// first miss after the return; or keeps the fits, so the second return comes
// on the first fit after the second drop. Each removes both of a count's
// resets in divide, since either alone empties it before it is read again.
const KEEP_MISSES = [
  ["STATE[DIVISOR] = 2.0\n      STATE[MISSES] = 0.0\n", "STATE[DIVISOR] = 2.0\n"],
  ["STATE[DIVISOR] = 1.0\n      STATE[MISSES] = 0.0\n", "STATE[DIVISOR] = 1.0\n"],
]
const KEEP_MEETS = [
  [
    "STATE[MISSES] = 0.0\n      STATE[MEETS] = 0.0\n      STATE[FLIPS] = STATE[FLIPS] + 1.0\n    }\n  } else {",
    "STATE[MISSES] = 0.0\n      STATE[FLIPS] = STATE[FLIPS] + 1.0\n    }\n  } else {",
  ],
  [
    "STATE[DIVISOR] = 1.0\n      STATE[MISSES] = 0.0\n      STATE[MEETS] = 0.0\n",
    "STATE[DIVISOR] = 1.0\n      STATE[MISSES] = 0.0\n",
  ],
]

// The drive runs: the script's input lands in its first 3 s, so 4 s is a
// second after it, at 60 and at 120 frames a second.
const DRIVE = ["--offscreen", "--size", "16x9", "--drive", "--trace"]
const RATES = [
  { fps: 60, ms: `${1000 / 60}`, frames: 240 },
  { fps: 120, ms: `${1000 / 120}`, frames: 480 },
]
// The ease: the camera closes `1 - exp(-EASE dt)` of its gap to the aim a frame.
const EASE = 12
// raytrace-run.ts's SNAP: within it of its aim the camera lands on the aim.
const SNAP = 0.00001
// How far the two rates' poses may part a second after the script: the
// spin's decay is exact per frame, so only the ease's sampling differs.
const POSE_APART = 0.002
// The same script at 10 frames a second, to the same 4 s: its long frames
// sample the drags and the ease more coarsely, so its pose may part further.
const SLOW = { fps: 10, ms: "100", frames: 40 }
const SLOW_APART = 0.01
// The mouse drag's release lands on the 60 Hz run's frame 29 (0.5 s), and
// the wheel's first notch at 0.8 s: by frame 45 the glide has run a quarter
// second with no input. The drag stops 0.1 s before its release, so the
// spin it leaves is at most SPIN_MAX exp(-SPIN_FOLLOW 0.1), and its whole
// glide that over FRICTION: 2 exp(-2) / 4, under 0.07 rad.
const RELEASE_FRAME = 29
const GLIDE_FRAME = 45
const GLIDE_MAX = 0.07
// The grain run: 20 driven frames at 320x180 whose 5 ms cost fits, so the
// last is a moving frame at full size.
const GRAIN_RUN = ["--offscreen", "--size", "320x180", "--drive", "--frame-cost", "5", "--trace", "--pixels"]
const GRAIN_FRAMES = 20
// A channel is odd when it lies more than GRAIN_OUT levels outside the
// range of its four neighbours. The steady frame has under
// 700 odd channels of 166848 (edges and the checker's far rows), and a
// frame drawing its random choices over 5000.
const GRAIN_OUT = 8
const GRAIN_MAX = 2000
// Each mutant of the camera's time and of the moving sample, by what it
// changes, its edit to raytrace-run.ts.
const SLOWED = [["const DT_MAX: f64 = 0.25", "const DT_MAX: f64 = 0.05"]]
const UNCAPPED = [["const SPIN_MAX: f64 = 2.0", "const SPIN_MAX: f64 = 2000.0"]]
const GRAINY = [
  ["raytraceSetSteady(fixed < 0.0 && !first && (moved || last === 2.0))", "raytraceSetSteady(false)"],
]

// Each refused with status 2 before a window opens.
const BAD_FLAGS = [
  ["--frame-ms", "0"],
  ["--frame-ms", "1001"],
  ["--frame-ms", "NaN"],
  ["--frame-ms"],
  ["--frame-cost", "0"],
  ["--frame-cost", "1001"],
  ["--frame-cost"],
  ["--cost-after", "5"],
  ["--cost-after", "-1", "5"],
  ["--cost-after", "1024", "5"],
  ["--cost-after", "2.5", "5"],
  ["--cost-after", "5", "0"],
  ["--cost-after", "5", "1001"],
  ["--cost-after", "5", "5", "--cost-after", "5", "9"],
  ["--cost-after", "5", "5", "--cost-after", "6", "5", "--cost-after", "7", "5", "--cost-after", "8", "5"],
]

// The compare: 8 still frames at the window's 960x540, natively and in the
// page on three workers, each averaged over 3 by 3 pixels to 320x180.
const COMPARE_FRAMES = 8
const COMPARE_RUN = ["--offscreen", "--size", "960x540", "--time", "0", "--pixels"]
const COMPARE_TOLERANCE = 2

/** The directory demoKit(helpers, "raytrace.js") writes into. */
const kitDir = (helpers) => path.join(helpers.buildDir, "demo-kit-raytrace")

/** The `key value` pairs of the report line a run printed: `pose`, `samples`, ... as numbers. */
const reportOf = (ran) => {
  const line = (ran.stdout ?? "").split("\n").find((l) => l.startsWith("pose "))
  if (!line) {
    return null
  }
  const out = {}
  for (const part of line.split(", ")) {
    const [key, ...values] = part.split(" ")
    out[key] = values.map(Number)
  }
  return out
}

/** The hash a bench or C run printed, or null. */
const hashOf = (ran) => /\bhash (\d+)\b/.exec(ran.stdout ?? "")?.[1] ?? null

/** The `trace` lines a run printed, each its nine numbers. */
const traceOf = (ran) =>
  (ran.stdout ?? "")
    .split("\n")
    .filter((l) => l.startsWith("trace "))
    .map((l) => l.split(" ").slice(1).map(Number))

/** The first frame whose pose moved past the ease's share of its gap to the aim, or null. */
const overEased = (trace) => {
  for (let f = 1; f < trace.length; f++) {
    const [dt] = trace[f]
    const by = 1 - Math.exp(-EASE * dt)
    for (let k = 1; k <= 3; k++) {
      const moved = Math.abs(trace[f][k] - trace[f - 1][k])
      const gap = Math.abs(trace[f][k + 3] - trace[f - 1][k])
      // The camera lands on its aim only where the eased step would have
      // left it within SNAP of it: then the whole gap, else the ease's share.
      const snapped = trace[f][k] === trace[f][k + 3] && (1 - by) * gap < SNAP * (1 + 1e-6) + 1e-12
      const allowed = snapped ? gap : by * gap
      if (moved > allowed + 1e-9) {
        return `frame ${f} field ${k} moved ${moved}, the ease allows ${allowed}`
      }
    }
  }
  return null
}

/** The moving frames at divisor 1 just before the first at divisor 2, or -1 with none at 2. */
const dropRun = (trace) => {
  const first = trace.findIndex((t) => t[7] === 2 && t[8] === 1)
  if (first < 0) {
    return -1
  }
  let run = 0
  while (first - run - 1 >= 0 && trace[first - run - 1][7] === 1 && trace[first - run - 1][8] === 1) {
    run++
  }
  return run
}

/** The first moving frame at `divisor` from frame `from` on, or -1. */
const nextAt = (trace, divisor, from) => {
  for (let f = Math.max(from, 0); f < trace.length; f++) {
    if (trace[f][7] === divisor && trace[f][8] === 1) {
      return f
    }
  }
  return -1
}

/**
 * The return run's counts: the moving frames that fit from FIT_FROM to the
 * first return, missed from that return to the second drop, and fit from
 * FIT_AGAIN to the second return; -1 for one whose switch is missing, came
 * before its prices changed, or had a still frame inside it.
 */
const returnCounts = (trace) => {
  const between = (from, to) =>
    from < 0 || to < from || trace.slice(from, to).some((t) => t[8] !== 1) ? -1 : to - from
  const drop = nextAt(trace, 2, 0)
  const back = drop < 0 ? -1 : nextAt(trace, 1, drop)
  const again = back < 0 ? -1 : nextAt(trace, 2, back)
  const backAgain = again < 0 ? -1 : nextAt(trace, 1, again)
  return {
    fits: back < FIT_FROM ? -1 : between(FIT_FROM, back),
    misses: back !== MISS_FROM ? -1 : between(back, again),
    fitsAgain: again < FIT_AGAIN ? -1 : between(FIT_AGAIN, backAgain),
  }
}

/**
 * The break run's fits after its break: the moving frames from BREAK_AT + 1
 * to the return; -1 when the drop or the return is missing, the return came
 * before the break, or a still frame sits between FIT_FROM and the return.
 */
const fitsAfterBreak = (trace) => {
  const drop = nextAt(trace, 2, 0)
  const back = drop < 0 || drop >= FIT_FROM ? -1 : nextAt(trace, 1, drop)
  if (back <= BREAK_AT || trace.slice(FIT_FROM, back).some((t) => t[8] !== 1)) {
    return -1
  }
  return back - (BREAK_AT + 1)
}

/** Why the last frame of a `--pixels` run is not exact 2 by 2 blocks of enough colours, or null. */
const notBlocks = (ran) => {
  const rows = (ran.stdout ?? "").split("\n").filter((l) => /^[0-9a-f]+$/.test(l))
  if (rows.length !== BLOCK_H || rows.some((r) => r.length !== BLOCK_W * 8)) {
    return `${rows.length} pixel rows, not ${BLOCK_H} of ${BLOCK_W} pixels`
  }
  const pixel = (x, y) => rows[y].slice(x * 8, x * 8 + 8)
  const colours = new Set()
  for (let y = 0; y < BLOCK_H; y += 2) {
    for (let x = 0; x < BLOCK_W; x += 2) {
      const p = pixel(x, y)
      colours.add(p)
      if (pixel(x + 1, y) !== p || pixel(x, y + 1) !== p || pixel(x + 1, y + 1) !== p) {
        return `the block at ${x},${y} is not one colour`
      }
    }
  }
  return colours.size < BLOCK_COLOURS ? `only ${colours.size} colours` : null
}

/** How many channels of a 320x180 `--pixels` run's last frame are odd (GRAIN_OUT), or -1 for another size. */
const grainOf = (ran) => {
  const rows = (ran.stdout ?? "").split("\n").filter((l) => /^[0-9a-f]+$/.test(l))
  if (rows.length !== 180 || rows.some((r) => r.length !== 320 * 8)) {
    return -1
  }
  const level = (x, y, c) => Number.parseInt(rows[y].slice(x * 8 + c * 2, x * 8 + c * 2 + 2), 16)
  let odd = 0
  for (let y = 2; y < 178; y++) {
    for (let x = 2; x < 318; x++) {
      for (let c = 0; c < 3; c++) {
        const around = [level(x - 1, y, c), level(x + 1, y, c), level(x, y - 1, c), level(x, y + 1, c)]
        const v = level(x, y, c)
        if (Math.max(Math.min(...around) - v, v - Math.max(...around)) > GRAIN_OUT) {
          odd++
        }
      }
    }
  }
  return odd
}

/** How far the aim's yaw glides from the mouse drag's release to GLIDE_FRAME in a 60 Hz drive trace. */
const glideOf = (trace) =>
  trace.length > GLIDE_FRAME ? Math.abs(trace[GLIDE_FRAME][4] - trace[RELEASE_FRAME][4]) : Number.NaN

/** An RGBA frame 960x540, averaged over 3 by 3 pixels to 320x180. */
const downsampled = (pixels) => {
  const sums = new Float64Array(320 * 180 * 4)
  for (let y = 0; y < 540; y++) {
    for (let x = 0; x < 960; x++) {
      const to = (Math.floor(y / 3) * 320 + Math.floor(x / 3)) * 4
      for (let c = 0; c < 4; c++) {
        sums[to + c] += pixels[(y * 960 + x) * 4 + c]
      }
    }
  }
  return Uint8Array.from(sums, (v) => Math.round(v / 9))
}

/** The bench's and the C twin's hashes. */
const benchChecks = (helpers, kit, env) => {
  const { check, skip, shown } = helpers
  const { exe, result } = kit.link(path.join(BENCH, "main.ts"), env)
  check("gfx: bench/gfx-raytrace/main.ts links natively", exe !== null, shown(result))
  if (exe === null) {
    return
  }
  const run = (args, threads) =>
    spawnSync(exe, args, {
      encoding: "utf8",
      timeout: 120000,
      env: { ...process.env, NISH_NUM_THREADS: `${threads}` },
    })
  const simd = run(HASH_RUN, 3)
  const scalar = run([...HASH_RUN, "--scalar"], 3)
  check(
    "gfx: raytrace: the scalar and simd paths hash alike",
    simd.status === 0 &&
      scalar.status === 0 &&
      simd.stdout.includes(" simd 1 ") &&
      scalar.stdout.includes(" simd 0 ") &&
      hashOf(simd) !== null &&
      hashOf(simd) === hashOf(scalar),
    `${shown(simd)}\n${shown(scalar)}`
  )
  const one = run(HASH_RUN, 1)
  check(
    "gfx: raytrace: one thread and three hash alike",
    one.status === 0 && hashOf(one) !== null && hashOf(one) === hashOf(simd),
    `${shown(one)}\n${shown(simd)}`
  )

  const cc = process.env.CC || "clang"
  if (spawnSync(cc, ["--version"], { encoding: "utf8" }).status !== 0) {
    skip(`gfx: no C compiler (${cc}), so bench/gfx-raytrace/frame.c is not checked`)
    return
  }
  const twin = path.join(kitDir(helpers), "frame-pthreads")
  const built = spawnSync(cc, [...C_FLAGS, path.join(BENCH, "frame.c"), "-o", twin, "-lm"], {
    encoding: "utf8",
  })
  const c =
    built.status === 0 ? spawnSync(twin, [...HASH_RUN, "--threads", "3"], { encoding: "utf8" }) : built
  check(
    "gfx: raytrace: bench/gfx-raytrace/frame.c on three pthreads hashes as main.ts does",
    c.status === 0 && hashOf(c) !== null && hashOf(c) === hashOf(simd),
    `${shown(c)}\n${shown(simd)}`
  )
}

/** The page's frame against the native one, both averaged to 320x180. */
const compareCheck = (helpers, kit, exe) => {
  const { check, skip, shown, root } = helpers
  const wasm = path.join(root, "demos", "raytrace.wasm")
  const mjs = path.join(root, "demos", "raytrace.mjs")
  if (!fs.existsSync(wasm) || !fs.existsSync(mjs)) {
    check(
      "gfx: raytrace: demos/raytrace.wasm and .mjs are built",
      false,
      "run node examples/gfx/demos/build.mjs"
    )
    return
  }
  const page = path.join(kitDir(helpers), "page")
  fs.mkdirSync(page, { recursive: true })
  fs.copyFileSync(wasm, path.join(page, "main.wasm"))
  fs.copyFileSync(mjs, path.join(page, "main.mjs"))
  const out = path.join(kitDir(helpers), "page.rgba")
  const chromium = pathToFileURL(path.join(root, "tests", "gfx", "chromium.js")).href
  const script = [
    "import fs from 'node:fs'",
    `import { readCanvas } from ${JSON.stringify(chromium)}`,
    `const a = await readCanvas({ dir: ${JSON.stringify(page)}, page: "gfx", frames: ${COMPARE_FRAMES}, frameMs: 800, isolated: true, workers: 3 })`,
    `if (a.pixels) fs.writeFileSync(${JSON.stringify(out)}, Buffer.from(a.pixels))`,
    "console.log(JSON.stringify({ skip: a.skip, adapter: a.adapter, width: a.width, height: a.height, errors: a.errors, failures: a.failures }))",
  ].join("\n")
  const read = spawnSync(process.execPath, ["--input-type=module", "-e", script], {
    encoding: "utf8",
    timeout: 120000,
  })
  let got = null
  try {
    got = JSON.parse(read.stdout.trim().split("\n").pop())
  } catch {
    got = null
  }
  if (got?.skip) {
    skip(`gfx: ${got.skip}, so raytrace's page frame is not compared`)
    return
  }
  if (got?.adapter === false) {
    skip("gfx: the page found no GPU adapter, so raytrace's page frame is not compared")
    return
  }
  // Not kit.run: the frame's hex is 4 MB, past spawnSync's default buffer.
  const native = spawnSync(exe, [...COMPARE_RUN, "--frames", `${kit.frames(COMPARE_FRAMES)}`], {
    encoding: "utf8",
    timeout: 120000,
    maxBuffer: 64 * 1024 * 1024,
  })
  const hex = native.status === 0 ? native.stdout.trim().split("\n").join("") : ""
  const ok = got !== null && got.width === 960 && got.height === 540 && fs.existsSync(out) && hex.length > 0
  const miss = ok
    ? kit.compare(downsampled(fs.readFileSync(out)), downsampled(Buffer.from(hex, "hex")), COMPARE_TOLERANCE)
    : "no frame to compare"
  check(
    "gfx: raytrace: the page's frame on three workers matches the native frame at 320x180",
    miss === null && (got?.errors ?? []).length === 0,
    miss === null ? JSON.stringify(got) : `${miss}\n${shown(read)}\n${shown(native)}`
  )
}

/** The demo's flags, its grid and mutants, the framebuffer bound, the drive runs and the compare. */
const demoChecks = (helpers, kit, env) => {
  const { check, skip, shown } = helpers
  const { exe, result } = kit.link(DEMO, env)
  check("gfx: examples/gfx/demos/raytrace.ts links natively", exe !== null, shown(result))
  if (exe === null) {
    return
  }
  for (const flag of BAD_FLAGS) {
    const ran = kit.run(exe, ["--offscreen", ...flag])
    check(
      `gfx: raytrace.ts refuses ${flag.join(" ")}${flag.length === 1 ? " with no value" : ""} with status 2 before a window opens`,
      ran.status === 2 && ran.stdout === "" && ran.stderr.includes(flag[0]),
      shown(ran)
    )
  }

  const gridArgs = [...GRID, "--frames", `${kit.frames(16)}`]
  const gridRun = kit.run(exe, gridArgs)
  if (gridRun.status === 77) {
    skip(
      `gfx: no GPU adapter answered (${gridRun.stdout.trim()}), so examples/gfx/demos/raytrace.ts is not run`
    )
    return
  }
  const miss = gridRun.status === 0 ? kit.grid("raytrace", gridRun.stdout, TOLERANCE) : "the run failed"
  check(
    "gfx: raytrace: a still 320x180 frame refined for 16 samples matches tests/gfx/grids/raytrace.txt",
    miss === null,
    miss === null ? "" : `${miss}\n${shown(gridRun)}`
  )
  for (const [name, what, edit] of KERNEL_MUTANTS) {
    const mutant = kit.mutant(
      name,
      { from: DEMOS, program: "raytrace.ts", target: "raytrace-kernel.ts", edits: [edit] },
      env
    )
    const ran = mutant.exe === null ? null : kit.run(mutant.exe, gridArgs)
    // A grid of another shape, or none, is a broken run, not a caught mutant.
    check(
      `gfx: raytrace: a kernel with ${what} misses the grid`,
      ran !== null &&
        ran.status === 0 &&
        gridRun.status === 0 &&
        gridDifference(gridRun.stdout, ran.stdout, ANY_COLOUR) === null &&
        gridDifference(gridRun.stdout, ran.stdout, TOLERANCE) !== null,
      ran === null ? mutant.why : shown(ran)
    )
  }
  // The scalar and simd hash check holds the paths to one another; this one
  // holds that the default run draws through the simd path at all.
  const simdMutant = kit.mutant(
    "simd",
    { from: DEMOS, program: "raytrace.ts", target: "raytrace-kernel.ts", edits: [SIMD_MUTANT] },
    env
  )
  const simdRan = simdMutant.exe === null ? null : kit.run(simdMutant.exe, gridArgs)
  const scalarRan = simdMutant.exe === null ? null : kit.run(simdMutant.exe, [...gridArgs, "--scalar"])
  check(
    "gfx: raytrace: a kernel whose simd path never hits the fourth sphere misses the grid, and matches it under --scalar",
    simdRan !== null &&
      scalarRan !== null &&
      simdRan.status === 0 &&
      scalarRan.status === 0 &&
      gridRun.status === 0 &&
      gridDifference(gridRun.stdout, simdRan.stdout, ANY_COLOUR) === null &&
      gridDifference(gridRun.stdout, simdRan.stdout, TOLERANCE) !== null &&
      gridDifference(gridRun.stdout, scalarRan.stdout, TOLERANCE) === null,
    simdRan === null || scalarRan === null ? simdMutant.why : `${shown(simdRan)}\n${shown(scalarRan)}`
  )

  const bound = kit.run(exe, BOUND_RUN)
  const b = reportOf(bound)
  check(
    "gfx: raytrace: a 1920x1080 run whose frames miss their budget draws at half size into GFX_FRAMEBUFFER with no present refused",
    bound.status === 0 && b !== null && b.divisor?.[0] === 2 && b.refused?.[0] === 0,
    shown(bound)
  )
  const unhalved = kit.mutant(
    "unhalved",
    { from: DEMOS, program: "raytrace.ts", target: "raytrace-run.ts", edits: UNHALVED },
    env
  )
  const over = unhalved.exe === null ? null : kit.run(unhalved.exe, BOUND_RUN)
  const o = over === null ? null : reportOf(over)
  check(
    "gfx: raytrace: presenting past the framebuffer bounds is refused",
    over !== null && over.status === 0 && o !== null && o.divisor?.[0] === 2 && o.refused?.[0] > 0,
    over === null ? unhalved.why : shown(over)
  )

  const blockArgs = [...BLOCK_RUN, "--frames", `${kit.frames(BLOCK_FRAMES)}`]
  const blocks = kit.run(exe, blockArgs)
  const blockTrace = traceOf(blocks)
  const blockLast = blockTrace.at(-1) ?? []
  const blockMiss = blocks.status === 0 ? notBlocks(blocks) : "the run failed"
  check(
    "gfx: raytrace: a moving frame at divisor 2 reads back as exact 2 by 2 blocks",
    blockMiss === null && blockLast[7] === 2 && blockLast[8] === 1,
    blockMiss === null
      ? (blocks.stderr ?? "").slice(0, 2000)
      : `${blockMiss}\n${(blocks.stderr ?? "").slice(0, 2000)}`
  )
  const unblocked = over === null ? null : kit.run(unhalved.exe, blockArgs)
  const unblockedLast = unblocked === null ? [] : (traceOf(unblocked).at(-1) ?? [])
  check(
    "gfx: raytrace: a build that draws its half-size frames at full size reads back no 2 by 2 blocks",
    unblocked !== null && unblocked.status === 0 && unblockedLast[7] === 2 && notBlocks(unblocked) !== null,
    unblocked === null ? unhalved.why : (unblocked.stderr ?? "").slice(0, 2000)
  )
  check(
    `gfx: raytrace: the divisor drops only after ${MISS_LIMIT} moving frames miss in a row`,
    blocks.status === 0 && dropRun(blockTrace) === MISS_LIMIT,
    `the drop came after ${dropRun(blockTrace)} moving frames at divisor 1`
  )
  const abrupt = kit.mutant(
    "abrupt",
    { from: DEMOS, program: "raytrace.ts", target: "raytrace-run.ts", edits: ABRUPT },
    env
  )
  const abruptDrop = abrupt.exe === null ? null : kit.run(abrupt.exe, blockArgs)
  const dropped = abruptDrop === null ? -2 : dropRun(traceOf(abruptDrop))
  check(
    "gfx: raytrace: a build that drops the divisor on the first miss fails the drop check",
    abruptDrop !== null && abruptDrop.status === 0 && dropped >= 0 && dropped < MISS_LIMIT,
    abruptDrop === null ? abrupt.why : `the drop came after ${dropped} moving frames at divisor 1`
  )
  const [{ ms: abruptMs, frames: abruptFrames }] = RATES
  const abruptEase =
    abrupt.exe === null
      ? null
      : kit.run(abrupt.exe, [
          ...DRIVE,
          "--frame-ms",
          abruptMs,
          "--frames",
          `${kit.frames(abruptFrames, { long: true })}`,
        ])
  const abruptTrace = abruptEase === null ? [] : traceOf(abruptEase)
  check(
    "gfx: raytrace: a build that lands each frame on its aim fails the ease check",
    abruptEase !== null &&
      abruptEase.status === 0 &&
      abruptTrace.length === abruptFrames &&
      overEased(abruptTrace) !== null,
    abruptEase === null ? abrupt.why : (abruptEase.stderr ?? "").slice(0, 2000)
  )

  const returnArgs = [...RETURN_RUN, "--frames", `${kit.frames(RETURN_FRAMES)}`]
  const returned = kit.run(exe, returnArgs)
  const counts = returned.status === 0 ? returnCounts(traceOf(returned)) : {}
  const countsShown = `${JSON.stringify(counts)}\n${(returned.stderr ?? "").slice(0, 2000)}`
  check(
    `gfx: raytrace: the divisor returns to 1 only after ${MEET_LIMIT} moving frames fit in a row`,
    counts.fits === MEET_LIMIT,
    countsShown
  )
  check(
    `gfx: raytrace: after a return the divisor drops again only after ${MISS_LIMIT} fresh misses`,
    counts.misses === MISS_LIMIT,
    countsShown
  )
  check(
    `gfx: raytrace: after a second drop the divisor returns again only after ${MEET_LIMIT} fresh fits`,
    counts.fitsAgain === MEET_LIMIT,
    countsShown
  )
  const abruptReturn = abrupt.exe === null ? null : kit.run(abrupt.exe, returnArgs)
  const abruptFits = abruptReturn?.status === 0 ? returnCounts(traceOf(abruptReturn)).fits : -2
  check(
    "gfx: raytrace: a build that returns the divisor on the first fit fails the return check",
    abruptFits >= 0 && abruptFits < MEET_LIMIT,
    abruptReturn === null ? abrupt.why : `the return came after ${abruptFits} fitting frames`
  )
  for (const [name, edits, field, limit, what] of [
    [
      "keep-misses",
      KEEP_MISSES,
      "misses",
      MISS_LIMIT,
      "keeps its misses across a switch fails the second drop",
    ],
    [
      "keep-meets",
      KEEP_MEETS,
      "fitsAgain",
      MEET_LIMIT,
      "keeps its fits across a switch fails the second return",
    ],
  ]) {
    const kept = kit.mutant(
      name,
      { from: DEMOS, program: "raytrace.ts", target: "raytrace-run.ts", edits },
      env
    )
    const ran = kept.exe === null ? null : kit.run(kept.exe, returnArgs)
    const n = ran?.status === 0 ? returnCounts(traceOf(ran))[field] : -2
    check(
      `gfx: raytrace: a build that ${what}`,
      n >= 0 && n < limit,
      ran === null ? kept.why : `${field} ${n}\n${(ran.stderr ?? "").slice(0, 2000)}`
    )
  }

  const breakArgs = [...BREAK_RUN, "--frames", `${kit.frames(RETURN_FRAMES)}`]
  const broken = kit.run(exe, breakArgs)
  const afterBreak = broken.status === 0 ? fitsAfterBreak(traceOf(broken)) : -2
  check(
    `gfx: raytrace: a moving frame that does not fit empties the count, so the return comes ${MEET_LIMIT} fits after it`,
    afterBreak === MEET_LIMIT,
    `fits after the break ${afterBreak}\n${(broken.stderr ?? "").slice(0, 2000)}`
  )
  for (const [name, edits, what] of [
    ["nonfit-keeps", NONFIT_KEEPS, "keeps its fits across a frame that does not fit"],
    ["share-wide", SHARE_WIDE, "counts a 14 ms frame as a fit, with MEET_SHARE 1.0,"],
    ["share-narrow", SHARE_NARROW, "counts no 12 ms frame as a fit, with MEET_SHARE 0.7,"],
  ]) {
    const kept = kit.mutant(
      name,
      { from: DEMOS, program: "raytrace.ts", target: "raytrace-run.ts", edits },
      env
    )
    const ran = kept.exe === null ? null : kit.run(kept.exe, breakArgs)
    const n = ran?.status === 0 ? fitsAfterBreak(traceOf(ran)) : -2
    check(
      `gfx: raytrace: a build that ${what} fails the break check`,
      ran !== null && ran.status === 0 && n !== MEET_LIMIT,
      ran === null ? kept.why : `fits after the break ${n}\n${(ran.stderr ?? "").slice(0, 2000)}`
    )
  }

  const poses = []
  const traces = []
  for (const { fps, ms, frames } of RATES) {
    const ran = kit.run(exe, [
      ...DRIVE,
      "--frame-ms",
      ms,
      "--frames",
      `${kit.frames(frames, { long: true })}`,
    ])
    const r = reportOf(ran)
    const trace = traceOf(ran)
    const eased = ran.status === 0 && trace.length === frames ? overEased(trace) : "the run failed"
    check(
      `gfx: raytrace: at ${fps} frames a second no driven frame moves the camera further than the ease allows`,
      eased === null && r !== null && r.moving?.[0] > 0,
      eased === null ? shown(ran) : `${eased}\n${(ran.stderr ?? "").slice(0, 2000)}`
    )
    check(
      `gfx: raytrace: at ${fps} frames a second the driven divisor never flips`,
      r !== null && r.flips?.[0] === 0 && r.refused?.[0] === 0,
      shown(ran)
    )
    poses.push(r?.pose ?? null)
    traces.push(trace)
  }
  const [p60, p120] = poses
  check(
    "gfx: raytrace: the pose a second after the drive script matches at 60 and at 120 frames a second",
    p60 !== null && p120 !== null && p60.every((v, i) => Math.abs(v - p120[i]) <= POSE_APART),
    `${JSON.stringify(p60)} at 60, ${JSON.stringify(p120)} at 120`
  )

  const driveAt = (at, { ms, frames }) =>
    kit.run(at, [...DRIVE, "--frame-ms", ms, "--frames", `${kit.frames(frames, { long: true })}`])
  const near = (p, q) => p !== null && q !== null && p.every((v, i) => Math.abs(v - q[i]) <= SLOW_APART)
  const slow = driveAt(exe, SLOW)
  const pSlow = reportOf(slow)?.pose ?? null
  check(
    "gfx: raytrace: the pose a second after the drive script matches at 60 and at 10 frames a second",
    slow.status === 0 && near(p60 ?? null, pSlow),
    `${JSON.stringify(p60)} at 60, ${JSON.stringify(pSlow)} at 10`
  )
  const slowed = kit.mutant(
    "slowed",
    { from: DEMOS, program: "raytrace.ts", target: "raytrace-run.ts", edits: SLOWED },
    env
  )
  const slowedRan = slowed.exe === null ? null : driveAt(slowed.exe, SLOW)
  const pSlowed = slowedRan === null ? null : (reportOf(slowedRan)?.pose ?? null)
  check(
    "gfx: raytrace: a build that caps a frame's step at 0.05 s fails the 10 frames a second pose check",
    slowedRan !== null && slowedRan.status === 0 && pSlowed !== null && p60 !== null && !near(p60, pSlowed),
    slowedRan === null ? slowed.why : `${JSON.stringify(p60)} at 60, ${JSON.stringify(pSlowed)} at 10`
  )

  const glide = glideOf(traces[0] ?? [])
  check(
    "gfx: raytrace: a released drag glides no further than SPIN_MAX allows",
    glide > 0 && glide <= GLIDE_MAX,
    `the aim's yaw glided ${glide} rad`
  )
  const uncapped = kit.mutant(
    "uncapped",
    { from: DEMOS, program: "raytrace.ts", target: "raytrace-run.ts", edits: UNCAPPED },
    env
  )
  const uncappedRan = uncapped.exe === null ? null : driveAt(uncapped.exe, RATES[0])
  const uncappedGlide = uncappedRan === null ? Number.NaN : glideOf(traceOf(uncappedRan))
  check(
    "gfx: raytrace: a build that does not cap a drag's spin fails the glide check",
    uncappedRan !== null && uncappedRan.status === 0 && uncappedGlide > GLIDE_MAX,
    uncappedRan === null ? uncapped.why : `the aim's yaw glided ${uncappedGlide} rad`
  )

  const grainArgs = [...GRAIN_RUN, "--frames", `${kit.frames(GRAIN_FRAMES)}`]
  const steady = kit.run(exe, grainArgs)
  const steadyLast = traceOf(steady).at(-1) ?? []
  const grain = steady.status === 0 ? grainOf(steady) : -1
  check(
    "gfx: raytrace: a moving frame is one steady sample, with few pixels outside their neighbours' range",
    grain >= 0 && grain <= GRAIN_MAX && steadyLast[7] === 1 && steadyLast[8] === 1,
    `${grain} odd channels\n${(steady.stderr ?? "").slice(0, 2000)}`
  )
  const grainy = kit.mutant(
    "grainy",
    { from: DEMOS, program: "raytrace.ts", target: "raytrace-run.ts", edits: GRAINY },
    env
  )
  const grainyRan = grainy.exe === null ? null : kit.run(grainy.exe, grainArgs)
  const grainyOdd = grainyRan === null || grainyRan.status !== 0 ? -1 : grainOf(grainyRan)
  check(
    "gfx: raytrace: a build whose moving frames draw their random choices fails the grain check",
    grainyOdd > GRAIN_MAX,
    grainyRan === null ? grainy.why : `${grainyOdd} odd channels`
  )

  compareCheck(helpers, kit, exe)
}

/** WP101 S4: `runGfxChecks` calls this with tests/run.js's helpers. */
// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  const prefix = gfxPrefix(helpers.root)
  if (!prefix) {
    helpers.skip(
      "gfx: SDL3 and wgpu-native are not installed, so examples/gfx/demos/raytrace.ts is not run: run scripts/fetch-gfx.sh"
    )
    return
  }
  const kit = demoKit(helpers, "raytrace.js")
  const env = { NISH_GFX_PREFIX: prefix }
  benchChecks(helpers, kit, env)
  demoChecks(helpers, kit, env)
  kit.done()
}
