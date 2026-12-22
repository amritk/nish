// bench/json-views: the measurement itself, with no Node, browser or Worker
// API in it, so run.mjs (Node), page.html (Chromium), worker.mjs (Cloudflare)
// and the droplet all time the same code.
//
// Every side starts from the document's UTF-8 bytes and ends with a number
// read out of the decoded orders; every side must answer the same number, or
// the run fails. The sides:
//
//   js:parse         TextDecoder + JSON.parse, no type check: the floor
//   js:parse+check   JSON.parse + a generated checker (strict) or coercer (coerce)
//   wasm:json        the wasm decode, encoded to JSON again, JSON.parse'd: today
//   wasm:calls       the wasm decode kept in root storage, one export call per field
//   wasm:flat        the wasm decode written flat, copied out once, read through views
//   wasm:flat'       wasm:flat again from its own module copy: the A-vs-A pair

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
    if (!messy) return b ? "true" : "false"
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

/**
 * Builds the sides for one mode.
 *
 * `sidecode` holds six separately loaded copies of sidecode.mjs, one per
 * side; `modules` holds the three wasm modules of this mode's build, one for
 * each wasm side that owns an instance (wasm:json and wasm:calls share one,
 * wasm:flat and wasm:flat' have their own); `loadSync` is the loader's.
 */
export const makeSides = ({ mode, sidecode, modules, loadSync }) => {
  const utf8 = new TextDecoder("utf-8", { ignoreBOM: true })
  const check = mode === "coerce" ? "coerceOrders" : "strictOrders"
  const shared = loadSync(modules[0])
  const flatA = loadSync(modules[1])
  const flatB = loadSync(modules[2])
  const into = (api, bytes) => {
    const inbox = api.views().storage.INBOX
    if (bytes.length > inbox.length) throw new RangeError("json-views: the document is larger than INBOX")
    inbox.set(bytes)
    return bytes.length
  }
  const flatSide = (label, code, api) => ({
    label,
    code,
    get: (bytes) => {
      const flat = api.decodeFlat(into(api, bytes))
      if (flat.length === 0) throw new Error(`${label}: the document did not decode`)
      return new code.FlatDoc(flat)
    },
  })
  // The floor only on the strict document: on the messy one JSON.parse's tree
  // holds strings where the readers add numbers, so it answers nothing comparable.
  const floor =
    mode === "coerce" ? [] : [{ label: "js:parse", code: sidecode[0], get: (bytes) => JSON.parse(utf8.decode(bytes)), floor: true }]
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
        if (text === "") throw new Error("wasm:json: the document did not decode")
        return JSON.parse(text)
      },
    },
    {
      label: "wasm:calls",
      code: sidecode[3],
      get: (bytes) => {
        const n = shared.decodeKeep(into(shared, bytes))
        if (n < 0) throw new Error("wasm:calls: the document did not decode")
        return sidecode[3].keptDoc(shared, n)
      },
    },
    flatSide("wasm:flat", sidecode[4], flatA),
    flatSide("wasm:flat'", sidecode[5], flatB),
  ]
}

/**
 * Times every side on one document and one reader, interleaved: each round
 * runs every side once, in an order that rotates by one each round, for
 * `iters` get-then-read passes, and records the mean per pass.
 *
 * `now()` is the clock in milliseconds. `tick`, where given, is awaited just
 * before each clock read: a Cloudflare Worker's clock moves only at I/O, so
 * there it is one small I/O, and `tickCost` (from `measureTick`) is what one
 * tick-to-tick interval costs with no work in it, taken off every sample.
 * Answers, per side, the samples and their median, min and max, and the
 * checksum every pass answered.
 */
