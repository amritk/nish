// The table and the two gates of docs/wp56-flat-memory-generators.md, section
// 8, from the samples `run.sh` takes:
//
//   node bench/wp56-generator/summary.mjs <samples.tsv>
//
// Memory is in MB of 1,000,000 bytes, as the gates' "10 MB" is. A band is the
// largest gap, in any one round, between a program and its byte-identical copy.
import { readFileSync } from "node:fs"

const MB = 1e6
// G2 allows one file's generation this many times the file's own size.
const SINGLE_FACTOR = 2.5

/** `side` to its samples in round order, by row (`files 1000`, `single 3951`). */
const rows = new Map()
const lines = readFileSync(process.argv[2], "utf8").trimEnd().split("\n").slice(1)
for (const line of lines) {
  const [mode, count, side, rssKb, bytes, wallUs] = line.split("\t")
  const key = `${mode} ${count}`
  const row = rows.get(key) ?? new Map()
  rows.set(key, row)
  const samples = row.get(side) ?? { rss: [], bytes: Number(bytes), wall: [] }
  row.set(side, samples)
  samples.rss.push((Number(rssKb) * 1024) / MB)
  samples.wall.push(Number(wallUs) / 1000)
  if (samples.bytes !== Number(bytes)) {
    throw new Error(`${side} wrote ${bytes} and ${samples.bytes} bytes at ${key}`)
  }
}

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = sorted.length >> 1
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}
const band = (values, copy) => Math.max(...values.map((value, i) => Math.abs(value - copy[i])))
const spread = (values, digits) =>
  `${Math.min(...values).toFixed(digits)} to ${Math.max(...values).toFixed(digits)}`

const nameOf = (side) => side.replace(/-copy$/, "")
const names = [...rows.get("files 0").keys()].filter((side) => side === nameOf(side))

console.log(
  "| generator | output | written, MB | peak RSS, MB | spread | band | over the 0-file run, MB | wall, ms | spread | band |"
)
console.log("| --- | --- | ---: | ---: | --- | ---: | ---: | ---: | --- | ---: |")
for (const name of names) {
  const base = median(rows.get("files 0").get(name).rss)
  for (const [key, row] of rows) {
    const [mode, count] = key.split(" ")
    const run = row.get(name)
    const copy = row.get(`${name}-copy`)
    if (run === undefined) {
      continue
    }
    const files = Number(count).toLocaleString("en-US")
    const output = mode === "single" ? `one file, ${files} schemas` : `${files} files`
    const rss = median(run.rss)
    const cells = [
      `\`${name}.ts\``,
      output,
      (run.bytes / MB).toFixed(2),
      rss.toFixed(2),
      spread(run.rss, 2),
      band(run.rss, copy.rss).toFixed(2),
      (rss - base).toFixed(2),
      median(run.wall).toFixed(0),
      spread(run.wall, 0),
      band(run.wall, copy.wall).toFixed(0),
    ]
    console.log(`| ${cells.join(" | ")} |`)
  }
}

console.log()
for (const name of names) {
  const at = (key) => rows.get(key).get(name).rss
  const copyAt = (key) => rows.get(key).get(`${name}-copy`).rss
  const growth = median(at("files 8000")) - median(at("files 1000"))
  const noise = Math.max(...["files 1000", "files 8000"].map((key) => band(at(key), copyAt(key))))
  const verdict = growth <= noise ? "met" : "missed"
  console.log(
    `G1 ${name}: ${verdict}: 8,000 files peak ${growth.toFixed(2)} MB over 1,000 files, band ${noise.toFixed(2)} MB`
  )
  for (const [key, row] of rows) {
    const run = row.get(name)
    if (!key.startsWith("single") || run === undefined) {
      continue
    }
    const limit = median(at("files 0")) + (SINGLE_FACTOR * run.bytes) / MB
    const peak = median(run.rss)
    console.log(
      `G2 ${name}: ${peak <= limit ? "met" : "missed"}: one ${(run.bytes / MB).toFixed(2)} MB file peaks at ${peak.toFixed(2)} MB, limit ${limit.toFixed(2)} MB`
    )
  }
}
