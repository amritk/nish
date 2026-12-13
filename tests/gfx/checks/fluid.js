// WP101 S5's checks: examples/gfx/demos/fluid.ts, stable fluids on the GPU
// drawn as white smoke lit from its own density. examples/gfx/demos/fluid-step.ts
// runs the solver's kernels (fluid-kernel.ts) at 30x17 for 12 frames and
// compares every storage with the Nish reference (fluid-reference.ts), then
// measures what the project step leaves of the velocity's divergence, and
// what density one fast stroke left along its path; a kernel with its
// advect, its project, its relax colours, its fade, its confinement, its
// MacCormack correction or clamp, or its density grids' swap changed must
// miss, and one that splats only at the stroke's end must leave a broken
// trail.
// fluid-step.ts also runs the reference alone for one second at 60 and at
// 120 steps a second and expects the same dye left, and a kernel that fades
// by the frame, not by the second, must miss the reference.
// The demo itself runs at 16x9 under its drive script and idle, and its
// --held line reports the storages and computes GFX_PASS_STATE counted the
// frame declaring, which a build that declares one compute more must change,
// the dispatches the demo counted, and the bytes it asked gfxStorage for, at
// 16x9, the default 256x144 and 512x512. A 320x180 frame of the
// fluid on a 64x36 grid is matched against tests/gfx/grids/fluid.txt. Each
// check reads the program's printed lines and exit status, never a tool's
// message. docs/security/gfx.md cites each check by its exact name.
import path from "node:path"
import { demoKit } from "../demo-kit.js"
import { gfxPrefix } from "./game.js"

const DEMOS = path.join("examples", "gfx", "demos")
const STEP = path.join(DEMOS, "fluid-step.ts")
const DEMO = path.join(DEMOS, "fluid.ts")

// The lines fluid-step.ts prints when the GPU matches the reference.
const DYED = "dyed yes\n"
const MATCHES = "fluid matches the reference over 12 frames of 30x17: worst "
const PROJECTS = "projection removes the divergence: "
const TRAIL = "trail continuous: a stroke of 23 cells in one frame, "
const FADE = "fade alike at 60 and 120 steps a second: "

// Each kernel mutant, by what it changes, its edits to fluid-kernel.ts, and
// the line fluid-step.ts must then print.
const KERNEL_MUTANTS = [
  [
    "its advect tracing forward instead of back",
    "advect",
    [["return vec2<f32>(f32(x), f32(y)) - u[0].z * v;", "return vec2<f32>(f32(x), f32(y)) + u[0].z * v;"]],
    "fluid differs from the reference",
  ],
  [
    "its project leaving the pressure's gradient in",
    "project",
    [["vel0[i] = vel1[i] - 0.5 * vec2<f32>(gx, gy);", "vel0[i] = vel1[i];"]],
    "projection keeps the divergence: ",
  ],
  [
    "its relax half-sweeps updating whole columns, not a checkerboard",
    "relax",
    [["let x = 2 * i32(g.x) + ((y + i32(u[0].w)) & 1);", "let x = 2 * i32(g.x) + (i32(u[0].w) & 1);"]],
    "fluid differs from the reference",
  ],
  [
    "its velocity and density faded by the frame, not by the second",
    "decay",
    [
      [
        "sampleVel0(backtrace(x, y, vel0[i])) * exp(-u[0].z * VEL_FADE);",
        "sampleVel0(backtrace(x, y, vel0[i])) * exp(-VEL_FADE / 60.0);",
      ],
      ["setNext(i, kept * exp(-u[0].z * DENS_FADE));", "setNext(i, kept * exp(-DENS_FADE / 60.0));"],
    ],
    "fluid differs from the reference",
  ],
  [
    "its splat at the stroke's end only, not along its segment",
    "point",
    [["let a = u[2].zw;", "let a = u[1].xy;"]],
    "trail broken: ",
  ],
  [
    "no vorticity confinement",
    "confine",
    [
      [
        "let spin = CURL * vec2<f32>(nw.y * w, -nw.x * w);",
        "let spin = 0.0 * vec2<f32>(nw.y * w, -nw.x * w);",
      ],
    ],
    "fluid differs from the reference",
  ],
  [
    "no MacCormack correction, the plain advect kept",
    "maccormack",
    [["let sharp = dens1[i] + 0.5 * (state(i) - back);", "let sharp = dens1[i];"]],
    "fluid differs from the reference",
  ],
  [
    "its MacCormack correction left unclamped",
    "clamp",
    [["let kept = clamp(sharp, t.z, t.w);", "let kept = sharp;"]],
    "fluid differs from the reference",
  ],
  [
    "its corrected density written back over the state, not into the other grid",
    "swap",
    [["dens0[(1 - i32(u[0].w)) * n.x * n.y + i] = v;", "dens0[i32(u[0].w) * n.x * n.y + i] = v;"]],
    "fluid differs from the reference",
  ],
]

