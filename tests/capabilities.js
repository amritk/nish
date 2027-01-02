#!/usr/bin/env node
/**
 * The capability audit is total (WP35, docs/wp35-capabilities.md §2).
 *
 *   node tests/capabilities.js                 check the live sources
 *   node tests/capabilities.js --src <dir>     check a copy (the mutation checks in tests/run.js)
 *
 * Every builtin the checker accepts must have exactly one row in
 * `builtinCapability` (`src/capabilities/capabilities.ts`), a capability or a deliberate
 * none, and every row must name a builtin the checker accepts. The compiler
 * enforces the first half itself, but only for a builtin some program calls:
 * the walk that meets an unlabelled one stops with exit 70. This check is what
 * fails a new builtin the day it is added, before anything calls it.
 *
 * It reads the sources rather than a compiler, as `scripts/gen-diagnostic-codes.mjs`
 * reads `src/diagnostics/codes.ts`, because the question is about the tables themselves:
 * which names the checker's own lists spell. The names come from
 *
 *   - `isBuiltinFunction` and `conversionTarget` (`src/checker/builtins.ts`), the plain callees;
 *   - `SUPPORTED_BUILTINS`, the dotted callees the checker's refusal lists;
 *   - `checkNamespaceProperty`, the namespace properties (`Math.PI`, `process.argv`);
 *   - `isResultConstructor` (`src/checker/result.ts`), `Ok` and `Err`;
 *   - `netSignature` and `isNetExport` (`src/checker/nish-modules.ts`), every `nish:net` export;
 *   - `isUnsafeExport`, every `nish:unsafe` export;
 *   - `nishModuleExports`, every `nish:` export, by the builtin it renames.
 *
 * A shape this cannot read is a failure rather than an empty list, so a
 * refactor of one of those functions cannot quietly turn the check off.
 */
import fs from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "..")
const at = process.argv.indexOf("--src")
const srcDir = at >= 0 ? path.resolve(process.argv[at + 1]) : path.join(root, "src")

const problems = []
const read = (file) => fs.readFileSync(path.join(srcDir, file), "utf8")

/** The text of `const <name> = ...` up to the next top-level declaration. */
const declaration = (text, name, file) => {
  const start = text.indexOf(`const ${name} = `)
  if (start < 0) {
    problems.push(`${file}: no \`${name}\` to read`)
    return ""
  }
  const rest = text.slice(start + 1)
  const end = rest.search(/\n(?:export )?const /)
  return end < 0 ? rest : rest.slice(0, end)
}

/** Every `name === "x"` in a piece of source. */
const comparedNames = (text) => [...text.matchAll(/\bname === "([\w.]+)"/g)].map((m) => m[1])

const builtins = read("checker/builtins.ts")
const modules = read("checker/nish-modules.ts")
const results = read("checker/result.ts")
const table = read("capabilities/capabilities.ts")

