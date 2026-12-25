// nish/gfx's CPU storage writes, its 32-float uniform block, the pixel-ratio
// cap and the creation counts: tests/gfx/passes-write.ts natively and in
// headless Chromium, `passesDrawable` over WRITE records, and
// tests/gfx/start-ratio.mjs over startGfx. Each behaviour of
// runtime/page-gfx.mjs these are written for has a mutant here that removes
// it and must fail its check. The native shim's same states have no mutant
// here: its lane does not relink runtime/gfx/nish-gfx.c
// (docs/security/gfx.md, GFX-30).
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { passesDrawable } from "../../../runtime/page-gfx.mjs"
import { gridOf, parseGrid } from "../grid.js"
import { writePage } from "./audio.js"
import {
  chromiumRead,
  draw,
  GRID,
  nativeRun,
  pageBuild,
  pass,
  STORAGES,
  storageOf,
  TOLERANCE,
  WIDTH,
} from "./passes.js"

const OP_WRITE = 4
const MAX_WRITE_FLOATS = 65536

// What each digit of tests/gfx/passes-write.ts's `refused` line stands for.
const WRITE_REFUSALS = [
  "gfxStorageWrite at a byte offset that is not a multiple of 4 is refused",
  "gfxStorageWrite at a negative byte offset is refused",
  "gfxStorageWrite whose floats end past the storage's last byte is refused",
  "gfxStorageWrite whose floats end exactly at the storage's last byte is taken",
  "gfxStorageWrite of 0 floats or fewer is refused",
  "gfxStorageWrite of more floats than its array holds is refused",
  "gfxStorageWrite of a storage id past the last, below 0, or that gfxStorage never declared is refused",
  "gfxStorageWrite after the frame's first dispatch is refused",
  "gfxStorageWrite after the frame's first pass is refused",
  "gfxStorageWrite takes GFX_MAX_WRITE_FLOATS floats staged in one frame",
  "gfxStorageWrite of one float more than GFX_MAX_WRITE_FLOATS in one frame is refused",
  "gfxUniform at index 32 and at index -1 is refused",
  "gfxUniform at index 31 is taken",
]

// The last frame's columns by what puts them there, and each one's colour.
const COLUMNS = {
  whole: { columns: [0, 1, 2, 3], colour: [64, 0, 0] },
  partial: { columns: [4, 5, 6, 7], colour: [255, 0, 0] },
  stepped: { columns: [8, 9, 10, 11], colour: [191, 0, 0] },
  last: { columns: [12, 13], colour: [64, 255, 0] },
  wide: { columns: [14, 15], colour: [64, 128, 0] },
}

const COLUMN_CHECKS = {
  whole:
    "a write of all 16 floats lands a quarter red in columns 0 to 3, which no later write or dispatch touches",
  partial:
    "a second write of 4 floats at byte 16 lands only in columns 4 to 7, read from where the frame staged them and not from the staging buffer's start",
  stepped:
    "a compute shader adds a half to floats 8 to 11 of the storage the CPU wrote this frame, after the writes: three quarters red, the same every frame",
  last: "uniform float 31 reaches the draw's shader as the green of columns 12 and 13",
  wide: "uniform float 16 reaches the draw's shader as the green of columns 14 and 15",
}

/** Whether every column of `group` in the grid's middle row is its colour. */
const columnsHold = (grid, group) => {
  const row = parseGrid(grid)[4] ?? []
  const { columns, colour } = COLUMNS[group]
  return columns.every(
    (c) =>
      Array.isArray(row[c]) && colour.every((want, channel) => Math.abs(row[c][channel] - want) <= TOLERANCE)
  )
}

