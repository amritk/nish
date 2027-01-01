#!/usr/bin/env node
// What another LLVM release would change for Nish, asked of its tools directly
// (WP94, docs/wp94-llvm21.md):
//
//   node scripts/llvm-probe.mjs                      ask the `clang` on PATH
//   node scripts/llvm-probe.mjs --clang clang-21     ...or another one
//   node scripts/llvm-probe.mjs --cases 200          golden cases to sample (default 100)
//
// The report is Markdown on stdout, in four parts:
//
//   1. for every target `src/codegen/target.ts` supports, the `datalayout` and
//      the module flags `nish` writes against what that clang writes, and which
//      of those flags clang now writes on each function as well;
//   2. whether that release's `llvm-as` reads the IR the seed and `build/nish`
//      emit for `examples/` and a sample of `tests/cases/`;
//   3. the library functions its `llvm-tli-checker` lists that
//      `src/capabilities/c-symbols.ts` does not reserve;
//   4. what clang says of the `wasm32-wasi` triple, and the features it turns
//      on by default for each wasm target.
//
// A difference is the report's content and not a failure: the exit status is 0
// when every part was read, and 2 when a tool is missing or a part could not
// be, so an empty answer is never printed as agreement.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { ALLOW_PANICS } from "../tests/allow-panics.js"
import { extraArgs, root } from "../tests/self/corpus.js"

const fail = (message) => {
  console.error(`llvm-probe: ${message}`)
  process.exit(2)
}

// An argument this does not know is refused: `--clang=clang-21` taken for no
// argument would report on another LLVM than the one asked for.
const options = { "--clang": "clang", "--cases": "100" }
const argv = process.argv.slice(2)
for (let i = 0; i < argv.length; i += 2) {
  if (!Object.hasOwn(options, argv[i])) {
    fail(`unknown argument ${argv[i]}`)
  }
  if (argv[i + 1] === undefined || argv[i + 1].startsWith("--")) {
    fail(`${argv[i]} takes a value`)
  }
  options[argv[i]] = argv[i + 1]
}

/** Run a tool to its own exit. One a signal killed answered nothing, whatever the caller asked. */
const run = (tool, args) => {
  const done = spawnSync(tool, args, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 })
  if (done.error) {
    fail(`${tool}: ${done.error.message}`)
  }
  if (done.signal) {
    fail(`${[tool, ...args].join(" ")}: killed by ${done.signal}\n${done.stderr}`)
  }
  return done
}

const clang = options["--clang"]
const caseCount = Number(options["--cases"])
if (!Number.isInteger(caseCount) || caseCount < 1) {
  fail("--cases takes a whole number above 0")
}

const version = run(clang, ["--version"]).stdout.split("\n")[0]
const major = /version (\d+)\./.exec(version)?.[1]
if (major === undefined) {
  fail(`${clang} --version names no release: ${version}`)
}

/**
 * The tool of clang's own release, from the directory Debian and Ubuntu install
 * one release into. A plain name on PATH may be another release's, and
 * `llvm-tli-checker` has no `--version` to ask.
 */
const sibling = (name) => {
  const tool = `/usr/lib/llvm-${major}/bin/${name}`
  return fs.existsSync(tool) ? tool : fail(`no ${tool}; install llvm-${major}`)
}
const llvmAs = sibling("llvm-as")
const tliChecker = sibling("llvm-tli-checker")

const compilers = ["build/seed/bin/nish", "build/nish"]
for (const compiler of compilers) {
  if (!fs.existsSync(path.join(root, compiler))) {
    fail(`no ${compiler}; run \`bash scripts/fetch-seed.sh\` and \`npm run build\``)
  }
}

