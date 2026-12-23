#!/usr/bin/env node
// The repair log's cost, by the rule docs/wp61-json-typed-checks.md §5.6 gates
// its default on: repair-log.ts built three ways and compared.
//
//   kept      the shipped std/json-typed.ts
//   removed   the same file with the lines of `JsonCoerceDecoder.repair` that
//             write the log deleted
//   padded    `removed`, with `repair` kept out of line, as it is in `kept`,
//             and `--pad` bytes of `nop` in it that it jumps over, so the decoder's
//             `integer` and `string` and `nish_main` start where `kept` has them:
//             the layout check. The runtime after `nish_main` does not line up,
//             since the two sides' `nish_main` differ in size (at `--pad 459` it
//             sits 0x1b0 lower)
//
// It prints where each side's decode functions sit, `Ir/doc` under callgrind
// ((11 decodes - 1 decode) / 10) with the count of each function, and
// interleaved wall clock with every side run from two byte-identical copies,
// whose gap is that side's band. It exits non-zero when `-g` moved a side's
// code, the padding does not line up or the clock runs answer differently: with
// `--no-clock` the answers are not compared.
//
//   node bench/json-typed/repair-log.mjs [--rounds 11] [--decodes 500] [--cpu 3] [--pad <bytes>]
//     [--only citm,clean] [--no-callgrind] [--no-clock] [--compiler build/nish]
import { execFile, execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { promisify } from "node:util"

import { compileArgv, compilerFrom } from "../compiler.mjs"
import { medianOf } from "../par-reading.mjs"

const run = promisify(execFile)
const root = path.resolve(import.meta.dirname, "..", "..")
const program = path.join(root, "bench", "json-typed", "repair-log.ts")
const compiler = compilerFrom(process.argv.slice(2))
const flag = (name, fallback) => {
  const at = compiler.rest.indexOf(name)
  if (at < 0) {
    return fallback
  }
  if (at + 1 >= compiler.rest.length) {
    throw new Error(`${name} needs a value`)
  }
  return compiler.rest[at + 1]
}
const rounds = Number(flag("--rounds", "11"))
const decodes = flag("--decodes", "500")
const cpu = flag("--cpu", "3")
const pad = Number(flag("--pad", "0"))
if (!Number.isSafeInteger(pad) || pad < 0) {
  throw new Error(`--pad ${flag("--pad", "0")}: not a number of bytes`)
}
const only = flag("--only", null)
const rows = [
  ["citm", "clean"],
  ["json-api", "clean"],
  ["citm", "dirty"],
  ["json-api", "dirty"],
].filter((r) => only === null || only === r.join(","))
if (rows.length === 0) {
  throw new Error(`--only ${only}: no such workload`)
}
const outDir = path.join(root, "build", "bench-repair-log")
fs.rmSync(outDir, { recursive: true, force: true })

const LOG = `    const n: i32 = this.logged
    if (n >= 0 && n < this.maxRepairs && n < JSON_REPAIR_LOG_CAP) {
      this.logPut(n * 4, at)
      this.logPut(n * 4 + 1, code)
      this.logPut(n * 4 + 2, keyword)
      this.logPut(n * 4 + 3, action)
      this.logged = n + 1
    }
`

/** `text` with its one `from` replaced; throws when there is not exactly one. */
const replaceOnce = (text, from, to, what) => {
  if (text.split(from).length !== 2) {
    throw new Error(`${what}: expected exactly one match`)
  }
  return text.replace(from, () => to)
}

/** A package the compiler reads its own `std/` from, with the log's lines deleted unless `side` is kept. */
const packageOf = (side) => {
  const at = path.join(outDir, side)
  fs.mkdirSync(path.join(at, "bin"), { recursive: true })
  for (const dir of ["std", "runtime", "scripts"]) {
    fs.cpSync(path.join(root, dir), path.join(at, dir), { recursive: true })
  }
  const nish = path.join(at, "bin", "nish")
  fs.copyFileSync(compiler.cmd, nish)
  if (side !== "kept") {
    const file = path.join(at, "std", "json-typed.ts")
    fs.writeFileSync(
      file,
      replaceOnce(fs.readFileSync(file, "utf8"), LOG, "", "the log's lines in std/json-typed.ts")
    )
  }
  return { at, nish }
}

/** Compiles `side` to IR, puts `nops` bytes of padding in `repair`, and links it with its symbols and without. */
const build = async (side, nops) => {
  const { at, nish } = packageOf(side)
  const ir = path.join(at, "ir")
  fs.mkdirSync(ir)
  await run(nish, compileArgv({ cmd: nish, prefix: [] }, [program, "-o", `${ir}/`]), { cwd: at })
  const modules = fs
    .readdirSync(ir)
    .filter((f) => f.endsWith(".ll"))
    .map((f) => path.join(ir, f))
  if (nops > 0) {
    const file = path.join(ir, "json-typed.ll")
    const text = fs.readFileSync(file, "utf8")
    const m = /^define [^\n]*JsonCoerceDecoder\.repair\([^\n]*(?= #\d+ \{\n)([^\n]*\n(?:[\w.]+:\n)?)/m.exec(
      text
    )
    if (m === null) {
      throw new Error("json-typed.ll: no definition of JsonCoerceDecoder.repair")
    }
    const head = `${m[0].slice(0, -m[1].length)} noinline${m[1]}`
    const nop = `  call void asm sideeffect "jmp 1f\\0A.skip ${nops}, 0x90\\0A1:", ""()\n`
    fs.writeFileSync(file, `${text.slice(0, m.index)}${head}${nop}${text.slice(m.index + m[0].length)}`)
  }
  const app = path.join(at, "app")
  const link = (out, extra) =>
    run(
      "bash",
      [
        path.join(at, "scripts", "build.sh"),
        "--profile",
        "speed",
        ...extra,
        "-o",
        out,
        ...modules,
        path.join(at, "runtime", "runtime.c"),
      ],
      { cwd: at }
    )
  await Promise.all([link(app, []), link(`${app}-symbols`, ["-g"])])
  fs.copyFileSync(app, `${app}-copy`)
  return app
}

const sides = pad > 0 ? ["kept", "removed", "padded"] : ["kept", "removed"]
const apps = Object.fromEntries(
  await Promise.all(sides.map(async (s) => [s, await build(s, s === "padded" ? pad : 0)]))
)
const say = (line) => process.stdout.write(`${line}\n`)

/** The bytes of a binary's `.text`, to check that `-g` moved none of them. */
const textOf = (exe) => {
  const elf = fs.readFileSync(exe)
  // ELF64: where the section headers start, how many there are, and which holds their names.
  const header = (i) => Number(elf.readBigUInt64LE(40)) + i * 64
  const offset = (i) => Number(elf.readBigUInt64LE(header(i) + 24))
  const names = offset(elf.readUInt16LE(62))
  for (let i = 0; i < elf.readUInt16LE(60); i++) {
    const name = names + elf.readUInt32LE(header(i))
    if (elf.toString("latin1", name, name + 6) === ".text\0") {
      return elf.subarray(offset(i), offset(i) + Number(elf.readBigUInt64LE(header(i) + 32)))
    }
  }
  throw new Error(`${exe}: no .text section`)
}
for (const side of sides) {
  const same = textOf(apps[side]).equals(textOf(`${apps[side]}-symbols`))
  say(`${side}: .text ${same ? "is" : "IS NOT"} the same with symbols`)
  if (!same) {
    process.exitCode = 1
  }
}

const symbols = (exe) =>
  new Map(
    execFileSync("llvm-nm", ["-S", "--defined-only", exe], { encoding: "utf8" })
      .split("\n")
      .map((l) => l.split(" "))
      .filter((f) => f.length === 4 && /^t$/i.test(f[2]))
      .map((f) => [f[3], { at: Number.parseInt(f[0], 16), size: Number.parseInt(f[1], 16) }])
  )
const maps = Object.fromEntries(sides.map((s) => [s, symbols(`${apps[s]}-symbols`)]))
say(`\nfunctions whose address or size differs from kept's (address/size)`)
for (const name of new Set(sides.flatMap((s) => [...maps[s].keys()]))) {
  const cells = sides.map((s) => {
    const f = maps[s].get(name)
    return f === undefined ? "-" : `${f.at.toString(16)}/${f.size}`
  })
  if (new Set(cells).size > 1) {
    say(`  ${name}: ${cells.join("  ")}`)
  }
}

if (pad > 0) {
  // `--pad` is found by hand for one compiler and one std/, so say when it no longer fits.
  const moved = ["nish.JsonCoerceDecoder.string", "nish.JsonCoerceDecoder.integer", "nish_main"].filter(
    (name) => !maps.kept.has(name) || maps.padded.get(name)?.at !== maps.kept.get(name).at
  )
  if (moved.length > 0) {
    process.exitCode = 1
  }
  say(
    `\npadded: ${moved.length === 0 ? "string, integer and nish_main start where kept has them" : `--pad ${pad} DOES NOT line up ${moved.join(", ")}`}`
  )
}

/** Self `Ir` by function, and the program's total, for one run under callgrind. */
const callgrind = async (exe, row, n) => {
  const out = `${exe}.${row.join("-")}.${n}.callgrind`
  await run("valgrind", ["--tool=callgrind", `--callgrind-out-file=${out}`, exe, ...row, String(n)])
  const { stdout: text } = await run("callgrind_annotate", [
    "--auto=no",
    "--threshold=100",
    "--show-percs=no",
    out,
  ])
  const byName = new Map()
  let total = 0
  for (const line of text.split("\n")) {
    const m = /^\s*([\d,]+)\s+(.*)$/.exec(line)
    if (m === null) {
      continue
    }
    const ir = Number(m[1].replaceAll(",", ""))
    if (m[2].includes("PROGRAM TOTALS")) {
      total = ir
      continue
    }
    const name = m[2].replace(/^[^:]*:/, "").replace(/ \[.*$/, "")
    byName.set(name, (byName.get(name) ?? 0) + ir)
  }
  return { total, byName }
}

if (!compiler.rest.includes("--no-callgrind")) {
  for (const row of rows) {
    const per = {}
    const runs = await Promise.all(
      sides.map((s) => Promise.all([1, 11].map((n) => callgrind(`${apps[s]}-symbols`, row, n))))
    )
    for (const [k, side] of sides.entries()) {
      const [one, eleven] = runs[k]
      const fns = new Map()
      for (const [name, ir] of eleven.byName) {
        fns.set(name, (ir - (one.byName.get(name) ?? 0)) / 10)
      }
      per[side] = { doc: (eleven.total - one.total) / 10, fns }
    }
    say(`\n${row.join(", ")}: Ir/doc`)
    say(
      `  total: ${sides.map((s) => `${s} ${per[s].doc}`).join("  ")}  kept vs removed ${((per.kept.doc / per.removed.doc - 1) * 100).toFixed(3)}%`
    )
    const names = [...new Set(sides.flatMap((s) => [...per[s].fns.keys()]))]
    const most = (n) => Math.max(...sides.map((s) => per[s].fns.get(n) ?? 0))
    for (const name of names.sort((a, b) => most(b) - most(a)).filter((n) => most(n) >= 100)) {
      say(`  ${name}: ${sides.map((s) => per[s].fns.get(name) ?? 0).join("  ")}`)
    }
  }
}

if (!compiler.rest.includes("--no-clock")) {
  const exes = sides.flatMap((s) => [
    [s, apps[s]],
    [`${s} copy`, `${apps[s]}-copy`],
  ])
  say(`\n${rounds} interleaved rounds of ${decodes} decodes, taskset -c ${cpu}, ${os.cpus()[0].model}`)
  for (const row of rows) {
    const times = Object.fromEntries(exes.map(([name]) => [name, []]))
    const answers = new Set()
    for (let r = 0; r < rounds; r++) {
      // Each round starts one later in the list, and every other one runs it backwards.
      const order = exes.map((_, k) => exes[(r + k) % exes.length])
      for (const [name, exe] of r % 2 === 0 ? order : order.reverse()) {
        const out = execFileSync("taskset", ["-c", cpu, exe, ...row, decodes], { encoding: "utf8" })
        const m = /^(checksum \S+ repairs \d+) ms (\S+)$/m.exec(out)
        if (m === null) {
          throw new Error(`${exe}: unexpected output ${out}`)
        }
        answers.add(m[1])
        times[name].push(Number(m[2]))
      }
    }
    say(`\n${row.join(", ")}: ${[...answers].join(" | ")}`)
    if (answers.size !== 1) {
      process.exitCode = 1
    }
    const mid = Object.fromEntries(exes.map(([name]) => [name, medianOf(times[name])]))
    for (const [name] of exes) {
      say(
        `  ${name}: median ${mid[name].toFixed(1)} ms (${Math.min(...times[name]).toFixed(1)}-${Math.max(...times[name]).toFixed(1)})`
      )
    }
    const pair = (s) => [mid[s], mid[`${s} copy`]]
    const gap = (s) => (Math.max(...pair(s)) / Math.min(...pair(s)) - 1) * 100
    const mean = (s) => (pair(s)[0] + pair(s)[1]) / 2
    for (const side of sides.slice(1)) {
      const band = Math.max(gap("kept"), gap(side))
      const cost = (mean("kept") / mean(side) - 1) * 100
      say(
        `  kept vs ${side}: ${cost.toFixed(2)}%, band ${band.toFixed(2)}% (kept ${gap("kept").toFixed(2)}%, ${side} ${gap(side).toFixed(2)}%): ${Math.abs(cost) <= band ? "inside" : "OUTSIDE"}`
      )
    }
  }
}
