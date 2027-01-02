#!/usr/bin/env node
/**
 * The `--emit-ts` differential (WP33 R4): every whole program the WP13 harness
 * discovers is
 *
 *   1. compiled and linked natively, run, stdout, stderr and exit status
 *      captured;
 *   2. written out with `nish --emit-ts <dir>` by the same compiler, and the
 *      `entry.ts` it writes run under `node --experimental-strip-types`; the
 *      output lies inside this package, so `nish/runtime` resolves to this
 *      checkout's `runtime/` through the package's own exports;
 *   3. compared byte for byte.
 *
 * Unlike `run.js`, nothing here is frozen: the TypeScript is written by the
 * compiler under test on every run, which is the point. Most programs agree;
 * `emit-ts-known.txt` lists each one that does not under the ledger row that
 * accounts for it (`ROWS`), with the evidence in a comment.
 * The row is read off the evidence by `rowOf`, a heuristic, so a program may
 * move rows as earlier ones land. The list is generated, never edited:
 *
 * ```
 * node tests/differential/emit-ts.js                 # compare, fail on news
 * node tests/differential/emit-ts.js --update        # rewrite the known list
 * node tests/differential/emit-ts.js --only arr_ --verbose
 * ```
 *
 * The run fails when a program outside the list does not agree, when a listed
 * one now does, when a listed one's row has moved and when a listed name is
 * gone: a stage that fixes a program removes it with `--update`, so the list
 * only ever says what is true today. A failed native build or emit, and a
 * native run that times out, are never listed, so they always fail the run
 * (save a native build of a program refused for its C functions, NL4010); a
 * run that times out under Node alone is a disagreement like any other, listed
 * under the row its evidence names.
 *
 * Both halves use `--compiler`, default `build/nish`. The seed cannot stand in
 * for it, as it does for `run.js`, because a released compiler that predates
 * `--emit-ts` has no TypeScript to write.
 */
import { spawn } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { withAllowPanics } from "../allow-panics.js"
import { defaultJobs, pool } from "../pool.js"
import { buildDir, discoverPrograms } from "./lib.js"

const root = path.resolve(import.meta.dirname, "..", "..")
const KNOWN = path.join(import.meta.dirname, "emit-ts-known.txt")
export const WORK = path.join(path.dirname(buildDir), "emit-ts-differential")
const RUN_TIMEOUT_MS = 30_000

/**
 * The flags `node` needs to run the output. `using` is in the language and
 * Node before 24 parses it only behind a V8 flag; type stripping is on by
 * default from 23.6 and the flag is accepted after.
 */
export const NODE_FLAGS = [
  "--experimental-strip-types",
  "--no-warnings",
  ...(Number(process.versions.node.split(".")[0]) < 24 ? ["--js-explicit-resource-management"] : []),
]

/**
 * Spawn, capture both streams as Buffers, and kill the child at the timeout,
 * which `timedOut` records: two runs killed alike would otherwise compare as
 * agreeing.
 */
const run = (cmd, args, opts = {}) =>
  new Promise((resolve) => {
    const child = spawn(cmd, args, { cwd: root, stdio: ["ignore", "pipe", "pipe"], ...opts })
    const out = []
    const err = []
    child.stdout.on("data", (d) => out.push(d))
    child.stderr.on("data", (d) => err.push(d))
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      child.kill("SIGKILL")
    }, RUN_TIMEOUT_MS)
    child.on("close", (status, signal) => {
      clearTimeout(timer)
      resolve({ status, signal, timedOut, stdout: Buffer.concat(out), stderr: Buffer.concat(err) })
    })
    child.on("error", (e) => {
      clearTimeout(timer)
      resolve({
        status: null,
        signal: null,
        timedOut,
        stdout: Buffer.concat(out),
        stderr: Buffer.from(String(e)),
      })
    })
  })

/**
 * A working directory standing in for the repository root, one per side of
 * each program, for the reason `cwdFor` in `lib.js` gives: programs write by
 * relative path and the runs are parallel.
 */
const scratchRoot = (work, side) => {
  const dir = path.join(work, `${side}-cwd`)
  fs.mkdirSync(path.join(dir, "build", "test", "differential"), { recursive: true })
  for (const entry of fs.readdirSync(root)) {
    if (entry !== "build") {
      fs.symlinkSync(path.join(root, entry), path.join(dir, entry))
    }
  }
  return dir
}

