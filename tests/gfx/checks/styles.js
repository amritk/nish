// WP89 S13's checks: examples/gfx/demos/styles.ts, the test scene drawn
// through chain.ts, the demo style chains. Each of the six styles is drawn natively offscreen at 320x180 at a fixed
// --time, and its readback, averaged into a 16 by 9 grid that the program
// prints with --grid, is matched against tests/gfx/grids/styles-<name>.txt.
// A build with one pass of each chain mutated must then miss every golden,
// so a row cannot pass whatever its chain draws. A 600-frame run that
// switches styles every 50 draws must leave no arena bytes behind and hold
// no more per draw than a run that never switches, and a build whose switch
// keeps a string in the frame's scope must exceed that. Each check reads the
// program's printed lines and exit status, never a tool's message.
// docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { gfxPrefix } from "./game.js"
import { matchGrid, readGrid, gridDifference } from "../grid.js"

const DEMOS = path.join("examples", "gfx", "demos")
const STYLES = ["none", "neon", "ink", "pixel", "riso", "crt"]
const RUN = ["--offscreen", "--size", "320x180", "--time", "2", "--frames", "3", "--bench", "0", "--grid"]

// How far a cell's mean may differ in a channel from its golden: each cell
// averages 20 by 20 pixels, so one device's rounding moves it by less.
const TOLERANCE = 3

// The arena bytes a draw of styles.ts holds between demoFrame and
// demoFrameEnd: its SpriteBatch and Camera2D, 48 under lavapipe and Metal,
// with or without the HUD and with or without --cycle. A switch that keeps anything
// in the frame raises the mean over the 598 timed draws above it.
const DRAW_ARENA_BYTES = 48

// One pass of each chain changed, its golden's row must go red. Each edit
// is a string of chain.ts and what replaces it; none is reached by another
// style's chain.
const MUTANTS = [
  ["none", "gfxPassPresent(GFX_TARGET_SCENE)\n", "gfxPassPresent(IDS[ID_HALF])\n"],
  ["neon", "c += textureSample(t2, linear, uv).rgb * 0.55;", "c += textureSample(t2, linear, uv).rgb * 3.0;"],
  ["ink", "mix(c, vec3<f32>(0.07, 0.06, 0.10), edge)", "mix(c, vec3<f32>(0.95, 0.10, 0.85), edge)"],
  ["pixel", "-1, 0.18, 0.0)", "-1, 0.04, 0.0)"],
  [
    "riso",
    "paper *= mix(vec3<f32>(1.0), vec3<f32>(1.00, 0.88, 0.12), yellow);",
    "paper *= mix(vec3<f32>(1.0), vec3<f32>(0.10, 0.88, 1.00), yellow);",
  ],
  ["crt", "c *= 0.55 + 0.45 * wave * wave;", "c *= 0.15;"],
]

// A switch that allocates: the style's name, built into the frame's scope
// of styles.ts on the draw that switches.
const SWITCH_ALLOC = [
  "  const batch = new SpriteBatch(",
  '  const label: string = cycle > 0 && CLOCK[0] === 0.0 ? "style " + demoStyleName(demoStyle()) : ""\n  CLOCK[0] = CLOCK[0] + toF64(label.length) * 0.0\n  const batch = new SpriteBatch(',
]
const SWITCH_IMPORTS = ["  demoNextStyle,\n", "  demoNextStyle,\n  demoStyle,\n  demoStyleName,\n"]

/** The demos copied to `dir` with `edits` applied to `name`: whether every edit applied. */
const mutate = (root, dir, name, edits) => {
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  for (const entry of fs.readdirSync(path.join(root, DEMOS))) {
    if (entry.endsWith(".ts")) {
      fs.copyFileSync(path.join(root, DEMOS, entry), path.join(dir, entry))
    }
  }
  const file = path.join(dir, name)
  let text = fs.readFileSync(file, "utf8")
  let applied = true
  for (const [from, to] of edits) {
    applied = applied && text.split(from).length === 2
    text = text.replace(from, to)
  }
  fs.writeFileSync(file, text)
  return applied
}

/** `file` linked to `exe` against the gfx libraries in `prefix`. */
const link = (nish, root, prefix, file, exe) =>
  spawnSync(nish, [file, "--link", exe], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NISH_GFX_PREFIX: prefix },
  })

/** The run's --bench line parsed, or null. */
const benchOf = (ran) => {
  const line = (ran.stdout ?? "").split("\n").find((l) => l.startsWith("{"))
  try {
    return line ? JSON.parse(line) : null
  } catch {
    return null
  }
}

