#!/usr/bin/env node
/**
 * Which functions a source rewrite changed in the IR.
 *
 *   node scripts/same-ir.mjs --base <ref> [--only <regex>] [--jobs <n>]
 *   node scripts/same-ir.mjs --base-dir <tree> --head-dir <tree> [--files <a.ts,b.ts>]
 *
 * A WP95 stage rewrites `std/` or `src/` into the features the language now
 * has, and its claim is that the IR did not move, or moved only where it
 * says. This compiles one corpus twice, once in a worktree of `<ref>` at
 * `build/same-ir/base` and once in this tree, with the *same* compiler: a
 * copy of `build/nish` is put at `<tree>/build/nish` and run from there,
 * because the compiler finds `std/` beside its own binary
 * (`src/checker/std-modules.ts`), so each copy compiles its own tree's
 * library. The difference is then the source's, never the compiler's.
 *
 * The corpus is every counted instructions row (`bench/run.mjs --entries`,
 * the self-compile row included), every positive `tests/cases/*.ts` and every
 * `examples/*.ts`, each built native and `--target wasm32` at
 * `--profile speed` (a program whose own `.args` name a target or a profile
 * keeps its own). Each function of each module's `.ll` is then:
 *
 *   - identical: the same text;
 *   - renamed-only: the same once string-global numbers (`@.str.N`, read as
 *     their contents), attribute groups (`#N`), metadata (`!N`) and the
 *     private-name prefix (`@<module>$.f`) are set aside;
 *   - changed: anything else, a function only one side has included.
 *
 * It prints the three counts and every changed function as
 * `program [target] module.ll @function`, and exits 0 either way: the report
 * is the evidence a stage's PR quotes, not a gate. A program both sides refuse
 * alike counts once as "refused by both"; one side refusing is a change.
 */
import { spawn, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { extraArgs } from "../tests/self/corpus.js"

const ROOT = path.resolve(import.meta.dirname, "..")
const COMPILER = path.join(ROOT, "build", "nish")

const usage = () => {
  console.error(
    "usage: node scripts/same-ir.mjs --base <ref> [--only <regex>] [--jobs <n>]\n" +
      "       node scripts/same-ir.mjs --base-dir <tree> --head-dir <tree> [--files <a.ts,...>]"
  )
  process.exit(2)
}

const opts = { jobs: Math.max(1, os.availableParallelism()) }
const argv = process.argv.slice(2)
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]
  const value = () => argv[++i] ?? usage()
  if (a === "--base") {
    opts.base = value()
  } else if (a === "--base-dir") {
    opts.baseDir = path.resolve(value())
  } else if (a === "--head-dir") {
    opts.headDir = path.resolve(value())
  } else if (a === "--files") {
    opts.files = value().split(",").filter(Boolean)
  } else if (a === "--only") {
    opts.only = new RegExp(value())
  } else if (a === "--jobs") {
    opts.jobs = Number(value())
  } else {
    usage()
  }
}
if (opts.base === undefined && (opts.baseDir === undefined || opts.headDir === undefined)) {
  usage()
}
if (!fs.existsSync(COMPILER)) {
  console.error("same-ir: build/nish is missing; run `npm run build` first")
  process.exit(2)
}

/** A worktree of `ref` at `build/same-ir/base`, made or moved there. */
const baseWorktree = (ref) => {
  const dir = path.join(ROOT, "build", "same-ir", "base")
  const git = (args, cwd = ROOT) => {
    const r = spawnSync("git", args, { cwd, encoding: "utf8", timeout: 120_000 })
    if (r.status !== 0) {
      console.error(`same-ir: git ${args.join(" ")} failed:\n${r.stderr}`)
      process.exit(2)
    }
    return r.stdout.trim()
  }
  const sha = git(["rev-parse", "--verify", `${ref}^{commit}`])
  if (fs.existsSync(path.join(dir, ".git"))) {
    git(["checkout", "--quiet", "--force", "--detach", sha], dir)
    git(["clean", "-fdxq", "-e", "build/"], dir)
  } else {
    fs.rmSync(dir, { recursive: true, force: true })
    git(["worktree", "add", "--quiet", "--force", "--detach", dir, sha])
  }
  return { dir, sha }
}

/** `build/nish`, copied to `<tree>/build/nish` unless the tree is this one. */
const compilerIn = (tree) => {
  const dest = path.join(tree, "build", "nish")
  if (path.resolve(dest) !== COMPILER) {
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.copyFileSync(COMPILER, dest)
    fs.chmodSync(dest, 0o755)
  }
  return dest
}

