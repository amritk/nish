/**
 * The shapes of `nish/gfx/solids`, and several folded into one mesh with
 * `nish/gfx/merge`, as a screen shows them (WP117 S1): tests/gfx/solids.ts
 * draws each with `GFX_CULL_BACK` from two opposite ends of one line, over the
 * same mesh in magenta with no culling.
 *
 * A triangle wound clockwise is culled where it should be seen, so magenta
 * shows through it. The native leg asks for none, then winds one triangle the
 * other way at a time and asks each mesh that has it to show some: that is
 * what says the first answer means something. Both legs are held to
 * tests/gfx/grids/solids.txt, whose colours are the normals and the picture
 * coordinates, and for the folded mesh the colour each vertex carries.
 */
import { spawnSync } from "node:child_process"
import path from "node:path"
import { matchGrid } from "../grid.js"
import { browserGrid, gridCell, nativeRun, pageBuild, TOLERANCE } from "./passes.js"

/** Each mesh drawn from both ends, in the order of tests/gfx/solids.ts, and its triangles. */
const SHAPES = [
  ["the open cylinder", 14],
  ["the part of a torus", 36],
  ["the capsule", 48],
  ["the spun outline", 42],
  ["the lumpy ball", 20],
  ["the extruded outline", 20],
  ["the flat outline", 4],
  ["the ring", 14],
  ["the folded mesh", 32],
]

/** The cells whose middle is in slot `id`, 21 pixels by 24, six to a row. */
const slotCells = (grid, id) => {
  const [left, row] = [(id % 6) * 21, Math.floor(id / 6) * 3]
  const columns = Array.from({ length: 16 }, (_, column) => column).filter(
    (column) => column * 8 + 4 >= left && column * 8 + 4 < left + 21
  )
  return [row, row + 1, row + 2]
    .flatMap((y) => columns.map((column) => gridCell(grid, [column, y])))
    .join(" ")
}

const nativeChecks = (helpers) => {
  const { check, shown, buildDir } = helpers
  const ran = nativeRun(helpers, "solids-native.ts", "gfx-solids")
  if (ran === null) {
    return
  }
  const [frames, holes, triangles, ...rows] = ran.stdout.trimEnd().split("\n")
  const grid = rows.join("\n")
  const off = matchGrid("solids", grid, TOLERANCE)
  check("gfx solids: natively, tests/gfx/solids.ts draws its reference grid", off === null, off ?? "")
  check("gfx solids: natively, 3 frames are all drawn", frames === "frames 3 unready 0 leftover 0", frames)
  check(
    "gfx solids: natively, no mesh has a hole under GFX_CULL_BACK, from either end",
    holes === "holes 0 0 0 0 0 0 0 0 0",
    holes
  )
  // Below, a triangle past a count here would never be flipped.
  const known = `triangles ${SHAPES.map(([, count]) => count).join(" ")}`
  check("gfx solids: natively, each mesh has the triangles this check flips", triangles === known, triangles)

  const again = (...args) =>
    spawnSync(path.join(buildDir, "gfx-solids", "gfx-solids"), args, { encoding: "utf8", timeout: 120000 })
  const long = again("--long")
  check(
    "gfx solids: natively, 600 frames allocate nothing after the first",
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
      `gfx solids: ${what} shows a hole when any one of its ${count} triangles is flipped`,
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
    "gfx solids: every mesh draws another grid when all its triangles are flipped",
    inside.status === 0 && same.length === 0,
    `${same.join(", ")}\n${shown(inside)}`
  )
}

const browserChecks = (helpers) => {
  const { has, skip } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx solids: clang or wasm-ld not on PATH, so tests/gfx/solids.ts is not built for the browser")
    return
  }
  const dir = pageBuild(helpers, "solids.ts", "gfx-solids-page")
  if (dir !== null) {
    browserGrid(helpers, { label: "gfx solids", file: "solids", dir })
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  nativeChecks(helpers)
  browserChecks(helpers)
}