/**
 * The rows of the wp33 §3 ledger a disagreement is filed under, in the order
 * their stages land: R4b's numbers, R4c's strings, R4d's records, R4e's
 * control flow; `libm` is the 1-ulp row that stays; `ffi` a program whose C
 * functions cannot be written (NL4010); `refused` one `--emit-ts` refuses for
 * now (NL4011 to NL4015, NL4018); `host` a program reading what Node cannot express
 * (`HOST`); `range` a ranged integer leaving its range, a native panic Node
 * does not check (§3.3, class B); `order` a program whose spawned tasks print
 * the same lines in another order, because native runs a task until it first
 * waits and Node only until its first `await` (WP49, `docs/RUN_UNDER_NODE.md`).
 */
const ROWS = ["numbers", "strings", "records", "control", "libm", "ffi", "refused", "host", "range", "order"]

/**
 * The rows the corpus may still hold once R4 is built: each is a divergence
 * wp33 §3 keeps, not a stage still to land. `tests/run.js` pins the known list
 * to them.
 */
export const ACCEPTED_ROWS = ["libm", "ffi", "refused", "host", "range", "order"]

/**
 * The fixed list of what Node cannot express (wp33 §3.5), as `[api, pattern,
 * where]`: the pattern names that API and nothing broader, and `where` says
 * what it is matched against: the emitted modules (`source`) or Node's stderr,
 * where the runtime's refusal names the call (`stderr`). A `host` entry's
 * comment ends with the api, which `tests/run.js` checks is one of these.
 */
export const HOST = [
  // The native arena's counters; Node has a collector and no arena to count.
  ["arenaUsed", /\barenaUsed\b/, "source"],
  ["arenaMark", /\barenaMark\b/, "source"],
  // Whether the target multiplies 64 by 64 into 128 bits natively; Node's BigInt reading answers false.
  ["mulHighIsNative", /\bmulHighIsNative\b/, "source"],
  // A child is reaped by the event loop, which a synchronous wait never returns to.
  ["spawn", /`spawn` has no synchronous reading under Node/, "stderr"],
  ["waitPid", /`waitPid` has no synchronous reading under Node/, "stderr"],
  ["spawnWithFds", /`spawnWithFds` has no synchronous reading under Node/, "stderr"],
  // How the kernel schedules the native process; Node has no reading of SCHED_IDLE.
  ["setNice", /`setNice` has no reading under Node/, "stderr"],
  ["setIdlePriority", /`setIdlePriority` has no reading under Node/, "stderr"],
  // Stdin is read only by the event loop; the restore bytes go out on native exit paths.
  ["readStdin", /`readStdin` has no synchronous reading under Node/, "stderr"],
  ["waitStdin", /`waitStdin` has no synchronous reading under Node/, "stderr"],
  ["setRawMode", /`setRawMode` has no synchronous reading under Node/, "stderr"],
  ["setTerminalRestore", /`setTerminalRestore` has no reading under Node/, "stderr"],
  // A lone surrogate is three WTF-8 bytes natively and U+FFFD's in a UTF-16 string.
  [
    "lone surrogate",
    /\\uD[89AB][0-9A-F]{2}(?!\\uD[C-F])|(?<!\\uD[89AB][0-9A-F]{2})\\uD[C-F][0-9A-F]{2}/i,
    "source",
  ],
  // A byte string that is not UTF-8 keeps its bytes natively and decodes to U+FFFD's in Node.
  ["fromBytes", /\butf8FromBytes\b/, "source"],
  // Node has no open that refuses a link in every part of a path, so it answers Err(38) for every one.
  ["fileOpenNoLinks", /\bfileOpenNoLinks\b/, "source"],
]

/**
 * The evidence, as a regular expression over Node's stderr, the native
 * stderr and the first lines that differ, for each row a failure is filed
 * under, first match wins. The names are the runtime's and the core's
 * helpers the later rows import, and the panics native prints for them.
 */
const EVIDENCE = [
  ["control", /\benum\b|orReturn|Symbol\.dispose|\busing\b|\bArena\b|\barena\b|\bscope\b/],
  ["numbers", /\bto[IUF](8|16|32|64)\b|BigInt|wrapping[A-Z]|overflow|division by zero|\bidiv\b|\birem\b/],
  ["strings", /fromBytes|fromCharCode|parseInt|parseFloat|\bslice\b|\bsubstring\b|charCodeAt/],
  [
    "records",
    /unchecked[A-Z]|newArray|arraySet|\.set is not|\.push is not|out of bounds|\bindex\b|undefined|\bNaN\b/,
  ],
]