/** Every counted instructions row, as this tree's bench runner lists them, deduplicated by entry and flags. */
const benchRows = () => {
  const r = spawnSync(process.execPath, [path.join(ROOT, "bench", "run.mjs"), "--entries"], {
    cwd: ROOT,
    encoding: "utf8",
    timeout: 60_000,
  })
  if (r.status !== 0) {
    console.error(`same-ir: bench/run.mjs --entries failed:\n${r.stderr}`)
    process.exit(2)
  }
  const seen = new Map()
  for (const e of JSON.parse(r.stdout)) {
    const key = `${e.entry} ${e.args.join(" ")}`
    if (!seen.has(key)) {
      seen.set(key, { name: e.name, file: e.entry, args: e.args })
    }
  }
  return [...seen.values()]
}

/** The positive programs of a flat directory: a `.ts` with no `.err` beside it. */
const flatPrograms = (dir, own) =>
  fs
    .readdirSync(path.join(ROOT, dir))
    .filter((n) => n.endsWith(".ts") && !fs.existsSync(path.join(ROOT, dir, n.replace(/\.ts$/, ".err"))))
    .sort()
    .map((n) => {
      const file = `${dir}/${n}`
      return { name: file, file, args: extraArgs(path.join(ROOT, file)), allowPanics: own }
    })

/** Flags that already set what this script would add. */
const has = (args, flag) => args.some((a) => a === flag || a.startsWith(`${flag}=`))

/** The builds of one program: native and wasm32, unless its own flags pick a target. */
const builds = (program) => {
  const base = [...program.args]
  if (!has(base, "--profile")) {
    base.push("--profile", "speed")
  }
  if (program.allowPanics !== false && !has(base, "--deny-panics") && !has(base, "--allow-panics")) {
    base.push("--allow-panics")
  }
  if (has(base, "--target")) {
    return [{ program, target: "own", args: base }]
  }
  return [
    { program, target: "native", args: base },
    { program, target: "wasm32", args: [...base, "--target", "wasm32"] },
  ]
}

/** Compile one build in `tree` with that tree's compiler copy; resolves to `{status, err, dir}`. */
const compile = (tree, compiler, build, outRoot, index) =>
  new Promise((resolve) => {
    const dir = path.join(outRoot, String(index))
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    if (!fs.existsSync(path.join(tree, build.program.file))) {
      resolve({ status: "missing", err: "", dir })
      return
    }
    const child = spawn(compiler, [build.program.file, ...build.args, "-o", `${dir}/`], {
      cwd: tree,
      stdio: ["ignore", "ignore", "pipe"],
    })
    let err = ""
    child.stderr.on("data", (d) => {
      err += d
    })
    const timer = setTimeout(() => child.kill("SIGKILL"), 300_000)
    child.on("close", (code, signal) => {
      clearTimeout(timer)
      // A refusal is compared by its message, with each tree's root set aside.
      resolve({ status: signal ?? code, err: err.split(tree).join("<tree>"), dir })
    })
  })

/** Run `work` over `items` with at most `jobs` at once, keeping order. */
const pool = async (items, jobs, work) => {
  const out = new Array(items.length)
  let next = 0
  const lane = async () => {
    while (next < items.length) {
      const i = next++
      out[i] = await work(items[i], i)
    }
  }
  await Promise.all(Array.from({ length: Math.min(jobs, items.length) }, lane))
  return out
}

/** Each `define … {` to its closing `}` of one `.ll`, by function name. */
const functionsOf = (text) => {
  const fns = new Map()
  const lines = text.split("\n")
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].startsWith("define ")) {
      continue
    }
    const name = /@("[^"]*"|[^\s(]+)\(/.exec(lines[i])?.[1] ?? `<unnamed ${i}>`
    const start = i
    while (i < lines.length && lines[i] !== "}") {
      i++
    }
    fns.set(name, lines.slice(start, i + 1).join("\n"))
  }
  return fns
}

/** `@.str.N` -> its initializer, so a renumbered string reads as itself. */
const stringsOf = (text) => {
  const strings = new Map()
  for (const m of text.matchAll(/^(@\.str(?:\.\d+)?) = [^\n]*?constant (.*)$/gm)) {
    strings.set(m[1], m[2])
  }
  return strings
}

/** The private-name prefix of a symbol, `@analysis_bounds$.f` -> `@$.f`. */
const unprefix = (name) => name.replace(/^[A-Za-z0-9_]+\$(?=\.|$)/, "$")

