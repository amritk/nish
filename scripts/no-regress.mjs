#!/usr/bin/env node
/**
 * Fails a change that makes a counted program, or the compiler, slower, bigger
 * or hungrier for memory than its base (WP95 S0, docs/wp95-adoption.md).
 *
 *   node scripts/no-regress.mjs --base <ref> [--only <rows>]
 *   node scripts/no-regress.mjs --self-test
 *
 * Every row `node bench/run.mjs --instructions` counts, self-compile included,
 * is measured in this container on two worktrees: the base side `<ref>` at
 * build/no-regress/base, the head side this checkout as it stands (HEAD with
 * its uncommitted changes) at build/no-regress/head.
 * Each row gives four figures, written by bench/run.mjs `--metrics`:
 *
 *   instructions  cachegrind's count for the whole process
 *   text          the binary's .text bytes (self-compile: the compiler's own)
 *   peak          dhat's bytes live at t-gmax
 *   total         dhat's bytes allocated in all
 *
 * Both sides build the same programs: head's bench/ is copied over the base
 * worktree's, so a row moves only with what compiles and runs it, std/ through
 * each side's compiler and src/ through the compiler itself. The base compiler
 * is build/nish when src/ is unchanged from `<ref>`, and otherwise built in the
 * worktree by scripts/bootstrap.sh from this checkout's seed; self-compile then
 * compiles each side's own src/. A row whose base build fails (a program
 * calling a function `<ref>` has not got) is reported as new and judged by
 * nothing.
 *
 * The base is measured twice, A against A. A figure that differs between those
 * two runs is noise this script must name: a row in NONDETERMINISTIC is judged
 * against the lower base figure plus its recorded band, every other row
 * exactly against the base, and an unnamed row that moves A against A fails
 * the run. Any rise exits 1; a fall is printed and passes.
 *
 * `--self-test` runs the judgement on planted figures, a rise in each of the
 * four metrics among them, and exits 1 if any verdict is wrong; tests/run.js
 * runs it.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const METRICS = ["instructions", "text", "peak", "total"]

/**
 * Rows whose figures differ between runs of one compiler on one program: for
 * each, the band of every metric that moves (the widest spread seen across
 * repeated runs of one build) and why it moves. In a named metric head may
 * reach the lower base run plus the band, and two base runs further apart than
 * the band fail the run as a band too narrow; every other metric is exact.
 */
const NONDETERMINISTIC = {}

const usage = () => {
  console.error("usage: node scripts/no-regress.mjs --base <ref> [--only <rows>] | --self-test")
  process.exit(2)
}

/**
 * The verdict on one head run against two base runs. `rows` is each row's
 * printed line; `failures` each rise, each unnamed A-vs-A difference and each
 * row head lost.
 */
const judge = (baseA, baseB, head, noisy = NONDETERMINISTIC) => {
  const rows = []
  const failures = []
  const names = [...new Set([...Object.keys(baseA), ...Object.keys(head)])]
  for (const name of names) {
    const a = baseA[name]
    const b = baseB[name]
    const h = head[name]
    if (h === undefined) {
      failures.push(`${name}: counted at base, missing at head`)
      continue
    }
    if (a === undefined || b === undefined) {
      rows.push({ name, cells: METRICS.map((m) => ({ m, head: h[m] })), note: "new: no base build" })
      continue
    }
    const cells = []
    for (const m of METRICS) {
      const band = noisy[name]?.bands[m]
      const spread = Math.abs(a[m] - b[m])
      if (spread > 0 && band === undefined) {
        failures.push(
          `${name} ${m}: base runs ${a[m]} and ${b[m]} differ, and NONDETERMINISTIC does not name it`
        )
      } else if (band !== undefined && spread > band) {
        failures.push(`${name} ${m}: base runs ${a[m]} and ${b[m]} differ by more than its band of ${band}`)
      }
      const bound = band === undefined ? a[m] : Math.min(a[m], b[m]) + band
      if (h[m] > bound) {
        failures.push(`${name} ${m}: ${bound} -> ${h[m]} (+${h[m] - bound})`)
      }
      cells.push({ m, base: bound, head: h[m], band: spread })
    }
    rows.push({ name, cells })
  }
  return { rows, failures }
}

const signed = (d) => (d > 0 ? `+${d}` : String(d))

/** The table `--base` prints: one line per row, every metric as base, head and change. */
const print = ({ rows, failures }) => {
  const head = ["row", ...METRICS.map((m) => `${m} base -> head`)]
  const lines = rows.map((r) => [
    r.name,
    ...r.cells.map((c) =>
      c.base === undefined
        ? `- -> ${c.head}`
        : `${c.base} -> ${c.head} (${signed(c.head - c.base)}${c.band > 0 ? `, band ${c.band}` : ""})`
    ),
    ...(r.note === undefined ? [] : [r.note]),
  ])
  const widths = head.map((_, i) => Math.max(...[head, ...lines].map((l) => (l[i] ?? "").length)))
  for (const l of [head, ...lines]) {
    console.log(
      l
        .map((cell, i) => cell.padEnd(widths[i]))
        .join("  ")
        .trimEnd()
    )
  }
  for (const f of failures) {
    console.error(`no-regress: ${f}`)
  }
  console.log(
    failures.length === 0
      ? `no-regress: ${rows.length} rows, none rises`
      : `no-regress: ${failures.length} failure(s) in ${rows.length} rows`
  )
}

