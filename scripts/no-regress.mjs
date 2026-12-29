#!/usr/bin/env node
/**
 * Fails a change that makes a counted program, or the compiler, slower, bigger
 * or hungrier for memory than its base (WP95 S0, docs/wp95-adoption.md).
 *
 *   node scripts/no-regress.mjs --base <ref> [--only <rows>]
 *   node scripts/no-regress.mjs --self-test
 *
 * Every row `node bench/run.mjs --instructions` counts, self-compile included,
 * is measured in this container in one worktree, build/no-regress/tree: first
 * the base side `<ref>`, then the head side, this checkout as it stands (HEAD
 * with its uncommitted changes). One path serves both because a count depends
 * on it: the compiler finds std/ beside itself by absolute path, and the module
 * paths it hashes moved self-compile by 20263 instructions between two trees
 * whose files and compiler were identical and whose paths differed only in
 * `base` against `head`.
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
 * is build/nish when src/ is unchanged from `<ref>`, and otherwise built from
 * `<ref>`'s src/ by scripts/bootstrap.sh with this checkout's seed; self-compile then
 * compiles each side's own src/. A row whose base build fails (a program
 * calling a function `<ref>` has not got) stops the run with exit 2: name the
 * rows both sides can build with --only.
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
 * each, the band of every metric that moves (about twice the widest spread
 * six runs of one build showed, which `why` quotes) and why it moves. In a named metric head may
 * reach the lower base run plus the band, and two base runs further apart than
 * the band fail the run as a band too narrow; every other metric is exact.
 */