/** The native panic of a ranged integer leaving its range: the `range` row. */
const RANGE_PANIC = /^value out of range: expected integer<-?\d+, -?\d+>$/m

/** A ranged integer annotation in the emitted source, which the `range` row also needs. */
const RANGED = /\binteger</

/** The libm row's own words: a program that counts its answers within an ulp. */
const ULP_COUNT = /\bwithin \d+ ulps?\b/

/** The compiler's dump flags, which take no value and `--emit-ts` refuses alongside it. */
const DUMPS = ["--emit-ast", "--emit-checked"]

/** Native-only build flags `--emit-ts` refuses: they confine the process and change nothing it prints. */
const NATIVE_ONLY = ["--sandbox", "--sandbox=best-effort"]

/**
 * A case's flags for the native half's `--link`, with a `--target` that names
 * a native triple dropped. Such a `--target` pins the IR the case stamps
 * (`compact_darwin`, `mul_high_aarch64`); under `--link` it would ask for a
 * cross link, refused without that triple's toolchain, so the native half
 * builds for the host. A `wasm32` target is the build itself and stays.
 */
const hostLinkArgs = (args) => {
  const nativeTarget = (i) => args[i] === "--target" && !(args[i + 1] ?? "").startsWith("wasm32")
  return args.filter((_, i) => !nativeTarget(i) && !(i > 0 && nativeTarget(i - 1)))
}

/** Two lines that print the same floats but for their last digits: the libm row. */
const ulpApart = (a, b) => {
  const fa = (a ?? "").match(/-?\d+\.\d+(e[-+]?\d+)?/g)
  const fb = (b ?? "").match(/-?\d+\.\d+(e[-+]?\d+)?/g)
  if (fa === null || fb === null || fa.length !== fb.length) {
    return false
  }
  return fa.every((x, i) => x === fb[i] || Math.abs(Number(x) - Number(fb[i])) <= Math.abs(Number(x)) * 1e-12)
}

/** The first line at which two outputs part, as `[index, native line, node line]`. */
const firstDifference = (a, b) => {
  const x = String(a).split("\n")
  const y = String(b).split("\n")
  let i = 0
  while (i < x.length && x[i] === y[i]) {
    i += 1
  }
  return [i, x[i], y[i]]
}

/**
 * The `HOST` api a disagreement reads, or the empty string: `source` is the
 * text of the emitted modules.
 */
const hostOf = (node, source) => {
  for (const [api, pattern, where] of HOST) {
    if (pattern.test(where === "source" ? source : String(node.stderr))) {
      return api
    }
  }
  return ""
}

/** An import of `nish:async`'s `spawn`, whose task Node resumes in its own order. */
const SPAWN = /import \{[^}]*\bspawn\b[^}]*\} from "nish\/runtime\/async\.mjs"/

/**
 * Whether the two runs ended alike and printed the same lines, only in
 * another order: the `order` row's evidence, never a changed line.
 */
const sameLinesReordered = (native, node) => {
  if (native.status !== node.status || String(native.stderr) !== String(node.stderr)) {
    return false
  }
  const lines = (r) => String(r.stdout).split("\n").sort().join("\n")
  return String(native.stdout) !== String(node.stdout) && lines(native) === lines(node)
}

/**
 * The ledger row a disagreement is filed under (`ROWS`), from what the two
 * runs said and, for `host`, what the emitted modules import. Answers `[row,
 * api]`, the api set for `host` alone.
 */
const rowOf = (native, node, source) => {
  const host = hostOf(node, source)
  if (host !== "") {
    return ["host", host]
  }
  if (
    RANGE_PANIC.test(String(native.stderr)) &&
    !RANGE_PANIC.test(String(node.stderr)) &&
    RANGED.test(source)
  ) {
    return ["range", ""]
  }
  if (SPAWN.test(source) && sameLinesReordered(native, node)) {
    return ["order", ""]
  }
  const [, ours, theirs] = firstDifference(native.stdout, node.stdout)
  const evidence = `${node.stderr}\n${native.stderr}\n${ours ?? ""}\n${theirs ?? ""}`
  for (const [row, pattern] of EVIDENCE) {
    if (pattern.test(evidence)) {
      return [row, ""]
    }
  }
  if (ulpApart(ours, theirs) || (ULP_COUNT.test(ours ?? "") && ULP_COUNT.test(theirs ?? ""))) {
    return ["libm", ""]
  }
  // UTF-8 bytes against UTF-16 units shows up first wherever a line holds
  // something past ASCII; anything else is an integer the TypeScript reading
  // let grow past its width, the commonest disagreement there is.
  return [/[\u0080-\uffff]/.test(`${ours ?? ""}${theirs ?? ""}`) ? "strings" : "numbers", ""]
}