/** A function's text with the numbering a rewrite moves without meaning set aside. */
const normalise = (body, strings) =>
  body
    .replace(/@\.str(?:\.\d+)?\b/g, (s) => `@str<${strings.get(s) ?? s}>`)
    .replace(/@([A-Za-z0-9_]+)\$(?=[.\s(),*]|$)/g, "@$")
    .replace(/ #\d+/g, " #_")
    .replace(/!\d+/g, "!_")

/**
 * Every `.ll` of a build's output directory, by file name. A module whose
 * basename another module shares is named by its whole path, mangled
 * (`home_user_nish_std_bytes.ll`), so the tree's own prefix is cut from the
 * key: otherwise the base worktree's copy never pairs with head's.
 */
const modulesOf = (dir, tree) => {
  const mangled = `${path.resolve(tree).replace(/^\//, "").replaceAll("/", "_")}_`
  const out = new Map()
  if (!fs.existsSync(dir)) {
    return out
  }
  for (const name of fs.readdirSync(dir).sort()) {
    if (name.endsWith(".ll")) {
      out.set(
        name.startsWith(mangled) ? name.slice(mangled.length) : name,
        fs.readFileSync(path.join(dir, name), "utf8")
      )
    }
  }
  return out
}

/** Compare one build's two outputs; adds to `tally` and returns the changed functions. */
const compare = (base, head, tally, baseTree, headTree) => {
  if (base.status !== 0 || head.status !== 0) {
    // Only a compile that exited with a message is a refusal; a signal or a silent exit is compared as a change.
    if (
      typeof base.status === "number" &&
      base.err !== "" &&
      base.status === head.status &&
      base.err === head.err
    ) {
      tally.refused++
      return []
    }
    tally.changed++
    return [`(base exits ${base.status}, head exits ${head.status})`]
  }
  const changed = []
  const baseMods = modulesOf(base.dir, baseTree)
  const headMods = modulesOf(head.dir, headTree)
  for (const mod of new Set([...baseMods.keys(), ...headMods.keys()])) {
    const bText = baseMods.get(mod) ?? ""
    const hText = headMods.get(mod) ?? ""
    const bStr = stringsOf(bText)
    const hStr = stringsOf(hText)
    const keyed = (fns) => new Map([...fns].map(([n, body]) => [unprefix(n), { n, body }]))
    const bFns = keyed(functionsOf(bText))
    const hFns = keyed(functionsOf(hText))
    for (const key of new Set([...bFns.keys(), ...hFns.keys()])) {
      const b = bFns.get(key)
      const h = hFns.get(key)
      if (b !== undefined && h !== undefined && b.body === h.body) {
        tally.identical++
      } else if (b !== undefined && h !== undefined && normalise(b.body, bStr) === normalise(h.body, hStr)) {
        tally.renamed++
      } else {
        tally.changed++
        let side = ""
        if (b === undefined) {
          side = " (head only)"
        } else if (h === undefined) {
          side = " (base only)"
        }
        changed.push(`${mod} @${(h ?? b).n}${side}`)
      }
    }
  }
  return changed
}

const main = async () => {
  let baseDir = opts.baseDir
  let label = baseDir
  if (opts.base !== undefined) {
    const wt = baseWorktree(opts.base)
    baseDir = wt.dir
    label = `${opts.base} (${wt.sha.slice(0, 12)})`
  }
  const headDir = opts.headDir ?? ROOT
  const baseNish = compilerIn(baseDir)
  const headNish = compilerIn(headDir)

  let programs
  if (opts.files !== undefined) {
    programs = opts.files.map((file) => ({ name: file, file, args: [] }))
  } else {
    programs = [...benchRows(), ...flatPrograms("tests/cases", true), ...flatPrograms("examples", false)]
  }
  if (opts.only !== undefined) {
    programs = programs.filter((p) => opts.only.test(p.name) || opts.only.test(p.file))
  }
  const all = programs.flatMap(builds)

  const out = path.join(ROOT, "build", "same-ir", "out")
  fs.rmSync(out, { recursive: true, force: true })
  const tally = { identical: 0, renamed: 0, changed: 0, refused: 0 }
  const report = []
  // One build's two sides are compiled and compared before the next starts,
  // so the output directory holds at most `jobs` builds at once.
  await pool(all, opts.jobs, async (build, i) => {
    const [b, h] = await Promise.all([
      compile(baseDir, baseNish, build, path.join(out, "base"), i),
      compile(headDir, headNish, build, path.join(out, "head"), i),
    ])
    for (const fn of compare(b, h, tally, baseDir, headDir)) {
      report.push(`${build.program.name} [${build.target}] ${fn}`)
    }
    fs.rmSync(b.dir, { recursive: true, force: true })
    fs.rmSync(h.dir, { recursive: true, force: true })
  })

  console.log(`same-ir: base ${label}, head ${headDir === ROOT ? "this tree" : headDir}`)
  console.log(`same-ir: ${programs.length} programs, ${all.length} builds`)
  console.log(
    `same-ir: identical ${tally.identical}, renamed-only ${tally.renamed}, changed ${tally.changed}` +
      (tally.refused > 0 ? `, refused by both ${tally.refused}` : "")
  )
  for (const line of report.sort()) {
    console.log(`  changed: ${line}`)
  }
}

await main()
