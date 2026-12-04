#!/usr/bin/env node
// json-comp's bodies: the bytes HttpArena's entry (bench/httparena/server.ts)
// answers `GET /json/{count}?m=` with, at the three pairs json-comp's request
// files rotate (requests/json-gzip-{25,40,50}.raw: /json/25?m=4, /json/40?m=8,
// /json/50?m=6).
//
//   node bench/brotli/bodies.mjs [dir]
//
// Reads HttpArena's data/dataset.json at the commit
// tests/link/httparena_entry/pg.ts pins (fetched once into the output dir and
// checked against its SHA-256) and writes body-<count>-<m>.json to `dir`
// (default build/bench/brotli/). Each body is the entry's JsonWriter output:
// compact JSON, the item's fields in the entry's order, then `total` as
// price * quantity * m, then `count`. run.mjs imports `writeBodies`.
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")

/** HttpArena's commit, the one tests/link/httparena_entry/pg.ts pins. */
export const HTTPARENA_COMMIT = "3388e4586647ad7d9fd09faec3363f078ded0a9e"
const DATASET_URL = `https://raw.githubusercontent.com/MDA2AV/HttpArena/${HTTPARENA_COMMIT}/data/dataset.json`
const DATASET_SHA256 = "210c0a3cfc79337861239410dcc5fece53264f068e8dafa88e6b9029edd87559"

/** json-comp's (count, m) pairs, in its request files' order. */
export const PAIRS = [
  [25, 4],
  [40, 8],
  [50, 6],
]

/** The dataset's bytes, from `dir`'s copy or fetched; refuses any other bytes. */
const dataset = async (dir) => {
  const file = path.join(dir, "dataset.json")
  let bytes = fs.existsSync(file) ? fs.readFileSync(file) : null
  if (bytes === null) {
    const res = await fetch(DATASET_URL)
    if (!res.ok) {
      throw new Error(`bench/brotli: ${DATASET_URL} answered ${res.status}`)
    }
    bytes = Buffer.from(await res.arrayBuffer())
  }
  const sum = crypto.createHash("sha256").update(bytes).digest("hex")
  if (sum !== DATASET_SHA256) {
    throw new Error(`bench/brotli: dataset.json has SHA-256 ${sum}, not ${DATASET_SHA256}`)
  }
  fs.writeFileSync(file, bytes)
  return JSON.parse(bytes.toString("utf8"))
}

/**
 * The entry's `/json/{count}?m=` body. The dataset's strings are printable
 * ASCII with no quote or backslash, so JSON.stringify spells them as
 * JsonWriter does; `writeBodies` checks that.
 */
export const body = (items, count, m) => {
  const n = Math.min(count, items.length)
  const out = items.slice(0, n).map((it) => ({
    id: it.id,
    name: it.name,
    category: it.category,
    price: it.price,
    quantity: it.quantity,
    active: it.active,
    tags: it.tags,
    rating: { score: it.rating.score, count: it.rating.count },
    total: it.price * it.quantity * m,
  }))
  return JSON.stringify({ items: out, count: n })
}

/** Writes the three bodies to `dir` and resolves to their paths, in PAIRS order. */
export const writeBodies = async (dir) => {
  fs.mkdirSync(dir, { recursive: true })
  const items = await dataset(dir)
  const files = []
  for (const [count, m] of PAIRS) {
    const text = body(items, count, m)
    if (/[^\x20-\x7e]|\\/.test(text)) {
      throw new Error(
        "bench/brotli: a dataset string needs escaping; JSON.stringify may not match JsonWriter"
      )
    }
    const file = path.join(dir, `body-${count}-${m}.json`)
    fs.writeFileSync(file, text)
    files.push(file)
  }
  return files
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] ?? path.join(root, "build", "bench", "brotli")
  for (const file of await writeBodies(dir)) {
    console.log(`${path.relative(root, file)} ${fs.statSync(file).size}`)
  }
}
