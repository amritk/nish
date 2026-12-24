#!/usr/bin/env node
/**
 * What linking a program that uses SQLite costs, against another commit.
 *
 *   node scripts/sqlite-link-cost.mjs --base <rev> [--head <rev>] [--rounds <n>]
 *                                     [--base-seed <version>]
 *
 * Times `nish tests/link/sqlite_link/main.ts --link <exe>` at `--profile
 * debug` and `--profile speed`, once with no cached SQLite object ("cold") and
 * twice with it cached. docs/sqlite-cursor.md, "The build decision", holds the
 * table this prints.
 *
 * Each side is a worktree under `build/sqlite-link-cost/` with the compiler
 * its own `src/` builds, so a side is that commit's compiler, runtime and
 * scripts/build.sh together. Every side links one program, this tree's. The
 * base has a second worktree holding a copy of its compiler, and the gap
 * between those two is the A-vs-A band. `--head` is HEAD unless given.
 *
 * A side's compiler is built by the release its package.json names, or, when
 * that version was never published, the nearest lower minor;
 * `--base-seed` names another for the base. A worktree is kept, and used again
 * by the next run of the same commit.
 *
 * Each side has its own cache directory, made here, per profile. A cold link
 * removes only the SQLite entry from it: the runtime's own objects are cached
 * in an entry of their own, filled before the first round and kept, so the
 * cold figure is SQLite's compile and the link. The sides take turns inside
 * every round, in an order that moves by one each round, so a multiple of three
 * rounds puts each side first equally often.
 *
 * Run it with nothing else going on: a round is about a minute and a half on
 * a 4-core machine, nearly all of it the cold speed links.
 */