// The behaviour runs: no pixels compared, 120 frames at 16x9, once under the
// drive script and once left alone.
const BEHAVIOUR = ["--offscreen", "--size", "16x9", "--time", "0", "--held"]

// The script's fast stroke moves the mouse half the frame across in one
// step; its stir must cover at least this share of the grid's width.
const STROKE_SHARE = 0.45

// What every frame of the demo declares and dispatches: seven storages, seven
// computes, and with one stir one splat, an advect, a divergence, 16 relax
// half-sweeps, a project, a dye advect and its correction; a stir off the
// grid dispatches no splat, so a frame dispatches 22 at most.
const STORAGES = 7
const COMPUTES = 7
const DISPATCHES = 22
// WP101's budget for a frame: draws and dispatches together, computes and storages.
const PASS_BUDGET = 64
const COMPUTE_BUDGET = 8
const STORAGE_BUDGET = 8

// The held-line mutant: the relax compute declared twice.
const TWICE = [
  '  IDS[10] = gfxCompute(wgsl, "relax")\n',
  '  IDS[10] = gfxCompute(wgsl, "relax")\n  IDS[10] = gfxCompute(wgsl, "relax")\n',
]

// The grid run: 60 driven frames of a 64x36 grid at 320x180, averaged into
// 64 by 36 cells of 5 by 5 pixels. A device's rounding moves a cell's mean
// by less than this.
const GRID = ["--offscreen", "--size", "320x180", "--cells", "64x36", "--time", "0", "--drive", "--grid"]
const TOLERANCE = 4

// The bytes fluidRunSetup asks gfxStorage for at each grid size: two
// velocities of 8 bytes a cell, a pressure and a divergence of 4, and over
// the dye grid, FLUID_DYE (2) by 2 dye cells a cell, a trace of 16 bytes a
// dye cell, the two density grids of 4 each and the plain advect's 4, all
// together, and the largest, the trace. 16x9 is small enough to sum by hand
// (2 x 1152 + 2 x 576 + 9216 + 4608 + 2304), the default grid is 256x144,
// and 512x512 the most fluidRunCells takes.
const BYTES = [
  { cells: ["--cells", "16x9"], what: "16x9", total: 19584, largest: 9216 },
  { cells: [], what: "the default 256x144", total: 5013504, largest: 2359296 },
  { cells: ["--cells", "512x512"], what: "512x512", total: 35651584, largest: 16777216 },
]

// The grid --fit (the gallery's fluidRunFit) picks for a frame: at most
// 36864 cells (FLUID_PAGE_CELLS, 256x144), the short side the budget's in
// proportion rounded to whole workgroups of 8 and the long side as many
// workgroups as the rest of the budget holds, at most 512. A 16:9 frame
// (sqrt(36864 / 1.78) = 144, and 36864 / 144 = 256), the same turned
// portrait, a phone's 1080 by 2340 (90x195: 130.4, so 128, and 288), a
// square (192) and a strip 20 to 1, whose long side 920 is held to 512.
const FIT = [
  { size: "160x90", cellsX: 256, cellsY: 144 },
  { size: "90x160", cellsX: 144, cellsY: 256 },
  { size: "90x195", cellsX: 128, cellsY: 288 },
  { size: "50x50", cellsX: 192, cellsY: 192 },
  { size: "400x20", cellsX: 512, cellsY: 40 },
]

// Each refused before the GPU opens, with status 2: a side under 8, a side
// over 512, no `x`, a sign, a fraction, and no value at all.
const BAD_CELLS = [["7x9"], ["16x513"], ["64"], ["-8x9"], ["8.5x9"], []]