const targetSource = fs.readFileSync(path.join(root, "src/codegen/target.ts"), "utf8")
const targetList = /supportedTargets = \(\): string\[\] => \[([^\]]*)\]/.exec(targetSource)?.[1]
const targets = [...(targetList ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1])
if (targets.length === 0) {
  fail("src/codegen/target.ts: supportedTargets() lists no triple")
}

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "nish-llvm-probe-"))
process.on("exit", () => fs.rmSync(scratch, { recursive: true, force: true }))
const program = path.join(scratch, "empty.ts")
const cFile = path.join(scratch, "empty.c")
fs.writeFileSync(program, "export const main = (): i32 => 0;\n")
fs.writeFileSync(cFile, "void empty(void) {}\n")

/**
 * The layout and the module flags of a module, each flag as `name = behavior, value`,
 * with the names of the string attributes its functions carry.
 */
const headerOf = (ir, from) => {
  const layout = /^target datalayout = "([^"]*)"$/m.exec(ir)?.[1]
  if (layout === undefined) {
    fail(`${from} wrote no datalayout`)
  }
  const flags = [...ir.matchAll(/^!\d+ = !\{i32 (\d+), !"([^"]+)", (.+)\}$/gm)].map(
    ([, behavior, name, value]) => `${name} = ${behavior}, ${value}`
  )
  const attributes = [...ir.matchAll(/^attributes #\d+ = \{(.*)\}$/gm)].flatMap(([, group]) =>
    [...group.matchAll(/ "([^"]+)"/g)].map((m) => m[1])
  )
  return { layout, flags, attributes }
}

/** The hardening flags `hardeningModuleFlags` in target.ts says it writes the module flags of. */
const hardening = (triple) => {
  if (triple.startsWith("wasm32")) {
    return []
  }
  const branches = triple.startsWith("x86_64") ? "-fcf-protection=full" : "-mbranch-protection=standard"
  return [branches, "-fstack-clash-protection"]
}

const clangIr = (triple, flags) => {
  const done = run(clang, [`--target=${triple}`, ...flags, "-S", "-emit-llvm", "-o", "-", cFile])
  if (done.status !== 0) {
    fail(`${clang} --target=${triple} failed:\n${done.stderr}`)
  }
  return done
}

const code = (items) => (items.length === 0 ? "none" : items.map((i) => `\`${i}\``).join(", "))
const say = (line = "") => console.log(line)

say(`# LLVM probe: ${version}`)

say("\n## Layouts and module flags\n")
for (const triple of targets) {
  const file = path.join(scratch, `${triple}.ll`)
  const compiled = run(path.join(root, "build/nish"), [program, "--target", triple, "-o", file])
  if (compiled.status !== 0) {
    fail(`build/nish --target ${triple} failed:\n${compiled.stderr}`)
  }
  const ours = headerOf(fs.readFileSync(file, "utf8"), "build/nish")
  const theirs = headerOf(clangIr(triple, hardening(triple)).stdout, clang)
  // Clang writes some of each for every target, so none is a spelling this cannot read.
  if (theirs.flags.length === 0 || theirs.attributes.length === 0) {
    fail(`${clang} --target=${triple}: read no module flag or no function attribute`)
  }
  const same = ours.layout === theirs.layout
  say(`- \`${triple}\`: layout ${same ? "same" : "**differs**"}`)
  if (!same) {
    say(`  - nish:  \`${ours.layout}\``)
    say(`  - clang: \`${theirs.layout}\``)
  }
  say(`  - flags only nish writes: ${code(ours.flags.filter((f) => !theirs.flags.includes(f)))}`)
  say(`  - flags only clang writes: ${code(theirs.flags.filter((f) => !ours.flags.includes(f)))}`)
  // LLVM may stop reading a flag it moved to the functions, and says nothing then.
  const moved = ours.flags
    .map((f) => f.split(" = ")[0])
    .filter((f) => theirs.attributes.includes(f) && !ours.attributes.includes(f))
  say(`  - flags nish writes that clang also writes on each function: ${code(moved)}`)
}

const sources = (dir) =>
  fs
    .readdirSync(path.join(root, dir))
    .filter((f) => f.endsWith(".ts") && !f.endsWith(".d.ts"))
    .sort()
    .map((f) => path.join(dir, f))