/** The refusal digits and the frame line of `answered`, each checked as `where` ran it. */
const countChecks = (check, where, answered, frames, detail) => {
  const lines = answered.split("\n")
  const refused = /^refused ([01]{13})$/.exec(lines[0] ?? "")
  for (const [i, what] of WRITE_REFUSALS.entries()) {
    check(`gfx: ${where}, ${what}`, refused !== null && refused[1][i] === "1", detail)
  }
  const line = /^frames (\d+) unready 2 leftover 0 scene 0$/.exec(lines[1] ?? "")
  check(
    `gfx: ${where}, storage writes and 32 uniform floats draw ${frames} with only the two refused frames not ready, and the scene hook's writes hold no arena bytes at its end over its start, summed over every frame`,
    line !== null && Number(line[1]) >= Number.parseInt(frames, 10),
    detail
  )
}

const columnChecks = (check, where, grid) => {
  for (const group of Object.keys(COLUMNS)) {
    check(`gfx: ${where}, ${COLUMN_CHECKS[group]}`, columnsHold(grid, group), grid)
  }
}

// One mutant of runtime/page-gfx.mjs a row: the one text it replaces, and
// the column groups of tests/gfx/passes-write.ts its page must draw wrong.
const WRITE_MUTANTS = [
  {
    guard: "a storage write's byte offset",
    was: "          commands[at + 2],\n          memory.buffer,\n          layout.GFX_PASS_WRITES.at + commands[at + 3] * 4,",
    to: "          0,\n          memory.buffer,\n          layout.GFX_PASS_WRITES.at + commands[at + 3] * 4,",
    kills: ["whole", "partial"],
  },
  {
    guard: "a storage write's first staged float",
    was: "layout.GFX_PASS_WRITES.at + commands[at + 3] * 4,",
    to: "layout.GFX_PASS_WRITES.at,",
    kills: ["partial"],
  },
  {
    guard: "the replay of the frame's storage writes",
    was: "if (st[PASS_WRITES] > 0) {",
    to: "if (false) {",
    kills: ["whole", "partial", "stepped"],
  },
  {
    guard: "the second 64 bytes of a draw's uniform binding",
    was: "resource: { buffer: passes.uniforms, size: PASS_UNIFORM_FLOATS * 4 },",
    to: "resource: { buffer: passes.uniforms, size: 64 },",
    kills: ["wide"],
  },
]

/**
 * tests/gfx/passes-write.ts natively and in headless Chromium, and in
 * Chromium each page mutant drawn over the same build.
 */
