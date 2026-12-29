// What a string argument costs a page, against the `u8[]` arguments it replaces
// (WP97 S10): a path and a source file passed to one wasm export per call.
//
//   node bench/wasm-string-param/run.mjs [--rounds 7] [--nish build/nish]
//
// The sides, interleaved in every round:
//   string        `f(path, source)`: the loader encodes and copies
//   string again  the same call, for the A-vs-A band
//   encode+u8[]   `f(encode(path), encode(source))`: what a page writes today
//   encode+text   the same, and the module makes strings of the bytes
//   u8[] ready    bytes encoded once, outside the timing: the copy alone
//
// Each call takes the next of eight texts and reads another byte of it, and the
// answers fold into a sum every side must agree on.
import { spawnSync } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { cpus, tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, "..", "..")
const flag = (name, fallback) => {
  const i = process.argv.indexOf(name)
  return i < 0 ? fallback : process.argv[i + 1]
}
const rounds = Number(flag("--rounds", "7"))
const nish = resolve(root, flag("--nish", "build/nish"))

const run = (command, args) => {
  const res = spawnSync(command, args, { cwd: root, encoding: "utf8" })
  if (res.status !== 0) {
    throw new Error(`${command} ${args.join(" ")}\n${res.stdout}${res.stderr}`)
  }
}

const text = (size, ascii, k) => {
  let out = ""
  for (let i = 0; out.length < size; i++) {
    out += `export const value${i + k} = "item ${i}"; // ${ascii || i % 7 ? "plain" : "é → 𝄞"}\n`
  }
  return out.slice(0, size)
}
const encoder = new TextEncoder()
const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1]
const PATH = "src/components/button.ts"
const SHAPES = [
  ["100 B, ASCII", 100, true, 100_000],
  ["50 KB, ASCII", 50_000, true, 4_000],
  ["50 KB, some not ASCII", 50_000, false, 1_500],
  ["1 MB, ASCII", 1_000_000, true, 150],
]

const dir = mkdtempSync(join(tmpdir(), "nish-wasm-string-param-"))
try {
  console.log(`${cpus()[0].model}, node ${process.version}, ${rounds} rounds; µs a call, median [min..max]`)
  for (const memories of ["2", "1"]) {
    const at = (name) => join(dir, memories, name)
    run("mkdir", ["-p", at("")])
    run(nish, [
      join(here, "args.ts"),
      ...["--target", "wasm32", "--memories", memories],
      ...["--emit-dts", at("args.d.ts"), "-o", at("args.ll")],
    ])
    run("bash", [
      ...["scripts/build.sh", at("args.ll"), "runtime/runtime-wasm.c", "-o", at("args.wasm")],
      ...["--profile", "wasm-host", "--memories", memories],
    ])
    const { loadSync } = await import(pathToFileURL(at("args.mjs")).href)
    const m = loadSync(readFileSync(at("args.wasm")))
    for (const [what, size, ascii, calls] of SHAPES) {
      const texts = Array.from({ length: 8 }, (_, k) => text(size, ascii, k))
      const ready = texts.map((t) => encoder.encode(t))
      const path = encoder.encode(PATH)
      const string = (i) => m.takeStrings(PATH, texts[i & 7], i % 90)
      const sides = {
        string,
        "string again": string,
        "encode+u8[]": (i) => m.takeBytes(encoder.encode(PATH), encoder.encode(texts[i & 7]), i % 90),
        "encode+text": (i) =>
          m.takeBytesAsStrings(encoder.encode(PATH), encoder.encode(texts[i & 7]), i % 90),
        "u8[] ready": (i) => m.takeBytes(path, ready[i & 7], i % 90),
      }
      const names = Object.keys(sides)
      const times = Object.fromEntries(names.map((name) => [name, []]))
      let agreed = null
      for (let round = -1; round < rounds; round++) {
        for (let k = 0; k < names.length; k++) {
          const name = names[(k + round + 1) % names.length]
          const call = sides[name]
          let sum = 0
          const start = performance.now()
          for (let i = 0; i < calls; i++) {
            sum += call(i)
          }
          const took = ((performance.now() - start) * 1000) / calls
          agreed ??= sum
          if (sum !== agreed) {
            throw new Error(`${name} answered ${sum}, not ${agreed}`)
          }
          // Round -1 warms up.
          if (round >= 0) {
            times[name].push(took)
          }
        }
      }
      console.log(`\n${memories === "2" ? "two memories" : "one memory"}, ${what} (${calls} calls a side)`)
      const base = median(times["encode+u8[]"])
      for (const name of names) {
        const ts = times[name]
        console.log(
          `  ${name.padEnd(13)} ${median(ts).toFixed(2).padStart(8)} [${Math.min(...ts).toFixed(2)}..${Math.max(...ts).toFixed(2)}]  ${(median(ts) / base).toFixed(2)}x of encode+u8[]`
        )
      }
    }
  }
} finally {
  rmSync(dir, { recursive: true, force: true })
}