// The plain callees: the conversions, everything else `isBuiltinFunction`
// names, the path builtins it admits through `isPathBuiltin`, and the
// descriptor and stat builtins it admits through `isFdBuiltin`.
const plain = [
  ...comparedNames(declaration(builtins, "conversionTarget", "builtins.ts")),
  ...comparedNames(declaration(builtins, "isBuiltinFunction", "builtins.ts")),
  ...comparedNames(declaration(builtins, "isPathBuiltin", "builtins.ts")),
  ...comparedNames(declaration(builtins, "isFdBuiltin", "builtins.ts")),
]
if (!declaration(builtins, "isBuiltinFunction", "builtins.ts").includes("isPathBuiltin(name)")) {
  problems.push(
    "builtins.ts: `isBuiltinFunction` no longer admits `isPathBuiltin(name)`; read its new shape here"
  )
}
if (!declaration(builtins, "isBuiltinFunction", "builtins.ts").includes("isFdBuiltin(name)")) {
  problems.push(
    "builtins.ts: `isBuiltinFunction` no longer admits `isFdBuiltin(name)`; read its new shape here"
  )
}
// The `nish:net` option ids (`NET_TCP_NODELAY`, ...): properties the checker
// folds through `netOption`, not through `checkNamespaceProperty`'s lines.
const netOptions = comparedNames(declaration(modules, "netOption", "nish-modules.ts"))
if (netOptions.length === 0) {
  problems.push("nish-modules.ts: no option id to read in `netOption`")
}
const netExports = [
  ...comparedNames(declaration(modules, "netSignature", "nish-modules.ts")),
  ...comparedNames(declaration(modules, "isNetExport", "nish-modules.ts")),
]
if (!declaration(builtins, "isBuiltinFunction", "builtins.ts").includes("isNetExport(name)")) {
  problems.push(
    "builtins.ts: `isBuiltinFunction` no longer admits `isNetExport(name)`; read its new shape here"
  )
}
const unsafeExports = comparedNames(declaration(modules, "isUnsafeExport", "nish-modules.ts"))
const termExports = comparedNames(declaration(modules, "isTermExport", "nish-modules.ts"))
if (!declaration(builtins, "isBuiltinFunction", "builtins.ts").includes("isTermExport(name)")) {
  problems.push(
    "builtins.ts: `isBuiltinFunction` no longer admits `isTermExport(name)`; read its new shape here"
  )
}
if (!declaration(builtins, "isBuiltinFunction", "builtins.ts").includes("isUnsafeExport(name)")) {
  problems.push(
    "builtins.ts: `isBuiltinFunction` no longer admits `isUnsafeExport(name)`; read its new shape here"
  )
}
const supported = /const SUPPORTED_BUILTINS: string =\s*((?:"[^"]*"\s*\+?\s*)+)/.exec(builtins)
// One string split over several literals, so the pieces are joined first.
const dotted =
  supported === null
    ? []
    : [...supported[1].matchAll(/"([^"]*)"/g)]
        .map((m) => m[1])
        .join("")
        .split(", ")
if (dotted.length === 0) {
  problems.push("builtins.ts: no `SUPPORTED_BUILTINS` list to read")
}
const properties = []
for (const line of declaration(builtins, "checkNamespaceProperty", "builtins.ts").split("\n")) {
  const ns = /namespace === "(\w+)" && \(?(.*)\)? \{$/.exec(line.trim())
  if (ns !== null) {
    for (const m of ns[2].matchAll(/member === "(\w+)"/g)) {
      properties.push(`${ns[1]}.${m[1]}`)
    }
  }
}
if (properties.length === 0) {
  problems.push("builtins.ts: no namespace property to read in `checkNamespaceProperty`")
}
const constructors = comparedNames(declaration(results, "isResultConstructor", "result.ts"))
// The statics the compatibility dialect binds to a `std/` function (WP28
// C-lib): `checkDate` admits `Date.UTC` under the `date` feature, through
// `checkBoundStatic`, and the strict dialect refuses it. Read from the
// `member === "x"` lines that reach `checkBoundStatic`, so one added there
// needs its row too.
const dateCheck = declaration(builtins, "checkDate", "builtins.ts")
const boundStatics = [...dateCheck.matchAll(/member === "(\w+)"\) \{([\s\S]*?)\n {2}\}/g)]
  .filter((m) => m[2].includes("checkBoundStatic("))
  .map((m) => `Date.${m[1]}`)
if (boundStatics.length === 0) {
  problems.push("builtins.ts: no static bound through `checkBoundStatic` to read in `checkDate`")
}

const accepted = new Set([
  ...plain,
  ...netExports,
  ...netOptions,
  ...unsafeExports,
  ...termExports,
  ...dotted,
  ...properties,
  ...constructors,
  ...boundStatics,
])

// Every `nish:` export renames a builtin: itself when it is a plain one, and
// the `process.` one of its name otherwise (`exit`, `argv`, ...). The one
// exception is `nish:async`: `spawn`, `awaitAll` and `raceAll` are operators on a
// direct async call, which `src/features/async/check.ts` holds, not builtins a value or the
// capability walk could reach. What such a call does is its callee's, so they
// carry no row. Its waits, `sleep`, `readable` and `writable`, park the task on
// the executor: a timer, or the readiness of a descriptor some other builtin
// opened under its own label, and they read no byte of it, so they carry no
// row either. The bounded waits, `readableWithin` and `writableWithin`, are the
// same waits with a deadline timer. The task controls, `taskId`, `cancel`,
// `cancelled` and `cancelAfter`, name, flag or time out a task of this program
// and touch nothing outside it, so they carry no row. `lend` hands a task its
// spawner's object to read in place: it lowers to its argument and reads no
// byte outside the program, so it carries no row either. The check is that the
// list is exactly those thirteen and `WaitOutcome`, the enum a bounded wait answers
// with, which is a type and calls nothing.
const ASYNC_EXPORTS =
  "spawn, awaitAll, raceAll, sleep, readable, writable, readableWithin, writableWithin, taskId, cancel, cancelled, cancelAfter, lend, WaitOutcome"
const moduleExports = declaration(modules, "nishModuleExports", "nish-modules.ts")
const asyncList = /ASYNC_SPECIFIER\) \{\s*return "([^"]+)"/.exec(moduleExports)
if (asyncList === null) {
  problems.push("nish-modules.ts: no `nish:async` export list to read in `nishModuleExports`")
} else if (asyncList[1] !== ASYNC_EXPORTS) {
  problems.push(
    `nish-modules.ts: \`nish:async\` exports \`${asyncList[1]}\`, not the operators and waits \`${ASYNC_EXPORTS}\` this check knows`
  )
}
// `nish:compact` (WP48) exports `Compact` and `Wide`, interfaces a class
// implements to choose its link layout. They are types, not values: no call or
// read reaches them, so they carry no row. The check is that the list is
// exactly those two.
const COMPACT_EXPORTS = "Compact, Wide"
const compactList = /COMPACT_SPECIFIER\) \{\s*return "([^"]+)"/.exec(moduleExports)
if (compactList === null) {
  problems.push("nish-modules.ts: no `nish:compact` export list to read in `nishModuleExports`")
} else if (compactList[1] !== COMPACT_EXPORTS) {
  problems.push(
    `nish-modules.ts: \`nish:compact\` exports \`${compactList[1]}\`, not the layout markers \`${COMPACT_EXPORTS}\` this check knows`
  )
}
// `nish:fs` exports `fileCreate` and its class `FileWriter` from the source of
// `nish:string` (WP56), so neither is a builtin with a row here. What `fileCreate`
// reaches is pinned by `tests/cases/file_create.caps.json`. The check is that the
// source exports are exactly those two.
const SOURCE_EXPORTS = "fileCreate, FileWriter"
const sourceExports = comparedNames(declaration(modules, "isFileWriterImport", "nish-modules.ts")).join(", ")
if (sourceExports !== SOURCE_EXPORTS) {
  problems.push(
    `nish-modules.ts: \`isFileWriterImport\` names \`${sourceExports}\`, not the source exports \`${SOURCE_EXPORTS}\` this check knows`
  )
}
/** Whether `list` is the export list `found` matched. */
const isList = (list, found) => found !== null && list.index === found.index + found[0].indexOf("return")
const exportLists = [...moduleExports.matchAll(/return "([^"]+)"/g)].filter(
  (list) => !isList(list, asyncList) && !isList(list, compactList)
)
if (exportLists.length === 0) {
  problems.push("nish-modules.ts: no export list to read in `nishModuleExports`")
}
// Only the `nish:fs` list, the one that names `readFileSync`, may hold the source exports.
for (const list of exportLists) {
  const names = list[1].split(", ")
  const isFs = names.includes("readFileSync")
  for (const name of names) {
    if (isFs && SOURCE_EXPORTS.split(", ").includes(name)) {
      continue
    }
    if (!accepted.has(name) && !accepted.has(`process.${name}`)) {
      problems.push(`nish-modules.ts: the export \`${name}\` renames no builtin this check knows`)
    }
  }
}