/** The --held line a run printed, parsed, or null. */
const heldOf = (ran) => {
  const line = (ran.stdout ?? "").split("\n").find((l) => l.startsWith('{"cellsX"'))
  try {
    return line ? JSON.parse(line) : null
  } catch {
    return null
  }
}

/** fluid-step.ts against the reference, and each kernel mutant against it: whether a GPU answered. */
const stepChecks = ({ check, skip, shown }, kit, env) => {
  const { exe, result } = kit.link(STEP, env)
  check("gfx: examples/gfx/demos/fluid-step.ts links natively", exe !== null, shown(result))
  if (exe === null) {
    return false
  }
  const ran = kit.run(exe)
  if (ran.status === 77) {
    skip(`gfx: no GPU adapter answered (${ran.stdout.trim()}), so examples/gfx/demos/fluid.ts is not run`)
    return false
  }
  check(
    "gfx: the fluid kernels' splat, advect with confinement, divergence, 16 red-black relax half-sweeps, project, dye advect and MacCormack correction over 12 frames of 30x17 on the GPU match the Nish reference within 0.001",
    ran.status === 0 && ran.stdout.includes(DYED) && ran.stdout.includes(MATCHES),
    shown(ran)
  )
  check(
    "gfx: the fluid's project step on the GPU leaves under half the velocity's divergence",
    ran.status === 0 && ran.stdout.includes(PROJECTS),
    shown(ran)
  )
  check(
    "gfx: a fast stroke of 23 cells in one frame splats one continuous trail on the GPU, every cell along it at least half its peak",
    ran.status === 0 && ran.stdout.includes(TRAIL),
    shown(ran)
  )
  check(
    "gfx: the fluid reference left to itself for one second holds the same dye within 2% at 60 and at 120 steps a second",
    ran.status === 0 && ran.stdout.includes(FADE),
    shown(ran)
  )
  for (const [what, name, edits, miss] of KERNEL_MUTANTS) {
    const mutant = kit.mutant(
      name,
      { from: DEMOS, program: "fluid-step.ts", target: "fluid-kernel.ts", edits },
      env
    )
    const missed = mutant.exe === null ? null : kit.run(mutant.exe)
    check(
      `gfx: a fluid kernel with ${what} misses ${name === "point" ? "the continuous trail" : "the Nish reference"}`,
      missed !== null && missed.status === 1 && missed.stdout.includes(miss),
      missed === null ? mutant.why : shown(missed)
    )
  }
  return true
}

