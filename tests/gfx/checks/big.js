// WP114 S6's checks: the scene the `big` rows of bench/realtime time
// (bench/realtime/big.ts), as large as a real game's frame. Its fifth frame is
// drawn at 320 by 180 natively, through tests/gfx/big-native.ts, and in
// headless Chromium by the scene's own page, linked once as a page is by
// default and once in 32 MiB (--memory 32), always with the exchange area
// scripts/build.sh gives it. Each picture is held to the one grid
// tests/gfx/grids/big.txt, within 2 a channel. A cell is the mean of its 400
// pixels, not its centre as in the other grids: this picture is edges nearly
// everywhere, and two rasterizers place an edge a sample apart.
//
// Each leg then prints what nish/gfx took of the scene, which it must match
// whole: the scene counts its draws from the pass state, its vertices from the
// words each mesh stored, its joints from the poses gfxSkinPose accepted and
// its written vertices from the write gfxMeshWrite accepted. So a scene made
// smaller, or a frame that leaves a mesh, a character or a pass out, fails here:
// the last frame by its own counts, and any before it by `short`, which the
// scene adds one to for each frame that held less than all of it. The native leg
// ends on two such frames, so a scene that stopped counting them fails too.
import path from "node:path"
import { spawnSync } from "node:child_process"
import { matchGrid } from "../grid.js"
import { nativeRun, pageBuild, TOLERANCE } from "./passes.js"

const FRAMES = 5
const WIDTH = 320
const HEIGHT = 180
const CELL = 20
// 480 meshes, one of them over 20,000 vertices; 750,000 vertices and 1,000,000
// indices; 200 draws over two passes; 18 characters of 17 joints; and the 600
// vertices of the changing mesh.
const MESHES = "meshes 480 largest 22500 vertices 750564 indices 1000494"
const COUNTS = `frames ${FRAMES} unready 0 short 0 draws 79 and 121 joints 306 written 600 ${MESHES}`
// The same after two more calls of `draw` with no `post` between them.
const EMPTY = `frames ${FRAMES + 2} unready 0 short 2 draws 0 and 0 joints 0 written 0 ${MESHES}`
const PAGES = [
  ["in Chromium", "gfx-big-page", []],
  ["in Chromium with --memory 32", "gfx-big-page-32", ["--memory", "32"]],
]

const countsCheck = ({ check }, where, got) => {
  check(
    `gfx big: ${where}, every frame used 200 draws, 306 joints and 600 written vertices, of 480 meshes`,
    got === COUNTS,
    `got  ${got}\nwant ${COUNTS}`
  )
}

const gridCheck = ({ check }, where, grid) => {
  const off = matchGrid("big", grid, TOLERANCE)
  check(`gfx big: ${where}, the scene draws its reference grid`, off === null, off ?? "")
}

/** The mean colour of each cell of an RGBA frame, a row a line, as tests/gfx/big-native.ts prints it. */
const meansOf = (pixels) => {
  const mean = (left, top, channel) => {
    let sum = 0
    for (let y = top; y < top + CELL; y++) {
      for (let x = left; x < left + CELL; x++) {
        sum += pixels[(y * WIDTH + x) * 4 + channel]
      }
    }
    return Math.round(sum / (CELL * CELL))
  }
  const lines = []
  for (let top = 0; top < HEIGHT; top += CELL) {
    const cells = []
    for (let left = 0; left < WIDTH; left += CELL) {
      cells.push([0, 1, 2].map((channel) => mean(left, top, channel)).join(","))
    }
    lines.push(cells.join(" "))
  }
  return lines.join("\n")
}

const nativeChecks = (helpers) => {
  const ran = nativeRun(helpers, "big-native.ts", "gfx-big")
  if (ran === null) {
    return
  }
  const [counted, ...grid] = ran.stdout.trimEnd().split("\n")
  const empty = grid.pop()
  countsCheck(helpers, "natively", counted)
  gridCheck(helpers, "natively", grid.join("\n"))
  helpers.check(
    "gfx big: natively, two frames that draw, pose and write nothing are counted as short",
    empty === EMPTY,
    `got  ${empty}\nwant ${EMPTY}`
  )
}

/** What the page in `dir` drew, as tests/gfx/chromium.js answers it. */
const chromiumRead = ({ shown, root }, dir) => {
  const read = spawnSync(
    process.execPath,
    [
      path.join(root, "tests", "gfx", "chromium.js"),
      dir,
      "--gfx",
      "--frames",
      String(FRAMES),
      "--after",
      "counts",
      "--box",
      `${WIDTH}x${HEIGHT}`,
    ],
    { cwd: root, encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 }
  )
  try {
    return JSON.parse(read.stdout)
  } catch {
    return { error: shown(read) }
  }
}

const browserChecks = (helpers) => {
  const { has, check, skip } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx big: clang or wasm-ld not on PATH, so bench/realtime/big.ts is not built for the browser")
    return
  }
  for (const [where, name, link] of PAGES) {
    const dir = pageBuild(helpers, path.join("..", "..", "bench", "realtime", "big.ts"), name, link)
    if (dir === null) {
      return
    }
    const answer = chromiumRead(helpers, dir)
    if (answer.skip !== undefined || answer.adapter === false) {
      skip(
        `gfx big: ${answer.skip ?? "Chromium answered no WebGPU adapter"}, so the scene is not drawn ${where}`
      )
      return
    }
    const clean =
      answer.error === undefined &&
      answer.errors?.length === 0 &&
      answer.failures?.length === 0 &&
      answer.width === WIDTH &&
      answer.height === HEIGHT
    check(
      `gfx big: ${where}, the scene draws ${FRAMES} frames with no error`,
      clean,
      JSON.stringify({ ...answer, pixels: undefined })
    )
    if (!clean) {
      return
    }
    countsCheck(helpers, where, answer.answered)
    gridCheck(helpers, where, meansOf(answer.pixels))
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  nativeChecks(helpers)
  browserChecks(helpers)
}