const probeChecks = (helpers) => {
  const { has, check, skip, shown, buildDir } = helpers
  const ran = nativeRun(helpers, "passes-write-native.ts", "passes-write")
  if (ran !== null) {
    const lines = ran.stdout.split("\n")
    countChecks(check, "natively", ran.stdout, "4 frames", ran.stdout)
    columnChecks(check, "natively", lines.slice(3).join("\n"))
    const long = spawnSync(path.join(buildDir, "passes-write", "passes-write"), ["--long"], {
      encoding: "utf8",
      timeout: 120000,
    })
    const created = /^created (\d+) (\d+)$/.exec(lines[2] ?? "")
    const later = /^created (\d+) (\d+)$/m.exec(long.stdout ?? "")
    check(
      "gfx: natively, App.buffersCreated and App.texturesCreated count the device's buffers and textures, and 600 frames of storage writes make no more of either than 4 frames do",
      long.status === 0 &&
        created !== null &&
        later !== null &&
        Number(created[1]) > 0 &&
        Number(created[2]) > 0 &&
        created[1] === later[1] &&
        created[2] === later[2],
      `${ran.stdout}\n${shown(long)}`
    )
  }
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang or wasm-ld not on PATH, so tests/gfx/passes-write.ts is not built for the browser")
    return
  }
  const dir = pageBuild(helpers, "passes-write.ts", "gfx-passes-write-web")
  if (dir === null) {
    return
  }
  const answer = chromiumRead(helpers, dir)
  if (answer.skip !== undefined) {
    skip(`gfx: ${answer.skip}, so tests/gfx/passes-write.ts is not drawn in the browser`)
    return
  }
  if (answer.adapter === false) {
    skip(
      "gfx: no GPU adapter answered (Chromium's WebGPU), so tests/gfx/passes-write.ts is not drawn in the browser"
    )
    return
  }
  const detail = JSON.stringify({ ...answer, pixels: (answer.pixels ?? []).length })
  check(
    "gfx: nish/page/gfx draws 5 frames or more of tests/gfx/passes-write.ts with no device error",
    answer.error === undefined &&
      answer.running === true &&
      answer.errors?.length === 0 &&
      answer.failures?.length === 0,
    detail
  )
  countChecks(check, "in the browser", String(answer.answered ?? ""), "5 frames or more", detail)
  columnChecks(check, "in the browser", gridOf(answer.pixels ?? [], WIDTH, GRID))
  const mutants = path.join(buildDir, "gfx-passes-write-mutants")
  fs.rmSync(mutants, { recursive: true, force: true })
  fs.mkdirSync(mutants, { recursive: true })
  const page = fs.readFileSync(path.join(helpers.root, "runtime", "page-gfx.mjs"), "utf8")
  for (const [i, m] of WRITE_MUTANTS.entries()) {
    const name = `gfx: a page mutant that drops ${m.guard} loses the ${m.kills.join(", ")} columns of tests/gfx/passes-write.ts in the browser`
    if (page.split(m.was).length !== 2) {
      check(name, false, `${JSON.stringify(m.was)} is not in page-gfx.mjs exactly once`)
      continue
    }
    const file = path.join(mutants, `page-${i}.mjs`)
    fs.writeFileSync(
      file,
      page.replace(m.was, () => m.to)
    )
    const got = chromiumRead(helpers, dir, file)
    const grid = gridOf(got.pixels ?? [], WIDTH, GRID)
    check(
      name,
      got.running === true && m.kills.every((group) => !columnsHold(grid, group)),
      `${JSON.stringify({ ...got, pixels: (got.pixels ?? []).length })}\n${grid}`
    )
  }
}

const write = (storage, offset, first, floats) => [OP_WRITE, storage, offset, first, floats, 0, 0, 0, 0, 0, 0]
const after = (record) => [record, pass(0), draw(0, 0)]

// A frame of records a row: its name, the records, and whether
// passesDrawable must take it. Storage 0 is 64 bytes and storage 1 is 32.
const WRITE_FRAMES = [
  ["a write of 4 floats at byte 16 of a 64-byte storage", after(write(0, 16, 0, 4)), true],
  ["a write ending at the storage's last byte", after(write(0, 60, 0, 1)), true],
  ["a write of the staging buffer's last float", after(write(1, 0, MAX_WRITE_FLOATS - 1, 1)), true],
  ["a write of a storage the device did not make", after(write(STORAGES, 0, 0, 1)), false],
  ["a write of storage -1", after(write(-1, 0, 0, 1)), false],
  ["a write of storage 0.5", after(write(0.5, 0, 0, 1)), false],
  ["a write at byte 2", after(write(0, 2, 0, 1)), false],
  ["a write at byte -4", after(write(0, -4, 0, 1)), false],
  ["a write of 2 floats at byte 60 of a 64-byte storage", after(write(0, 60, 0, 2)), false],
  ["a write of 0 floats", after(write(0, 0, 0, 0)), false],
  ["a write of 1.5 floats", after(write(0, 0, 0, 1.5)), false],
  ["a write from staged float -1", after(write(0, 0, -1, 1)), false],
  ["a write from staged float 0.5", after(write(0, 0, 0.5, 1)), false],
  ["a write ending one float past the staging buffer", after(write(1, 0, MAX_WRITE_FLOATS - 1, 2)), false],
  ["a record of op 6", after([6, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]), false],
]

