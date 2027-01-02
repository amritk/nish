// The wipes survive the link `nish --link` really does. `index.js` beside this
// file reads `opt -O2` one module at a time, and there `nish_wipe` is only a
// name: its body is C, and the release profiles link it with `-flto`, where the
// optimiser sees the callers and the body together. This check reads what that
// link leaves, at every level a profile uses:
//
// - every store in `nish_wipe` is still volatile, the sixteen-byte ones and the
//   single bytes of the tail, and none became a `memset`, which a later pass may
//   drop when nothing reads the buffer again. `tests/runtime-test.c` cannot show
//   this: a plain vector store into a live buffer clears it just as well;
// - each function of `ROOTS` still calls `nish_wipe`, as often as its source
//   does. The roots are exported from the link, so each keeps a body to read.
//
// The same link of a `nish_wipe` whose wide store is not volatile has to fail,
// or the check proves nothing.
//
// The IR read is the host's. aarch64 was read by cross-compile and not run: an
// arm64 CI row is the first run there.
import fs from "node:fs"
import path from "node:path"
import { withAllowPanics } from "../allow-panics.js"
import { run } from "../pool.js"

/** The check's name, which the records' Tests lists cite. */
const NAME = "tls: the wipes survive the linked program's -flto (-Oz, -O2, -O3)"

/** A program that reaches every root. */
const PROGRAM = path.join("tests", "link", "net_tls_wipes", "main.ts")

/** The levels `scripts/build.sh` links at: `size`, `--opt speed` and `speed`. */
const LEVELS = ["-Oz", "-O2", "-O3"]

/**
 * The calls of `nish_wipe` each function makes itself, exact for the reason
 * `index.js` gives. `seal` wipes the nonce, laid out once after each AEAD, and
 * its copy of the plaintext when one refuses it. `open` wipes the nonce once and
 * its copy of the plaintext on every way out, and the link lays the last of them
 * out twice.
 */
const ROOTS = [
  ["nish.BufferPool.giveSecret", 1],
  ["nish.TlsRecordProtection.seal", 3],
  ["nish.TlsRecordProtection.open", 5],
  ["nish.Tls12RecordProtection.seal", 3],
  ["nish.Tls12RecordProtection.open", 3],
]

/** The wide store of `nish_wipe`, and the same store without its `volatile`. */
const WIDE = ["*(volatile nish_wide *)(p + i)", "*(nish_wide *)(p + i)"]

/** The body of `symbol` in `ir`, or "" when the link left none. */
const bodyOf = (ir, symbol) => {
  const name = symbol.replaceAll(".", "\\.")
  return new RegExp(`^define [^\\n]*@"?${name}"?\\([\\s\\S]*?\\n\\}`, "m").exec(ir)?.[0] ?? ""
}

