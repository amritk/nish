/**
 * The shapes `nish/gfx/sweep` builds along a curve, as a screen shows them (WP117
 * S2): tests/gfx/sweep.ts draws each with `GFX_CULL_BACK` from two opposite ends
 * of one line, over the same mesh in magenta with no culling.
 *
 * A triangle wound clockwise is culled where it should be seen, so magenta
 * shows through it. The native leg asks for none, then winds one triangle the
 * other way at a time and asks each mesh that has it to show some: that is
 * what says the first answer means something. Both legs are held to
 * tests/gfx/grids/sweep.txt, whose colours are the normals and the picture
 * coordinates.
 */
import { spawnSync } from "node:child_process"
import path from "node:path"
import { matchGrid } from "../grid.js"
import { browserGrid, gridCell, nativeRun, pageBuild, TOLERANCE } from "./passes.js"

/** Each mesh drawn from both ends, in the order of tests/gfx/sweep.ts, and its triangles. */
const SHAPES = [
  ["the tube", 50],
  ["the closed tube", 48],
  ["the ribbon", 12],
  ["the trough", 32],
]

/** The cells whose middle is in slot `id`, 32 pixels by 36, four to a row. */
const slotCells = (grid, id) => {
  const top = Math.floor(id / 4) * 36
  const rows = Array.from({ length: 9 }, (_, row) => row).filter(
    (row) => row * 8 + 4 >= top && row * 8 + 4 < top + 36
  )
  return rows
    .flatMap((row) => [0, 1, 2, 3].map((column) => gridCell(grid, [(id % 4) * 4 + column, row])))
    .join(" ")
}

const nativeChecks = (helpers) => {
  const { check, shown, buildDir } = helpers
  const ran = nativeRun(helpers, "sweep-native.ts", "gfx-sweep")
  if (ran === null) {
    return
  }
  const [frames, holes, triangles, ...rows] = ran.stdout.trimEnd().split("\n")
  const grid = rows.join("\n")
  const off = matchGrid("sweep", grid, TOLERANCE)
  check("gfx sweep: natively, tests/gfx/sweep.ts draws its reference grid", off === null, off ?? "")
  check("gfx sweep: natively, 3 frames are all drawn", frames === "frames 3 unready 0 leftover 0", frames)
  check(
    "gfx sweep: natively, no mesh has a hole under GFX_CULL_BACK, from either end",
    holes === "holes 0 0 0 0",
    holes
  )
  // Below, a triangle past a count here would never be flipped.
  const known = `triangles ${SHAPES.map(([, count]) => count).join(" ")}`
  check("gfx sweep: natively, each mesh has the triangles this check flips", triangles === known, triangles)

  const again = (...args) =>
    spawnSync(path.join(buildDir, "gfx-sweep", "gfx-sweep"), args, { encoding: "utf8", timeout: 120000 })
  const long = again("--long")
  check(
    "gfx sweep: natively, 600 frames allocate nothing after the first",
    long.status === 0 && long.stdout.split("\n")[0] === "frames 600 unready 0 leftover 0",
    shown(long)
  )

  // For each triangle, the holes every mesh shows with it flipped; none for a run that failed.
  const holesWith = Array.from({ length: Math.max(...SHAPES.map(([, count]) => count)) }, (_, triangle) => {
    const flipped = again("--flip", String(triangle))
    return flipped.status === 0 ? flipped.stdout.split("\n")[1].split(" ").slice(1).map(Number) : []
  })
  for (const [i, [what, count]] of SHAPES.entries()) {
    const missed = holesWith.slice(0, count).flatMap((seen, triangle) => (seen[i] > 0 ? [] : [triangle]))
    check(
      `gfx sweep: ${what} shows a hole when any one of its ${count} triangles is flipped`,
      missed.length === 0,
      `no hole for ${missed.join(", ")}`
    )
  }

  const inside = again("--flip", "-2")
  const turned = inside.stdout.trimEnd().split("\n").slice(3).join("\n")
  const same = SHAPES.filter((_, i) => slotCells(turned, i * 2) === slotCells(grid, i * 2)).map(
    ([what]) => what
  )
  check(
    "gfx sweep: every mesh draws another grid when all its triangles are flipped",
    inside.status === 0 && same.length === 0,
    `${same.join(", ")}\n${shown(inside)}`
  )
}

const browserChecks = (helpers) => {
  const { has, skip } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx sweep: clang or wasm-ld not on PATH, so tests/gfx/sweep.ts is not built for the browser")
    return
  }
  const dir = pageBuild(helpers, "sweep.ts", "gfx-sweep-page")
  if (dir !== null) {
    browserGrid(helpers, { label: "gfx sweep", file: "sweep", dir })
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  nativeChecks(helpers)
  browserChecks(helpers)
}
