#!/usr/bin/env node
// The WP99 S0 survey (`docs/wp99-native-interop.md`, section 3): what
// `nish c-import` binds from a corpus of real C headers, how much of what it
// binds is typed, and which bound calls cost more than the same call from C.
//
//   node scripts/interop-survey.mjs                  the system corpus and the vendored headers
//   node scripts/interop-survey.mjs --vendored       only the vendored headers (what CI pins)
//   node scripts/interop-survey.mjs --json           one JSON document instead of the tables
//   node scripts/interop-survey.mjs --nish <bin>     the compiler to ask (default build/nish)
//
// The system corpus is the headers section 3 names, looked up in the usual
// include directories; one that is not installed is listed as skipped, so the
// survey runs on any host and CI pins only the vendored headers
// (`runtime/sqlite/sqlite3.h` and `tests/c-import/survey.h`), whose answers do
// not depend on what the host has installed.
//
// Each header is imported for x86_64-unknown-linux-gnu, with the flags `FLAGS`
// gives the ones that need any (`-D`, `--include`), and its module read
// for four figures:
//
// - bound: the module's `declare function` lines.
// - typed: the bound functions with no `CPtr` and no `OutPtr` anywhere in
//   their signature, so the checker knows what every pointer they take or
//   give points at. Untyped positions counts each parameter and result that
//   is one of those. The functions that are not typed are listed as bound
//   opaque: an annotation in the header (`ownership_returns`, `nish:count(n)`)
//   is what gives such a pointer a type.
// - at C's cost: the bound functions whose call compiles, in the no-panic
//   scope, to the call C itself would make. The survey appends one caller
//   per bound function to the module, compiles it, and reads the caller's IR:
//   a call is at C's cost when the caller references no symbol but the C
//   function, the survey's own C sources and sinks and LLVM intrinsics. A
//   caller the compiler refuses, or one that reaches a runtime helper (a
//   string copy, the object a by-value result is copied to, an arena scope),
//   is listed with what it cost. A call that
//   hands C a function always costs more: the caller counts itself in and out
//   (`$.cb.depth`, `$.cb.live`), which is how a later call is caught.
// - not bound: the module's closing list, grouped by reason. A backticked
//   name in a reason is replaced by `_` so that reasons of one shape group;
//   a backticked C type is kept, since it is the shape.
//
// A header c-import refuses is listed with its first error: that is a finding
// of the survey, not a failure of it. Exits 1 when a caller module failed in a
// way the survey could not pin on one caller, and 2 when there is no compiler
// or clang.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..")
const args = process.argv.slice(2)
const option = (name, fallback) => {
  const at = args.indexOf(name)
  return at >= 0 ? args[at + 1] : fallback
}
const nish = path.resolve(root, option("--nish", "build/nish"))
const json = args.includes("--json")
const vendoredOnly = args.includes("--vendored")
const target = "x86_64-unknown-linux-gnu"

if (!fs.existsSync(nish)) {
  console.error(`interop-survey: no compiler at ${path.relative(root, nish)}; run npm run build`)
  process.exit(2)
}
if (spawnSync("clang", ["--version"], { timeout: 30_000 }).status !== 0) {
  console.error("interop-survey: no clang, which nish c-import runs")
  process.exit(2)
}

// The order section 3 lists them in.
const SYSTEM = [
  "zlib.h",
  "png.h",
  "sqlite3.h",
  "expat.h",
  "lzma.h",
  "pcre2.h",
  "yaml.h",
  "ncurses.h",
  "openssl/sha.h",
  "openssl/evp.h",
]
// The flags a header needs beyond the ones every import gets: pcre2.h refuses
// to compile until a code unit width is chosen, and lzma.h only includes the
// headers that declare its functions.
const FLAGS = {
  "lzma.h": (file) => ["--include", path.join(path.dirname(file), "lzma")],
  "pcre2.h": () => ["-D", "PCRE2_CODE_UNIT_WIDTH=8"],
}
const VENDORED = ["runtime/sqlite/sqlite3.h", "tests/c-import/survey.h"]
const INCLUDE_DIRS = ["/usr/include", "/usr/local/include", "/usr/include/x86_64-linux-gnu"]

