// Times the playground's live check (playground/worker/check.mjs) in headless
// Chromium: the figures docs/wp98-playground.md sets the pause from.
//
//   node tests/playground/check-time.mjs <playground/build.mjs> <dist> [rounds]
//
// The programs are every playground example and one of 2,000 lines, all checked
// by one worker, so the module is compiled once and every library module comes
// from the page's cache. Each round checks each program twice, A and B, which
// are the same check: the gap between their medians is the noise. A round
// starts one program later than the round before. The time is the worker's own
// `ms`, from the text it holds to the diagnostics, downloads left out. The
// first check of the run is reported on its own and is in no median. So is what
// that `ms` leaves out and each new worker pays: compiling `nish.wasm`.

import fs from "node:fs"
import { createRequire } from "node:module"
import os from "node:os"
import path from "node:path"
import { serve } from "./check.mjs"

const DEADLINE_MS = 120000

/** 2,000 lines of functions and calls, with nothing imported. */
const longProgram = () => {
  const lines = []
  for (let n = 0; lines.length < 1992; n += 1) {
    lines.push(
      `const step${n} = (value: i32): i32 => {`,
      "  let total: i32 = 0",
      "  for (let i: i32 = 0; i < value % 8; i++) {",
      `    total += i % ${n + 2}`,
      "  }",
      "  return total",
      "}",
      `console.log(step${n}(${n}))`
    )
  }
  while (lines.length < 2000) {
    lines.push("// The end.")
  }
  return `${lines.join("\n")}\n`
}

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]

const [builder, dist, rounds = "5"] = process.argv.slice(2)
const here = path.dirname(path.resolve(builder))
const examples = path.join(here, "examples")
const programs = Object.fromEntries([
  ...fs
    .readdirSync(examples)
    .filter((file) => file.endsWith(".ts"))
    .map((file) => [file, fs.readFileSync(path.join(examples, file), "utf8")]),
  ["2,000 lines", longProgram()],
])

const server = serve(path.resolve(builder), dist)
const { chromium } = createRequire(path.join(here, "package.json"))("playwright")
const browser = await chromium.launch()
const watchdog = setTimeout(() => {
  console.error(`no answer in ${DEADLINE_MS} ms`)
  server.stop()
  process.exit(1)
}, DEADLINE_MS)
try {
  const url = await server.url
  const page = await browser.newPage()
  await page.goto(url)
  const { first, times, compiles } = await page.evaluate(
    async ([sources, count]) => {
      const worker = new Worker("./check-worker.js", { type: "module" })
      let id = 0
      const check = (name) =>
        new Promise((resolve, reject) => {
          id += 1
          worker.onmessage = ({ data }) => {
            if (data.type === "failed" || (data.type === "checked" && data.status !== 0)) {
              reject(new Error(`${name}: ${JSON.stringify(data)}`))
            } else if (data.type === "checked") {
              resolve(data.ms)
            }
          }
          worker.postMessage({ id, files: { "main.ts": sources[name] }, flags: ["--allow-panics"] })
        })
      const names = Object.keys(sources)
      const first = [names[0], await check(names[0])]
      // Every library module into the cache before a check is timed.
      for (const name of names) {
        await check(name)
      }
      const times = Object.fromEntries(names.map((name) => [name, { a: [], b: [] }]))
      for (let round = 0; round < count; round += 1) {
        for (const side of ["a", "b"]) {
          for (let k = 0; k < names.length; k += 1) {
            const name = names[(round + k) % names.length]
            times[name][side].push(await check(name))
          }
        }
      }
      const compiles = []
      const wasm = new Uint8Array(await (await fetch("./nish.wasm")).arrayBuffer())
      for (let round = 0; round < count; round += 1) {
        // An empty custom section named for the round: Chromium compiles bytes it has seen only once.
        const bytes = new Uint8Array([...wasm, 0, 2, 1, 97 + round])
        const started = performance.now()
        await WebAssembly.compile(bytes)
        compiles.push(performance.now() - started)
      }
      return { first, times, compiles }
    },
    [programs, Number(rounds)]
  )
  const cpu = os.cpus()
  console.log(`${cpu[0].model}, ${cpu.length} cores, Node ${process.version}, Chromium ${browser.version()}`)
  console.log(`first check of the worker (${first[0]}): ${first[1].toFixed(0)} ms`)
  const [low, high] = [Math.min(...compiles), Math.max(...compiles)].map((ms) => ms.toFixed(0))
  console.log(`compiling nish.wasm: ${median(compiles).toFixed(0)} (${low}–${high}) ms`)
  for (const [name, { a, b }] of Object.entries(times)) {
    const span = `${median(a).toFixed(1)} (${Math.min(...a).toFixed(1)}–${Math.max(...a).toFixed(1)})`
    const band = (100 * Math.abs(median(b) - median(a))) / median(a)
    const lines = programs[name].split("\n").length - 1
    console.log(`| ${name} | ${lines} | ${span} | B ${median(b).toFixed(1)}, ${band.toFixed(1)}% |`)
  }
} finally {
  clearTimeout(watchdog)
  await browser.close()
  server.stop()
}