/**
 * `text` with its comments blanked, its strings and templates kept: a row's
 * evidence is what the program does, never what a comment says about it. A
 * template's `${...}` is kept whole with the template, which over-keeps at
 * worst; a `/` that starts a regular expression is not one Nish admits.
 */
export const codeOf = (text) => {
  let out = ""
  let i = 0
  while (i < text.length) {
    const c = text[i]
    if (c === "/" && text[i + 1] === "/") {
      const end = text.indexOf("\n", i)
      i = end < 0 ? text.length : end
    } else if (c === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2)
      i = end < 0 ? text.length : end + 2
      out += " "
    } else if (c === '"' || c === "'" || c === "`") {
      let j = i + 1
      while (j < text.length && text[j] !== c) {
        j += text[j] === "\\" ? 2 : 1
      }
      out += text.slice(i, j + 1)
      i = j + 1
    } else {
      out += c
      i += 1
    }
  }
  return out
}

/**
 * The code of every module of the program's own that `--emit-ts` wrote under
 * `dir`: not the launcher, and not a standard-library module under `nish/`,
 * whose use of an API is not the program's (a `host` or `range` row is the
 * program's own reading, wp33 §4.2). Comments are blanked (`codeOf`).
 */
export const emittedSource = (dir) =>
  fs
    .readdirSync(dir, { recursive: true })
    .map((f) => String(f).split(path.sep).join("/"))
    .filter((f) => f.endsWith(".ts") && f !== "entry.ts" && !f.startsWith("nish/"))
    .map((f) => codeOf(fs.readFileSync(path.join(dir, f), "utf8")))
    .join("\n")

/** The first line of a compiler's stderr that says why, for the known list. */
const firstLine = (buffer) => {
  const text = String(buffer).trim()
  const coded = text.split("\n").find((l) => /\bNL\d{4,5}\b/.test(l) || l.includes("error"))
  return (coded ?? text.split("\n")[0] ?? "").trim()
}

/**
 * One program, both halves, built under `workRoot`;
 * `tests/differential/fuzz.js --emit-ts` runs its generated programs through it
 * too, under a root of its own. Answers `{ name, verdict, reason }`, where the
 * verdict is `agree`, `native-error` (the program does not build natively, so
 * nothing is compared), `refused` (`--emit-ts` reported a diagnostic),
 * `emit-error` (it failed otherwise) or `differ`.
 */
export const compare = async (prog, compiler, workRoot = WORK) => {
  const work = path.join(workRoot, prog.name.replace(/[\\/]/g, "_"))
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const exe = path.join(work, "app")
  const built = await run(
    compiler,
    withAllowPanics(compiler, [
      prog.entry,
      "-o",
      `${path.join(work, "ir")}${path.sep}`,
      "--link",
      exe,
      ...hostLinkArgs(prog.args),
    ])
  )
  const out = path.join(work, "ts")
  // `--json`, so a refusal names its code, which is the row it is filed under.
  // A dump flag a case passes for its own test is dropped: it prints the
  // checked program and changes nothing the build does, and `--emit-ts`
  // refuses it as a usage error. So is `--sandbox`, which confines only a
  // native process.
  const emitArgs = prog.args.filter((arg) => !DUMPS.includes(arg) && !NATIVE_ONLY.includes(arg))
  const emitted = await run(
    compiler,
    withAllowPanics(compiler, [prog.entry, "--json", "--emit-ts", out, ...emitArgs])
  )
  const coded = emitted.status === 0 ? null : String(emitted.stdout).match(/"code":"(NL401[0-58])"/)
  // The native build is read first, so a program that is both refused and
  // broken natively is an error rather than a listed refusal. The exception is
  // an NL4010 refusal: a module that declares C functions may need C this
  // harness does not link (`map_fingerprint_miss` links its own under
  // `run.js`), and the refusal is the verdict whether or not it builds.
  if (built.status !== 0 && (coded === null || coded[1] !== "NL4010")) {
    return { name: prog.name, verdict: "native-error", row: "", reason: firstLine(built.stderr) }
  }
  if (emitted.status !== 0) {
    if (coded !== null) {
      const row = coded[1] === "NL4010" ? "ffi" : "refused"
      return { name: prog.name, verdict: "refused", row, reason: `${coded[1]} under --emit-ts` }
    }
    return { name: prog.name, verdict: "emit-error", row: "", reason: firstLine(emitted.stdout) }
  }
  const native = await run(exe, prog.argv, { cwd: scratchRoot(work, "native"), env: prog.env })
  const node = await run("node", [...NODE_FLAGS, path.join(out, "entry.ts"), ...prog.argv], {
    cwd: scratchRoot(work, "node"),
    env: prog.env,
  })
  // A native run that never finishes says nothing about the TypeScript, so it
  // is an error like a failed build; Node's run timing out alone is a
  // difference like any other.
  if (native.timedOut) {
    return {
      name: prog.name,
      verdict: "timeout",
      row: "",
      reason: `the native run passed ${RUN_TIMEOUT_MS} ms`,
    }
  }
  const [row, api] = rowOf(native, node, emittedSource(out))
  if (node.timedOut) {
    return { name: prog.name, verdict: "differ", row, api, reason: `node passed ${RUN_TIMEOUT_MS} ms` }
  }
  const same =
    native.status === node.status &&
    native.signal === node.signal &&
    native.stdout.equals(node.stdout) &&
    native.stderr.equals(node.stderr)
  if (same) {
    return { name: prog.name, verdict: "agree", row: "", reason: "" }
  }
  return { name: prog.name, verdict: "differ", row, api, reason: describe(native, node) }
}