const findSystem = (name) => {
  for (const dir of INCLUDE_DIRS) {
    const file = path.join(dir, name)
    if (fs.existsSync(file)) {
      return file
    }
  }
  return null
}

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "nish-interop-survey-"))
const run = (argv) => spawnSync(nish, argv, { encoding: "utf8", timeout: 300_000, maxBuffer: 64 << 20 })
const firstError = (result) => {
  const text = `${result.stderr ?? ""}${result.stdout ?? ""}`
  const line = text.split("\n").find((l) => /\berror\b/.test(l)) ?? text.trim().split("\n").at(-1) ?? ""
  return result.error ? String(result.error.message) : line.trim()
}

// --- Reading a module -------------------------------------------------------

const DECLARE_FUNCTION = /^(export )?declare function (\w+)\((.*)\): (.+)$/
const DECLARE_CLASS = /^(?:export )?declare class (\w+) \{(\})?$/

// A parameter list splits at its top-level commas: `CountedBy<readonly u8[],
// "n">` holds one, and so does a callback's own list. The `>` of a `=>` closes
// nothing.
const splitParams = (text) => {
  const out = []
  let depth = 0
  let from = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === "<" || c === "(") {
      depth++
    } else if (c === ")" || (c === ">" && text[i - 1] !== "=")) {
      depth--
    } else if (c === "," && depth === 0) {
      out.push(text.slice(from, i))
      from = i + 1
    }
  }
  if (text.trim() !== "") {
    out.push(text.slice(from))
  }
  return out.map((p) => {
    const colon = p.indexOf(":")
    return { name: p.slice(0, colon).trim(), type: p.slice(colon + 1).trim() }
  })
}

const readModule = (text) => {
  const lines = text.split("\n")
  const functions = []
  const opaque = new Set()
  const classes = new Set()
  for (const line of lines) {
    const fn = DECLARE_FUNCTION.exec(line)
    if (fn) {
      functions.push({
        exported: Boolean(fn[1]),
        name: fn[2],
        params: splitParams(fn[3]),
        result: fn[4].trim(),
      })
      continue
    }
    const cls = DECLARE_CLASS.exec(line)
    if (cls) {
      classes.add(cls[1])
      if (cls[2]) {
        opaque.add(cls[1])
      }
    }
  }
  const at = text.indexOf("/* Not bound:")
  const notBound = []
  if (at >= 0) {
    for (const line of text.slice(at).split("\n").slice(1)) {
      const entry = /^ \* {3}([^:]+): (.*)$/.exec(line)
      if (entry) {
        notBound.push({ name: entry[1], reason: entry[2] })
      }
    }
  }
  return { functions, opaque, classes, notBound }
}

// C's and Nish's type words, kept when a reason backticks one: they are the
// shape the reason is about, where a backticked identifier is only the
// declaration's.
const C_TYPE =
  /^(?:(?:const |unsigned |signed )*(?:void|char|short|int|long|long long|float|double|_Bool|va_list|size_t|wchar_t|__int128)|CPtr|OutPtr|string|boolean|[iuf](?:8|16|32|64)|.*[^\w].*)$/
