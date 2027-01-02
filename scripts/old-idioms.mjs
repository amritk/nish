#!/usr/bin/env node
// The old spellings WP95 replaces, counted per rule and per file against a
// baseline that --update only lowers (.claude/plans/wp95-adopt-new-features.plan.md).
// A hand-added baseline line is not refused here: review reads the file's diff.
// Each rule counts the sites one stage rewrites; that stage takes its rule's
// rows out of scripts/old-idioms.txt, and S9 empties the file.
//
//   node scripts/old-idioms.mjs             check the tree against the baseline (npm run lint)
//   node scripts/old-idioms.mjs --update    rewrite the baseline to the counts, refusing a rise
//   node scripts/old-idioms.mjs --print     print the counts in the baseline's format
//   --print --sites RULE                    print each of RULE's sites as file:line, a kept one marked
//   node scripts/old-idioms.mjs --self-test scan a planted site of each rule and its near misses
//   --root D        check the copy at D, its files found by walking D rather than git
//   --baseline F    read (and with --update write) F instead of scripts/old-idioms.txt
//
// The rules, each over `//` and `/* */` comments and string contents blanked first:
//
//   nullish            `a === null ? d : a`, `a !== null ? a : d`, the same with
//                      `undefined`, and the guarded reads `a === null ? null : a.f`
//                      and `a !== null ? a.f : null` (S2: `??` and `?.`); not a test
//                      after `&&` or `||`, a read whose last link is an element, nor
//                      `a !== undefined ? a : null`, which Nish's `??` refuses
//   index-loop         `for (let i = 0; i < xs.length; i++)` whose body uses `i` only
//                      as `xs[i]` and never assigns `xs[i]` (S3: for-of)
//   kind-consts        a `const` integer of a family docs/wp95-adoption.md lists
//                      between its kind-consts markers, one site a member (S4: enum).
//                      S4's classification fills the list; no family is guessed here.
//   consecutive-loads  a run of two or more consecutive `const x = o.f` lines over one
//                      `o`, or `const x = o[0]`, `const y = o[1]` ... (S5: destructuring)
//   stem-prefix        a top-level function in std/ that is not exported and whose name
//                      starts with its file's stem, a leading part of it or its directory's
//                      name (`deflateHash` in std/compress/deflate.ts, `jsonGet` in
//                      std/json-value.ts); std/ only, as S6
//                      renames only std/ (S6: module-scoped private names)
//   loop-push          a loop whose whole body is one `push`, one `if` holding one
//                      `push`, or one `if` that returns `true` or the index
//                      (S7: map, filter, some, findIndex)
//   hand-builtin       a top-level function a builtin since 0.55 replaces: one over a `u64`
//                      that calls `Math.clz32` on both halves (`Math.clz64`, `Math.ctz64`),
//                      or a module's own `(out: u8[], at: i32, n: i32 | i64): i32` that
//                      writes `% 10` digits in a loop (`putDecimalI32`, `putDecimalI64` in
//                      std/bytes.ts); not in bench/, whose sides may be the hand copy on purpose
//                      (S10: builtins replace hand-rolled helpers)
//
// A site whose rewrite raised a figure stays as it is, in a row of
// docs/wp95-adoption.md between its kept-sites markers:
// `rule | file | function | sites | figure that rose`. Those sites are not
// counted. A row whose figure holds no digit, a row naming no site, and a
// function that holds more or fewer sites than its row says each fail, so a
// rewritten site takes its row with it and a new site cannot shelter under an
// old row.
//
// A rule finds its shape only: a site split another way is not counted, so a
// zero is not a proof that a file spells the idiom nowhere.
//
// A count above its baseline line fails (a new site); so does one below it
// (a site rewritten without lowering the baseline: run --update), and so does
// a count with no line, which is how a removed line fails.
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const usage = "flags: --update, --print [--sites RULE], --self-test, --root D, --baseline F"
const fail = (message) => {
  console.error(`old-idioms: ${message}; ${usage}`)
  process.exit(2)
}
const opts = {
  update: false,
  print: false,
  selfTest: false,
  root: undefined,
  baseline: undefined,
  sites: undefined,
}
const args = process.argv.slice(2)
for (let i = 0; i < args.length; i++) {
  const a = args[i]
  if (a === "--update" || a === "--print" || a === "--self-test") {
    opts[a === "--self-test" ? "selfTest" : a.slice(2)] = true
  } else if (a === "--root" || a === "--baseline" || a === "--sites") {
    const value = args[i + 1]
    if (value === undefined || value.startsWith("--")) {
      fail(`${a} needs a value`)
    }
    opts[a.slice(2)] = value
    i++
  } else {
    fail(`unknown argument ${a}`)
  }
}
if ([opts.update, opts.print, opts.selfTest].filter(Boolean).length > 1) {
  fail("--update, --print and --self-test exclude each other")
}
const root = path.resolve(opts.root ?? path.join(import.meta.dirname, ".."))
if (!fs.existsSync(path.join(root, "std")) || !fs.statSync(path.join(root, "std")).isDirectory()) {
  fail(`${root} has no std/ directory`)
}
const baselineFile = path.resolve(opts.baseline ?? path.join(root, "scripts", "old-idioms.txt"))
const familiesFile = path.join(root, "docs", "wp95-adoption.md")
const scanned = ["src", "std", "examples", "bench"]
const RULES = [
  "nullish",
  "index-loop",
  "kind-consts",
  "consecutive-loads",
  "stem-prefix",
  "loop-push",
  "hand-builtin",
]