/** The grid the run printed after its --bench line. */
const gridOfRun = (ran) => {
  const lines = (ran.stdout ?? "").split("\n")
  const at = lines.findIndex((l) => l.startsWith("{"))
  return at < 0 ? "" : lines.slice(at + 1).join("\n")
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default ({ check, skip, shown, nish, root, buildDir }) => {
  const prefix = gfxPrefix(root)
  if (!prefix) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so examples/gfx/demos/styles.ts is not drawn: run scripts/fetch-gfx.sh"
    )
    return
  }
  const exe = path.join(buildDir, "styles")
  const built = link(nish, root, prefix, path.join(DEMOS, "styles.ts"), exe)
  check(
    "gfx: examples/gfx/demos/styles.ts links natively on the demo harness",
    built.status === 0,
    shown(built)
  )
  if (built.status !== 0) {
    return
  }
  const first = spawnSync(exe, [...RUN, "--style", "none"], { encoding: "utf8", timeout: 120000 })
  if (first.status === 77) {
    skip(
      `gfx: no GPU adapter answered (${first.stderr.trim()}), so examples/gfx/demos/styles.ts is not drawn`
    )
    return
  }

  // Every style against its golden.
  const grids = {}
  for (const style of STYLES) {
    const ran =
      style === "none"
        ? first
        : spawnSync(exe, [...RUN, "--style", style], { encoding: "utf8", timeout: 120000 })
    const bench = benchOf(ran)
    grids[style] = gridOfRun(ran)
    const differs =
      ran.status === 0 && bench?.style === style
        ? matchGrid(`styles-${style}`, grids[style], TOLERANCE)
        : "not run"
    check(
      `gfx: examples/gfx/demos/styles.ts --style ${style} at 320x180 and --time 2 reads back as tests/gfx/grids/styles-${style}.txt, its --bench line naming style ${style}`,
      differs === null,
      `${differs}\n${shown(ran)}`
    )
  }
  check(
    "gfx: the six styles of examples/gfx/demos/styles.ts read back as six different grids",
    new Set(STYLES.map((s) => grids[s])).size === STYLES.length,
    STYLES.map((s) => `${s}:\n${grids[s]}`).join("\n")
  )

  // Each chain with one pass changed misses its golden.
  const mutantDir = path.join(buildDir, "styles-mutant")
  const applied = mutate(
    root,
    mutantDir,
    "chain.ts",
    MUTANTS.map(([, from, to]) => [from, to])
  )
  const mutantExe = path.join(buildDir, "styles-mutant-exe")
  const mutantBuilt = applied ? link(nish, root, prefix, path.join(mutantDir, "styles.ts"), mutantExe) : null
  check(
    "gfx: examples/gfx/demos/styles.ts with one pass of each style chain changed links",
    mutantBuilt?.status === 0,
    applied ? shown(mutantBuilt) : "a mutation's text is not in chain.ts exactly once"
  )
  if (mutantBuilt?.status === 0) {
    for (const [style] of MUTANTS) {
      const ran = spawnSync(mutantExe, [...RUN, "--style", style], { encoding: "utf8", timeout: 120000 })
      const want = readGrid(`styles-${style}`)
      check(
        `gfx: a changed pass in the ${style} chain of examples/gfx/demos/styles.ts misses tests/gfx/grids/styles-${style}.txt`,
        ran.status === 0 && want !== null && gridDifference(want, gridOfRun(ran), TOLERANCE) !== null,
        shown(ran)
      )
    }
  }

  // Switching styles allocates nothing.
  const cycling = [
    "--offscreen",
    "--size",
    "320x180",
    "--frames",
    "600",
    "--bench",
    "0",
    "--hud",
    "--cycle",
    "50",
  ]
  const cycled = spawnSync(exe, cycling, { encoding: "utf8", timeout: 300000 })
  const cycledBench = benchOf(cycled)
  check(
    "gfx: 600 frames of examples/gfx/demos/styles.ts --cycle 50, switching style every 50 draws, end on style none",
    cycled.status === 0 && cycledBench?.style === "none" && cycledBench?.frames === 600,
    shown(cycled)
  )
  check(
    `gfx: 600 frames of examples/gfx/demos/styles.ts --cycle 50 leave no arena bytes behind (allocsPerFrame 0) and a draw holds more than 0 and at most ${DRAW_ARENA_BYTES} arena bytes (drawArenaBytes)`,
    cycledBench?.allocsPerFrame === 0 &&
      cycledBench?.drawArenaBytes > 0 &&
      cycledBench?.drawArenaBytes <= DRAW_ARENA_BYTES,
    shown(cycled)
  )
  const allocDir = path.join(buildDir, "styles-switch-alloc")
  const allocApplied = mutate(root, allocDir, "styles.ts", [SWITCH_ALLOC, SWITCH_IMPORTS])
  const allocExe = path.join(buildDir, "styles-switch-alloc-exe")
  const allocBuilt = allocApplied
    ? link(nish, root, prefix, path.join(allocDir, "styles.ts"), allocExe)
    : null
  const allocRan =
    allocBuilt?.status === 0 ? spawnSync(allocExe, cycling, { encoding: "utf8", timeout: 300000 }) : null
  const allocBench = allocRan ? benchOf(allocRan) : null
  check(
    `gfx: a style switch in examples/gfx/demos/styles.ts that keeps a string in the frame holds more than ${DRAW_ARENA_BYTES} arena bytes a draw over 600 frames of --cycle 50`,
    allocBench !== null && allocBench.drawArenaBytes > DRAW_ARENA_BYTES,
    allocApplied
      ? shown(allocRan ?? allocBuilt)
      : "the switch mutation's text is not in styles.ts exactly once"
  )
}
