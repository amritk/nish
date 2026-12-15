// The page's read-only stats hook: createGfxLoop's `timing()`, startGfx's
// `info()`, a module's `pageInfo` export and `gameInfo`'s parse, as the demos
// gallery's Info display reads them. tests/gfx/info-run.mjs runs the checks
// over a page-gfx.mjs in a process of its own; it runs once over the real
// page, where every check answers true, then once per PAGE_MUTANTS entry over
// a copy with that edit, where the named check must answer false.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { pathToFileURL } from "node:url"
import { writePage } from "./audio.js"

/** What the real page answers, by name: one entry per check info-run.mjs makes. */
const CHECKS = 15

/** Each guard the run reaches, the edit that drops it, and the check that must then fail. */
const PAGE_MUTANTS = [
  {
    guard: "the ring's interval write",
    was: "ringMs[ringNext] = interval;",
    to: "",
    fails: "timing: a 100 ms frame is the worst of the last second",
  },
  {
    guard: "the one-second window",
    was: "if (ringAt[i] > lastFrameAt - TIMING_WINDOW_MS && ringMs[i] > worstMs) {",
    to: "if (ringMs[i] > worstMs) {",
    fails: "timing: a 100 ms frame more than a second old is not the worst",
  },
  {
    guard: "the mean's smoothing",
    was: "meanMs = meanMs > 0 ? meanMs + (interval - meanMs) * TIMING_WEIGHT : interval;",
    to: "meanMs = interval;",
    fails: "timing: the mean moves a tenth of the way to a 100 ms frame",
  },
  {
    guard: "the last frame's steps",
    was: "lastSteps = steps;",
    to: "",
    fails: "timing: each 20 ms frame of a 60 Hz app ran one step",
  },
  {
    guard: "info's asking the module, and only there",
    was: "lastSteps = steps;",
    to: "lastSteps = steps; game.pageInfo?.();",
    fails: "info: the frames never ask the module for its pageInfo",
  },
  {
    guard: "info's module values",
    was: 'game: typeof game.pageInfo === "function" ? gameInfo(game.pageInfo()) : [],',
    to: "game: [],",
    fails: "info: the module's labelled pageInfo lines, asked once a call",
  },
  {
    guard: "the adapter's name",
    was: "const adapterName = adapterNameOf(adapter?.info);",
    to: "const adapterName = null;",
    fails: "info: the adapter's name, trimmed",
  },
  {
    guard: "info's CSS box",
    was: "cssWidth: box.width,",
    to: "cssWidth: canvas.width,",
    fails: "info: the canvas's backing, its CSS box and the device pixel ratio",
  },
  {
    guard: "gameInfo's line cap",
    was: "if (out.length === GAME_INFO_LINES) {",
    to: "if (false) {",
    fails: "gameInfo: at most 16 values of at most 80 characters",
  },
]

/** info-run.mjs's JSON line over the page `file`, or null with why. */
const runOver = (file) => {
  const script = path.join(import.meta.dirname, "..", "info-run.mjs")
  const web = pathToFileURL(path.join(import.meta.dirname, "web.js")).href
  const ran = spawnSync(process.execPath, [script, pathToFileURL(file).href, web], {
    encoding: "utf8",
    timeout: 60000,
  })
  try {
    return { got: JSON.parse(ran.stdout.trim().split("\n").at(-1)), why: "" }
  } catch {
    return { got: null, why: `status ${ran.status}: ${ran.stdout}${ran.stderr}` }
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default ({ check, buildDir }) => {
  const dir = path.join(buildDir, "gfx-info-page")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const real = runOver(path.join(import.meta.dirname, "..", "..", "..", "runtime", "page-gfx.mjs"))
  const names = Object.keys(real.got ?? {})
  for (const name of names) {
    check(`gfx info: ${name}`, real.got[name] === true, JSON.stringify(real.got))
  }
  check(
    `gfx info: the run over page-gfx.mjs answers all ${CHECKS} checks`,
    names.length === CHECKS,
    real.got === null ? real.why : JSON.stringify(real.got)
  )
  PAGE_MUTANTS.forEach((m, i) => {
    const page = writePage(dir, `page-${i}`, [[m.was, m.to]])
    const { got, why } = page.file === null ? { got: null, why: page.why } : runOver(page.file)
    // A kill is the named check answering false, not a throw or a missing answer.
    check(
      `gfx info: a page mutant that drops ${m.guard} fails "${m.fails}"`,
      got !== null && got[m.fails] === false,
      got === null ? why : JSON.stringify(got)
    )
  })
}