/**
 * `source` with comments and the contents of string and template literals
 * replaced by spaces, quotes and line breaks kept, so offsets and line numbers
 * hold and no brace or `?` inside a string is read as code. A `/` starts a
 * regular expression literal where an operand is expected, as JavaScript reads it.
 */
const blank = (source) => {
  const out = source.split("")
  const space = (from, to) => {
    for (let k = from; k < to; k++) {
      if (out[k] !== "\n") {
        out[k] = " "
      }
    }
  }
  let i = 0
  let prev = "" // the last code character that is not a space, to tell a regex from a division
  while (i < source.length) {
    const c = source[i]
    const n = source[i + 1]
    if (c === "/" && n === "/") {
      const end = source.indexOf("\n", i)
      const to = end < 0 ? source.length : end
      space(i, to)
      i = to
    } else if (c === "/" && n === "*") {
      const end = source.indexOf("*/", i + 2)
      const to = end < 0 ? source.length : end + 2
      space(i, to)
      i = to
    } else if (
      c === '"' ||
      c === "'" ||
      c === "`" ||
      (c === "/" && /^$|[(,=:[!&|?{};+\-*%<>~^]$/.test(prev))
    ) {
      let j = i + 1
      let inClass = false
      while (j < source.length && source[j] !== "\n") {
        if (source[j] === "\\") {
          j += 2
          continue
        }
        if (c === "/" && source[j] === "[") {
          inClass = true
        } else if (c === "/" && source[j] === "]") {
          inClass = false
        } else if (source[j] === c && !(c === "/" && inClass)) {
          break
        }
        j++
      }
      // A template literal may span lines; it is read to its closing backtick.
      if (c === "`" && source[j] === "\n") {
        const end = source.indexOf("`", j)
        j = end < 0 ? source.length : end
      }
      space(i + 1, j)
      prev = c
      i = j + 1
    } else {
      if (!/\s/.test(c)) {
        prev = /\w/.test(c) && /^(return|typeof|case|of|in)$/.test(wordEndingAt(source, i)) ? "(" : c
      }
      i++
    }
  }
  return out.join("")
}

/** The identifier that ends at `i` in `s`, or "". */
const wordEndingAt = (s, i) => {
  let k = i
  while (k >= 0 && /[\w$]/.test(s[k])) {
    k--
  }
  return /[\w$]/.test(s[i + 1] ?? "") ? "" : s.slice(k + 1, i + 1)
}

/** The index of the bracket that closes the one at `open` in `src`, or -1. */
const closing = (src, open) => {
  const pairs = { "(": ")", "[": "]", "{": "}" }
  const stack = []
  for (let i = open; i < src.length; i++) {
    const c = src[i]
    if (c in pairs) {
      stack.push(pairs[c])
    } else if (c === ")" || c === "]" || c === "}") {
      if (stack.pop() !== c) {
        return -1
      }
      if (stack.length === 0) {
        return i
      }
    }
  }
  return -1
}

/** The 1-based line of offset `at` in `src`. */
const lineOf = (src, at) => src.slice(0, at).split("\n").length

/** The operand of a ternary branch that starts at `from`: up to the first `:`, `,`, `;` or closing bracket at its own depth. */
const branch = (src, from, stopAtColon) => {
  let depth = 0
  for (let i = from; i < src.length; i++) {
    const c = src[i]
    if (c === "(" || c === "[" || c === "{") {
      depth++
    } else if (c === ")" || c === "]" || c === "}") {
      if (depth === 0) {
        return { text: src.slice(from, i).trim(), end: i }
      }
      depth--
    } else if (depth === 0 && (c === "," || c === ";" || c === "?" || (stopAtColon && c === ":"))) {
      return { text: src.slice(from, i).trim(), end: i }
    } else if (depth === 0 && c === "\n" && !stopAtColon && !continues(src, from, i)) {
      // With no semicolons, a line break ends the statement unless an operator carries it on.
      return { text: src.slice(from, i).trim(), end: i }
    }
  }
  return { text: src.slice(from).trim(), end: src.length }
}

/** Whether the line break at `at` carries the expression begun at `from` on: an operator ends the line or starts the next. */
const continues = (src, from, at) => {
  const before = src.slice(from, at).trimEnd()
  const after = src.slice(at).trimStart()
  return (
    before === "" ||
    /[-+*/%&|^<>=!?:,.(]$/.test(before) ||
    /^(?:[-+*/%&|^<>=?:.]|instanceof\b|as\b)/.test(after)
  )
}

/** An operand the nullish rule compares: a name, or a chain of field reads and calls of no argument. */
const OPERAND = String.raw`[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*|\(\))*`

/** The nullish sites in a blanked source: each `{ line }`. */
const nullishSites = (src) => {
  const found = []
  const re = new RegExp(String.raw`(?<![\w$.])(${OPERAND})\s*(===|!==)\s*(null|undefined)\s*\?`, "g")
  for (const m of src.matchAll(re)) {
    const [whole, a, op, nil] = m
    // An operand after `&&` or `||` is one conjunct of the test, not the whole of it:
    // `p && x !== null ? x : d` picks `x` on more than its null test. A lookbehind in `re`
    // would rescan each blanked comment once per character of it.
    let before = m.index
    while (before > 0 && /\s/.test(src[before - 1])) {
      before -= 1
    }
    if (["&&", "||"].includes(src.slice(Math.max(0, before - 2), before))) {
      continue
    }
    const yes = branch(src, m.index + whole.length, true)
    if (src[yes.end] !== ":") {
      continue
    }
    const no = branch(src, yes.end + 1, false)
    const [onNull, onValue] = op === "===" ? [yes.text, no.text] : [no.text, yes.text]
    // Nish refuses `??` defaulting an element read (past the end JavaScript answers the
    // default where Nish panics), so a guarded read whose last link, outside a call's
    // arguments, is an element has no `?.` spelling. A mid-chain element does:
    // `a?.xs[0].name ?? null` compiles.
    let links = onValue
    while (/\([^()]*\)/.test(links)) {
      links = links.replace(/\([^()]*\)/g, "")
    }
    const read = onValue.startsWith(`${a}.`) && !links.trimEnd().endsWith("]")
    // `a !== undefined ? a : null` turns a `Map.get` miss into `null`: Nish's `??` keeps
    // the operand's type, so `a ?? null` is refused and the ternary has no new spelling.
    const toNull = nil === "undefined" && onNull === "null"
    if ((onValue === a && !toNull) || ((onNull === "null" || onNull === nil) && read)) {
      found.push({ line: lineOf(src, m.index) })
    }
  }
  return found
}

/** The body of the statement that starts at `from` (after a loop's or an `if`'s head): its text between braces, or the single statement. */
const bodyAt = (src, from) => {
  let i = from
  while (/\s/.test(src[i] ?? "")) {
    i++
  }
  if (src[i] === "{") {
    const end = closing(src, i)
    return end < 0 ? undefined : { text: src.slice(i + 1, end), from: i + 1, end: end + 1 }
  }
  const stmt = branch(src, i, false)
  return { text: src.slice(i, stmt.end), from: i, end: stmt.end }
}

/** Each loop in a blanked source: `{ at, head, body, from }`, `head` the text in its parentheses and `from` where `body` starts. */
const loops = (src) => {
  const found = []
  for (const m of src.matchAll(/(?<![\w$.])for\s*\(/g)) {
    const open = m.index + m[0].length - 1
    const close = closing(src, open)
    if (close < 0) {
      continue
    }
    const body = bodyAt(src, close + 1)
    if (body !== undefined) {
      found.push({ at: m.index, head: src.slice(open + 1, close), body: body.text, from: body.from })
    }
  }
  return found
}

/** A for head that walks `xs` from 0 to its length by one: `let i = 0; i < xs.length; i++`, the bound maybe `toI32(xs.length)`. */
const INDEX_HEAD =
  /^\s*let\s+(\w+)(?:\s*:\s*\w+)?\s*=\s*0\s*;\s*\1\s*<\s*(?:toI32\(\s*([\w$.]+)\.length\s*\)|([\w$.]+)\.length)\s*;\s*(?:\1\s*\+\+|\+\+\s*\1|\1\s*\+=\s*1)\s*$/

/**
 * The code inside each `${...}` of `text`, a stretch of unblanked source: the
 * blanking spaces a template literal whole, interpolations and all.
 */
const interpolations = (text) => {
  const out = []
  for (const m of text.matchAll(/\$\{/g)) {
    let depth = 1
    let k = m.index + 2
    while (k < text.length && depth > 0) {
      if (text[k] === "{") {
        depth++
      } else if (text[k] === "}") {
        depth--
      }
      k++
    }
    out.push(text.slice(m.index + 2, k - 1))
  }
  return out.join("\n")
}

/** The index-loop sites in a blanked source; `source` is the same text unblanked. */
const indexLoopSites = (src, source) => {
  const found = []
  for (const loop of loops(src)) {
    const h = loop.head.match(INDEX_HEAD)
    if (h === null) {
      continue
    }
    const i = h[1]
    const xs = h[2] ?? h[3]
    const esc = xs.replace(/[.$]/g, "\\$&")
    const element = new RegExp(String.raw`(?<![\w$.])${esc}\[\s*${i}\s*\]`, "g")
    const rest = loop.body.replace(element, "\uE000")
    // U+E000, a private-use character no source text holds, marks each `xs[i]`.
    const written =
      /\uE000\s*(?:[-+*/%&|^]|<<|>>>?|\*\*)?=(?!=)|(?:\+\+|--)\s*\uE000|\uE000\s*(?:\+\+|--)/.test(rest)
    const index = new RegExp(String.raw`(?<![\w$.])${i}(?![\w$])`)
    // An index read in a template literal (`${i}`) is a use the blanking hides;
    // an element read there (`${xs[i]}`) is not, so it is marked like `rest`'s.
    const inTemplates = interpolations(source.slice(loop.from, loop.from + loop.body.length)).replace(
      element,
      "\uE000"
    )
    const used = index.test(rest) || index.test(inTemplates)
    const read = rest !== loop.body || inTemplates.includes("\uE000")
    if (read && !written && !used) {
      found.push({ line: lineOf(src, loop.at) })
    }
  }
  return found
}

/** The loop-push sites in a blanked source. */
const loopPushSites = (src) => {
  const found = []
  /** Whether `body` is one `xs.push(...)` call and nothing else. */
  const isPush = (body) => {
    const m = body.match(/^\s*[\w$.]+\.push\(/)
    if (m === null) {
      return false
    }
    const close = closing(body, m[0].length - 1)
    return close >= 0 && /^\s*;?\s*$/.test(body.slice(close + 1))
  }
  const search = /^\s*return\s+([\w$]+)\s*;?\s*$/
  for (const loop of loops(src)) {
    // Only a walk over one array has a map, filter, some or findIndex to become:
    // a for-of, or a for from 0 to `xs.length` by one. A count loop stays.
    const overArray = /^\s*const\s+[\w$]+\s+of\s/.test(loop.head) || INDEX_HEAD.test(loop.head)
    if (!overArray) {
      continue
    }
    const index = loop.head.match(/^\s*let\s+(\w+)/)?.[1]
    let body = loop.body
    const cond = body.match(/^\s*if\s*\(/)
    let guarded = false
    if (cond !== null) {
      const open = body.indexOf("(", cond.index)
      const close = closing(body, open)
      const inner = close < 0 ? undefined : bodyAt(body, close + 1)
      if (inner === undefined || body.slice(inner.end).trim() !== "") {
        continue
      }
      body = inner.text
      guarded = true
    }
    const ret = body.match(search)?.[1]
    if (isPush(body) || (guarded && ret !== undefined && (ret === "true" || ret === index))) {
      found.push({ line: lineOf(src, loop.at) })
    }
  }
  return found
}

/** The consecutive-loads runs in a blanked source, each `{ line }` of its first load. */
const consecutiveLoadSites = (src) => {
  const found = []
  const load =
    /^\s*const\s+([\w$]+)\s*(?::\s*[\w$<>[\] |]+)?=\s*([A-Za-z_$][\w$]*(?:\.[\w$]+)*)(?:\.([\w$]+)|\[\s*(\d+)\s*\])\s*;?\s*$/
  const lines = src.split("\n")
  let run = [] // { base, index, name }
  const close = (end) => {
    if (run.length >= 2) {
      found.push({ line: end - run.length + 1 })
    }
    run = []
  }
  lines.forEach((text, k) => {
    const m = text.match(load)
    const base = m?.[2]
    const index = m?.[4] === undefined ? undefined : Number(m[4])
    const last = run.at(-1)
    const fits =
      m !== null &&
      !run.some((r) => r.name === base.split(".")[0]) &&
      (last === undefined
        ? index === undefined || index === 0
        : last.base === base && (index === undefined ? last.index === undefined : last.index === index - 1))
    if (!fits) {
      close(k)
      if (m !== null && (index === undefined || index === 0) && m[1] !== base.split(".")[0]) {
        run = [{ base, index, name: m[1] }]
      }
      return
    }
    run.push({ base, index, name: m[1] })
  })
  close(lines.length)
  return found
}

/** `json-value` as `jsonValue`. */
const camel = (stem) => stem.replace(/[-_.]+(\w)/g, (_, c) => c.toUpperCase())

/** The stem-prefix sites in a blanked source of std/ file `file`. */
const stemPrefixSites = (src, file) => {
  const stems = new Set()
  const dir = path.posix.dirname(file)
  if (dir !== "std") {
    stems.add(camel(path.posix.basename(dir)))
  }
  const parts = path.posix.basename(file, ".ts").split(/[-_.]/)
  for (let k = 1; k <= parts.length; k++) {
    stems.add(camel(parts.slice(0, k).join("-")))
  }
  const found = []
  const decl = /^(?:function\s+([\w$]+)|const\s+([\w$]+)\s*(?::[^=]+)?=\s*(?:async\s*)?(?:<[^>]*>\s*)?\()/gm
  for (const m of src.matchAll(decl)) {
    const name = m[1] ?? m[2]
    if ([...stems].some((s) => s !== "" && name.startsWith(s) && /[A-Z0-9_]/.test(name[s.length] ?? ""))) {
      found.push({ line: lineOf(src, m.index) })
    }
  }
  return found
}

/**
 * The kind-consts families docs/wp95-adoption.md lists: `file prefix` or `file NAME`
 * lines between its markers. Any other line there but a fence is a problem, never
 * skipped, or a typo would stop counting its family.
 */
const readFamilies = (text) => {
  const families = []
  const problems = []
  const begin = text.indexOf("<!-- kind-consts:begin -->")
  const end = text.indexOf("<!-- kind-consts:end -->")
  if (begin < 0 && end < 0) {
    return { families, problems }
  }
  if (begin < 0 || end < begin) {
    return { families, problems: ["the kind-consts markers are not a begin and then an end"] }
  }
  const first = lineOf(text, begin)
  text
    .slice(begin, end)
    .split("\n")
    .slice(1)
    .forEach((line, k) => {
      if (line.trim() === "" || line.startsWith("```")) {
        return
      }
      const m = line.match(/^([\w./-]+\.ts) ([A-Za-z_$][\w$]*)$/)
      if (m === null) {
        problems.push(`:${first + 1 + k}: not \`file prefix\`: ${line}`)
        return
      }
      families.push({ file: m[1], prefix: m[2] })
    })
  return { families, problems }
}

/**
 * The kept sites docs/wp95-adoption.md lists: a table between its kept-sites
 * markers. `rows` maps `rule file function` to its count and line; a line that
 * is not a row is a problem, never skipped, or a typo would drop its row.
 */
const readKept = (text) => {
  const rows = new Map()
  const problems = []
  const begin = text.indexOf("<!-- kept-sites:begin -->")
  const end = text.indexOf("<!-- kept-sites:end -->")
  if (begin < 0 && end < 0) {
    return { rows, problems }
  }
  if (begin < 0 || end < begin) {
    return { rows, problems: ["the kept-sites markers are not a begin and then an end"] }
  }
  const first = lineOf(text, begin)
  text
    .slice(begin, end)
    .split("\n")
    .slice(1)
    .forEach((line, k) => {
      const at = first + 1 + k
      if (line.trim() === "" || /^\| (?:Rule|---) \|/.test(line)) {
        return
      }
      const cells = line
        .split("|")
        .slice(1, -1)
        .map((c) => c.trim().replace(/^`([^`]*)`$/, "$1"))
      const [rule, file, fn, sites, figure] = cells
      if (cells.length !== 5 || !RULES.includes(rule) || !/^[1-9]\d*$/.test(sites)) {
        problems.push(`:${at}: not \`rule | file | function | sites | figure\`: ${line}`)
        return
      }
      const key = `${rule} ${file} ${fn}`
      if (!/\d/.test(figure)) {
        problems.push(
          `:${at}: ${key}: no figure: a kept site states what rose, or the number of what settles it`
        )
      }
      if (rows.has(key)) {
        problems.push(`:${at}: a second row for ${key}`)
      }
      rows.set(key, { sites: Number(sites), line: at })
    })
  return { rows, problems }
}

/**
 * The name of the declaration `line` of a blanked source sits in: a top-level
 * one's own name, or `Class.member`. It reads indentation, which biome fixes
 * at two spaces, so a function nested in another answers with the outer one.
 */
const enclosing = (lines, line) => {
  let member = ""
  for (let k = line - 1; k >= 0; k--) {
    if (member === "") {
      const m = lines[k].match(
        /^ {2}(?:(?:public|private|protected|static|readonly|override)\s+)*(#?[A-Za-z_$][\w$]*)\s*(?:<[^>]*>)?\(/
      )
      if (m !== null && !/^(?:if|for|while|switch|return)$/.test(m[1])) {
        member = m[1]
      }
    }
    const top = lines[k].match(
      /^(?:export\s+)?(?:abstract\s+)?(const|let|class|function)\s+([A-Za-z_$][\w$]*)/
    )
    if (top !== null) {
      return top[1] === "class" && member !== "" ? `${top[2]}.${member}` : top[2]
    }
  }
  return ""
}

/**
 * One file's sites of one rule less its kept rows: the lines still counted, the
 * lines kept, and each row the source disagrees with. `used` collects the keys met.
 */
const withoutKept = (rule, file, src, sites, kept, used) => {
  const lines = src.split("\n")
  const byFn = new Map()
  for (const { line } of sites) {
    const fn = enclosing(lines, line)
    byFn.set(fn, [...(byFn.get(fn) ?? []), line])
  }
  const out = { counted: [], kept: [], problems: [] }
  for (const [fn, at] of byFn) {
    const key = `${rule} ${file} ${fn}`
    const row = kept.get(key)
    if (row === undefined) {
      out.counted.push(...at)
      continue
    }
    used.add(key)
    out.kept.push(...at)
    if (at.length !== row.sites) {
      out.problems.push(
        `:${row.line}: ${key}: ${at.length} sites (lines ${at.join(", ")}), and its row keeps ${row.sites}`
      )
    }
  }
  out.counted.sort((a, b) => a - b)
  return out
}

/** A problem for each kept row no site was found for. */
const unusedKept = (kept, used) =>
  [...kept.entries()]
    .filter(([key]) => !used.has(key))
    .map(([key, row]) => `:${row.line}: ${key} names no site: take the row out`)

/**
 * The kind-consts sites in a blanked source: each member of a family listed for
 * `file`. A listed name that ends in `_` is a prefix; any other is one whole
 * constant, for a family that shares its prefix with constants the file keeps.
 */
const kindConstSites = (src, file, families) => {
  const found = []
  for (const { prefix } of families.filter((f) => f.file === file)) {
    const tail = prefix.endsWith("_") ? String.raw`[\w$]*` : ""
    const re = new RegExp(
      String.raw`^(?:export\s+)?const\s+${prefix}${tail}\s*(?::\s*\w+\s*)?=\s*-?\d+\s*$`,
      "gm"
    )
    for (const m of src.matchAll(re)) {
      found.push({ line: lineOf(src, m.index) })
    }
  }
  return found
}

/** The hand-builtin sites in a blanked source: each top-level function a 0.55 or 0.61 builtin replaces. */
const handBuiltinSites = (src) => {
  const found = []
  const decl = /^(?:export\s+)?(?:function\s+[\w$]+\s*|const\s+[\w$]+\s*(?::[^=]+)?=\s*)\(/gm
  for (const m of src.matchAll(decl)) {
    const open = m.index + m[0].length - 1
    const close = closing(src, open)
    const brace = close < 0 ? -1 : src.indexOf("{", close)
    const end = brace < 0 ? -1 : closing(src, brace)
    if (end < 0) {
      continue
    }
    const params = src.slice(open + 1, close)
    const ret = src.slice(close + 1, brace)
    const body = src.slice(brace, end)
    const bitCount = /:\s*u64\s*$/.test(params) && (body.match(/Math\.clz32\(/g) ?? []).length >= 2
    const decimal =
      !m[0].startsWith("export") &&
      /^\s*[\w$]+\s*:\s*u8\[\]\s*,\s*[\w$]+\s*:\s*i32\s*,\s*[\w$]+\s*:\s*i(?:32|64)\s*$/.test(params) &&
      /^\s*:\s*i32\s*=>\s*$/.test(ret) &&
      /%\s*(?:10|toI64\(10\))(?!\d)/.test(body) &&
      /\b48\b/.test(body) &&
      /(?<![\w$.])(?:for|while)\s*\(/.test(body)
    if (bitCount || decimal) {
      found.push({ line: lineOf(src, m.index) })
    }
  }
  return found
}

/** Each rule's sites in one file, `src` its source blanked: `{ rule: [{ line }] }`. */
const scan = (source, src, file, families) => {
  return {
    nullish: nullishSites(src),
    "index-loop": indexLoopSites(src, source),
    "kind-consts": kindConstSites(src, file, families),
    "consecutive-loads": consecutiveLoadSites(src),
    "stem-prefix": file.startsWith("std/") ? stemPrefixSites(src, file) : [],
    "loop-push": loopPushSites(src),
    // A bench side may be the hand-rolled copy on purpose (bench/wp68-decimal.ts times them).
    "hand-builtin": file.startsWith("bench/") ? [] : handBuiltinSites(src),
  }
}

// The scan itself, on every run: each rule finds its planted site, once, at
// its line, and none of the near misses beside it.
const plantedFile = "std/compress/deflate.ts"
const planted = [
  /* 1 */ "const a = x === null ? d : x",
  /* 2 */ "const b = y.z !== undefined ? y.z : 0",
  /* 3 */ "const c = p === null ? null : p.next",
  /* 4 */ "const n1 = x === null ? d : other // differs: not nullish",
  /* 5 */ 'const n2 = "x === null ? d : x"',
  /* 6 */ "for (let i = 0; i < xs.length; i++) { total += xs[i] }",
  /* 7 */ "for (let i = 0; i < xs.length; i++) { xs[i] = 0 }",
  /* 8 */ "for (let i = 0; i < xs.length; i++) { f(i, xs[i]) }",
  /* 9 */ "const KIND_A = 0",
  /* 10 */ "const KIND_B = 1",
  /* 11 */ "const OTHER_A = 2",
  /* 12 */ "const left = node.left",
  /* 13 */ "const right = node.right",
  /* 14 */ "const lone = node.lone",
  /* 15 */ "",
  /* 16 */ "const first = parts[0]",
  /* 17 */ "const second = parts[1]",
  /* 18 */ "const skip = parts[3]",
  /* 19 */ "const deflateHelper = (x: i32): i32 => x",
  /* 20 */ "export const deflatePublic = (x: i32): i32 => x",
  /* 21 */ "const deflation = (x: i32): i32 => x",
  /* 22 */ "for (const x of xs) { out.push(x * 2) }",
  /* 23 */ "for (let i = 0; i < xs.length; i++) { if (xs[i] === k) { return i } }",
  /* 24 */ "for (const x of xs) { out.push(x); count++ }",
  /* 25 */ "for (const x of xs) { if (x > 0) { return x } }",
  /* 26 */ "for (let i = 0; i < n; i++) { out.push(i) }",
  /* 27 */ "const lz = (v: u64): i32 => { const h: u32 = toU32(v >> toU64(32)); return h !== 0 ? Math.clz32(h) : Math.clz32(toU32(v)) + 32 }",
  /* 28 */ "const lz32 = (v: u32): i32 => { return Math.clz32(v) + Math.clz32(v) }",
  /* 29 */ "const put = (out: u8[], at: i32, n: i32): i32 => { for (;;) { out[at] = toU8(48 + (n % 10)) } }",
  /* 30 */ "export const putPublic = (out: u8[], at: i32, n: i32): i32 => { for (;;) { out[at] = toU8(48 + (n % 10)) } }",
  /* 31 */ "const putHex = (out: u8[], at: i32, n: i32): i32 => { for (;;) { out[at] = toU8(48 + (n % 16)) } }",
  /* 32 */ "const putOne = (out: u8[], at: i32, n: i32): i32 => { out[at] = toU8(48 + (n % 10)); return at + 1 }",
  /* 33 */ "const n3 = (p || q) && x !== null ? x : d // a conjunct: not nullish",
  /* 34 */ "const n4 = p === null ? null : p.xs[0] // an element read: no `?.` spelling",
  /* 35 */ "const n5 = p === null ? null : p.at(xs[0]) // an element read in an argument",
  /* 36 */ "const n6 = m !== undefined ? m : null // undefined to null: no `??` spelling",
  /* 37 */ "const n7 = p === null ? null : p.xs[0].name // a mid-chain element: `p?.xs[0].name ?? null`",
  /* 38 */ "const n8 = p || x !== null ? x : d // a disjunct: not nullish",
  /* 39 */ "for (let i = 0; i < xs.length; i++) { f(`${i}`, xs[i]) } // the index in a template: kept",
  /* 40 */ "for (let i = 0; i < xs.length; i++) { f(`${xs[i]}`) } // only the element in a template: counted",
  /* 41 */ "const OTHER_A_KEPT = 3 // not the listed OTHER_A: not counted",
  /* 42 */ "const HALF: f64 = 0.5 // a decimal point, not a field of `0`: not counted",
  /* 43 */ "const TENTH: f64 = 0.1",
].join("\n")
const plantedWant = {
  nullish: [1, 2, 3, 35, 37],
  "index-loop": [6, 40],
  "kind-consts": [9, 10, 11],
  "consecutive-loads": [12, 16],
  "stem-prefix": [19],
  "loop-push": [22, 23],
  "hand-builtin": [27, 29],
}
const plantedGot = scan(planted, blank(planted), plantedFile, [
  { file: plantedFile, prefix: "KIND_" },
  { file: plantedFile, prefix: "OTHER_A" },
])
const selfTestProblems = RULES.flatMap((rule) => {
  const got = plantedGot[rule].map((s) => s.line).join(",")
  const want = plantedWant[rule].join(",")
  return got === want ? [] : [`${rule} found lines ${got || "none"}, not ${want}`]
})
// The kind-consts list, on every run: a line that names no family is reported.
const plantedFamilies = readFamilies(
  [
    "<!-- kind-consts:begin -->",
    "```text",
    "src/a.ts KIND_",
    "src/a KIND_",
    "```",
    "<!-- kind-consts:end -->",
  ].join("\n")
)
const familiesGot = `${plantedFamilies.families.map((f) => f.prefix)}; ${plantedFamilies.problems}`
if (familiesGot !== "KIND_; :4: not `file prefix`: src/a KIND_") {
  selfTestProblems.push(`the kind-consts list read as ${familiesGot}`)
}
// The kept-sites list, on every run: a good row takes its function's sites out
// of the count, and each way a row can be wrong is reported.
const plantedKept = [
  "class Table {",
  "  constructor(xs: i32[]) {",
  "    for (let i = 0; i < xs.length; i++) { total += xs[i] }",
  "  }",
  "  size(xs: i32[]): i32 {",
  "    for (let i = 0; i < xs.length; i++) { total += xs[i] }",
  "  }",
  "}",
  "export const sum = (xs: i32[]): i32 => {",
  "  for (let i = 0; i < xs.length; i++) { total += xs[i] }",
  "  for (let i = 0; i < xs.length; i++) { total -= xs[i] }",
  "}",
].join("\n")
const keptCase = (name, rows, counted, problem) => {
  const { rows: kept, problems } = readKept(
    ["<!-- kept-sites:begin -->", ...rows, "<!-- kept-sites:end -->"].join("\n")
  )
  const used = new Set()
  const src = blank(plantedKept)
  const got = withoutKept("index-loop", plantedFile, src, indexLoopSites(src, plantedKept), kept, used)
  const all = [...problems, ...got.problems, ...unusedKept(kept, used)]
  const right =
    got.counted.join(",") === counted && (problem === "" ? all.length === 0 : all.join().includes(problem))
  return right
    ? []
    : [
        `kept-sites, ${name}: counted lines ${got.counted.join(",") || "none"}, problems ${all.join("; ") || "none"}`,
      ]
}
const keptRow = (fn, sites, figure) =>
  `| \`index-loop\` | \`${plantedFile}\` | \`${fn}\` | ${sites} | ${figure} |`
selfTestProblems.push(
  ...keptCase("no row", [], "3,6,10,11", ""),
  ...keptCase(
    "a member and a function",
    [keptRow("Table.size", 1, "+16 bytes"), keptRow("sum", 2, "+8 bytes")],
    "3",
    ""
  ),
  ...keptCase("no figure", [keptRow("sum", 2, "")], "3,6", "no figure"),
  ...keptCase("no such site", [keptRow("mean", 1, "+8 bytes")], "3,6,10,11", "names no site"),
  ...keptCase("a site above its row", [keptRow("sum", 1, "+8 bytes")], "3,6", "its row keeps 1"),
  ...keptCase("a site below its row", [keptRow("sum", 3, "+8 bytes")], "3,6", "its row keeps 3"),
  ...keptCase(
    "a repeated row",
    [keptRow("sum", 2, "+8 bytes"), keptRow("sum", 2, "+8 bytes")],
    "3,6",
    "a second row"
  ),
  ...keptCase("a line that is no row", ["index-loop std/x.ts f 1"], "3,6,10,11", "not `rule")
)
if (selfTestProblems.length > 0) {
  console.error(`old-idioms: the scan's self-test failed:\n  ${selfTestProblems.join("\n  ")}`)
  process.exit(1)
}
if (opts.selfTest) {
  console.log(
    `old-idioms: self-test found each rule's planted sites: ${RULES.map((r) => `${r} ${plantedWant[r].length}`).join(", ")}`
  )
  process.exit(0)
}

/** The `.ts` files under `dir` of `root`, as `/`-separated paths from `root`. */
const walk = (dir) => {
  const at = path.join(root, dir)
  if (!fs.existsSync(at)) {
    return []
  }
  return fs.readdirSync(at, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) {
      return walk(`${dir}/${e.name}`)
    }
    return e.name.endsWith(".ts") ? [`${dir}/${e.name}`] : []
  })
}
// The live tree lists what git tracks plus new files it does not ignore; a --root copy need
// not be a repository, so it is walked. A tracked file deleted on disk has no sites.
const files = (
  opts.root === undefined
    ? execFileSync(
        "git",
        ["ls-files", "--cached", "--others", "--exclude-standard", "--", ...scanned.map((d) => `${d}/*.ts`)],
        {
          cwd: root,
          encoding: "utf8",
        }
      ).split("\n")
    : scanned.flatMap(walk)
)
  .filter((f) => f.endsWith(".ts") && !f.endsWith(".d.ts") && fs.existsSync(path.join(root, f)))
  .sort()
const familiesText = fs.existsSync(familiesFile) ? fs.readFileSync(familiesFile, "utf8") : ""
const { families: listedFamilies, problems: familyProblems } = readFamilies(familiesText)
const keptList = readKept(familiesText)

/** `rule file` → count, for every rule and file with a site that is not kept. */
const counts = new Map()
const sitesOf = new Map()
const keptOf = new Map()
const keptUsed = new Set()
const keptProblems = [...keptList.problems]
/** `rule file` for each pair with a kept row: only their sites need the function each sits in. */
const keepsIn = new Set([...keptList.rows.keys()].map((key) => key.split(" ").slice(0, 2).join(" ")))
for (const f of files) {
  const source = fs.readFileSync(path.join(root, f), "utf8")
  const src = blank(source)
  const found = scan(source, src, f, listedFamilies)
  for (const rule of RULES) {
    if (found[rule].length > 0) {
      const { counted, kept, problems } = keepsIn.has(`${rule} ${f}`)
        ? withoutKept(rule, f, src, found[rule], keptList.rows, keptUsed)
        : { counted: found[rule].map(({ line }) => line), kept: [], problems: [] }
      keptProblems.push(...problems)
      keptOf.set(`${rule} ${f}`, kept)
      sitesOf.set(`${rule} ${f}`, counted)
      if (counted.length > 0) {
        counts.set(`${rule} ${f}`, counted.length)
      }
    }
  }
}
keptProblems.push(...unusedKept(keptList.rows, keptUsed))
const format = (m) =>
  [...m.entries()]
    .sort(([a], [b]) => Number(a > b) - Number(a < b))
    .map(([k, n]) => `${k} ${n}\n`)
    .join("")

if (opts.print) {
  if (opts.sites !== undefined) {
    for (const [key, lines] of [...sitesOf.entries()]
      .filter(([k]) => k.startsWith(`${opts.sites} `))
      .sort()) {
      const at = [...lines.map((line) => [line, ""]), ...keptOf.get(key).map((line) => [line, " kept"])]
      for (const [line, mark] of at.sort(([a], [b]) => a - b)) {
        console.log(`${key.split(" ")[1]}:${line}${mark}`)
      }
    }
    process.exit(0)
  }
  process.stdout.write(format(counts))
  process.exit(0)
}

if (familyProblems.length > 0) {
  console.error(
    `old-idioms: the kind-consts list is wrong:\n${familyProblems.map((p) => `  ${path.relative(root, familiesFile)}${p}`).join("\n")}`
  )
  process.exit(1)
}
if (keptProblems.length > 0) {
  console.error(
    `old-idioms: the kept-sites list is wrong:\n${keptProblems.map((p) => `  ${path.relative(root, familiesFile)}${p}`).join("\n")}`
  )
  process.exit(1)
}

/** The baseline's `rule file` → count; a malformed or repeated line fails. */
const readBaseline = () => {
  if (!fs.existsSync(baselineFile)) {
    fail(`no baseline at ${path.relative(process.cwd(), baselineFile)}`)
  }
  const base = new Map()
  fs.readFileSync(baselineFile, "utf8")
    .split("\n")
    .forEach((line, k) => {
      if (line.trim() === "") {
        return
      }
      const m = line.match(/^(\S+) (\S+) (\d+)$/)
      if (m === null || !RULES.includes(m[1]) || Number(m[3]) < 1) {
        console.error(`old-idioms: ${path.basename(baselineFile)}:${k + 1}: not \`rule file count\`: ${line}`)
        process.exit(1)
      }
      if (base.has(`${m[1]} ${m[2]}`)) {
        console.error(
          `old-idioms: ${path.basename(baselineFile)}:${k + 1}: a second line for ${m[1]} ${m[2]}`
        )
        process.exit(1)
      }
      base.set(`${m[1]} ${m[2]}`, Number(m[3]))
    })
  return base
}
const base = readBaseline()
const above = []
const below = []
for (const key of new Set([...counts.keys(), ...base.keys()])) {
  const n = counts.get(key) ?? 0
  const b = base.get(key) ?? 0
  if (n > b) {
    above.push(`  ${key}: ${n} sites, baseline ${b} (lines ${sitesOf.get(key).join(", ")})`)
  } else if (n < b) {
    below.push(`  ${key}: ${n} sites, baseline ${b}`)
  }
}
above.sort()
below.sort()
if (above.length > 0) {
  console.error(
    `old-idioms: an old spelling WP95 replaces, above its baseline; write the new construct (docs/wp95-adoption.md):\n${above.join("\n")}`
  )
  process.exit(1)
}
if (opts.update) {
  fs.writeFileSync(baselineFile, format(counts))
  console.log(`old-idioms: lowered ${below.length} baseline lines`)
  process.exit(0)
}
if (below.length > 0) {
  console.error(
    `old-idioms: fewer sites than the baseline records; lower it with \`node scripts/old-idioms.mjs --update\`:\n${below.join("\n")}`
  )
  process.exit(1)
}
const total = (rule) =>
  [...counts.entries()].filter(([k]) => k.startsWith(`${rule} `)).reduce((s, [, n]) => s + n, 0)
console.log(
  `old-idioms: ${files.length} files match the baseline: ${RULES.map((r) => `${r} ${total(r)}`).join(", ")}; ${[...keptOf.values()].flat().length} kept`
)