/** Planted figures for every verdict `judge` gives; answers the exit status. */
const selfTest = () => {
  const row = { instructions: 1000, text: 200, peak: 300, total: 400 }
  const cases = [
    { what: "identical", head: { p: row }, fails: [] },
    { what: "a fall", head: { p: { ...row, instructions: 999, peak: 1 } }, fails: [] },
    ...METRICS.map((m) => ({
      what: `a planted rise in ${m}`,
      head: { p: { ...row, [m]: row[m] + 1 } },
      fails: [`p ${m}: `],
    })),
    { what: "a row head lost", head: {}, fails: ["p: counted at base, missing at head"] },
    {
      what: "a row only head has",
      head: { p: row, q: row },
      baseless: true,
      fails: [],
    },
    {
      what: "an unnamed row that moves A against A",
      head: { p: row },
      baseB: { p: { ...row, peak: 301 } },
      fails: ["p peak: base runs 300 and 301 differ"],
    },
    {
      what: "a named row inside its band",
      head: { p: { ...row, peak: 302 } },
      baseB: { p: { ...row, peak: 301 } },
      noisy: { p: { bands: { peak: 2 } } },
      fails: [],
    },
    {
      what: "a named row past its band",
      head: { p: { ...row, peak: 303 } },
      baseB: { p: { ...row, peak: 301 } },
      noisy: { p: { bands: { peak: 2 } } },
      fails: ["p peak: 302 -> 303"],
    },
    {
      what: "a named row whose base runs differ by more than its band",
      head: { p: row },
      baseB: { p: { ...row, peak: 303 } },
      noisy: { p: { bands: { peak: 2 } } },
      fails: ["p peak: base runs 300 and 303 differ by more than its band of 2"],
    },
    {
      what: "a named row moving in a metric it is not named for",
      head: { p: { ...row, text: 201 } },
      baseB: { p: { ...row, peak: 301 } },
      noisy: { p: { bands: { peak: 2 } } },
      fails: ["p text: 200 -> 201"],
    },
  ]
  let wrong = 0
  for (const c of cases) {
    const base = { p: row }
    const { rows, failures } = judge(base, c.baseB ?? base, c.head, c.noisy ?? {})
    const expected = c.fails
    const ok =
      failures.length === expected.length &&
      expected.every((e, i) => failures[i].startsWith(e)) &&
      (!c.baseless || rows.some((r) => r.name === "q" && r.note !== undefined))
    console.log(
      `${ok ? "ok" : "WRONG"}: ${c.what} -> ${failures.length === 0 ? "passes" : failures.join("; ")}`
    )
    if (!ok) {
      wrong++
    }
  }
  return wrong === 0 ? 0 : 1
}

const git = (args, cwd = ROOT) => {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", timeout: 120_000 })
  if (r.status !== 0) {
    console.error(`no-regress: git ${args.join(" ")} failed:\n${r.stderr}`)
    process.exit(2)
  }
  return r.stdout
}

/**
 * A worktree of `sha` at build/no-regress/<name>, with `drop` (its own paths,
 * whole directories included) removed and then `files` (paths in this
 * checkout) copied in. Both sides run from such a tree, `base` and `head`
 * being names of one length: a program's instruction count moves by tens with
 * the length of its path and working directory, which reach it through argv
 * and the environment.
 */
const worktree = (name, sha, drop, files) => {
  const dir = path.join(ROOT, "build", "no-regress", name)
  if (fs.existsSync(path.join(dir, ".git"))) {
    git(["checkout", "--quiet", "--force", "--detach", sha], dir)
    git(["clean", "-fdxq", "-e", "build/"], dir)
  } else {
    fs.rmSync(dir, { recursive: true, force: true })
    git(["worktree", "add", "--quiet", "--force", "--detach", dir, sha])
  }
  for (const f of drop) {
    fs.rmSync(path.join(dir, f), { recursive: true, force: true })
  }
  for (const f of files) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true })
    fs.copyFileSync(path.join(ROOT, f), path.join(dir, f))
  }
  return dir
}

const listed = (out) => out.split("\0").filter((f) => f !== "")
const present = (f) => fs.existsSync(path.join(ROOT, f))

/** The base side: `sha`, with this checkout's bench/ in place of its own, so both sides build one set of programs. */
const baseTree = (sha) =>
  worktree(
    "base",
    sha,
    ["bench"],
    listed(git(["ls-files", "--cached", "--others", "--exclude-standard", "-z", "bench"])).filter(present)
  )