// One mutant of passesDrawable's WRITE branch a row: the one text it
// replaces, and the frames above its page must answer wrong.
const FRAME_MUTANTS = [
  {
    guard: "the made-storage bound",
    was: "        storage < storages &&\n        Number.isInteger(offset) &&",
    to: "        Number.isInteger(offset) &&",
    fails: ["a write of a storage the device did not make"],
  },
  { guard: "the 4-byte alignment", was: "offset % 4 === 0 &&", to: "", fails: ["a write at byte 2"] },
  { guard: "the offset's lower bound", was: "offset >= 0 &&", to: "", fails: ["a write at byte -4"] },
  {
    guard: "the storage's byte range",
    was: "offset + floats * 4 <= s.GFX_PASS_STORAGES[storage];",
    to: "true;",
    fails: ["a write of 2 floats at byte 60 of a 64-byte storage"],
  },
  { guard: "the least float count", was: "floats >= 1 &&", to: "", fails: ["a write of 0 floats"] },
  {
    guard: "the whole-number float count",
    was: "Number.isInteger(floats) &&",
    to: "",
    fails: ["a write of 1.5 floats"],
  },
  {
    guard: "the first staged float's lower bound",
    was: "        first >= 0 &&\n        Number.isInteger(floats) &&",
    to: "        Number.isInteger(floats) &&",
    fails: ["a write from staged float -1"],
  },
  {
    guard: "the whole-number first staged float",
    was: "Number.isInteger(first) &&",
    to: "",
    fails: ["a write from staged float 0.5"],
  },
  {
    guard: "the staging buffer's bound",
    was: "first + floats <= PASS_MAX_WRITE_FLOATS &&",
    to: "",
    fails: ["a write ending one float past the staging buffer"],
  },
  {
    guard: "the refusal of an unknown op",
    was: "        offset + floats * 4 <= s.GFX_PASS_STORAGES[storage];\n    } else {\n      ok = false;",
    to: "        offset + floats * 4 <= s.GFX_PASS_STORAGES[storage];\n    } else {\n      ok = true;",
    fails: ["a record of op 6"],
  },
]

// A frame whose third storage slot holds a size although the device made only
// STORAGES storages, so the made-storage bound alone refuses a write of it.
const framed = (records) => ({
  ...storageOf(records),
  GFX_PASS_STORAGES: Float64Array.of(64, 32, 64, 0, 0, 0, 0, 0),
})

// passesDrawable of the page module at argv[2] over the frames JSON at
// argv[3]: one JSON line, whether each frame's answer is the one wanted.
const FRAME_SCRIPT = `import fs from "node:fs"
const { passesDrawable } = await import(process.argv[2])
const out = {}
for (const [name, s, want] of JSON.parse(fs.readFileSync(process.argv[3], "utf8"))) {
  const storage = {
    GFX_PASS_STATE: Float64Array.from(s.GFX_PASS_STATE),
    GFX_PASS_COMMANDS: Float64Array.from(s.GFX_PASS_COMMANDS),
    GFX_PASS_SHADERS: Int32Array.from(s.GFX_PASS_SHADERS),
    GFX_PASS_COMPUTES: Int32Array.from(s.GFX_PASS_COMPUTES),
    GFX_PASS_TARGETS: Float64Array.from(s.GFX_PASS_TARGETS),
    GFX_PASS_STORAGES: Float64Array.from(s.GFX_PASS_STORAGES),
  }
  out[name] = passesDrawable(storage, ${STORAGES}) === want
}
console.log(JSON.stringify(out))
`

/** A JSON line `script` prints when run by node with `args`, or why there is none. */
const jsonRun = (script, args) => {
  const ran = spawnSync(process.execPath, [script, ...args], { encoding: "utf8", timeout: 60000 })
  const line = (ran.stdout ?? "").trim().split("\n").pop() ?? ""
  try {
    return { got: ran.status === 0 ? JSON.parse(line) : null, why: `${ran.stdout}${ran.stderr}` }
  } catch {
    return { got: null, why: `${ran.stdout}${ran.stderr}` }
  }
}