/** Why two runs differ, in one line: the exit, else the first stdout line apart, else stderr. */
const describe = (native, node) => {
  if (native.status !== node.status || native.signal !== node.signal) {
    const said = String(node.stderr)
      .trim()
      .split("\n")
      .find((l) => /Error|error:/.test(l))
    const exits = `exit ${native.signal ?? native.status} vs ${node.signal ?? node.status}`
    return said === undefined ? exits : `${exits}: ${said.trim()}`
  }
  if (!native.stdout.equals(node.stdout)) {
    return `stdout line ${firstDifference(native.stdout, node.stdout)[0] + 1} differs`
  }
  return `stderr line ${firstDifference(native.stderr, node.stderr)[0] + 1} differs`
}

/** A known row as the MOVED line names it: `host [spawn]`, or the row alone. */
const listing = ({ row, api }) => (api ? `${row} [${api}]` : row)

/**
 * The verdicts that are the harness's or the native build's failure, not a
 * row's: never listed, so always reported, and `--update` refuses to write a
 * list while one stands.
 */
const ERRORS = ["emit-error", "native-error", "timeout"]

/**
 * The known list: program name -> the row recorded for it and, on a host line,
 * the `HOST` name its evidence ends with (`[spawn]`), which a run must find
 * again: a host line listed under one API and failing on another has moved.
 */
const readKnown = () => {
  const known = new Map()
  if (!fs.existsSync(KNOWN)) {
    return known
  }
  for (const line of fs.readFileSync(KNOWN, "utf8").split("\n")) {
    const text = line.trim()
    if (text.length === 0 || text.startsWith("#")) {
      continue
    }
    const [name, row] = text.split("#")[0].trim().split(/\s+/)
    const api = /\[([^\]]+)\]$/.exec(text)
    if (!ROWS.includes(row)) {
      throw new Error(
        `${KNOWN}: ${name} is filed under "${row ?? ""}", which is not a row (${ROWS.join(", ")})`
      )
    }
    known.set(name, { row, api: row === "host" && api ? api[1] : "" })
  }
  return known
}

const HEADER = `# Generated by \`node tests/differential/emit-ts.js --update\`; never edit by hand.
#
# Every program the --emit-ts differential does not yet see agree with its
# native build, one "<program> <row>" line each, where the row is the wp33 §3
# ledger row that explains it (numbers, strings, records, control, libm, ffi,
# refused, host, range, order); the comment is the evidence, and a host line
# names the API Node cannot express in brackets. A stage that fixes a program
# regenerates this list, and the program leaves it. tests/run.js accepts only
# the libm, ffi, refused, host, range and order rows here, and a host line
# only for an API in emit-ts.js's HOST.
#
# The run fails on a program that does not agree and is not listed, on a
# listed one that agrees, on one whose row has moved, and on a listed name
# the corpus no longer has. A build, emit or timeout failure is never listed.
`