/** The demo's flags, its driven and idle runs, its --held line and its mutant, and its grid golden. */
const demoChecks = ({ check, shown }, kit, env) => {
  const { exe, result } = kit.link(DEMO, env)
  check("gfx: examples/gfx/demos/fluid.ts links natively", exe !== null, shown(result))
  if (exe === null) {
    return
  }
  for (const cells of BAD_CELLS) {
    const ran = kit.run(exe, ["--offscreen", "--cells", ...cells])
    check(
      `gfx: fluid.ts refuses --cells ${cells.join(" ") || "with no value"} with status 2 before the GPU opens`,
      ran.status === 2 && ran.stdout === "" && ran.stderr.includes("--cells"),
      shown(ran)
    )
  }

  for (const { size, cellsX, cellsY } of FIT) {
    const ran = kit.run(exe, [
      "--offscreen",
      "--size",
      size,
      "--time",
      "0",
      "--held",
      "--frames",
      "2",
      "--fit",
    ])
    const h = heldOf(ran)
    check(
      `gfx: fluid.ts --fit in a ${size} frame steps a ${cellsX}x${cellsY} grid`,
      ran.status === 0 && h !== null && h.cellsX === cellsX && h.cellsY === cellsY,
      shown(ran)
    )
  }
  const both = kit.run(exe, ["--offscreen", "--fit", "--cells", "16x9"])
  check(
    "gfx: fluid.ts refuses --fit with --cells with status 2 before the GPU opens",
    both.status === 2 && both.stdout === "" && both.stderr.includes("--fit"),
    shown(both)
  )

  const frames = kit.frames(120)
  const driven = kit.run(exe, [...BEHAVIOUR, "--frames", `${frames}`, "--drive"])
  const d = heldOf(driven)
  check(
    "gfx: fluid.ts under --drive steps all 120 frames of its script, stirring by mouse and by finger with none dropped and no idle stir, its fast stroke one stir along at least 45% of the grid",
    driven.status === 0 &&
      d !== null &&
      d.scenes === frames &&
      d.driveSteps === frames &&
      d.mouseStirs > 0 &&
      d.touchStirs > 0 &&
      d.idleStirs === 0 &&
      d.dropped === 0 &&
      d.longestStroke >= STROKE_SHARE * d.cellsX,
    shown(driven)
  )
  check(
    `gfx: every fluid.ts frame declares ${STORAGES} storages and ${COMPUTES} computes in GFX_PASS_STATE and dispatches ${DISPATCHES} at most, ${DISPATCHES} with one stir, within WP101's ${STORAGE_BUDGET} storages, ${COMPUTE_BUDGET} computes and ${PASS_BUDGET} draws and dispatches`,
    driven.status === 0 &&
      d !== null &&
      d.storages === STORAGES &&
      d.computes === COMPUTES &&
      d.dispatches <= DISPATCHES &&
      d.mostDispatches === DISPATCHES &&
      d.storages <= STORAGE_BUDGET &&
      d.computes <= COMPUTE_BUDGET &&
      d.mostDispatches + 1 <= PASS_BUDGET,
    shown(driven)
  )

  for (const { cells, what, total, largest } of BYTES) {
    const ran = kit.run(exe, [
      "--offscreen",
      "--size",
      "16x9",
      "--time",
      "0",
      "--held",
      "--frames",
      "2",
      ...cells,
    ])
    const h = heldOf(ran)
    check(
      `gfx: fluid.ts at ${what} asks gfxStorage for ${total} bytes, the largest storage ${largest}`,
      ran.status === 0 &&
        h !== null &&
        h.storageBytes === total &&
        h.largestStorage === largest &&
        h.storages === STORAGES,
      shown(ran)
    )
  }

  const idle = kit.run(exe, [...BEHAVIOUR, "--frames", `${frames}`])
  const i = heldOf(idle)
  check(
    "gfx: fluid.ts left alone for 120 frames stirs itself, and stirs nothing by mouse or finger",
    idle.status === 0 &&
      i !== null &&
      i.scenes === frames &&
      i.idleStirs > 0 &&
      i.mouseStirs === 0 &&
      i.touchStirs === 0 &&
      i.driveSteps === 0,
    shown(idle)
  )

  const twice = kit.mutant(
    "held",
    { from: DEMOS, program: "fluid.ts", target: "fluid-run.ts", edits: [TWICE] },
    env
  )
  const doubled = twice.exe === null ? null : kit.run(twice.exe, [...BEHAVIOUR, "--frames", "2"])
  const t = doubled === null ? null : heldOf(doubled)
  check(
    "gfx: a fluid.ts that declares its relax compute twice reports one compute more on its --held line",
    t !== null && t.computes === COMPUTES + 1 && t.storages === STORAGES,
    doubled === null ? twice.why : shown(doubled)
  )

  const gridRun = kit.run(exe, [...GRID, "--frames", `${kit.frames(60)}`])
  const miss = gridRun.status === 0 ? kit.grid("fluid", gridRun.stdout, TOLERANCE) : "the run failed"
  check(
    "gfx: fluid.ts's 60 driven frames of a 64x36 grid at 320x180 match tests/gfx/grids/fluid.txt",
    miss === null,
    miss === null ? "" : `${miss}\n${shown(gridRun)}`
  )
}

/** WP101 S5: `runGfxChecks` calls this with tests/run.js's helpers. */
// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  const prefix = gfxPrefix(helpers.root)
  if (!prefix) {
    helpers.skip(
      "gfx: SDL3 and wgpu-native are not installed, so examples/gfx/demos/fluid.ts is not run: run scripts/fetch-gfx.sh"
    )
    return
  }
  const kit = demoKit(helpers, "fluid.js")
  const env = { NISH_GFX_PREFIX: prefix }
  if (stepChecks(helpers, kit, env)) {
    demoChecks(helpers, kit, env)
  }
  kit.done()
}