import { spawn, spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { cpuModel, pinnedTo } from "../bench/headline/gate.mjs"
import { medianOf } from "../bench/par-reading.mjs"
import { withAllowPanics } from "../tests/allow-panics.js"

const ROOT = path.resolve(import.meta.dirname, "..")
const WORK = path.join(ROOT, "build", "sqlite-link-cost")
const PROGRAM = path.join(ROOT, "tests", "link", "sqlite_link", "main.ts")
const PROFILES = ["debug", "speed"]
const CACHED_LINKS = 2
/** How many minors below package.json's version to look for a published seed. */
const SEED_STEPS = 3

const fail = (message, status = 1) => {
  console.error(`sqlite-link-cost: ${message}`)
  process.exit(status)
}
const usage = () =>
  fail(
    "usage: node scripts/sqlite-link-cost.mjs --base <rev> [--head <rev>] [--rounds <n>] [--base-seed <version>]",
    2
  )

const opts = { head: "HEAD", rounds: 6 }
const argv = process.argv.slice(2)
for (let i = 0; i < argv.length; i++) {
  const value = () => argv[++i] ?? usage()
  if (argv[i] === "--base") {
    opts.base = value()
  } else if (argv[i] === "--head") {
    opts.head = value()
  } else if (argv[i] === "--rounds") {
    opts.rounds = Number(value())
  } else if (argv[i] === "--base-seed") {
    opts.baseSeed = value()
  } else {
    usage()
  }
}
if (opts.base === undefined || !Number.isInteger(opts.rounds) || opts.rounds < 1) {
  usage()
}

const git = (args, cwd = ROOT) => {
  const r = spawnSync("git", args, { cwd, encoding: "utf8" })
  if (r.status !== 0) {
    fail(`git ${args.join(" ")} failed:\n${r.stderr}`)
  }
  return r.stdout.trim()
}
const commitOf = (rev) => git(["rev-parse", "--verify", `${rev}^{commit}`])

/** The process groups `run` has going, stopped when this process ends for any reason. */
const running = new Set()
process.on("exit", () => {
  for (const pid of running) {
    try {
      process.kill(-pid, "SIGTERM")
    } catch {
      // The group ended between its last process exiting and "close".
    }
  }
})
process.on("SIGINT", () => process.exit(130))
process.on("SIGTERM", () => process.exit(143))

/**
 * Runs `cmd` without blocking the other side's build, and gives its status and
 * output. It leads a process group, so stopping it stops what it started.
 */
const run = (cmd, args, options) =>
  new Promise((resolve) => {
    const child = spawn(cmd, args, { ...options, detached: true, stdio: ["ignore", "pipe", "pipe"] })
    if (child.pid !== undefined) {
      running.add(child.pid)
    }
    let out = ""
    child.stdout.on("data", (d) => {
      out += d
    })
    child.stderr.on("data", (d) => {
      out += d
    })
    child.on("error", (e) => resolve({ status: -1, out: String(e) }))
    child.on("close", (status) => {
      running.delete(child.pid)
      resolve({ status, out })
    })
  })

/** A worktree of `sha` at `build/sqlite-link-cost/<sha8>-<suffix>`, made unless it is there already. */
const worktree = (sha, suffix) => {
  const dir = path.join(WORK, `${sha.slice(0, 8)}-${suffix}`)
  if (fs.existsSync(path.join(dir, ".git"))) {
    if (git(["rev-parse", "HEAD"], dir) !== sha || git(["status", "--porcelain"], dir) !== "") {
      fail(`${path.relative(ROOT, dir)} is not a clean checkout of ${sha}; remove it and run again`)
    }
    return dir
  }
  // --force: a directory removed by hand leaves its worktree registered, and add refuses the path.
  git(["worktree", "add", "--quiet", "--force", "--detach", dir, sha])
  return dir
}

/** Fetches the release that builds `dir`'s src/ into `dir/build/seed`, and gives its version. */
const fetchSeed = async (dir, named) => {
  const { version } = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"))
  const [major, minor] = version.split(".").map(Number)
  const lower = Array.from({ length: Math.min(SEED_STEPS, minor) }, (_, i) => `${major}.${minor - 1 - i}.0`)
  const candidates = named === undefined ? [version, ...lower] : [named]
  const tried = []
  let said = ""
  for (const candidate of candidates) {
    tried.push(candidate)
    const r = await run("sh", ["scripts/fetch-seed.sh", candidate], { cwd: dir })
    if (r.status === 0) {
      return candidate
    }
    said += r.out
    // install.sh's words for a version with no release; a network failure must not pick another seed.
    if (!r.out.includes("publishes no SHA256SUMS")) {
      break
    }
  }
  return fail(`no seed for ${dir} from ${tried.join(", ")}; name one with --base-seed\n${said}`)
}

/** Builds `dir/build/nish` from its own src/, as `npm run build` does, unless an earlier run did. */
const buildCompiler = async (dir, named) => {
  const compiler = path.join(dir, "build", "nish")
  if (fs.existsSync(compiler) && named === undefined) {
    return
  }
  const seed = await fetchSeed(dir, named)
  console.error(`building the compiler of ${path.basename(dir)} with nish ${seed}`)
  const r = await run("bash", ["scripts/bootstrap.sh", "--quiet"], {
    cwd: dir,
    env: { ...process.env, NISH_BOOTSTRAP: path.join(dir, "build", "seed", "bin", "nish") },
  })
  if (r.status !== 0) {
    fail(`scripts/bootstrap.sh failed in ${dir}:\n${r.out.slice(-4000)}`)
  }
}

/** What the seed in `dir`, which built its compiler, says its version is. */
const seedOf = (dir) => {
  const r = spawnSync(path.join(dir, "build", "seed", "bin", "nish"), ["--version"], { encoding: "utf8" })
  return r.status === 0 ? r.stdout.trim() : "an unknown seed"
}

const baseSha = commitOf(opts.base)
const headSha = commitOf(opts.head)
const base = { label: "before", dir: worktree(baseSha, "a") }
const copy = { label: "before, copy", dir: worktree(baseSha, "b") }
const head = { label: "after", dir: worktree(headSha, "h") }
const sides = [base, copy, head]

await Promise.all([buildCompiler(base.dir, opts.baseSeed), buildCompiler(head.dir)])
fs.mkdirSync(path.join(copy.dir, "build"), { recursive: true })
fs.copyFileSync(path.join(base.dir, "build", "nish"), path.join(copy.dir, "build", "nish"))

const scratch = fs.mkdtempSync(path.join(WORK, "run-"))
process.on("exit", () => fs.rmSync(scratch, { recursive: true, force: true }))

const cacheHome = (side, profile) => path.join(scratch, `${path.basename(side.dir)}-${profile}`)

/** The cache entries that hold SQLite's objects, known by the key text each entry keeps. */
const sqliteEntries = (side, profile) => {
  const runtimeCache = path.join(cacheHome(side, profile), "nish", "runtime")
  if (!fs.existsSync(runtimeCache)) {
    return []
  }
  return fs
    .readdirSync(runtimeCache)
    .map((name) => path.join(runtimeCache, name))
    .filter((entry) => {
      const key = path.join(entry, "key")
      return fs.existsSync(key) && /^sqlite-objects$/m.test(fs.readFileSync(key, "utf8"))
    })
}

/** One `--link` of the program by `side`, in seconds. */
const link = (side, profile) => {
  const exe = path.join(scratch, "program")
  fs.rmSync(exe, { force: true })
  const compiler = path.join(side.dir, "build", "nish")
  const args = withAllowPanics(compiler, [PROGRAM, "--link", exe, "--profile", profile])
  const start = process.hrtime.bigint()
  const r = spawnSync(compiler, args, {
    cwd: side.dir,
    encoding: "utf8",
    env: { ...process.env, XDG_CACHE_HOME: cacheHome(side, profile) },
  })
  const seconds = Number(process.hrtime.bigint() - start) / 1e9
  if (r.status !== 0 || !fs.existsSync(exe)) {
    fail(`${side.label}: the ${profile} link failed:\n${r.stdout}${r.stderr}`)
  }
  return seconds
}

/** A link after `side`'s SQLite entry is removed; it must write one again, or it was not cold. */
const coldLink = (side, profile) => {
  for (const entry of sqliteEntries(side, profile)) {
    fs.rmSync(entry, { recursive: true })
  }
  const seconds = link(side, profile)
  if (sqliteEntries(side, profile).length !== 1) {
    fail(`${side.label}: a cold ${profile} link left no one SQLite cache entry`)
  }
  return seconds
}

const samples = new Map()
const keyOf = (side, profile, kind) => `${side.label} ${profile} ${kind}`
const record = (side, profile, kind, seconds) => {
  const key = keyOf(side, profile, kind)
  samples.set(key, [...(samples.get(key) ?? []), seconds])
}
const taken = (side, profile, kind) => samples.get(keyOf(side, profile, kind))

for (const profile of PROFILES) {
  for (const side of sides) {
    link(side, profile)
  }
}
for (let round = 0; round < opts.rounds; round++) {
  const order = sides.map((_, i) => sides[(i + round) % sides.length])
  for (const profile of PROFILES) {
    for (const side of order) {
      record(side, profile, "cold", coldLink(side, profile))
    }
    for (let i = 0; i < CACHED_LINKS; i++) {
      for (const side of order) {
        record(side, profile, "cached", link(side, profile))
      }
    }
  }
  console.error(`round ${round + 1} of ${opts.rounds} done`)
}

const figures = (xs, digits) =>
  `${medianOf(xs).toFixed(digits)} (${Math.min(...xs).toFixed(digits)}–${Math.max(...xs).toFixed(digits)})`
const signed = (x, digits) => `${x < 0 ? "−" : "+"}${Math.abs(x).toFixed(digits)}`

console.log(`CPU: ${cpuModel()}${pinnedTo()}`)
console.log(
  `Before: ${baseSha}, built by ${seedOf(base.dir)}\nAfter: ${headSha}, built by ${seedOf(head.dir)}`
)
console.log(
  `${opts.rounds} interleaved rounds of one cold and ${CACHED_LINKS} cached links a side; seconds, median (min–max)\n`
)
console.log("| Profile | Link | Before | Before, copy | After | After − before | A-vs-A band |")
console.log("| --- | --- | --- | --- | --- | --- | --- |")
for (const profile of PROFILES) {
  for (const kind of ["cold", "cached"]) {
    const [a, b, h] = sides.map((side) => taken(side, profile, kind))
    const digits = kind === "cold" ? 2 : 3
    const moved = medianOf(h) - medianOf(a)
    const band = Math.abs(medianOf(b) - medianOf(a))
    console.log(
      `| ${profile} | ${kind} | ${figures(a, digits)} | ${figures(b, digits)} | ${figures(h, digits)} | ` +
        `${signed(moved, digits)} (${signed((100 * moved) / medianOf(a), 1)}%) | ${band.toFixed(digits)} |`
    )
  }
}
