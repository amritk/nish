// bench/json-views: the measurement itself, with no Node or browser API in
// it, so cli.mjs (Node) and page.html (Chromium) time the same code.
//
// Every side starts from the document's UTF-8 bytes and ends with a number
// read out of the decoded document; every side must answer the same number,
// or the run fails. The sides:
//
//   js:parse         TextDecoder + JSON.parse, no type check: the floor (orders, strict only)
//   js:parse+check   JSON.parse + a generated checker (strict) or coercer (coerce)
//   wasm:json        the wasm decode, encoded to JSON again, JSON.parse'd: today
//   wasm:calls       the wasm decode kept in root storage, one export call per field (orders only)
//   wasm:flat        the wasm decode written flat, copied out once, read through views
//   wasm:flat'       wasm:flat again from its own instance: the A-vs-A pair
//
// Two cases. `orders` is a synthetic document of N orders (makeDocument),
// messy under coerce. `openapi` is a real OpenAPI document (Cloudflare's or
// DigitalOcean's, fetched by fetch-openapi.mjs): string-keyed maps, nesting to
// depth 29, and a schema tree the readers recurse through. It has no
// wasm:calls side, which would need an export per field of eight classes, and
// no floor, whose raw tree lacks the defaults the readers read.

/** The documents: the same draws every run. ASCII only, so a JS string's length is its UTF-8 length. */
export const makeDocument = (count, messy) => {
  let s = 42
  const pick = (n) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return (s >>> 8) % n
  }
  const names = [
    "Ada Lovelace",
    "Grace Hopper",
    "Alan Turing",
    "Edsger Dijkstra",
    "Barbara Liskov",
    "Ken Thompson",
  ]
  const cities = ["Springfield", "Riverton", "Lakewood", "Fairview", "Kingston", "Georgetown", "Ashland"]
  const statuses = ["pending", "paid", "shipped", "delivered", "cancelled"]
  const notes = ["", "leave at the door", "gift wrap please", "call before delivery", ""]
  // A field the coerce rules turn into its type: written as the wrong JSON type when `messy`.
  const asText = (v) => (messy && pick(3) === 0 ? JSON.stringify(String(v)) : JSON.stringify(v))
  const flag = (b) => {
    if (!messy) {
      return b ? "true" : "false"
    }
    switch (pick(4)) {
      case 0:
        return b ? "1" : "0"
      case 1:
        return b ? '"true"' : '"false"'
      default:
        return b ? "true" : "false"
    }
  }
  const orders = []
  for (let i = 0; i < count; i++) {
    const lines = []
    const m = 1 + pick(5)
    for (let j = 0; j < m; j++) {
      const price = (100 + pick(99900)) / 100
      lines.push(
        `{"sku":"SKU-${String(pick(10000)).padStart(5, "0")}","qty":${asText(1 + pick(9))},"price":${asText(price)}}`
      )
    }
    const name = names[pick(names.length)]
    const city = cities[pick(cities.length)]
    const total = (100 + pick(999900)) / 100
    const note = messy && pick(8) === 0 ? String(pick(1000)) : JSON.stringify(notes[pick(notes.length)])
    orders.push(
      `{"id":${asText(1000 + i)},"status":"${statuses[pick(statuses.length)]}","paid":${flag(pick(2) === 1)},` +
        `"total":${asText(total)},"customer":{"id":${asText(pick(100000))},"vip":${flag(pick(5) === 0)},` +
        `"name":"${name}","email":"${name.split(" ")[0].toLowerCase()}@example.com",` +
        `"address":{"street":"${1 + pick(999)} Main Street","city":"${city}","zip":${asText(10000 + pick(89999))}}},` +
        `"lines":[${lines.join(",")}],"note":${note},"meta":{"source":"web","tags":["a","b"]}}`
    )
  }
  return `{"orders":[${orders.join(",")}]}`
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  const h = s.length >> 1
  return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2
}

/** What differs between the two cases. */
export const CASES = {
  orders: {
    check: { strict: "strictOrders", coerce: "coerceOrders" },
    calls: true,
    floor: (mode) => mode === "strict",
    flat: (code, bytes) => new code.FlatDoc(bytes),
    flatBytes: (doc) => doc.u8.byteLength,
  },
  openapi: {
    check: { strict: "strictApi", coerce: "coerceApi" },
    calls: false,
    floor: () => false,
    flat: (code, bytes) => new code.FlatApiDoc(bytes).root,
    flatBytes: (doc) => doc.d.u8.byteLength,
  },
}

/**
 * Builds the sides for one case and mode.
 *
 * `sidecode` holds six separately loaded copies of the case's reader file,
 * one per side; `modules` holds three wasm modules, one for each wasm side
 * that owns an instance (wasm:json and wasm:calls share one, wasm:flat and
 * wasm:flat' have their own); `loadSync` is the loader's and `imports` the
 * instance's own imports.
 */
