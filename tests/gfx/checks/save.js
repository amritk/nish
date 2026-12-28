// nish/host/save in a real browser: tests/host-save/browser.mjs saves, reloads
// and reads back under startGame and under startGfx in headless Chromium, and
// the checks here say what each answer must be. Copies of the page files with
// one edit then each fail the check they name. A page that names its save is
// also type-checked against runtime/page-gfx.d.ts, which needs no browser. What
// the page half does with a browser that refuses it is
// tests/host-save/check.mjs's, which needs none.
import fs from "node:fs"
import path from "node:path"
import { typeCheckProject } from "../../typecheck.js"
import { runScript, writePages } from "./audio.js"
import { pageBuild } from "./passes.js"

const PAGES = [
  ["startGame", "game"],
  ["startGfx", "gfx"],
]

const FRESH = "a first visit finds no text, and a place to keep it"
const STEP = "a save made in a step is in localStorage after it, under the page's name"
const RELOAD = "a save made just before a reload is read back after it"
const STOP = "a save made just before stop() is stored by it, and read back after a reload"

// What `play` in browser.mjs must answer: SAVE_READY is 2.
const EXPECTED = [
  [FRESH, (p) => p.fresh?.[0] === -1 && p.fresh[1] === 2],
  [STEP, (p) => p.step?.[0] === "11" && p.step[1] === 2 && p.afterStep === 11],
  // `waiting` is what was stored when the page was told to go: not yet 22.
  [RELOAD, (p) => p.waiting === "11" && p.afterReload === 22],
  [STOP, (p) => p.stopped === "33" && p.afterStop === 33],
]

const LISTEN = 'globalThis.addEventListener?.("pagehide", afterStep);'
const CLOSE = 'globalThis.removeEventListener?.("pagehide", afterStep);\n      afterStep();'
const MUTANTS = [
  { drops: "the store when the page goes away", was: LISTEN, to: "", fails: RELOAD },
  { drops: "the store at the stop", was: CLOSE, to: "", fails: STOP },
  {
    drops: "the text an earlier visit left",
    was: "w[WORD_LENGTH] = bytes.length;",
    to: "",
    fails: RELOAD,
  },
]

/** A TypeScript page that gives startGfx a save's name, against runtime/page-gfx.d.ts. */
const typeChecks = ({ check, root, buildDir }) => {
  const dir = path.join(buildDir, "gfx-save-types")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  // `.js` is the spelling that reaches a `.d.ts`.
  const types = path
    .relative(dir, path.join(root, "runtime", "page-gfx.js"))
    .split(path.sep)
    .join("/")
  const page = path.join(dir, "page.ts")
  fs.writeFileSync(
    page,
    [
      `import { type GfxGame, startGfx } from "${types}"`,
      "",
      "export const start = (canvas: HTMLCanvasElement): Promise<GfxGame> =>",
      '  startGfx(canvas, "main.wasm", { save: "my-game" })',
      "",
    ].join("\n")
  )
  const config = path.join(dir, "tsconfig.json")
  fs.writeFileSync(
    config,
    JSON.stringify({
      extends: path.join(root, "tsconfig.json"),
      compilerOptions: { lib: ["ES2022", "DOM"], skipLibCheck: true },
      include: [],
      files: [page],
    })
  )
  const typed = typeCheckProject(config, root)
  check("gfx save: a page that gives startGfx a `save` type-checks", typed.ok, typed.output)
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  const { check, skip, buildDir } = helpers
  typeChecks(helpers)
  const link = path.join("..", "link", "std_host_save_wasm32")
  const starter = path.join("..", "..", "examples", "game-starter", "game.ts")
  const dirs = [
    pageBuild(helpers, path.join(link, "browser-game.ts"), "gfx-save-game"),
    pageBuild(helpers, path.join(link, "browser-gfx.ts"), "gfx-save-gfx"),
    pageBuild(helpers, starter, "gfx-save-none"),
  ]
  if (dirs.includes(null)) {
    return
  }
  const script = path.join(import.meta.dirname, "..", "..", "host-save", "browser.mjs")
  const { got, why } = runScript(script, dirs)
  if (got?.skip !== undefined) {
    skip(`gfx save: ${got.skip}, so no save is reloaded in a browser`)
    return
  }
  const shown = got === null ? why : JSON.stringify(got)
  // No GPU adapter answers on some hosts, and startGfx says so by this code.
  const played = PAGES.filter(([, kind]) => got?.value?.[kind]?.code !== "no-adapter")
  if (played.length < PAGES.length) {
    skip("gfx save: no WebGPU adapter answers, so no save is reloaded under startGfx")
  }
  for (const [starts, kind] of played) {
    for (const [name, holds] of EXPECTED) {
      check(`gfx save: under ${starts}, ${name}`, holds(got?.value?.[kind] ?? {}), shown)
    }
  }
  const asked = (run) => (run?.requested ?? []).includes("/runtime/page-save.mjs")
  check("gfx save: a page whose module saves fetches page-save.mjs", asked(got), shown)
  check(
    "gfx save: a page whose module imports no nish/host/save runs with a `save` option, keeps nothing and never fetches page-save.mjs",
    got?.without?.value?.none?.kept === null && !asked(got.without),
    shown
  )

  const pages = path.join(buildDir, "gfx-save-pages")
  fs.rmSync(pages, { recursive: true, force: true })
  MUTANTS.forEach((m, i) => {
    const copy = writePages(pages, `runtime-${i}`, [[m.was, m.to]], "page-save.mjs")
    const ran =
      copy.file === null
        ? { got: null, why: copy.why }
        : runScript(script, [...dirs, path.dirname(copy.file)])
    const [, holds] = EXPECTED.find(([name]) => name === m.fails)
    // The page still ran to its end, so what fails is the answer, not the run.
    check(
      `gfx save: a page file that drops ${m.drops} fails "${m.fails}"`,
      played.every(([, kind]) => {
        const p = ran.got?.value?.[kind]
        return p?.afterStop !== undefined && !holds(p)
      }),
      ran.got === null ? ran.why : JSON.stringify(ran.got)
    )
  })
}