/** `script` over runtime/page-gfx.mjs with `edits` applied, as jsonRun answers it. */
const pageRun = (dir, name, edits, script, args = []) => {
  const page = writePage(dir, name, edits)
  return page.file === null
    ? { got: null, why: page.why }
    : jsonRun(script, [pathToFileURL(page.file).href, ...args])
}

/** passesDrawable over WRITE records, in this process and under each mutant. */
const frameChecks = ({ check, buildDir }) => {
  for (const [name, records, want] of WRITE_FRAMES) {
    check(
      `gfx: passesDrawable ${want ? "takes" : "refuses"} ${name}`,
      passesDrawable(framed(records), STORAGES) === want,
      JSON.stringify(records)
    )
  }
  const dir = path.join(buildDir, "gfx-write-frames-page")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const script = path.join(dir, "frames-run.mjs")
  fs.writeFileSync(script, FRAME_SCRIPT)
  const frames = path.join(dir, "frames.json")
  fs.writeFileSync(
    frames,
    JSON.stringify(
      WRITE_FRAMES.map(([name, records, want]) => [
        name,
        Object.fromEntries(Object.entries(framed(records)).map(([k, v]) => [k, [...v]])),
        want,
      ])
    )
  )
  const whole = pageRun(dir, "page", [], script, [frames])
  check(
    "gfx: passesDrawable from an unedited copy of page-gfx.mjs, in a process of its own, answers every write frame as the page does",
    whole.got !== null &&
      Object.keys(whole.got).length === WRITE_FRAMES.length &&
      Object.values(whole.got).every((ok) => ok === true),
    whole.why
  )
  for (const [i, m] of FRAME_MUTANTS.entries()) {
    const { got, why } = pageRun(dir, `mutant-${i}`, [[m.was, m.to]], script, [frames])
    check(
      `gfx: a page mutant that drops ${m.guard} of a storage write fails the frame "${m.fails.join('", "')}"`,
      got !== null && m.fails.every((f) => got[f] === false),
      why
    )
  }
}

// What tests/gfx/start-ratio.mjs must print for each case: the canvas's
// sides after start and after the resize. The CSS box is 64x40 and then
// 75x45, at a devicePixelRatio of 2.
const RATIO_CASES = {
  none: ["with no cap, the canvas is backed at the device pixel ratio", [128, 80], [150, 90]],
  app: ["App.maxPixelRatio of 1 backs the canvas at its CSS size", [64, 40], [75, 45]],
  fraction: [
    "App.maxPixelRatio of 1.5 backs the canvas at one and a half times its CSS size",
    [96, 60],
    [113, 68],
  ],
  above: ["a cap above the device pixel ratio changes nothing", [128, 80], [150, 90]],
  option: ["startGfx's maxPixelRatio option caps a game that set none", [64, 40], [75, 45]],
  over: ["startGfx's maxPixelRatio option wins over App.maxPixelRatio", [96, 60], [113, 68]],
  bad: ["a cap that is not a number, or is infinite, is no cap", [128, 80], [150, 90]],
}

const same = (a, b) => Array.isArray(a) && a.length === b.length && a.every((v, i) => v === b[i])

/** Whether `got`'s case `name` sized the canvas and the game's window as RATIO_CASES says, at start and after the resize. */
const ratioHolds = (got, name) => {
  const [, start, resized] = RATIO_CASES[name]
  const c = got?.[name]
  return (
    c?.failed === null &&
    same(c.start.canvas, start) &&
    same(c.start.window, start) &&
    same(c.resized.canvas, resized) &&
    same(c.resized.window, resized)
  )
}

/** Whether every case's device made buffers and textures at start and none after, across both resize reports. */
const createdSteady = (got) =>
  got !== null &&
  Object.keys(RATIO_CASES).every((name) => {
    const c = got[name]
    return (
      c?.start?.created?.[0] > 0 &&
      c.start.created[1] > 0 &&
      same(c.resized?.created, c.start.created) &&
      same(c.same?.created, c.start.created)
    )
  })

