// Which games fetch page-gfx-input.mjs. Run by tests/gfx/checks/input.js in a
// process of its own, as startGfx is async and the checks are not. argv[2] is
// the directory of the page copies: in each, page-gfx-input.mjs pushes its
// name onto `pageFiles` as it runs, and in `missing` it then throws, as a file
// the server does not have. A file is imported once a page, so each run has a
// copy of its own. Prints one JSON line: what each run fetched and threw.
import path from "node:path"
import { pathToFileURL } from "node:url"
import { fakePage, gfxModule } from "./fake-page.mjs"

const [, , dir] = process.argv
const { gpu, canvas } = fakePage()

/** The files startGfx fetched over the page copy `name`, for a game that reads input or one that does not. */
const run = async (name, reads) => {
  const files = []
  globalThis.pageFiles = files
  const { startGfx } = await import(pathToFileURL(path.join(dir, name, "page-gfx.mjs")).href)
  const module = gfxModule()
  if (reads) {
    module.layout.GFX_POINTER_LOCK = { at: 2048, length: 1 }
    module.storage.GFX_POINTER_LOCK = new Int32Array(1)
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

const answer = { still: await run("still", false), reads: await run("reads", true), missing: await run("missing", true) }
process.stdout.write(`${JSON.stringify(answer)}\n`, () => process.exit(0))
