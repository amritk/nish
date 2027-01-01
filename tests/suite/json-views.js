/**
 * docs/json-views.md, the format of the table a typed-JSON decode writes for a
 * page: that it says how every field kind of src/features/json/typed.ts is held,
 * and that the checks over the decoder that writes it can fail. What the decoder
 * writes is pinned by tests/link/json_table.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { withAllowPanics } from "../allow-panics.js"
import {
  HAS_CLANG,
  NATIVE_RUN_LIMIT,
  NISH,
  buildDir,
  check,
  dealtHere,
  root,
  shown,
  skip,
} from "./harness.js"

/** A map of nine keys, one more than goes without an index, and the words of that index. */
const INDEX_PROGRAM = `import { JsonLimits } from "nish/json-tokenizer"
import { JsonDecoder, JsonTable, jsonDecodeTable } from "nish/json-typed"

class Root {
  m: Map<string, i32> = new Map<string, i32>()
}

export const main = (): i32 => {
  const text = '{"m":{"a":1,"b":2,"c":3,"d":4,"e":5,"f":6,"g":7,"h":8,"i":9}}'
  const json: u8[] = []
  for (let i: i32 = 0; i < toI32(text.length); i += 1) {
    json.push(toU8(text.charCodeAt(i)))
  }
  const out = new JsonTable<Root>()
  const code = jsonDecodeTable(new JsonDecoder(json, 0, toI32(json.length), new JsonLimits()), out)
  const words: string[] = []
  // The root record is its map's row; that row is a count, the index's size, nine entries of three words, the index.
  const row = out.words[out.words[8]]
  for (let i = row + 29; i < row + 61; i += 1) {
    words.push(\`\${out.words[i]}\`)
  }
  console.log(words.join(" "))
  return code
}
`

/** Runs the random check of tests/link/json_table and nothing else of it. */
const RANDOM_PROGRAM = `import { random } from "./random"

export const main = (): i32 => random()
`

/** `std/json-typed.ts` with one guard of the table decoder taken out, and the check that has to notice. */
const MUTANTS = [
  {
    name: "no second run for a repeated map key",
    from: "    this.exact = true\n    this.seen = []\n    this.start()\n    return true\n",
    to: "    return false\n",
  },
  {
    name: "every word of -1 left out, a default text's length among them",
    from: "  set(at: i32, v: i32): void {\n",
    to: "  set(at: i32, v: i32): void {\n    if (v === -1 && at >= JSON_TABLE_HEADER) {\n      return\n    }\n",
  },
]
const CONSTANT_KEY = {
  name: "constant map key",
  from: "this.writer = new JsonTableWriter(a | (b << toU64(32)), c | (d << toU64(32)))",
  to: "this.writer = new JsonTableWriter(toU64(1) | ((a & b & toU64(0)) << toU64(32)), c & d & toU64(0))",
}

/**
 * A package under `dir` whose `std/json-typed.ts` has `mutant` in it, and the
 * compiler beside it: `jsonDecodeTable` is known by its module, so the change
 * has to be in the library the compiler finds. Gives the compiler's path, or
 * `null` when the text to replace is not there exactly once.
 */
const packageWith = (dir, { from, to }) => {
  const source = fs.readFileSync(path.join(root, "std", "json-typed.ts"), "utf8")
  if (source.split(from).length !== 2) {
    return null
  }
  fs.mkdirSync(path.join(dir, "build"), { recursive: true })
  fs.mkdirSync(path.join(dir, "std"))
  // Links, so that the section reads only the modules the program imports.
  for (const entry of fs.readdirSync(path.join(root, "std"))) {
    if (entry !== "json-typed.ts") {
      fs.symlinkSync(path.join(root, "std", entry), path.join(dir, "std", entry))
    }
  }
  fs.writeFileSync(
    path.join(dir, "std", "json-typed.ts"),
    source.replace(from, () => to)
  )
  for (const shared of ["runtime", "scripts", "package.json"]) {
    fs.symlinkSync(path.join(root, shared), path.join(dir, shared))
  }
  const compiler = path.join(dir, "build", "nish")
  fs.copyFileSync(NISH, compiler)
  fs.chmodSync(compiler, 0o755)
  return compiler
}