/** The head side: HEAD, with every file this checkout changes, adds or deletes since. */
const headTree = () => {
  const changed = listed(git(["diff", "--name-only", "-z", "HEAD"]))
  const added = listed(git(["ls-files", "--others", "--exclude-standard", "-z"]))
  const sha = git(["rev-parse", "HEAD"]).trim()
  return worktree("head", sha, changed.filter((f) => !present(f)), [...changed.filter(present), ...added])
}

/** Copies this checkout's build/nish into `<dir>/build/nish`, where it reads `<dir>`'s std/. */
const copyCompiler = (dir) => {
  const dest = path.join(dir, "build", "nish")
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.copyFileSync(path.join(ROOT, "build", "nish"), dest)
  fs.chmodSync(dest, 0o755)
  return dest
}

/**
 * The base side's compiler at `<dir>/build/nish`: build/nish when src/ is as
 * `sha` has it, else `<ref>`'s src/ bootstrapped from this checkout's seed. A
 * stamp beside it names the commit it was built for, so a rerun reuses it.
 */
const baseCompiler = (dir, sha) => {
  const dest = path.join(dir, "build", "nish")
  const stamp = path.join(dir, "build", "no-regress.sha")
  const same = spawnSync("git", ["diff", "--quiet", sha, "--", "src"], { cwd: ROOT, timeout: 120_000 })
  if (same.status === 0) {
    fs.rmSync(stamp, { force: true })
    return { compiler: copyCompiler(dir), built: false }
  }
  if (fs.existsSync(dest) && fs.existsSync(stamp) && fs.readFileSync(stamp, "utf8") === sha) {
    return { compiler: dest, built: true }
  }
  console.error(`no-regress: src/ differs from ${sha.slice(0, 10)}; building its compiler`)
  const r = spawnSync("bash", ["scripts/bootstrap.sh", "-o", dest, "--quiet"], {
    cwd: dir,
    env: { ...process.env, NISH_BOOTSTRAP: path.join(ROOT, "build", "seed", "bin", "nish") },
    stdio: ["ignore", "inherit", "inherit"],
    timeout: 3_600_000,
  })
  if (r.status !== 0) {
    console.error(`no-regress: scripts/bootstrap.sh in ${dir} failed (exit ${r.status})`)
    process.exit(2)
  }
  fs.writeFileSync(stamp, sha)
  return { compiler: dest, built: true }
}

/** One side's figures: bench/run.mjs counting `tree` with `compiler`, read from its `--metrics` file. */
const measure = (label, tree, compiler, only) => {
  const out = path.join(ROOT, "build", "no-regress", `${label}.json`)
  fs.rmSync(out, { force: true })
  console.error(`no-regress: measuring ${label}`)
  const args = [
    path.join(ROOT, "bench", "run.mjs"),
    "--instructions",
    "--tree",
    tree,
    "--compiler",
    compiler,
    "--metrics",
    out,
    ...(only === undefined ? [] : ["--only", only]),
  ]
  // bench/run.mjs's own table compares the counts with bench/instructions.json;
  // here only the metrics file is read, so its stdout is dropped.
  const r = spawnSync(process.execPath, args, {
    cwd: tree,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
    timeout: 7_200_000,
    maxBuffer: 64 * 1024 * 1024,
  })
  if (r.status !== 0 || !fs.existsSync(out)) {
    console.error(`no-regress: ${label}: bench/run.mjs failed (exit ${r.status})\n${r.stdout}`)
    process.exit(2)
  }
  return JSON.parse(fs.readFileSync(out, "utf8")).rows
}

const opts = {}
const argv = process.argv.slice(2)
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]
  const value = () => argv[++i] ?? usage()
  if (a === "--base") {
    opts.base = value()
  } else if (a === "--only") {
    opts.only = value()
  } else if (a === "--self-test") {
    opts.selfTest = true
  } else {
    usage()
  }
}
if (opts.selfTest) {
  process.exit(selfTest())
}
if (opts.base === undefined) {
  usage()
}
if (!fs.existsSync(path.join(ROOT, "build", "nish"))) {
  console.error("no-regress: build/nish is missing; run `npm run build` first")
  process.exit(2)
}
const sha = git(["rev-parse", "--verify", `${opts.base}^{commit}`]).trim()
const tree = baseTree(sha)
const { compiler, built } = baseCompiler(tree, sha)
console.log(
  `no-regress: base ${sha.slice(0, 10)} (${built ? "its own compiler" : "src/ unchanged: build/nish"}) against this checkout`
)
const baseA = measure("base-a", tree, compiler, opts.only)
const baseB = measure("base-b", tree, compiler, opts.only)
const ours = headTree()
const head = measure("head", ours, copyCompiler(ours), opts.only)
const verdict = judge(baseA, baseB, head)
print(verdict)
process.exit(verdict.failures.length === 0 ? 0 : 1)