const NONDETERMINISTIC = new Map([
  [
    "Storage",
    {
      bands: { instructions: 120 },
      why: "bench/awfy/main.ts prints the monotonicNanos() time a round took; formatting a different number costs a different count (56 apart over six A-vs-A runs)",
    },
  ],
  [
    "gfx-raytrace",
    {
      bands: { instructions: 120 },
      why: "bench/gfx-raytrace/main.ts prints the monotonicNanos() time the render took; formatting a different number costs a different count (44 apart over six A-vs-A runs)",
    },
  ],
  // Every crypto kernel row ends in bench/crypto/lib/gen.ts `report`, which
  // writes the loop's nanoseconds to stderr; crypto-jwt-verify does the same.
  ...[
    "crypto-aes128gcm-seal",
    "crypto-chacha20poly1305-seal",
    "crypto-sha256",
    "crypto-sha512",
    "crypto-sha3-256",
    "crypto-hmac-sha256",
    "crypto-hkdf-sha256",
    "crypto-x25519",
    "crypto-p256-verify",
    "crypto-ed25519-sign",
    "crypto-tls13",
    "crypto-x509-parse",
    "crypto-mlkem768-decaps",
    "crypto-mldsa65-verify",
    "crypto-jwt-verify",
  ].map((name) => [
    name,
    {
      bands: { instructions: 120 },
      why: "the program writes the monotonicNanos() time its loop took; formatting a different number costs a different count (crypto-sha256's two base runs at c5c6c6b8 were 14 apart, the others equal)",
    },
  ]),
])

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
      // A figure bench/run.mjs did not print compares false both ways, so it is a failure, not a pass.
      if (![a[m], b[m], h[m]].every(Number.isFinite)) {
        failures.push(`${name} ${m}: not measured (base ${a[m]}, ${b[m]}; head ${h[m]})`)
        cells.push({ m, base: a[m], head: h[m], band: 0 })
        continue
      }
      const band = noisy.get(name)?.bands[m]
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
      what: "a metric head did not print",
      head: { p: { ...row, text: undefined } },
      fails: ["p text: not measured"],
    },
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
      noisy: new Map([["p", { bands: { peak: 2 } }]]),
      fails: [],
    },
    {
      what: "a named row past its band",
      head: { p: { ...row, peak: 303 } },
      baseB: { p: { ...row, peak: 301 } },
      noisy: new Map([["p", { bands: { peak: 2 } }]]),
      fails: ["p peak: 302 -> 303"],
    },
    {
      what: "a named row whose base runs differ by more than its band",
      head: { p: row },
      baseB: { p: { ...row, peak: 303 } },
      noisy: new Map([["p", { bands: { peak: 2 } }]]),
      fails: ["p peak: base runs 300 and 303 differ by more than its band of 2"],
    },
    {
      what: "a named row moving in a metric it is not named for",
      head: { p: { ...row, text: 201 } },
      baseB: { p: { ...row, peak: 301 } },
      noisy: new Map([["p", { bands: { peak: 2 } }]]),
      fails: ["p text: 200 -> 201"],
    },
  ]
  let wrong = 0
  for (const c of cases) {
    const base = { p: row }
    const { rows, failures } = judge(base, c.baseB ?? base, c.head, c.noisy ?? new Map())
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

/** The one worktree both sides are measured in (the header says why one). */
const TREE = path.join(ROOT, "build", "no-regress", "tree")

/**
 * Sets TREE to `sha`, with `drop` (its own paths, whole directories included)
 * removed and then `files` (paths in this checkout) copied in. Its build/ is
 * kept, so a rerun reuses the programs' build directories.
 */
const worktree = (sha, drop, files) => {
  const dir = TREE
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
    sha,
    ["bench"],
    listed(git(["ls-files", "--cached", "--others", "--exclude-standard", "-z", "bench"])).filter(present)
  )

/** The head side: HEAD, with every file this checkout changes, adds or deletes since. */
const headTree = () => {
  // --no-renames lists a renamed file's old path too, so the head tree drops it.
  const changed = listed(git(["diff", "--name-only", "--no-renames", "-z", "HEAD"]))
  const added = listed(git(["ls-files", "--others", "--exclude-standard", "-z"]))
  return worktree(
    git(["rev-parse", "HEAD"]).trim(),
    changed.filter((f) => !present(f)),
    [...changed.filter(present), ...added]
  )
}

/** Copies the compiler `from` into TREE's build/nish, where it reads TREE's std/. */
const install = (from) => {
  const dest = path.join(TREE, "build", "nish")
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.copyFileSync(from, dest)
  fs.chmodSync(dest, 0o755)
  return dest
}

/**
 * The base side's compiler, to install in TREE once TREE holds `sha`:
 * build/nish when src/ is as `sha` has it, else `sha`'s src/ bootstrapped in
 * TREE from this checkout's seed into build/no-regress/base-nish. A stamp
 * beside that names the commit it was built for, so a rerun reuses it.
 */
const baseCompiler = (sha) => {
  const dest = path.join(ROOT, "build", "no-regress", "base-nish")
  const stamp = `${dest}.sha`
  const same = spawnSync("git", ["diff", "--quiet", sha, "--", "src"], { cwd: ROOT, timeout: 120_000 })
  const untracked = listed(git(["ls-files", "--others", "--exclude-standard", "-z", "src"]))
  if (same.status === 0 && untracked.length === 0) {
    return { compiler: path.join(ROOT, "build", "nish"), built: false }
  }
  if (fs.existsSync(dest) && fs.existsSync(stamp) && fs.readFileSync(stamp, "utf8") === sha) {
    return { compiler: dest, built: true }
  }
  console.error(`no-regress: src/ differs from ${baseSha.slice(0, 10)}; building its compiler`)
  fs.rmSync(stamp, { force: true })
  const r = spawnSync("bash", ["scripts/bootstrap.sh", "-o", dest, "--quiet"], {
    cwd: TREE,
    env: { ...process.env, NISH_BOOTSTRAP: path.join(ROOT, "build", "seed", "bin", "nish") },
    stdio: ["ignore", "inherit", "inherit"],
    timeout: 3_600_000,
  })
  if (r.status !== 0) {
    console.error(`no-regress: scripts/bootstrap.sh in ${TREE} failed (exit ${r.status})`)
    process.exit(2)
  }
  fs.writeFileSync(stamp, sha)
  return { compiler: dest, built: true }
}

/** One side's figures: bench/run.mjs counting TREE with its build/nish, read from its `--metrics` file. */
const measure = (label, only) => {
  const out = path.join(ROOT, "build", "no-regress", `${label}.json`)
  fs.rmSync(out, { force: true })
  console.error(`no-regress: measuring ${label}`)
  const args = [
    path.join(ROOT, "bench", "run.mjs"),
    "--instructions",
    "--tree",
    TREE,
    "--compiler",
    path.join(TREE, "build", "nish"),
    "--metrics",
    out,
    ...(only === undefined ? [] : ["--only", only]),
  ]
  // bench/run.mjs's own table compares the counts with bench/instructions.json;
  // here only the metrics file is read, so its stdout is dropped.
  const r = spawnSync(process.execPath, args, {
    cwd: TREE,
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
// A src/ file newer than build/nish means the head side would measure an older compiler.
const builtAt = fs.statSync(path.join(ROOT, "build", "nish")).mtimeMs
const newer = listed(git(["ls-files", "--cached", "--others", "--exclude-standard", "-z", "src"]))
  .filter(present)
  .filter((f) => fs.statSync(path.join(ROOT, f)).mtimeMs > builtAt)
if (newer.length > 0) {
  console.error(`no-regress: build/nish is older than ${newer[0]}; run \`npm run build\` first`)
  process.exit(2)
}
const baseSha = git(["rev-parse", "--verify", `${opts.base}^{commit}`]).trim()
baseTree(baseSha)
const { compiler, built } = baseCompiler(baseSha)
install(compiler)
console.log(
  `no-regress: base ${baseSha.slice(0, 10)} (${built ? "its own compiler" : "src/ unchanged: build/nish"}) against this checkout`
)
const runA = measure("base-a", opts.only)
const runB = measure("base-b", opts.only)
headTree()
install(path.join(ROOT, "build", "nish"))
const headRun = measure("head", opts.only)
const verdict = judge(runA, runB, headRun)
print(verdict)
process.exit(verdict.failures.length === 0 ? 0 : 1)
