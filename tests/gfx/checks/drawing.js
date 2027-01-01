/**
 * The picture of `nish/gfx/drawing` as a screen shows it (WP117 S3):
 * tests/gfx/drawing.ts paints one picture, hands it to an image and draws that
 * on a plane, a band of the grid for each thing a drawing can do.
 *
 * Both legs are held to tests/gfx/grids/drawing.txt. Each of MUTANTS is the
 * same program over a copy of std/gfx/drawing.ts with one thing it does gone,
 * and has to draw that thing's rows otherwise: that is what says the grid
 * shows it. tests/link/gfx_drawing holds the exact bytes, and the refusals.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { demoKit } from "../demo-kit.js"
import { matchGrid } from "../grid.js"
import { gfxPrefix } from "./game.js"
import { browserGrid, nativeRun, pageBuild, TOLERANCE } from "./passes.js"

// `rows` are the rows of the grid that have to change. PICKED is whether the run
// asked for this mutant, so that they all share one build.
const MUTANTS = [
  {
    guard: "the modes",
    was: "this.painting = what",
    to: "this.painting = PICKED ? DRAWING_OVER : what",
    rows: [6, 7],
  },
  {
    guard: "the clip between its two parts",
    was: "if (this.isClipped) {\n      a =",
    to: "if (this.isClipped && !PICKED) {\n      a =",
    rows: [8],
  },
  {
    guard: "the way along a linear gradient",
    was: "this.kind === LINEAR ? px * this.dx",
    to: "this.kind === LINEAR ? (PICKED ? NONE : px) * this.dx",
    rows: [0, 1],
  },
  {
    guard: "the turn of at",
    was: "const sine = sinF64(turn)",
    to: "const sine = PICKED ? NONE : sinF64(turn)",
    rows: [2, 3],
  },
  {
    guard: "the second centre of a radial gradient",
    was: "const b = px * dx + py * dy",
    to: "const b = (PICKED ? NONE : px * dx) + py * dy",
    rows: [4, 5],
  },
]

const rowsOf = (stdout) => stdout.trimEnd().split("\n").slice(2)

const mutantChecks = (helpers, grid) => {
  const { check, shown, root, buildDir } = helpers
  const from = path.join(buildDir, "gfx-drawing-mutants")
  fs.rmSync(from, { recursive: true, force: true })
  fs.mkdirSync(from, { recursive: true })
  const local = (source, name, swaps) => {
    let text = fs.readFileSync(path.join(root, source), "utf8")
    for (const [was, to] of swaps) {
      text = text.replaceAll(was, to)
    }
    fs.writeFileSync(path.join(from, name), text)
  }
  local("tests/gfx/drawing-native.ts", "main.ts", [])
  local("tests/gfx/drawing.ts", "drawing.ts", [['"nish/gfx/drawing"', '"./painter"']])
  local("std/gfx/drawing.ts", "painter.ts", [
    ['"../font/raster"', '"nish/font/raster"'],
    ['"../math"', '"nish/math"'],
  ])
  const kit = demoKit(helpers, "drawing.js")
  const edits = MUTANTS.map(({ guard, was, to }) => [
    was,
    to.replaceAll("PICKED", `((getenv("NISH_GFX_MUTANT") ?? "") === ${JSON.stringify(guard)})`),
  ])
  const env = { NISH_GFX_PREFIX: gfxPrefix(root) }
  const built = kit.mutant("painter", { from, program: "main.ts", target: "painter.ts", edits }, env)
  const run = (guard) =>
    built.exe === null
      ? { status: null, stdout: "", stderr: built.why }
      : spawnSync(built.exe, [], {
          encoding: "utf8",
          timeout: 60000,
          env: { ...process.env, NISH_GFX_MUTANT: guard },
        })
  const base = run("none")
  check(
    "gfx drawing: with no mutant picked, the mutants' std/gfx/drawing.ts draws the same grid",
    base.status === 0 && rowsOf(base.stdout).join("\n") === grid,
    shown(base)
  )
  for (const { guard, rows } of MUTANTS) {
    const got = run(guard)
    const drawn = rowsOf(got.stdout)
    const same = rows.filter((row) => drawn[row] === grid.split("\n")[row])
    check(
      `gfx drawing: a mutant of std/gfx/drawing.ts that drops ${guard} changes row${rows.length === 1 ? "" : "s"} ${rows.join(" and ")} of the grid`,
      got.status === 0 && drawn.length === grid.split("\n").length && same.length === 0,
      shown(got)
    )
  }
  kit.done()
}

const nativeChecks = (helpers) => {
  const { check, shown, buildDir } = helpers
  const ran = nativeRun(helpers, "drawing-native.ts", "gfx-drawing")
  if (ran === null) {
    return
  }
  const [frames, refused] = ran.stdout.split("\n")
  const grid = rowsOf(ran.stdout).join("\n")
  const off = matchGrid("drawing", grid, TOLERANCE)
  check("gfx drawing: natively, tests/gfx/drawing.ts draws its reference grid", off === null, off ?? "")
  check("gfx drawing: natively, 3 frames are all drawn", frames === "frames 3 unready 0 leftover 0", frames)
  check("gfx drawing: natively, no paint and no write is refused", refused === "refused 0", refused)

  const long = spawnSync(path.join(buildDir, "gfx-drawing", "gfx-drawing"), ["--long"], {
    encoding: "utf8",
    timeout: 120000,
  })
  check(
    "gfx drawing: natively, 600 frames allocate nothing after the first",
    long.status === 0 && long.stdout.split("\n")[0] === "frames 600 unready 0 leftover 0",
    shown(long)
  )
  mutantChecks(helpers, grid)
}

const browserChecks = (helpers) => {
  const { has, skip } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx drawing: clang or wasm-ld not on PATH, so tests/gfx/drawing.ts is not built for the browser")
    return
  }
  const dir = pageBuild(helpers, "drawing.ts", "gfx-drawing-page")
  if (dir !== null) {
    browserGrid(helpers, { label: "gfx drawing", file: "drawing", dir, counted: "refused 0" })
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  nativeChecks(helpers)
  browserChecks(helpers)
}