// One mutant of the page's pixel-ratio cap a row: the one text it replaces
// and the cases of tests/gfx/start-ratio.mjs its page must size wrong.
const RATIO_MUTANTS = [
  {
    guard: "the cap on the canvas's first size",
    was: "canvasDeviceSize(canvas, settings.width, settings.height, maxPixelRatio)",
    to: "canvasDeviceSize(canvas, settings.width, settings.height, 0)",
    fails: ["app", "fraction", "option", "over"],
  },
  {
    guard: "the cap on a resize",
    was: "observedDeviceSize(entry, canvas, maxPixelRatio);",
    to: "observedDeviceSize(entry, canvas);",
    fails: ["app", "fraction", "option", "over"],
  },
  {
    guard: "the cap handed to the resize observer",
    was: "              request: () => loop?.request(),\n              maxPixelRatio,",
    to: "              request: () => loop?.request(),",
    fails: ["app", "fraction", "option", "over"],
  },
  {
    guard: "startGfx's maxPixelRatio option",
    was: "options.maxPixelRatio > 0 ? options.maxPixelRatio : settings.maxPixelRatio;",
    to: "settings.maxPixelRatio;",
    fails: ["option", "over"],
  },
  {
    guard: "App.maxPixelRatio",
    was: "app[APP_MAX_PIXEL_RATIO] > 0 ? app[APP_MAX_PIXEL_RATIO] : 0,",
    to: "0,",
    fails: ["app", "fraction"],
  },
  {
    guard: "the cap's reach only below the device pixel ratio",
    was: "return cap > 0 && cap < ratio ? cap : ratio;",
    to: "return cap > 0 ? cap : ratio;",
    fails: ["above", "bad"],
  },
  {
    guard: "the capped resize's use of the CSS box over the browser's device-pixel box",
    was: "if (!capped && device?.inlineSize > 0",
    to: "if (device?.inlineSize > 0",
    fails: ["app", "fraction", "option", "over"],
  },
]

// The count's own mutant: a page that makes a buffer on every resize report,
// which the steady count must catch.
const COUNT_MUTANT = [
  "              request: () => loop?.request(),\n              maxPixelRatio,",
  "              request: () => (device.createBuffer({ size: 4, usage: 8 }), loop?.request()),\n              maxPixelRatio,",
]

/** tests/gfx/start-ratio.mjs over the page and over each mutant of its cap. */
const ratioChecks = ({ check, root, buildDir }) => {
  const dir = path.join(buildDir, "gfx-write-ratio-page")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const script = path.join(root, "tests", "gfx", "start-ratio.mjs")
  const whole = pageRun(dir, "page", [], script)
  for (const [name, [what]] of Object.entries(RATIO_CASES)) {
    check(
      `gfx: startGfx sizes the canvas and the game's window alike at start and after a resize: ${what}`,
      ratioHolds(whole.got, name),
      whole.why
    )
  }
  check(
    "gfx: startGfx's device is asked for buffers and textures at start, and for none by a resize or by a second report of the same size, capped or not",
    createdSteady(whole.got),
    whole.why
  )
  for (const [i, m] of RATIO_MUTANTS.entries()) {
    const { got, why } = pageRun(dir, `mutant-${i}`, [[m.was, m.to]], script)
    check(
      `gfx: a page mutant that drops ${m.guard} sizes the canvas wrong in the ${m.fails.join(", ")} case${m.fails.length === 1 ? "" : "s"} of tests/gfx/start-ratio.mjs`,
      got !== null && m.fails.every((name) => !ratioHolds(got, name)),
      why
    )
  }
  const counted = pageRun(dir, "mutant-count", [COUNT_MUTANT], script)
  check(
    "gfx: a page mutant that makes a buffer on every resize report fails the steady creation count of tests/gfx/start-ratio.mjs",
    counted.got !== null && !createdSteady(counted.got),
    counted.why
  )
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  frameChecks(helpers)
  ratioChecks(helpers)
  probeChecks(helpers)
}
