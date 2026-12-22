// Runs page.html from a built bundle in headless Chromium (Playwright), served
// from a local HTTP server with the OpenAPI documents under docs/, and answers
// its `{ env, rows }`.
//
//   node browser.mjs [--cases orders,openapi] [--sizes 10,1000,10000] [--rounds 7]
//                    [--target-ms 60] [--docs <dir>] [--json <file>]
import fs from "node:fs"
import http from "node:http"
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const types = {
  ".html": "text/html",
  ".mjs": "text/javascript",
  ".wasm": "application/wasm",
  ".json": "application/json",
}

/** Serves `dir`, and `docs` under docs/, on a free port; answers the server and its origin. */
const serve = (dir, docs) =>
  new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let name = path
        .normalize(decodeURIComponent(new URL(req.url, "http://x").pathname))
        .replace(/^[/\\]+/, "")
      let base = dir
      if (name.startsWith(`docs${path.sep}`)) {
        base = docs
        name = name.slice(5)
      }
      const file = path.join(base, name)
      if (!file.startsWith(base + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
        res.writeHead(404).end()
        return
      }
      res.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" })
      fs.createReadStream(file).pipe(res)
    })
    server.listen(0, "127.0.0.1", () =>
      resolve({ server, origin: `http://127.0.0.1:${server.address().port}` })
    )
  })

/** Runs every row in Chromium and answers `{ env, rows }`. */
export const runBrowser = async ({
  which = ["orders", "openapi"],
  sizes = [10, 1000, 10000],
  rounds = 7,
  targetMs = 60,
  docs = path.join(here, "..", "json-views-docs"),
  log = console.log,
  timeoutMs = 3600000,
} = {}) => {
  // The preinstalled Playwright resolves through require's global paths, which
  // an ESM import does not search.
  const { chromium } = createRequire(import.meta.url)("playwright")
  const { server, origin } = await serve(here, docs)
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    let printed = 0
    const url = `${origin}/page.html?cases=${which.join(",")}&sizes=${sizes.join(",")}&rounds=${rounds}&target=${targetMs}`
    await page.goto(url)
    const deadline = Date.now() + timeoutMs
    for (;;) {
      const text = await page.textContent("#out")
      if (text.length > printed && text !== "running…") {
        log(text.slice(printed).replace(/\n$/, ""))
        printed = text.length
      }
      const done = await page.evaluate(() => window.result ?? null)
      if (done !== null) {
        if (done.error) {
          throw new Error(`browser: ${done.error}`)
        }
        done.env.browser = browser.version()
        return done
      }
      if (Date.now() > deadline) {
        throw new Error(`browser: no result in ${timeoutMs} ms`)
      }
      await new Promise((r) => setTimeout(r, 1000))
    }
  } finally {
    await browser.close()
    server.close()
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2)
  const opt = (name, def) => {
    const at = argv.indexOf(name)
    return at >= 0 ? argv[at + 1] : def
  }
  const result = await runBrowser({
    which: opt("--cases", "orders,openapi").split(","),
    docs: path.resolve(opt("--docs", path.join(here, "..", "json-views-docs"))),
    sizes: opt("--sizes", "10,1000,10000").split(",").map(Number),
    rounds: Number(opt("--rounds", "7")),
    targetMs: Number(opt("--target-ms", "60")),
  })
  const json = opt("--json", null)
  if (json !== null) {
    fs.writeFileSync(json, JSON.stringify(result, null, 1))
  }
}