export const makeSides = ({ kase, mode, sidecode, modules, loadSync, imports = {} }) => {
  const c = CASES[kase]
  const utf8 = new TextDecoder("utf-8", { ignoreBOM: true })
  const check = c.check[mode]
  const shared = loadSync(modules[0], imports)
  const flatA = loadSync(modules[1], imports)
  const flatB = loadSync(modules[2], imports)
  const into = (api, bytes) => {
    const inbox = api.views().storage.INBOX
    if (bytes.length > inbox.length) {
      throw new RangeError("json-views: the document is larger than INBOX")
    }
    inbox.set(bytes)
    return bytes.length
  }
  const flatSide = (label, code, api) => ({
    label,
    code,
    get: (bytes) => {
      const flat = api.decodeFlat(into(api, bytes))
      if (flat.length === 0) {
        throw new Error(`${label}: the document did not decode`)
      }
      return c.flat(code, flat)
    },
  })
  // On the messy orders JSON.parse's tree holds strings where the readers add
  // numbers, so the floor answers nothing comparable there.
  const floor = c.floor(mode)
    ? [{ label: "js:parse", code: sidecode[0], get: (bytes) => JSON.parse(utf8.decode(bytes)), floor: true }]
    : []
  const calls = c.calls
    ? [
        {
          label: "wasm:calls",
          code: sidecode[3],
          get: (bytes) => {
            const n = shared.decodeKeep(into(shared, bytes))
            if (n < 0) {
              throw new Error("wasm:calls: the document did not decode")
            }
            return sidecode[3].keptDoc(shared, n)
          },
        },
      ]
    : []
  return [
    ...floor,
    {
      label: "js:parse+check",
      code: sidecode[1],
      get: (bytes) => sidecode[1][check](JSON.parse(utf8.decode(bytes))),
    },
    {
      label: "wasm:json",
      code: sidecode[2],
      get: (bytes) => {
        const text = shared.decodeToJson(into(shared, bytes))
        if (text === "") {
          throw new Error("wasm:json: the document did not decode")
        }
        return JSON.parse(text)
      },
    },
    ...calls,
    flatSide("wasm:flat", sidecode[4], flatA),
    flatSide("wasm:flat'", sidecode[5], flatB),
  ]
}

/**
 * Times every side on one document and one reader, interleaved: each round
 * runs every side once, in an order that rotates by one each round, for
 * `iters` get-then-read passes, and records the mean per pass. Answers, per
 * side, the samples and their median, min and max, and the checksum every
 * pass answered.
 */
export const timeSides = ({ sides, bytes, reader, rounds, iters, now }) => {
  const result = sides.map((side) => ({
    label: side.label,
    floor: !!side.floor,
    samples: [],
    checksum: null,
  }))
  const pass = (k) => sides[k].code[reader](sides[k].get(bytes))
  // Warm up and agree: every side answers the same checksum, or nothing is timed.
  for (let k = 0; k < sides.length; k++) {
    for (let w = 0; w < 3; w++) {
      result[k].checksum = pass(k)
    }
  }
  const want = result.find((r) => r.label === "js:parse+check").checksum
  for (const r of result) {
    if (r.checksum !== want) {
      throw new Error(`json-views: ${r.label} answered ${r.checksum}, js:parse+check ${want}`)
    }
  }
  for (let round = 0; round < rounds; round++) {
    for (let step = 0; step < sides.length; step++) {
      const k = (step + round) % sides.length
      let sink = 0
      const t0 = now()
      for (let it = 0; it < iters; it++) {
        sink += pass(k)
      }
      const t1 = now()
      if (Number.isNaN(sink)) {
        throw new Error("unreachable")
      }
      result[k].samples.push((t1 - t0) / iters)
    }
  }
  for (const r of result) {
    r.median = median(r.samples)
    r.min = Math.min(...r.samples)
    r.max = Math.max(...r.samples)
  }
  return result
}

/** Passes per sample so one sample of the slowest side takes about `targetMs`. */
export const calibrate = ({ sides, bytes, reader, targetMs, now, maxIters = 2000 }) => {
  let worst = 0
  for (const side of sides) {
    const read = side.code[reader]
    read(side.get(bytes))
    const t0 = now()
    read(side.get(bytes))
    worst = Math.max(worst, now() - t0)
  }
  return Math.max(1, Math.min(maxIters, Math.round(targetMs / Math.max(worst, 0.001))))
}

/**
 * The paths openapi's `sparse` reader looks up: 20 spread through the
 * document's paths, and two that are not there. Picked outside the timing.
 */