const groupReason = (reason) =>
  reason.replace(/`([^`]*)`/g, (whole, inner) => (C_TYPE.test(inner) ? whole : "`_`"))

const UNTYPED = /\b(?:CPtr|OutPtr)\b/
const untypedPositions = (fn) =>
  [...fn.params.map((p) => p.type), fn.result].filter((t) => UNTYPED.test(t)).length

// --- The callers ------------------------------------------------------------

const NUMBER = new Set(["i8", "i16", "i32", "i64", "u8", "u16", "u32", "u64", "f32", "f64"])
const COUNTED = /^CountedBy<(.+), "(\w+)">$/
// A struct C takes itself: the caller passes an object of the class.
const BY_VALUE = /^ByValue<(\w+)>$/
// The literal text a header marks as a `printf` or `scanf` format.
const FORMAT = /^CFormat<"\w+">/
const BUFFER = /^(?:readonly )?(?:u8|u16|u32|i32|f32)\[\]$/
// A callback parameter that takes no `null`: `(arg0: CPtr | null) => i32`. One
// that does is parenthesised, so its type starts with two.
const CALLBACK = /^(\((?!\().*\)) => (.+)$/
const defineCallback = (type, name) => {
  const [, params, result] = CALLBACK.exec(type)
  const zero = result === "boolean" ? "return false" : "return 0"
  const body = result === "void" ? "" : zero
  return `function ${name}${params}: ${result} { ${body} }`
}
const bufferType = (type) => {
  const counted = COUNTED.exec(type)
  if (counted) {
    return counted[1]
  }
  return BUFFER.test(type) ? type : null
}

// The caller writes each parameter's argument from its type: a number,
// boolean, buffer or `declare class` with fields (lent or by value) is the
// caller's own parameter, a string a literal C may read, a nullable pointer `null`, and a
// `CPtr` or opaque class a value from a C source the caller narrows, since
// neither may be a parameter of a function Nish defines. A buffer's count is
// `toU64(b.length)` of the buffer itself, the one count the compiler proves. A
// callback C may not be passed `NULL` for is a function the survey defines, one
// per callback type.
const makeCaller = (fn, opaque, classes, sources, sinks, callbacks) => {
  const counts = new Map()
  for (let i = 0; i < fn.params.length; i++) {
    const p = fn.params[i]
    const counted = COUNTED.exec(p.type)
    if (counted) {
      counts.set(counted[2], p.name)
    } else if (BUFFER.test(p.type)) {
      let j = i
      while (j < fn.params.length && BUFFER.test(fn.params[j].type)) {
        j++
      }
      if (j < fn.params.length && !counts.has(fn.params[j].name)) {
        counts.set(fn.params[j].name, p.name)
      }
      i = j - 1
    }
  }
  const ownParams = []
  const prelude = []
  const argsOut = []
  const nonNull = (type) => type.replace(/ \| null$/, "")
  const resultKind = (() => {
    const r = fn.result
    if (r === "void") {
      return "void"
    }
    if (NUMBER.has(r) || r === "boolean" || r === "string" || r === "string | null") {
      return "return"
    }
    return "sink"
  })()
  const callerResult = resultKind === "return" ? fn.result : "void"
  const RETURN_FALLBACK = { boolean: "return false", string: 'return ""', "string | null": "return null" }
  const fallback = resultKind === "return" ? (RETURN_FALLBACK[fn.result] ?? "return 0") : "return"
  const local = (prefix) => `${prefix}${prelude.length + ownParams.length + argsOut.length}`
  for (const p of fn.params) {
    const type = p.type.replace(BY_VALUE, "$1").replace(FORMAT, "string")
    if (type === "CVarArg[]") {
      // A variadic function is called with its named arguments alone.
      continue
    }
    if (counts.has(p.name)) {
      const conv =
        { u64: "toU64", u32: "toU32", u16: "toU16", u8: "toU8", i32: "toI32", i64: "toI64" }[type] ?? "toU64"
      argsOut.push(`${conv}(${counts.get(p.name)}.length)`)
    } else if (type === "string" || type === "string | null") {
      argsOut.push('"interop"')
    } else if (CALLBACK.test(type)) {
      if (!callbacks.has(type)) {
        callbacks.set(type, `interop_callback_${callbacks.size}`)
      }
      argsOut.push(callbacks.get(type))
    } else if (type.endsWith(" | null")) {
      argsOut.push("null")
    } else if (type === "CPtr" || opaque.has(type)) {
      if (!sources.has(type)) {
        sources.set(type, `interop_src_${sources.size}`)
      }
      const name = local("p")
      prelude.push(`const ${name} = ${sources.get(type)}()`, `if (${name} === null) { ${fallback} }`)
      argsOut.push(name)
    } else if (NUMBER.has(type) || type === "boolean" || bufferType(type) !== null || classes.has(type)) {
      const name = `a_${p.name}`
      ownParams.push(`${name}: ${type}`)
      argsOut.push(name)
    } else {
      return null
    }
  }
  // A buffer's count names it by its own name, so the caller's parameter is
  // renamed back in the count's argument.
  const fixed = argsOut.map((a) =>
    a.replace(/^(to\w+)\((\w+)\.length\)$/, (_, conv, b) => `${conv}(a_${b}.length)`)
  )
  const call = `${fn.name}(${fixed.join(", ")})`
  const body = [...prelude]
  if (resultKind === "void") {
    body.push(call)
  } else if (resultKind === "return") {
    body.push(`return ${call}`)
  } else {
    const sinkType = nonNull(fn.result).replace(BY_VALUE, "$1")
    if (!sinks.has(sinkType)) {
      sinks.set(sinkType, `interop_sink_${sinks.size}`)
    }
    if (fn.result.endsWith(" | null")) {
      body.push(`const r = ${call}`, `if (r !== null) { ${sinks.get(sinkType)}(r) }`)
    } else {
      body.push(`${sinks.get(sinkType)}(${call})`)
    }
  }
  return {
    name: `interop_call_${fn.name}`,
    lines: [
      `function interop_call_${fn.name}(${ownParams.join(", ")}): ${callerResult} {`,
      ...body.map((l) => `  ${l}`),
      "}",
    ],
  }
}

// The symbols a caller's body may reference and stay at C's cost: the C
// function, the survey's C sources and sinks, the address of its callback, LLVM intrinsics, and a string
// literal's constant (`@.str.N`), whose address is folded at compile time.
const allowedSymbol = (symbol, fn) =>
  symbol === fn ||
  symbol.startsWith("interop_src_") ||
  symbol.startsWith("interop_sink_") ||
  /^interop_callback_\d+\$\.cb\.entry$/.test(symbol) ||
  symbol.startsWith("llvm.") ||
  /^\.str\.\d+$/.test(symbol)

// A call that hands C a function is measured in a module of its own, outside
// the no-panic scope: Nish checks when C may call that function, so no such call
// compiles inside it, and its cost is what the check makes the caller reference.
const measureCalls = (moduleText, mod, stem) => {
  const lends = (fn) => fn.params.some((p) => CALLBACK.test(p.type))
  const results = new Map()
  const plain = mod.functions.filter((fn) => !lends(fn))
  const lending = mod.functions.filter(lends)
  const error =
    measureModule(moduleText, mod, plain, stem, [], results) ??
    measureModule(moduleText, mod, lending, `${stem}_callbacks`, ["--allow-panics"], results)
  return { error, results }
}

// Measures the calls of `functions` into `results`, and gives the error it could
// not pin on one caller, or null.
const measureModule = (moduleText, mod, functions, stem, flags, results) => {
  const sources = new Map()
  const sinks = new Map()
  const callbacks = new Map()
  let callers = []
  for (const fn of functions) {
    const caller = makeCaller(fn, mod.opaque, mod.classes, sources, sinks, callbacks)
    if (caller === null) {
      results.set(fn.name, { cost: "no caller: a parameter type the survey cannot supply" })
    } else {
      callers.push({ fn, caller })
    }
  }
  // A caller the compiler refuses is dropped with its first error and the
  // rest compiled again, until the module compiles or nothing is left.
  for (let round = 0; callers.length > 0; round++) {
    const lines = [moduleText.trimEnd(), "", "// The survey's callers."]
    for (const [type, name] of sources) {
      lines.push(`declare function ${name}(): ${type} | null`)
    }
    for (const [type, name] of sinks) {
      lines.push(`declare function ${name}(v: ${type}): void`)
    }
    for (const [type, name] of callbacks) {
      lines.push(defineCallback(type, name))
    }
    const ranges = []
    for (const { fn, caller } of callers) {
      const from = lines.length + 1
      lines.push(...caller.lines)
      ranges.push({ fn, from, to: lines.length })
    }
    const file = path.join(scratch, `${stem}.ts`)
    const ll = path.join(scratch, `${stem}.ll`)
    fs.writeFileSync(file, `${lines.join("\n")}\n`)
    const result = run([file, ...flags, "-o", ll])
    if (result.status === 0) {
      const ir = fs.readFileSync(ll, "utf8")
      for (const { fn, caller } of callers) {
        const start = ir.search(new RegExp(`^define [^\\n]*@${caller.name}\\(`, "m"))
        if (start < 0) {
          results.set(fn.name, { cost: "caller missing from the IR" })
          continue
        }
        const end = ir.indexOf("\n}\n", start)
        const body = ir.slice(start, end)
        const extra = new Set()
        for (const m of body.matchAll(/@([\w.$]+)/g)) {
          if (m[1] !== caller.name && !allowedSymbol(m[1], fn.name)) {
            extra.add(m[1])
          }
        }
        results.set(
          fn.name,
          extra.size === 0
            ? { cost: null }
            : {
                cost: `calls ${[...extra]
                  .sort()
                  .map((s) => `@${s}`)
                  .join(", ")}`,
              }
        )
      }
      break
    }
    const text = `${result.stderr}${result.stdout}`
    const blamed = new Set()
    for (const m of text.matchAll(new RegExp(`${stem}\\.ts:(\\d+):\\d+: error: (.*)`, "g"))) {
      const line = Number(m[1])
      const range = ranges.find((r) => line >= r.from && line <= r.to)
      if (range && !blamed.has(range.fn.name)) {
        blamed.add(range.fn.name)
        results.set(range.fn.name, { cost: `refused: ${m[2].replace(/`[^`]*`/, "`_`")}` })
      }
    }
    if (blamed.size === 0 || round > 50) {
      return firstError(result)
    }
    callers = callers.filter(({ fn }) => !blamed.has(fn.name))
  }
  return null
}