const writeKnown = (results) => {
  const rows = results
    .filter((r) => r.verdict !== "agree")
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .map((r) => {
      const why = `${r.verdict}: ${r.reason.replace(/\s+/g, " ").slice(0, 160)}`
      return `${r.name} ${r.row}  # ${r.api ? `${why} [${r.api}]` : why}`
    })
  fs.writeFileSync(KNOWN, `${HEADER}\n${rows.join("\n")}\n`)
}

const main = async (argv) => {
  let only
  let update = false
  let verbose = false
  let compiler = path.join(root, "build", "nish")
  let jobs = defaultJobs()
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (["--only", "--compiler", "--jobs"].includes(a) && i + 1 >= argv.length) {
      console.error(`emit-ts.js: ${a} needs a value`)
      return 2
    }
    if (a === "--only") {
      only = argv[++i]
    } else if (a === "--update") {
      update = true
    } else if (a === "--verbose") {
      verbose = true
    } else if (a === "--compiler") {
      compiler = path.resolve(argv[++i])
    } else if (a === "--jobs") {
      jobs = Number(argv[++i])
    } else {
      console.error(`emit-ts.js: unknown argument ${a}`)
      return 2
    }
  }
  if (update && only !== undefined) {
    console.error("emit-ts.js: --update rewrites the whole list, so it takes no --only")
    return 2
  }
  if (!fs.existsSync(compiler)) {
    console.error(`emit-ts.js: no compiler at ${compiler}; run \`npm run build\` or pass --compiler`)
    return 2
  }
  const programs = discoverPrograms().filter((p) => only === undefined || p.name.includes(only))
  if (programs.length === 0) {
    console.error(`emit-ts.js: no program matches --only ${only}`)
    return 2
  }
  // A whole run starts from an empty work directory, so what is under it is
  // this run's corpus and nothing older: `tsc -p tests/emit-ts` reads all of it.
  if (only === undefined) {
    fs.rmSync(WORK, { recursive: true, force: true })
  }
  const results = await pool(programs, jobs, (prog) => compare(prog, compiler))
  const errors = results.filter((r) => ERRORS.includes(r.verdict))
  if (update && errors.length === 0) {
    writeKnown(results)
  }
  const known = readKnown()
  const agree = results.filter((r) => r.verdict === "agree").length
  const unexpected = results.filter(
    (r) => r.verdict !== "agree" && (!known.has(r.name) || errors.includes(r))
  )
  const xpass = results.filter((r) => r.verdict === "agree" && known.has(r.name))
  const moved = results.filter(
    (r) =>
      !errors.includes(r) &&
      known.has(r.name) &&
      r.row !== "" &&
      (known.get(r.name).row !== r.row || (r.row === "host" && known.get(r.name).api !== (r.api ?? "")))
  )
  const names = new Set(results.map((r) => r.name))
  const stale = only === undefined ? [...known.keys()].filter((name) => !names.has(name)) : []
  for (const r of moved) {
    console.log(
      `${"MOVED".padEnd(12)} ${r.name}: listed under ${listing(known.get(r.name))}, now ${listing(r)}`
    )
  }
  for (const name of stale) {
    console.log(`${"STALE".padEnd(12)} ${name}: listed, but the corpus has no such program`)
  }
  if (update && errors.length > 0) {
    console.log(
      `emit-ts.js: ${errors.length} program(s) failed to build, emit or finish; the list was not rewritten`
    )
  }
  for (const r of results) {
    if (verbose || unexpected.includes(r) || xpass.includes(r)) {
      let tag = r.verdict.toUpperCase()
      if (r.verdict === "agree") {
        tag = known.has(r.name) ? "XPASS" : "AGREE"
      }
      console.log(`${tag.padEnd(12)} ${r.name}${r.reason ? `: ${r.reason}` : ""}`)
    }
  }
  console.log(
    `${agree}/${results.length} programs agree under --emit-ts (${results.length - agree} known` +
      `${unexpected.length > 0 ? `, ${unexpected.length} unexpected` : ""}` +
      `${xpass.length > 0 ? `, ${xpass.length} now agree and are still listed` : ""}` +
      `${moved.length > 0 ? `, ${moved.length} moved row` : ""}` +
      `${stale.length > 0 ? `, ${stale.length} stale` : ""})`
  )
  if (xpass.length > 0 || moved.length > 0 || stale.length > 0) {
    console.log("emit-ts.js: `node tests/differential/emit-ts.js --update` brings the list up to date")
  }
  return unexpected.length === 0 && xpass.length === 0 && moved.length === 0 && stale.length === 0 ? 0 : 1
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = await main(process.argv.slice(2))
}