const probesOf = (bytes) => {
  const keys = Object.keys(JSON.parse(new TextDecoder().decode(bytes)).paths)
  const out = []
  const step = Math.max(1, Math.floor(keys.length / 20))
  for (let i = 0; i < keys.length && out.length < 20; i += step) {
    out.push(keys[i])
  }
  out.push("/no/such/path", "/no/such/päth")
  return out
}

/** One row: one case, one mode, one document, one reader, every side. */
export const runRow = ({ sides, kase, mode, doc, bytes, reader, rounds, targetMs, now }) => {
  const iters = calibrate({ sides, bytes, reader, targetMs, now })
  const result = timeSides({ sides, bytes, reader, rounds, iters, now })
  const flat = CASES[kase].flatBytes(sides.find((x) => x.label === "wasm:flat").get(bytes))
  return { kase, mode, doc, reader, docBytes: bytes.length, flatBytes: flat, iters, rounds, result }
}

/**
 * The whole run for one environment.
 *
 * `cases` maps a case name to `{ sidecode, modulesFor(mode), loadSync,
 * imports, docs }`, where `docs` is a list of `{ name, bytes(mode) }`;
 * `log` hears one line per finished row. A row's work runs after a zero
 * timeout so a page stays responsive.
 */
export const runAll = async ({
  cases,
  now,
  rounds,
  targetMs,
  readers = ["readAll", "sparse"],
  modes = ["strict", "coerce"],
  log = () => undefined,
}) => {
  const rows = []
  for (const [kase, it] of Object.entries(cases)) {
    for (const mode of modes) {
      const sides = makeSides({
        kase,
        mode,
        sidecode: it.sidecode,
        modules: it.modulesFor(mode),
        loadSync: it.loadSync,
        imports: it.imports,
      })
      for (const doc of it.docs) {
        const bytes = doc.bytes(mode)
        if (kase === "openapi") {
          const probes = probesOf(bytes)
          for (const code of it.sidecode) {
            code.setProbes(probes)
          }
        }
        for (const reader of readers) {
          await new Promise((r) => setTimeout(r, 0))
          const row = runRow({ sides, kase, mode, doc: doc.name, bytes, reader, rounds, targetMs, now })
          rows.push(row)
          log(formatRow(row))
        }
      }
    }
  }
  return rows
}

/** The imports openapi's wasm needs: hashkey-wasm.c's entropy, from Web Crypto. */
const openapiImports = {
  bench: { random32: () => crypto.getRandomValues(new Uint32Array(1))[0] },
}

/**
 * The `cases` runAll takes, from what an entry point loaded: per case its six
 * reader copies, its modules by mode and its loader's `loadSync`; for openapi
 * also its documents as `{ name, bytes }`. `which` lists the cases to run;
 * `sizes` the orders counts.
 */
export const makeCases = ({ which, sizes, orders, openapi }) => {
  const cases = {}
  if (which.includes("orders")) {
    cases.orders = {
      ...orders,
      modulesFor: (mode) => [orders.modules[mode], orders.modules[mode], orders.modules[mode]],
      docs: sizes.map((n) => ({
        name: `${n} orders`,
        bytes: (mode) => new TextEncoder().encode(makeDocument(n, mode === "coerce")),
      })),
    }
  }
  if (which.includes("openapi")) {
    cases.openapi = {
      ...openapi,
      imports: openapiImports,
      modulesFor: (mode) => [openapi.modules[mode], openapi.modules[mode], openapi.modules[mode]],
      docs: openapi.docs.map((d) => ({ name: d.name, bytes: () => d.bytes })),
    }
  }
  return cases
}

const ms = (x) => {
  if (x >= 10) {
    return x.toFixed(1)
  }
  return x >= 1 ? x.toFixed(2) : x.toFixed(3)
}

/** One row as the text table cli.mjs prints. */
export const formatRow = (row) => {
  const base = row.result.find((r) => r.label === "js:parse+check").median
  const lines = [
    `${row.kase} ${row.doc} · ${row.mode} · ${row.reader} · ${(row.docBytes / 1024).toFixed(0)} KiB JSON, ${(row.flatBytes / 1024).toFixed(0)} KiB flat · ${row.rounds} rounds × ${row.iters} passes`,
  ]
  for (const r of row.result) {
    const spread = (((r.max - r.min) / r.median) * 100).toFixed(1)
    lines.push(
      `  ${r.label.padEnd(16)} median ${ms(r.median).padStart(8)} ms  [${ms(r.min)} .. ${ms(r.max)}] ±${spread}%  ${(base / r.median).toFixed(2)}x vs js:parse+check`
    )
  }
  const a = row.result.find((r) => r.label === "wasm:flat").median
  const b = row.result.find((r) => r.label === "wasm:flat'").median
  lines.push(
    `  A-vs-A band (wasm:flat vs wasm:flat'): ${((Math.abs(a - b) / Math.min(a, b)) * 100).toFixed(1)}%`
  )
  return lines.join("\n")
}