// --- The survey --------------------------------------------------------------

const survey = (label, file, flags) => {
  if (file === null) {
    return { header: label, status: "skipped", reason: "not installed" }
  }
  const stem = label.replace(/[^\w]/g, "_")
  const out = path.join(scratch, `${stem}.module.ts`)
  const imported = spawnSync(nish, ["c-import", file, ...flags, "--target", target, "-o", out], {
    encoding: "utf8",
    timeout: 300_000,
  })
  if (imported.status !== 0) {
    return { header: label, status: "failed", reason: firstError(imported) }
  }
  const text = fs.readFileSync(out, "utf8")
  const mod = readModule(text)
  const measured = measureCalls(text, mod, stem)
  const groups = new Map()
  for (const { name, reason } of mod.notBound) {
    const key = groupReason(reason)
    groups.set(key, [...(groups.get(key) ?? []), name])
  }
  const costs = []
  for (const fn of mod.functions) {
    const r = measured.results.get(fn.name)
    if (r && r.cost !== null) {
      costs.push({ name: fn.name, result: fn.result, cost: r.cost })
    }
  }
  const atCost = mod.functions
    .filter((fn) => measured.results.get(fn.name)?.cost === null)
    .map((fn) => fn.name)
  return {
    header: label,
    status: measured.error === null ? "ok" : "failed",
    reason: measured.error ?? undefined,
    bound: mod.functions.length,
    typed: mod.functions.filter((fn) => untypedPositions(fn) === 0).length,
    untypedPositions: mod.functions.reduce((n, fn) => n + untypedPositions(fn), 0),
    boundOpaque: mod.functions.filter((fn) => untypedPositions(fn) > 0).map((fn) => fn.name),
    atCost: atCost.length,
    atCostNames: atCost,
    costs,
    notBound: mod.notBound.length,
    notBoundGroups: [...groups]
      .map(([reason, names]) => ({ reason, names }))
      .sort((a, b) => b.names.length - a.names.length),
  }
}

