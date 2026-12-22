// Times the table prototype against JSON.parse with the coerce check, under
// Node or in Chromium. Every side decodes the bytes and then reads.
//
//   node build/json-views-table/run.mjs [--browser] [--rounds 7]
//        [--docs digitalocean,cloudflare]
//
// `readAll` reads every field; `sparse` looks up 20 paths and reads those.
// The edit rows decode first and time the edits, then JSON.stringify.
const VERBS = ["get", "put", "post", "delete", "patch"]

const spread = (samples) => {
  const x = [...samples].sort((a, b) => a - b)
  return `${x[x.length >> 1].toFixed(2).padStart(8)} [${x[0].toFixed(2)}-${x[x.length - 1].toFixed(2)}]`
}

const blank = () => ({
  // biome-ignore lint/style/useNamingConvention: the OpenAPI wire name
  $ref: "",
  type: "string",
  format: "",
  description: "new",
  title: "",
  nullable: false,
  readOnly: false,
  deprecated: false,
  items: null,
  required: [],
  properties: null,
  allOf: [],
  oneOf: [],
  anyOf: [],
})

const isView = (paths) => typeof paths.get === "function"

/** Changes every operation's text, flag and tags; answers how many it changed. */
const editEvery = (api) => {
  const items = isView(api.paths) ? [...api.paths].map(([, p]) => p) : Object.values(api.paths)
  let n = 0
  for (const p of items) {
    for (const v of VERBS) {
      const op = p[v]
      if (op !== null) {
        op.summary += " (internal, edited)"
        op.deprecated = !op.deprecated
        op.tags.push("edited")
        n++
      }
    }
  }
  return n
}

/** Changes the paths `keys`, adds one schema and deletes the schema `gone`. */
const editFew = (api, keys, gone) => {
  for (const key of keys) {
    const p = isView(api.paths) ? api.paths.get(key) : api.paths[key]
    for (const v of VERBS) {
      if (p[v] !== null) {
        p[v].summary = "changed"
      }
    }
  }
  const schemas = api.components.schemas
  if (isView(api.paths)) {
    schemas.set("Added", blank())
    schemas.delete(gone)
  } else {
    schemas.Added = blank()
    delete schemas[gone]
  }
}

const timeEdits = ({ sides, bytes, keys, gone, rounds, log }) => {
  const rows = sides.map((s) => ({ label: s.label, few: [], every: [], json: [] }))
  let want = -1
  for (let r = 0; r < rounds + 2; r++) {
    for (let q = 0; q < sides.length; q++) {
      const k = (q + r) % sides.length
      let api = sides[k].get(bytes)
      const t0 = performance.now()
      editFew(api, keys, gone)
      const t1 = performance.now()
      api = sides[k].get(bytes)
      const t2 = performance.now()
      editEvery(api)
      const t3 = performance.now()
      const chars = JSON.stringify(api).length
      const t4 = performance.now()
      want = want < 0 ? chars : want
      if (chars !== want) {
        throw new Error(`run: ${sides[k].label} writes ${chars} characters, not ${want}`)
      }
      // The first two rounds warm V8 up.
      if (r > 1) {
        rows[k].few.push(t1 - t0)
        rows[k].every.push(t3 - t2)
        rows[k].json.push(t4 - t3)
      }
    }
  }
  for (const r of rows) {
    log(`  ${r.label.padEnd(14)} 20 paths ${spread(r.few)}  every operation ${spread(r.every)}`)
    log(`  ${"".padEnd(14)} JSON.stringify ${spread(r.json)}`)
  }
}