/** What is wrong with the wipes in one linked program's IR, a line each. */
const faults = (ir) => {
  const wipe = bodyOf(ir, "nish_wipe")
  const wrong = []
  if (!/store volatile <16 x i8>/.test(wipe)) {
    wrong.push("nish_wipe: no volatile sixteen-byte store")
  }
  if (!/store volatile i8 /.test(wipe)) {
    wrong.push("nish_wipe: no volatile single-byte store")
  }
  if (/\bstore (?!volatile)|@llvm\.memset|@memset/.test(wipe)) {
    wrong.push("nish_wipe: a store that is not volatile")
  }
  for (const [symbol, want] of ROOTS) {
    const got = (bodyOf(ir, symbol).match(/\bcall [^\n]*@nish_wipe\(/g) ?? []).length
    if (got !== want) {
      wrong.push(`${symbol}: ${got} calls of nish_wipe, want exactly ${want}`)
    }
  }
  return wrong
}

/** Runs one tool and throws what it printed when it fails. */
const must = async (cmd, args, opts = {}) => {
  const r = await run(cmd, args, { encoding: "utf8", ...opts })
  if (r.status !== 0) {
    throw new Error(`${cmd} failed: ${r.stderr}`)
  }
  return r.stdout
}

/** The IR `-flto` leaves when `objects` are linked at `level` into `out`. */
const linkedIr = async (out, level, objects) => {
  fs.mkdirSync(out)
  await must("clang", [
    ...[level, "-flto", "-fuse-ld=lld", ...objects, "-lm", "-lpthread", "-ldl"],
    ...ROOTS.map(([symbol]) => `-Wl,--export-dynamic-symbol=${symbol}`),
    ...["-Wl,--save-temps", "-o", path.join(out, "program")],
  ])
  // lld numbers the stages it saves; `opt` is the last one that is IR.
  const saved = fs.readdirSync(out).filter((f) => f.endsWith(".opt.bc"))
  if (saved.length !== 1) {
    throw new Error(`lld saved ${saved.length} optimised modules, want 1`)
  }
  // With no pass named, `opt -S` only prints the module; CI has no `llvm-dis`.
  return must("opt", ["-S", path.join(out, saved[0]), "-o", "-"])
}

/**
 * What is wrong at one level, a line each. Every module is compiled once; the
 * control links the same objects with `plain` in place of `runtime.c`.
 */
const levelFaults = async (dir, level, runtime, plain, include) => {
  const at = path.join(dir, level.slice(1))
  const objects = path.join(at, "objects")
  fs.mkdirSync(objects, { recursive: true })
  const flags = [level, "-flto", "-DNDEBUG", "-Wno-override-module", `-I${include}`, "-c"]
  const modules = fs.readdirSync(dir).filter((f) => f.endsWith(".ll"))
  const swapped = path.join(at, "control.o")
  // With several inputs and no `-o`, clang names each object after its input.
  await Promise.all([
    must("clang", [...flags, ...modules.map((f) => path.join(dir, f))], { cwd: objects }),
    must("clang", [...flags, ...runtime], { cwd: objects }),
    must("clang", [...flags, plain, "-o", swapped]),
  ])
  const real = fs.readdirSync(objects).map((f) => path.join(objects, f))
  if (real.length !== modules.length + runtime.length) {
    throw new Error(`${real.length} objects for ${modules.length + runtime.length} sources`)
  }
  const control = real.map((file) => (path.basename(file) === "runtime.o" ? swapped : file))
  const [ir, controlIr] = await Promise.all([
    linkedIr(path.join(at, "real"), level, real),
    linkedIr(path.join(at, "control"), level, control),
  ])
  const wrong = faults(ir)
  if (!faults(controlIr).includes("nish_wipe: a store that is not volatile")) {
    wrong.push("the control passed: its plain store was not seen")
  }
  return wrong
}

/**
 * The one check of this file. `node tests/run.js <filter>` runs it when its
 * name or its program's path contains the filter.
 */
export const runLinkedWipeCheck = async ({ only, has, check, skip, nish, root, buildDir, runtime }) => {
  if (only && !NAME.includes(only) && !PROGRAM.includes(only)) {
    return
  }
  const lacks = ["clang", "ld.lld", "opt"].filter((tool) => !has(tool))
  if (process.platform !== "linux" || lacks.length > 0) {
    skip(`tls: the wipes in a linked program need Linux${lacks.length > 0 ? `; no ${lacks.join(", ")}` : ""}`)
    return
  }
  const dir = path.join(buildDir, "wipes-lto")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const c = await run(nish, withAllowPanics(nish, [path.join(root, PROGRAM), "-o", `${dir}/`]), {
    cwd: root,
    encoding: "utf8",
  })
  if (c.status !== 0) {
    check(NAME, false, c.stderr)
    return
  }
  const include = path.join(root, "runtime")
  const units = runtime.map((file) => path.resolve(root, file))
  const source = fs.readFileSync(path.join(include, "runtime.c"), "utf8")
  const plain = path.join(dir, "control.c")
  fs.writeFileSync(plain, source.replace(...WIDE))
  const wrong =
    source.split(WIDE[0]).length === 2 ? [] : ["runtime.c: not one wide store to take volatile from"]
  const found = await Promise.all(
    LEVELS.map((level) => levelFaults(dir, level, units, plain, include).catch((e) => [e.message]))
  )
  for (const [i, lines] of found.entries()) {
    wrong.push(...lines.map((line) => `${LEVELS[i]}: ${line}`))
  }
  check(NAME, wrong.length === 0, wrong.join("\n"))
  fs.rmSync(dir, { recursive: true, force: true })
}