const headers = [
  ...(vendoredOnly
    ? []
    : SYSTEM.map((name) => {
        const file = findSystem(name)
        return [`<${name}>`, file, file === null ? [] : (FLAGS[name]?.(file) ?? [])]
      })),
  ...VENDORED.map((name) => [name, path.join(root, name), []]),
]
const rows = headers.map(([label, file, flags]) => survey(label, file, flags))
fs.rmSync(scratch, { recursive: true, force: true })

if (json) {
  console.log(JSON.stringify({ target, headers: rows }, null, 2))
} else {
  console.log("| header | bound | typed | untyped positions | at C's cost | not bound |")
  console.log("| --- | ---: | ---: | ---: | ---: | ---: |")
  for (const r of rows) {
    if (r.status === "skipped" || r.bound === undefined) {
      console.log(`| \`${r.header}\` | ${r.status}: ${r.reason} | | | | |`)
    } else {
      console.log(
        `| \`${r.header}\` | ${r.bound} | ${r.typed} | ${r.untypedPositions} | ${r.atCost} | ${r.notBound} |`
      )
    }
  }
  for (const r of rows) {
    if (r.bound === undefined) {
      continue
    }
    console.log(`\n## ${r.header}${r.status === "ok" ? "" : ` (${r.status}: ${r.reason})`}`)
    const costGroups = new Map()
    for (const c of r.costs) {
      costGroups.set(c.cost, [...(costGroups.get(c.cost) ?? []), c.name])
    }
    console.log(`\nCalls above C's cost (${r.costs.length}):`)
    for (const [cost, names] of [...costGroups].sort((a, b) => b[1].length - a[1].length)) {
      console.log(
        `- ${names.length} ${cost}: ${names.slice(0, 4).join(", ")}${names.length > 4 ? ", ..." : ""}`
      )
    }
    console.log(`\nBound opaque: needs annotation (${r.boundOpaque.length}):`)
    if (r.boundOpaque.length > 0) {
      console.log(`- ${r.boundOpaque.join(", ")}`)
    }
    console.log(`\nNot bound (${r.notBound}):`)
    for (const g of r.notBoundGroups) {
      console.log(
        `- ${g.names.length} ${g.reason}: ${g.names.slice(0, 4).join(", ")}${g.names.length > 4 ? ", ..." : ""}`
      )
    }
  }
}
process.exit(rows.some((r) => r.status === "failed" && r.bound !== undefined) ? 1 : 0)