export const timeSides = async ({ sides, bytes, reader, rounds, iters, now, tick = null, tickCost = 0 }) => {
  const result = sides.map((side) => ({
    label: side.label,
    floor: !!side.floor,
    samples: [],
    checksum: null,
  }))
  const pass = (k) => {
    const side = sides[k]
    const read = side.code[reader]
    const doc = side.get(bytes)
    return read(doc)
  }
  // Warm up and agree: every side answers the same checksum, or nothing is timed.
  for (let k = 0; k < sides.length; k++) {
    for (let w = 0; w < 3; w++) result[k].checksum = pass(k)
  }
  const want = result.find((r) => r.label === "js:parse+check").checksum
  for (const r of result) {
    if (r.checksum !== want) throw new Error(`json-views: ${r.label} answered ${r.checksum}, js:parse+check ${want}`)
  }
  for (let round = 0; round < rounds; round++) {
    for (let step = 0; step < sides.length; step++) {
      const k = (step + round) % sides.length
      let sink = 0
      if (tick !== null) await tick()
      const t0 = now()
      for (let it = 0; it < iters; it++) sink += pass(k)
      if (tick !== null) await tick()
      const t1 = now()
      if (sink !== sink) throw new Error("unreachable")
      result[k].samples.push((t1 - t0 - tickCost) / iters)
    }
  }
  for (const r of result) {
    r.median = median(r.samples)
    r.min = Math.min(...r.samples)
    r.max = Math.max(...r.samples)
  }
  return result
}

/** The median clock interval of an empty tick-to-tick sample. */
export const measureTick = async ({ now, tick, samples = 15 }) => {
  const seen = []
  for (let k = 0; k < samples; k++) {
    await tick()
    const t0 = now()
    await tick()
    seen.push(now() - t0)
  }
  return median(seen)
}

/**
 * Passes per sample so one sample of the slowest side takes about `targetMs`.
 * Under a `tick` clock one pass can read as zero, so each side is timed over
 * `probe` passes.
 */
export const calibrate = async ({ sides, bytes, reader, targetMs, now, tick = null, tickCost = 0, maxIters = 2000 }) => {
  const probe = tick === null ? 1 : 10
  let worst = 0
  for (const side of sides) {
    const read = side.code[reader]
    read(side.get(bytes))
    if (tick !== null) await tick()
    const t0 = now()
    for (let k = 0; k < probe; k++) read(side.get(bytes))
    if (tick !== null) await tick()
    worst = Math.max(worst, (now() - t0 - tickCost) / probe)
  }
  return Math.max(1, Math.min(maxIters, Math.round(targetMs / Math.max(worst, 0.001))))
}

/** One row: one mode, one document size, one reader, every side. */
export const runRow = async ({ sides, mode, size, reader, rounds, targetMs, now, tick = null, tickCost = 0 }) => {
  const bytes = new TextEncoder().encode(makeDocument(size, mode === "coerce"))
  const iters = await calibrate({ sides, bytes, reader, targetMs, now, tick, tickCost })
  const result = await timeSides({ sides, bytes, reader, rounds, iters, now, tick, tickCost })
  const flat = sides.find((x) => x.label === "wasm:flat").get(bytes).u8.byteLength
  return { mode, size, reader, docBytes: bytes.length, flatBytes: flat, iters, rounds, tickCost, result }
}

/**
 * The whole run for one environment. `modulesFor(mode)` answers that mode's
 * three wasm modules; `log` hears one line per finished row.
 */
export const runAll = async ({
  sidecode,
  modulesFor,
  loadSync,
  now,
  tick = null,
  sizes,
  rounds,
  targetMs,
  readers = ["readAll", "sparse"],
  modes = ["strict", "coerce"],
  log = () => {},
}) => {
  const rows = []
  const tickCost = tick === null ? 0 : await measureTick({ now, tick })
  for (const mode of modes) {
    const sides = makeSides({ mode, sidecode, modules: modulesFor(mode), loadSync })
    for (const size of sizes) {
      for (const reader of readers) {
        const row = await runRow({ sides, mode, size, reader, rounds, targetMs, now, tick, tickCost })
        rows.push(row)
        log(formatRow(row))
      }
    }
  }
  return rows
}

const ms = (x) => (x >= 10 ? x.toFixed(1) : x >= 1 ? x.toFixed(2) : x.toFixed(3))

/** One row as the text table run.mjs prints. */
export const formatRow = (row) => {
  const base = row.result.find((r) => r.label === "js:parse+check").median
  const lines = [
    `${row.mode} · ${row.size} orders · ${row.reader} · ${(row.docBytes / 1024).toFixed(0)} KiB JSON, ${(row.flatBytes / 1024).toFixed(0)} KiB flat · ${row.rounds} rounds × ${row.iters} passes`,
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