// The table: each row once, `isNetExport(name)` standing for every `nish:net`
// export, `netOption(name)` for every `nish:net` option id,
// `isUnsafeExport(name)` for every `nish:unsafe` one and `isTermExport(name)`
// for every `nish:term` one.
const capability = declaration(table, "builtinCapability", "capabilities.ts")
const rows = comparedNames(capability)
const viaNet = capability.includes("isNetExport(name)")
const viaOption = capability.includes("netOption(name)")
const viaUnsafe = capability.includes("isUnsafeExport(name)")
const viaTerm = capability.includes("isTermExport(name)")
const labelled = new Map()
for (const row of [
  ...rows,
  ...(viaNet ? netExports : []),
  ...(viaOption ? netOptions : []),
  ...(viaUnsafe ? unsafeExports : []),
  ...(viaTerm ? termExports : []),
]) {
  labelled.set(row, (labelled.get(row) ?? 0) + 1)
}
for (const name of [...accepted].sort()) {
  const count = labelled.get(name) ?? 0
  if (count === 0) {
    problems.push(`capabilities.ts: the builtin \`${name}\` has no row in \`builtinCapability\``)
  } else if (count > 1) {
    problems.push(`capabilities.ts: the builtin \`${name}\` has ${count} rows in \`builtinCapability\``)
  }
}
for (const row of new Set(rows)) {
  if (!accepted.has(row)) {
    problems.push(`capabilities.ts: the row \`${row}\` names no builtin the checker accepts`)
  }
}

if (problems.length > 0) {
  for (const problem of problems) {
    console.error(problem)
  }
  console.error(`capabilities: ${problems.length} problem(s) in the audit of ${accepted.size} builtins`)
  process.exit(1)
}
console.log(`capabilities: all ${accepted.size} builtins carry exactly one label`)