export const jsonViewsSections = () => {
  // --- JSON views S2: every field kind has a row in the table's format ---
  // The decoder and the views are built from that page, so a kind added to the
  // compiler and not to the page would be laid out twice, by two guesses. Every
  // name typed.ts holds counts, however it is declared, and on the page only the
  // first cell of a row under "Slots by kind" does: a kind that prose mentions in
  // passing still has no layout.
  if (dealtHere("jsonViews")) {
    const read = (file) => fs.readFileSync(path.join(root, file), "utf8")
    const kinds = [...new Set(read("src/features/json/typed.ts").match(/\bJSON_FIELD_[A-Z0-9_]*[A-Z0-9]\b/g))]
    const slots =
      read("docs/json-views.md")
        .split(/^## /m)
        .find((section) => section.startsWith("Slots by kind\n")) ?? ""
    const rows = new Set([...slots.matchAll(/^\| `(JSON_FIELD_\w+)` \|/gm)].map((row) => row[1]))
    const missing = kinds.filter((kind) => !rows.has(kind))
    check(
      "json-views: every JSON_FIELD_ kind of typed.ts has a row in docs/json-views.md",
      kinds.length > 0 && missing.length === 0,
      kinds.length === 0
        ? "src/features/json/typed.ts names no JSON_FIELD_ constant"
        : `docs/json-views.md, "Slots by kind", has no row for ${missing.join(", ")}`
    )

    // --- JSON views S3: every writer method the emitter calls is a callee of the route ---
    // The attribute pass reads the callees: one left out is a call whose writes
    // and allocations no stance accounts for.
    const typed = read("src/features/json/typed.ts")
    const listed = new Set(
      (
        /^ {2}const calls = \[([^\]]*)\]/m.exec(
          typed.slice(typed.indexOf("const jsonAddTableMethods"))
        )?.[1] ?? ""
      ).match(/\w+(?=")/g)
    )
    const emitted = read("src/features/json/emit.ts") + read("src/features/json/table.ts")
    const names = [...emitted.matchAll(/jsonTableCall\(\s*emitter,\s*part,\s*([^,]+),/g)].map(
      (call) => call[1]
    )
    const lists = /^const listMethod = [\s\S]*?^}/m.exec(emitted)?.[0].match(/(?<=")list\w+/g) ?? []
    const ends = [...emitted.matchAll(/jsonCallMethod\(\s*emitter,\s*writer,\s*[^,]*\? "(\w+)" : "(\w+)"/g)]
    const spans = [...emitted.matchAll(/spanWords\(emitter, part, ([^)]+)\)/g)].flatMap(
      (call) => call[1].match(/\w+Span/g) ?? []
    )
    const called = [
      ...names.map((name) => name.replaceAll('"', "")),
      ...lists,
      ...ends.flatMap((end) => end.slice(1)),
      ...spans,
    ]
    const unlisted = called.filter(
      (name) => name !== "listMethod(f)" && name !== "method" && !listed.has(name)
    )
    check(
      "json-views: jsonAddTableMethods lists every writer method the emitter calls",
      names.length > 20 &&
        lists.length === 7 &&
        ends.length === 2 &&
        spans.length === 6 &&
        unlisted.length === 0,
      `${names.length} calls, ${lists.length} list methods, ${ends.length} ends and ${spans.length} spans read; not listed: ${unlisted.join(", ")}`
    )

    // --- JSON views S3: what the checks over the table decoder would miss ---
    if (!HAS_CLANG) {
      skip("skipped: json-views: no clang, so the table decoder's mutants and its keyed index were not run")
      return
    }
    const dir = path.join(buildDir, "json-views")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.cpSync(path.join(root, "tests", "link", "json_table"), path.join(dir, "table"), { recursive: true })
    fs.writeFileSync(path.join(dir, "table", "only-random.ts"), RANDOM_PROGRAM)
    fs.writeFileSync(path.join(dir, "index.ts"), INDEX_PROGRAM)
    const link = (nish, entry, exe) =>
      spawnSync(
        nish,
        withAllowPanics(nish, [path.join(dir, entry), "--link", exe, "--profile", "debug"]),
        { cwd: root, encoding: "utf8", ...NATIVE_RUN_LIMIT }
      )
    const run = (exe) => spawnSync(exe, [], { encoding: "utf8", ...NATIVE_RUN_LIMIT })

    for (const [n, mutant] of MUTANTS.entries()) {
      const name = `json-views: the random check fails with ${mutant.name}`
      const at = path.join(dir, `mutant-${n}`)
      const compiler = packageWith(at, mutant)
      if (compiler === null) {
        check(name, false, "std/json-typed.ts does not hold the text the mutant replaces exactly once")
        continue
      }
      const exe = path.join(at, "app")
      const built = link(compiler, "table/only-random.ts", exe)
      const ran = built.status === 0 ? run(exe) : built
      check(
        name,
        built.status === 0 && ran.status === 1 && ran.stdout.startsWith("FAIL  random: "),
        shown(ran)
      )
    }

    // The key is the program's own draw, so which places nine keys take tells
    // two runs apart; with any fixed key they cannot.
    const twice = (nish, exe) => {
      const built = link(nish, "index.ts", exe)
      const runs = built.status === 0 ? [run(exe), run(exe)] : [built, built]
      const held = runs.every(
        (r) =>
          r.status === 0 &&
          r.stdout
            .trim()
            .split(" ")
            .filter((w) => w !== "0").length === 9
      )
      return { held, same: runs[0].stdout === runs[1].stdout, detail: runs.map(shown).join("\n") }
    }
    const keyed = twice(NISH, path.join(dir, "index"))
    check(
      "json-views: two runs index one map's keys at different places",
      keyed.held && !keyed.same,
      keyed.detail
    )
    const at = path.join(dir, "constant-key")
    const compiler = packageWith(at, CONSTANT_KEY)
    const fixed =
      compiler === null
        ? { held: false, same: false, detail: "no key to replace" }
        : twice(compiler, path.join(at, "app"))
    check("json-views: that check fails with a constant map key", fixed.held && fixed.same, fixed.detail)
  }
}
