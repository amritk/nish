/**
 * Text of `nish/gfx/lettering` as a screen shows it (WP117 S4): tests/gfx/lettering.ts
 * paints a sign with three texts, hands it to an image and draws that on a plane.
 * Both legs are held to tests/gfx/grids/lettering.txt, and a native run of 600
 * frames says that painting the same sign again allocates nothing.
 * tests/gfx/lettering-memory.ts is a scoreboard that goes through 300 changes of its
 * numbers: the memory of a page that repaints it at each must not grow.
 *
 * A wasm32 build reads no file, so tests/fonts/roboto-subset-base64.ts holds
 * tests/fonts/roboto-subset.ttf as a string, and nothing else would say that the
 * two had come apart. tests/link/gfx_lettering holds the widths, the places and
 * the refusals.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { ROBOTO_SUBSET } from "../../fonts/roboto-subset-base64.ts"
import { matchGrid } from "../grid.js"
import { browserGrid, nativeRun, pageBuild, TOLERANCE } from "./passes.js"

const ROUNDS = 300

// Repaints the scoreboard of the build in argv[1] through its changes, twice. Prints
// the bytes of its memory after the second repaint and after the last, the bytes that
// it holds after each time through, and how many repaints were refused or left the
// picture as it was. What it holds can still rise the first time through, when a text
// has more letters or edges than any before it, so only the two whole times compare.
// The `memory` that the page exports is the one it exchanges with its host, which the
// program's own data is not in: `nish_memory_bytes` measures the program's. The loader
// gives it to no caller, so it is taken from the instance that the loader makes.
const REPAINT = `
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
const dir = process.argv[1]
const { loadSync } = await import(pathToFileURL(join(dir, "main.mjs")).href)
let raw = null
WebAssembly.Instance = class extends WebAssembly.Instance {
  constructor(...args) {
    super(...args)
    raw = this.exports
  }
}
const page = loadSync(new WebAssembly.Module(readFileSync(join(dir, "main.wasm"))))
let wrong = page.makeBoard() ? 0 : 1
const memory = []
const held = []
let sum = 0
for (let repaints = 1; repaints <= 2 * ${ROUNDS}; repaints++) {
  const was = sum
  const isDone = page.repaint((repaints - 1) % ${ROUNDS})
  sum = page.sum()
  if (!isDone || sum === was) wrong++
  if (repaints === 2 || repaints === 2 * ${ROUNDS}) memory.push(Number(raw.nish_memory_bytes()))
  if (repaints % ${ROUNDS} === 0) held.push(page.held())
}
console.log([...memory, ...held, wrong].join(" "))
`

const fontChecks = ({ check, root }) => {
  const file = fs.readFileSync(path.join(root, "tests/fonts/roboto-subset.ttf"))
  check(
    "gfx: tests/fonts/roboto-subset-base64.ts is tests/fonts/roboto-subset.ttf",
    file.toString("base64") === ROBOTO_SUBSET,
    `the file is ${file.length} bytes, the string ${ROBOTO_SUBSET.length} characters`
  )
}

const nativeChecks = (helpers) => {
  const { check, shown, buildDir } = helpers
  const ran = nativeRun(helpers, "lettering-native.ts", "gfx-lettering")
  if (ran === null) {
    return
  }
  const [frames, refused, ...rows] = ran.stdout.trimEnd().split("\n")
  const off = matchGrid("lettering", rows.join("\n"), TOLERANCE)
  check("gfx lettering: natively, tests/gfx/lettering.ts draws its reference grid", off === null, off ?? "")
  check("gfx lettering: natively, 3 frames are all drawn", frames === "frames 3 unready 0 leftover 0", frames)
  check("gfx lettering: natively, no paint and no write is refused", refused === "refused 0", refused)

  const long = spawnSync(path.join(buildDir, "gfx-lettering", "gfx-lettering"), ["--long"], {
    encoding: "utf8",
    timeout: 120000,
  })
  check(
    "gfx lettering: natively, 600 frames allocate nothing after the first",
    long.status === 0 && long.stdout.startsWith("frames 600 unready 0 leftover 0\nrefused 0\n"),
    shown(long)
  )
}

const memoryChecks = (helpers) => {
  const { check, shown } = helpers
  const dir = pageBuild(helpers, "lettering-memory.ts", "gfx-lettering-memory")
  if (dir === null) {
    return
  }
  const ran = spawnSync(process.execPath, ["--input-type=module", "-e", REPAINT, dir], {
    encoding: "utf8",
    timeout: 120000,
  })
  const [memory, lastMemory, held, lastHeld, wrong] = ran.stdout.trim().split(" ").map(Number)
  check(
    `gfx lettering: in a page, each of ${2 * ROUNDS} repaints of a scoreboard changes its picture`,
    ran.status === 0 && wrong === 0,
    shown(ran)
  )
  check(
    `gfx lettering: in a page, ${2 * ROUNDS} repaints of a scoreboard leave its memory the size it was after 2`,
    ran.status === 0 && memory > 0 && lastMemory === memory,
    shown(ran)
  )
  check(
    `gfx lettering: in a page, a scoreboard that goes through ${ROUNDS} changes again holds no more than after the first time`,
    ran.status === 0 && held > 0 && lastHeld === held,
    shown(ran)
  )
}

const browserChecks = (helpers) => {
  const dir = pageBuild(helpers, "lettering.ts", "gfx-lettering-page")
  if (dir !== null) {
    browserGrid(helpers, { label: "gfx lettering", file: "lettering", dir, counted: "refused 0" })
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  const { has, skip } = helpers
  fontChecks(helpers)
  nativeChecks(helpers)
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx lettering: clang or wasm-ld not on PATH, so nothing of it is built for a page")
    return
  }
  memoryChecks(helpers)
  browserChecks(helpers)
}
