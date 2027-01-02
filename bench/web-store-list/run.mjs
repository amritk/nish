// What a page pays to read a store class of Nish: one changed item in a list of
// 10,000, and the same counter as a store class and as the `store` option of
// `nish/vite`, for the bytes it adds to a page and the time of one action.
//
//   npm run build && node bench/web-store-list/run.mjs [--rounds N] [--compiler <nish>]
//   node bench/web-store-list/run.mjs --validate [--compiler <nish>]
//     --rounds N   timed rounds, at least 5 (default 15), after one uncounted
//                  warm-up round
//     --validate   times nothing: builds every side, prints the sizes and fails
//                  unless one change copies one item and both counters count alike
//
// The first run installs the pinned Vite of package-lock.json into this
// directory's node_modules/ with `npm ci --ignore-scripts`; the repository
// itself gains no dependency. Each side is a minified `vite build` of a module
// in src/, imported here as a page would import it. A side and its "again" are
// two copies of one built file, so the difference between their medians is what
// this machine cannot tell apart, the A-vs-A band. Every round runs every side,
// starting one further on each time.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { gzipSync } from "node:zlib"

import nish from "../../runtime/vite.mjs"
import { compilerFrom } from "../compiler.mjs"
import { medianOf } from "../par-reading.mjs"

const here = import.meta.dirname
const root = path.resolve(here, "..", "..")
const outDir = path.join(root, "build", "bench", "web-store-list")
const nishc = compilerFrom(process.argv)

/** Items in the list, and how many of them one round changes, one at a time. */
const ITEMS = 10000
const CHANGES = 100
/** Calls of `increment` in one round. */
const ACTIONS = 200000

const fail = (msg) => {
  console.error(`bench/web-store-list/run.mjs: ${msg}`)
  process.exit(2)
}