// A case with a golden compiles; the sample is spread evenly over their names.
const golden = sources("tests/cases").filter((f) => fs.existsSync(path.join(root, f.replace(/\.ts$/, ".ll"))))
const step = Math.max(1, golden.length / caseCount)
const sample = golden.filter((_, i) => Math.floor(i / step) !== Math.floor((i - 1) / step))
const inputs = [...sources("examples"), ...sample]
say("\n## IR `llvm-as` reads\n")
for (const compiler of compilers) {
  const refused = []
  const notCompiled = []
  for (const [i, input] of inputs.entries()) {
    // A module per file: a program with imports writes several.
    const out = path.join(scratch, `${path.basename(path.dirname(compiler))}-${i}`)
    fs.mkdirSync(out)
    const flags = [ALLOW_PANICS, ...extraArgs(path.join(root, input))]
    if (run(path.join(root, compiler), [...flags, input, "-o", `${out}/`]).status !== 0) {
      notCompiled.push(input)
      continue
    }
    const modules = fs.readdirSync(out, { recursive: true }).filter((f) => f.endsWith(".ll"))
    if (modules.length === 0) {
      fail(`${compiler} ${input} wrote no .ll file`)
    }
    for (const module of modules) {
      const read = run(llvmAs, [path.join(out, module), "-o", "/dev/null"])
      if (read.status !== 0) {
        refused.push(`${input} (${module}): ${read.stderr.split("\n")[0]}`)
      }
    }
  }
  const compiled = inputs.length - notCompiled.length
  if (compiled === 0) {
    fail(`${compiler} compiled none of the ${inputs.length} programs`)
  }
  say(`- \`${compiler}\`: ${compiled} programs compiled, ${refused.length} modules refused`)
  for (const line of refused) {
    say(`  - refused: ${line}`)
  }
  if (notCompiled.length > 0) {
    say(`  - not compiled: ${code(notCompiled)}`)
  }
}

// The reading of c-symbols.ts and of the checker's output, and the triples, are
// those of the `c-symbols` section in tests/suite/runtime.js.
const symbolsSource = fs.readFileSync(path.join(root, "src/capabilities/c-symbols.ts"), "utf8")
const listed = new Set([...symbolsSource.matchAll(/name === "([^"]+)"/g)].map((m) => m[1]))
const prefixes = [...symbolsSource.matchAll(/name\.startsWith\("([^"]+)"\)/g)].map((m) => m[1])

say("\n## Library functions `c-symbols.ts` does not reserve\n")
for (const triple of [
  "x86_64-unknown-linux-gnu",
  "aarch64-unknown-linux-gnu",
  "x86_64-apple-darwin",
  "aarch64-apple-darwin",
  "wasm32-unknown-wasi",
]) {
  const dump = run(tliChecker, ["--dump-tli", `--triple=${triple}`])
  const names = [...dump.stdout.matchAll(/^\s*available: '([^']+)'/gm)]
    .map((m) => m[1])
    .filter((n) => !n.startsWith("??"))
  if (dump.status !== 0 || names.length === 0) {
    fail(`${tliChecker} listed no function for ${triple}:\n${dump.stderr}`)
  }
  const free = names.filter((n) => !listed.has(n) && !prefixes.some((p) => n.startsWith(p)))
  say(`- \`${triple}\`: ${names.length} available, ${free.length} not reserved: ${code(free)}`)
}

say("\n## The wasm targets\n")
for (const triple of ["wasm32-wasi", "wasm32-wasip1", "wasm32-unknown-unknown"]) {
  const { stdout, stderr } = clangIr(triple, [])
  const features = /"target-features"="([^"]*)"/.exec(stdout)?.[1]
  if (features === undefined) {
    fail(`${clang} --target=${triple}: read no target-features`)
  }
  say(`- \`${triple}\``)
  say(`  - clang says: ${stderr.trim() === "" ? "nothing" : `\`${stderr.trim().split("\n")[0]}\``}`)
  say(`  - default features: ${code(features.split(","))}`)
}
