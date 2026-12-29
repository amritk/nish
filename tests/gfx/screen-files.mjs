// Which games fetch page-gfx-screen.mjs. Run by tests/gfx/checks/screen.js in
// a process of its own. argv[2] is the directory of the page copies, one a
// run, as a file is imported once a page: in each, page-gfx-screen.mjs pushes
// its name onto `pageFiles` as it runs, and in `missing` it then throws, as a
// file the server does not have. Prints one JSON line: what each run fetched
// and threw.
import path from "node:path"
import { pathToFileURL } from "node:url"
import { fakePage, gfxModule } from "./fake-page.mjs"

const [, , dir] = process.argv
const { gpu, canvas } = fakePage()

/** The files startGfx fetched over the page copy `name`, for a game with the GFX_APP words `app` set, that holds the edges' storage when `reads`. */
const run = async (name, app = {}, reads = false) => {
  const files = []
  globalThis.pageFiles = files
  const { startGfx } = await import(pathToFileURL(path.join(dir, name, "page-gfx.mjs")).href)
  const module = gfxModule()
  Object.assign(module.storage.GFX_APP, app)
  if (reads) {
    module.layout.GFX_SAFE_EDGES = { at: 2048, length: 4 }
  }
  const game = { start: () => {}, step: () => {}, draw: () => {}, ...module }
  let threw = ""
  const running = await startGfx(canvas, "http://page.test/main.wasm", {
    loader: { load: async () => game },
    gpu,
  }).catch((e) => {
    threw = String(e?.message ?? e)
    return null
  })
  running?.stop()
  return { files, threw }
}

// GFX_APP's slots: 6 full screen, 20 keepAwake, 21 landscape.
const answer = {
  plain: await run("plain"),
  fullscreen: await run("fullscreen", { 6: 1 }),
  windowed: await run("windowed", { 21: 1 }),
  awake: await run("awake", { 20: 1 }),
  landscape: await run("landscape", { 6: 1, 21: 1 }),
  reads: await run("reads", {}, true),
  missing: await run("missing", { 20: 1 }),
}
process.stdout.write(`${JSON.stringify(answer)}\n`, () => process.exit(0))