/** Runs every row. `read(name)` answers a built file's bytes. */
const main = async ({ read, rounds, docs, log }) => {
  // The files build.mjs writes beside this one's copy in build/.
  const built = (name) => import(`./${name}`)
  const { calibrate, timeSides } = await built("harness.mjs")
  const { load } = await built("openapi-table.mjs")
  const random32 = () => crypto.getRandomValues(new Uint32Array(1))[0]
  const text = new TextDecoder()
  const module = await WebAssembly.compile(await read("json-views-table/openapi-table.wasm"))
  const js = await built("side-2.mjs")
  const sides = [{ label: "js:parse+check", code: js, get: (b) => js.coerceApi(JSON.parse(text.decode(b))) }]
  for (const [k, label] of ["table", "table'"].entries()) {
    const code = await built(`side-${k}.mjs`)
    const wasm = await load(module, { bench: { random32 } })
    const table = (b) => {
      const n = wasm.decodeDirect(b)
      if (n < 0) {
        throw new Error(`run: the decoder answered ${n}`)
      }
      return wasm.views().storage.TAPE.slice(0, n)
    }
    sides.push({ label, code, get: (b) => new code.TapeDoc(table(b), b).root })
  }
  for (const doc of docs) {
    const bytes = await read(`json-views-docs/${doc}.json`)
    const api = JSON.parse(text.decode(bytes))
    const paths = Object.keys(api.paths)
    const step = Math.max(1, Math.floor(paths.length / 20))
    const probes = paths.filter((_, i) => i % step === 0).slice(0, 20)
    for (const s of sides) {
      s.code.setProbes([...probes, "/no/such/path", "/no/such/p\u00e4th"])
    }
    for (const reader of ["readAll", "sparse"]) {
      const now = () => performance.now()
      const iters = calibrate({ sides, bytes, reader, targetMs: 100, now })
      const rows = timeSides({ sides, bytes, reader, rounds, iters, now })
      log(`${doc} ${reader}, ms over ${rounds} rounds of ${iters}`)
      for (const r of rows) {
        const range = `${r.median.toFixed(1).padStart(7)} [${r.min.toFixed(1)}-${r.max.toFixed(1)}]`
        log(`  ${r.label.padEnd(14)} ${range} ${(rows[0].median / r.median).toFixed(2)}x`)
      }
    }
    log(`${doc} edits, ms`)
    const gone = Object.keys(api.components.schemas)[0]
    timeEdits({ sides: sides.slice(0, 2), bytes, keys: probes, gone, rounds, log })
  }
}

/** Serves build/ to a headless Chromium, which imports this file and runs it. */
const inChromium = async ({ base, rounds, docs, log }) => {
  const http = await import("node:http")
  const fs = await import("node:fs")
  const path = await import("node:path")
  const { createRequire } = await import("node:module")
  const { chromium } = createRequire(import.meta.url)("playwright")
  const types = { ".mjs": "text/javascript", ".wasm": "application/wasm" }
  const server = http.createServer((req, res) => {
    const file = path.join(base, path.normalize(new URL(req.url, "http://x").pathname))
    // Cross-origin isolation gives performance.now its 5 us clock.
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin")
    res.setHeader("Cross-Origin-Embedder-Policy", "require-corp")
    res.setHeader("content-type", types[path.extname(file)] ?? "text/html")
    const found = fs.existsSync(file) && fs.statSync(file).isFile()
    res.end(found ? fs.readFileSync(file) : "")
  })
  await new Promise((ready) => server.listen(0, "127.0.0.1", ready))
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    page.on("console", (m) => log(m.text()))
    page.setDefaultTimeout(300000)
    await page.goto(`http://127.0.0.1:${server.address().port}/`)
    log(`Chromium ${browser.version()}`)
    await page.evaluate(
      async (options) => {
        const runner = await import(options.runner)
        const read = async (name) => new Uint8Array(await (await fetch(`/${name}`)).arrayBuffer())
        window.done = runner.main({ ...options, read, log: (line) => console.log(line) }).then(
          () => "",
          (e) => String(e.stack)
        )
      },
      { rounds, docs, runner: "/json-views-table/run.mjs" }
    )
    const deadline = new Promise((end) => setTimeout(end, 300000, "run: Chromium took over 300 s"))
    const failed = await Promise.race([page.evaluate(() => window.done), deadline])
    if (failed !== "") {
      throw new Error(failed)
    }
  } finally {
    await browser.close()
    server.close()
  }
}

if (typeof process !== "undefined") {
  const fs = await import("node:fs")
  const os = await import("node:os")
  const { fileURLToPath } = await import("node:url")
  const { parseArgs } = await import("node:util")
  const { values } = parseArgs({
    options: {
      browser: { type: "boolean", default: false },
      rounds: { type: "string", default: "7" },
      docs: { type: "string", default: "digitalocean,cloudflare" },
    },
  })
  const base = fileURLToPath(new URL("..", import.meta.url))
  const options = { base, rounds: Number(values.rounds), docs: values.docs.split(","), log: console.log }
  console.log(`${os.cpus()[0]?.model}, Node ${process.version}`)
  const read = async (name) => new Uint8Array(fs.readFileSync(`${base}${name}`))
  await (values.browser ? inChromium(options) : main({ ...options, read }))
  process.exit(0)
}

export { main }