let rounds = 15
let validate = false
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--rounds") {
    rounds = Number(argv[++i])
  } else if (argv[i] === "--validate") {
    validate = true
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (!(Number.isInteger(rounds) && rounds >= 5)) {
  fail("--rounds needs a whole number of at least 5")
}
// The plugin runs one executable, and a compiler can be a Node entry point.
if (nishc.prefix.length > 0) {
  fail("the Vite plugin takes a native compiler: pass --compiler <a nish binary>")
}

const install = () => {
  const lock = path.join(here, "package-lock.json")
  const installed = path.join(here, "node_modules", ".nish-bench-lock")
  if (fs.existsSync(installed) && fs.readFileSync(installed).equals(fs.readFileSync(lock))) {
    return
  }
  const args = ["ci", "--ignore-scripts", "--no-audit", "--no-fund"]
  const r = spawnSync("npm", args, { cwd: here, encoding: "utf8", timeout: 600000 })
  if (r.status !== 0) {
    fail(`npm ci failed (exit ${r.status})\n${r.stdout ?? ""}${r.stderr ?? r.error}`)
  }
  fs.copyFileSync(lock, installed)
}

/** Each file of a side: what it is, and its bytes. */
const filesOf = async (bundler, name) => {
  // The plugin leaves what the compiler wrote in a directory `fresh` of its cache.
  const cache = path.join(outDir, "cache", name)
  const written = fs
    .readdirSync(cache, { recursive: true })
    .filter((file) => path.basename(path.dirname(file)) === "fresh")
    .map((file) => path.join(cache, file))
  const one = (what, test) => {
    const found = written.filter(test)
    if (found.length !== 1) {
      fail(`${name}: ${found.length} files are the ${what}: ${found.join(", ")}`)
    }
    return found[0]
  }
  // The compiler's loader has comments, one of them the path of the source: a build takes them out.
  const loader = one("loader", (file) => file.endsWith(".mjs") && !file.endsWith(".bytes.mjs"))
  await buildModule(bundler, `${name}-loader`, loader)
  return [
    ["wasm", fs.readFileSync(one("wasm", (file) => file.endsWith(".wasm")))],
    ["loader", fs.readFileSync(path.join(outDir, `${name}-loader.mjs`))],
    ["page module", fs.readFileSync(path.join(outDir, `${name}.mjs`))],
  ]
}

/** The module `input`, built and minified on its own as `name`; `entry` is the Nish file it imports. */
const buildModule = (bundler, name, input, entry, store = {}) => {
  const compiler = path.resolve(root, nishc.cmd)
  return bundler.build({
    root: here,
    configFile: false,
    logLevel: "error",
    cacheDir: path.join(outDir, "cache", name),
    plugins: entry === undefined ? [] : [nish({ compiler, entries: [entry], store })],
    build: {
      outDir,
      emptyOutDir: false,
      minify: true,
      modulePreload: false,
      rolldownOptions: {
        input,
        preserveEntrySignatures: "strict",
        output: { format: "es", entryFileNames: `${name}.mjs` },
      },
    },
  })
}

/** One module of src/, built by `buildModule`. */
const buildSide = (bundler, name, entry, store) =>
  buildModule(bundler, name, path.join(here, "src", `${name}.mjs`), entry, store)

/** A side of its own instance: `again` imports a byte-identical copy of the same file. */
const sideOf = (name, again) => {
  const file = path.join(outDir, `${name}.mjs`)
  const at = again ? path.join(outDir, `${name}-again.mjs`) : file
  if (again) {
    fs.copyFileSync(file, at)
  }
  return import(pathToFileURL(at).href)
}

/** Median, then the least and the greatest: the whole spread, for so few rounds. */
const spread = (xs, digits) =>
  `${medianOf(xs).toFixed(digits)} (${Math.min(...xs).toFixed(digits)} to ${Math.max(...xs).toFixed(digits)})`
const apart = (a, b) => `${((Math.abs(medianOf(a) - medianOf(b)) / medianOf(a)) * 100).toFixed(1)}%`

/** What `step(side, round)` gives for every side and timed round. */
const inRounds = (sides, step) => {
  const seen = sides.map(() => [])
  for (let round = 0; round <= rounds; round++) {
    for (let j = 0; j < sides.length; j++) {
      const k = (j + round) % sides.length
      const got = step(sides[k], round)
      if (round > 0) {
        seen[k].push(got)
      }
    }
  }
  return seen
}

/** The items of the list, spread over all of it, that one round changes. */
const ids = Array.from({ length: CHANGES }, (_, i) => 1 + Math.floor((i * ITEMS) / CHANGES))

/** Fails unless each change gives a new array with one new item in it. */
const countCopies = (todos) => {
  let was = todos.items.value
  for (const id of ids) {
    todos.rename(id, `checked ${id}`)
    const now = todos.items.value
    const copied = now.filter((item, i) => item !== was[i])
    if (now.length !== ITEMS || copied.length !== 1 || copied[0].text !== `checked ${id}`) {
      fail(`renaming item ${id} of ${ITEMS} copied ${copied.length} items`)
    }
    was = now
  }
  console.log(`one change of ${ITEMS} items copies 1 item, at each of ${CHANGES} places`)
}

/** A read this many times as long as the median one is a slow read: the store tidied its memory in it. */
const SLOW = 5

/** Milliseconds of each change of a round: its actions, then its reads split into usual and slow ones. */
const changes = (todos, round) => {
  const action = []
  const reads = []
  let length = 0
  let wanted = 0
  for (const id of ids) {
    const text = `round ${round} item ${id}`
    wanted += text.length
    const start = performance.now()
    todos.rename(id, text)
    const renamed = performance.now()
    const items = todos.items.value
    const end = performance.now()
    action.push(renamed - start)
    reads.push(end - renamed)
    length += items[id - 1].text.length
  }
  if (length !== wanted) {
    fail(`the changed items hold ${length} characters, not ${wanted}`)
  }
  const limit = medianOf(reads) * SLOW
  const sum = [...action, ...reads].reduce((total, ms) => total + ms, 0)
  return {
    action: medianOf(action),
    usual: medianOf(reads.filter((ms) => ms <= limit)),
    slow: reads.filter((ms) => ms > limit),
    mean: sum / CHANGES,
  }
}

/** One listener over a counter, whose count it adds up. */
const counterOf = (page) => {
  const side = { increment: page.increment, calls: 0, sum: 0, last: 0 }
  page.listen((count) => {
    side.calls++
    side.sum += count
    side.last = count
  })
  return side
}

/** Nanoseconds from one action to the end of its listener. */
const actions = (side, times) => {
  const { calls, sum, last } = side
  const start = process.hrtime.bigint()
  for (let i = 0; i < times; i++) {
    side.increment()
  }
  const ns = Number(process.hrtime.bigint() - start)
  const told = last * times + (times * (times + 1)) / 2
  if (side.calls - calls !== times || side.last !== last + times || side.sum - sum !== told) {
    fail(`${times} actions called the listener ${side.calls - calls} times, last with ${side.last}`)
  }
  return ns / times
}

install()
fs.rmSync(outDir, { recursive: true, force: true })
const vitePath = path.join(here, "node_modules", "vite")
const { version } = JSON.parse(fs.readFileSync(path.join(vitePath, "package.json"), "utf8"))
const vite = await import(pathToFileURL(path.join(vitePath, "dist", "node", "index.js")).href)
await buildSide(vite, "list", path.join(root, "tests", "link", "store_class", "todos.ts"))
await buildSide(vite, "class", "nish/counter.ts")
await buildSide(vite, "option", "nish/counter-exports.ts", {
  "nish/counter-exports.ts": { readOnly: ["count"] },
})
await buildModule(vite, "nish-store", path.join(root, "runtime", "store.mjs"))
console.log(
  `web-store-list: ${os.cpus()[0].model}, ${os.cpus().length} CPUs, Node ${process.versions.node}, Vite ${version}\n`
)

console.log("| counter | part | bytes | gzip -9 |")
console.log("| --- | --- | ---: | ---: |")
const sizes = [
  ["store class", await filesOf(vite, "class")],
  ["`store` option", await filesOf(vite, "option")],
  ["store class", [["`nish/store` alone", fs.readFileSync(path.join(outDir, "nish-store.mjs"))]]],
]
for (const [counter, files] of sizes) {
  for (const [what, bytes] of files) {
    console.log(`| ${counter} | ${what} | ${bytes.length} | ${gzipSync(bytes, { level: 9 }).length} |`)
  }
}
console.log("")

const lists = [(await sideOf("list", false)).listOf(ITEMS), (await sideOf("list", true)).listOf(ITEMS)]
countCopies(lists[0])
const pages = [await sideOf("class", false), await sideOf("class", true), await sideOf("option", false)]
const counters = pages.map(counterOf)
for (const side of counters) {
  actions(side, 1000)
}
console.log("1000 actions call the listener of each counter 1000 times\n")

if (!validate) {
  console.log(`${rounds} rounds a side; median (min to max)\n`)
  const [a, b] = inRounds(lists, changes)
  const slowReads = [a, b].map((side) => side.flatMap((round) => round.slow))
  if (slowReads.some((reads) => reads.length === 0)) {
    fail(`no read took ${SLOW} times the median one: the table has no slow read to show`)
  }
  const rows = [
    ["the action, `rename`", ...[a, b].map((side) => side.map((round) => round.action))],
    ["a usual read of `items.value`", ...[a, b].map((side) => side.map((round) => round.usual))],
    ["a slow read of `items.value`", ...slowReads],
    ["both, as a mean over every change", ...[a, b].map((side) => side.map((round) => round.mean))],
  ]
  console.log(`| ms for one change of ${ITEMS} items | list | list again | A-vs-A band |`)
  console.log("| --- | ---: | ---: | ---: |")
  for (const [label, x, y] of rows) {
    console.log(`| ${label} | ${spread(x, 3)} | ${spread(y, 3)} | ${apart(x, y)} |`)
  }
  const slowIn = (side) => side.map((round) => round.slow.length)
  const counts = [a, b].map((side) => spread(slowIn(side), 0))
  console.log(`\nslow reads in ${CHANGES} changes: ${counts.join(" and ")}`)
  const [cls, again, option] = inRounds(counters, (side) => actions(side, ACTIONS))
  console.log("\n| counter | ns from action to listener |")
  console.log("| --- | ---: |")
  for (const [label, xs] of Object.entries({
    "store class": cls,
    "store class again": again,
    "`store` option": option,
  })) {
    console.log(`| ${label} | ${spread(xs, 1)} |`)
  }
  const times = (medianOf(cls) / medianOf(option)).toFixed(2)
  console.log(`\nA-vs-A band ${apart(cls, again)}; store class / \`store\` option ${times}x`)
}
