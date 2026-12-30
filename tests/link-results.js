/**
 * The tests/link programs' results, kept between runs by what each one reads.
 *
 *   import { openLinkResults } from "./link-results.js"
 *   node tests/run.js --link-results build/cache/link-results/shard-3.json --shard 3/9
 *
 * A link program is a compile, a link, a run and the checks on what they
 * wrote. Its output key (`outputKey` in tests/output-key.js) hashes what the
 * compiler answers for it and everything its link and its run read, so when the
 * key is the one of a run in which every check passed, the same checks pass
 * again, and a pull request's second push replays the first one's record instead
 * of building the program again. A new compiler or an edit in `std/` that leaves
 * a program's output alone leaves its record good; an edit to a `runtime/` file
 * the program links does not, because the key holds that file too. The `test` job
 * keeps the file in the Actions cache, per shard (`docs/wp10-ci.md`,
 * "Link-program results across runs"); the Release PR's run and the release
 * never read it.
 *
 * **What the key covers** is the program's output key, and what that key says it
 * cannot see (`baseKey`):
 *
 *   - the suite's flags other than the ones that only place work
 *     (`PLACING_FLAGS`);
 *   - the files that decide how a program is run and when a record is kept
 *     (`JUDGES`), package.json, package-lock.json and nish-capabilities.lock.json;
 *   - the toolchain and the tools a run drives, by `--version`; Node's version,
 *     the platform, the architecture, the kernel release, glibc, the CPU's
 *     model and feature flags (a kernel path the runtime picks at run time),
 *     the core count; and the variables a build or a run reads (`ENV_KEYS`,
 *     and every `NISH_*`).
 *
 * **What is never kept**: a record with a failed check, or no
 * check, or a log line (an `--update` run writes goldens); a program a later
 * section reads the output of (`never`, `LINK_READ_LATER` in
 * tests/suite/harness.js); and a program with no output key. Each is built
 * again by every run that selects it.
 *
 * **A test that passed in a shared program** (`--share`) is kept as `shared`,
 * and replays only for a run that names it in `--share` too. Its record has the
 * checks on its run and none on its own modules: `llvm-as` and `opt` read the
 * shared program's, which the compiler optimises as a whole. A run that does not
 * name it there still builds it alone, and its record then stands for both kinds
 * of run. One that names it does not, though the rest of its group be too few to
 * share a program with.
 * `keepShared` keeps none of a shared program's tests when a check of that
 * program, or of one test in it, failed: a failure of the program is in no
 * test's record, and one test's failure there may need the others beside it, so
 * with the others replayed neither would be seen again. A test with no output
 * key is left out alone.
 *
 * **Age.** A record replays for `MAX_AGE_MS` after the run that built it,
 * and a replay carries that time forward unchanged, so the clock (a
 * certificate's validity, a date in a golden) is checked at least that
 * often. The Release PR's run, which never replays, builds every program in full.
 */
import crypto from "node:crypto"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { defaultJobs, pool } from "./pool.js"

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

/** Bumped when what the key covers changes, so an older file is never read as this one. */
export const FORMAT = "link-results 3"

/** The suite's flags that only place work, each with the value after it. */
export const PLACING_FLAGS = ["--shard", "--jobs", "--seed", "--link-results", "--link-keys"]

/** How long a record replays after the run that built it: a week. */
export const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

/** The variables besides `NISH_*` a build or a program's run reads, by name. */
export const ENV_KEYS = [
  "CC",
  "CFLAGS",
  "LDFLAGS",
  "WASI_SYSROOT",
  "HOME",
  "XDG_CONFIG_HOME",
  "XDG_DATA_HOME",
  "XDG_CACHE_HOME",
  "TMPDIR",
  "TZ",
  "LANG",
  "LC_ALL",
  "LC_CTYPE",
  "TERM",
  "COLUMNS",
  "LINES",
  "NO_COLOR",
  "FORCE_COLOR",
  "PATH",
  "LD_LIBRARY_PATH",
  "LD_PRELOAD",
  "SSL_CERT_FILE",
  "SSL_CERT_DIR",
]

/** The tools a link program's build or checks run, whose version is part of the key. */
export const TOOLS = [
  "clang",
  "ld.lld",
  "llvm-as",
  "opt",
  "wasm-ld",
  "openssl",
  "curl",
  "python3",
  "valgrind",
]

/** The root-level entries no program names as an input: generated, or not the project's. */
const NOT_INPUTS = new Set(["node_modules", "build", ".git"])

/**
 * What `namedOutsidePath` passes over with the harness. tests/output-key.js reads
 * these names itself, with a rule that finds one anywhere in a line.
 */
const BASE_INPUTS = ["std", "runtime", "scripts/build.sh", "package.json", "nish-capabilities.lock.json"]

/**
 * The files that decide how a program is run and when a record is kept, and that
 * an output key does not hold: it has tests/suite/harness.js and its imports.
 */
export const JUDGES = [
  "tests/suite/link.js",
  "tests/suite/link-groups.js",
  "tests/link-results.js",
  "tests/link-groups.js",
  "tests/output-key.js",
  "package.json",
  "package-lock.json",
  "nish-capabilities.lock.json",
]

const sha = (data) => crypto.createHash("sha256").update(data).digest("hex")

/** Every regular file under `dir`, sorted, relative to it; none when it is missing. */
const filesUnder = (dir) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((e) => e.isFile())
        .map((e) => path.relative(dir, path.join(e.parentPath, e.name)).split(path.sep).join("/"))
        .sort()
    : []

/** A file's hash, or `absent`. */
const fileHash = (file) => (fs.existsSync(file) ? sha(fs.readFileSync(file)) : "absent")

/** `rel` under `dir`, as a path relative to the checkout, or null when it leaves the checkout. */
const within = (top, rel) => {
  const r = path.relative(top, rel).split(path.sep).join("/")
  return r.startsWith("..") || path.isAbsolute(r) ? null : r
}

/**
 * `file` and every file it imports by a relative path, followed transitively:
 * the harness a link program's checks are written in.
 *
 * @param {string} file a path relative to the checkout
 * @param {Set<string>} [seen] the files found so far
 * @param {string} [top] the checkout
 * @returns {Set<string>} the closure, relative to the checkout
 */
export const harnessFiles = (file, seen = new Set(), top = repoRoot) => {
  if (seen.has(file) || !fs.existsSync(path.join(top, file))) {
    return seen
  }
  seen.add(file)
  const text = fs.readFileSync(path.join(top, file), "utf8")
  for (const m of text.matchAll(/^(?:import|export) [^"]*?from "(\.\.?\/[^"]+)"/gm)) {
    harnessFiles(path.posix.normalize(path.posix.join(path.posix.dirname(file), m[1])), seen, top)
  }
  return seen
}

const harnessMemo = new Map()

/** `harnessFiles("tests/run.js")` for a checkout, read once per run. */
const harnessOf = (top) => {
  if (!harnessMemo.has(top)) {
    harnessMemo.set(top, [...harnessFiles("tests/run.js", new Set(), top)])
  }
  return harnessMemo.get(top)
}

/** `<tool> --version`, or that it is not there. */
const toolVersion = (tool) => {
  const ran = spawnSync(tool, ["--version"], { encoding: "utf8" })
  return ran.status === 0 ? `${ran.stdout}${ran.stderr}` : `${tool}: not runnable`
}

/**
 * The machine a program builds and runs on: the tools' versions, Node, the
 * kernel, glibc, the CPU's model and feature flags, and the core count.
 *
 * @returns {string} one line per fact
 */
export const machineIdentity = () => {
  const cpuinfo = fs.existsSync("/proc/cpuinfo") ? fs.readFileSync("/proc/cpuinfo", "utf8") : ""
  const field = (name) => new RegExp(`^${name}\\s*:\\s*(.*)$`, "m").exec(cpuinfo)?.[1] ?? ""
  const glibc = process.report?.getReport?.().header?.glibcVersionRuntime ?? ""
  return [
    ...TOOLS.map((t) => `${t} ${toolVersion(t)}`),
    `node ${process.version} ${process.platform} ${process.arch} ${os.release()} glibc ${glibc}`,
    `cpu ${field("model name")}|${field("flags") || field("Features")}|${os.cpus()[0]?.model ?? ""} cores ${os.cpus().length}`,
  ].join("\n")
}

/**
 * What answers for a program's key from the file `--link-keys` names, which the
 * comparison with the base wrote (`compareKeys` in tests/output-key.js), so
 * that a shard compiles nothing for a key. A program the file does not name,
 * or a file that cannot be read, gives no key, and the program runs.
 *
 * @param {string} file the comparison
 * @returns {(name: string) => Promise<{output: string, link: string, refusal: null} | {refusal: string}>}
 */
export const keysFrom = (file) => {
  let keys = {}
  try {
    keys = JSON.parse(fs.readFileSync(file, "utf8")).keys ?? {}
  } catch {
    // Every program is refused below, each saying so.
  }
  return async (name) =>
    Object.hasOwn(keys, name) ? keys[name] : { refusal: "the comparison with the base gave it no key" }
}

/**
 * What every program of this run shares and no output key holds: the files that
 * judge it, the machine, the environment and the flags.
 *
 * @param {object} run the run
 * @param {string[]} run.argv the suite's arguments after `node tests/run.js`
 * @param {NodeJS.ProcessEnv} [run.env] the environment the programs inherit
 * @param {string} [run.machine] `machineIdentity()`, which a check replaces
 * @param {string} [run.top] the checkout, which a check replaces
 * @returns {string} the key, hex
 */
export const baseKey = ({ argv, env = process.env, machine, top = repoRoot }) => {
  const flags = []
  for (let i = 0; i < argv.length; i++) {
    if (PLACING_FLAGS.includes(argv[i])) {
      i++
    } else {
      flags.push(argv[i])
    }
  }
  const vars = Object.keys(env)
    .filter((k) => k.startsWith("NISH_") || ENV_KEYS.includes(k))
    .sort()
    .map((k) => `${k}=${env[k]}`)
  const parts = [
    FORMAT,
    `flags ${JSON.stringify(flags)}`,
    ...JUDGES.map((f) => `${f} ${fileHash(path.join(top, f))}`),
    machine ?? machineIdentity(),
    `env ${JSON.stringify(vars)}`,
  ]
  return sha(parts.join("\n"))
}

/** A text file of a program's directory, other than what its packages hold. */
const ownFiles = (top, dir) =>
  filesUnder(path.join(top, dir)).filter((f) => !f.split("/").includes("node_modules"))

/**
 * The tests/link directories a program is built from: its own, and each one
 * a relative import reaches from it, transitively. A relative import that
 * leaves tests/link for anywhere but std/ (which the compile reads) is
 * a refusal: the file it reaches is in no key.
 *
 * @param {string} name the program, a directory under tests/link
 * @param {string} [top] the checkout
 * @returns {{dirs: string[], refusal: string | null}} the directories, relative to the checkout, or why not
 */
export const linkDirsOf = (name, top = repoRoot) => {
  const dirs = new Set()
  const todo = [`tests/link/${name}`]
  const importRe = /(?:\bfrom|\bimport)\s*\(?\s*["'](\.{1,2}\/[^"']+)["']/g
  while (todo.length > 0) {
    const dir = todo.pop()
    if (dirs.has(dir)) {
      continue
    }
    dirs.add(dir)
    for (const f of ownFiles(top, dir).filter((file) => /\.(m?ts|m?js)$/.test(file))) {
      const text = fs.readFileSync(path.join(top, dir, f), "utf8")
      for (const m of text.matchAll(importRe)) {
        const target = within(top, path.resolve(top, dir, path.dirname(f), m[1]))
        if (target === null) {
          return { dirs: [], refusal: `it imports ${m[1]}, outside the checkout` }
        }
        const parts = target.split("/")
        if (parts[0] === "tests" && parts[1] === "link" && parts.length > 3) {
          todo.push(`tests/link/${parts[2]}`)
        } else if (parts[0] !== "std") {
          return { dirs: [], refusal: `it imports ${target}, outside tests/link and std/` }
        }
      }
    }
  }
  return { dirs: [...dirs].sort(), refusal: null }
}

/**
 * The first path of the checkout outside a program's directories, the
 * harness and `BASE_INPUTS` that a file of its own directory names, or null: a program that names one may read it
 * at run time, which its key would not see. A string in a source names one
 * when it starts with a root-level entry of the checkout, or with `../` and
 * is not an import specifier; a word of `args` names one when it starts with
 * a root-level entry.
 *
 * @param {string} name the program, a directory under tests/link
 * @param {string[]} [dirs] the program's directories (`linkDirsOf`)
 * @param {string} [top] the checkout
 * @returns {string | null} the path named, or null
 */
export const namedOutsidePath = (name, dirs = [`tests/link/${name}`], top = repoRoot) => {
  const own = `tests/link/${name}`
  const entries = fs
    .readdirSync(top)
    .filter((e) => !NOT_INPUTS.has(e))
    .map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  const rooted = `(?:\\./)?((?:${entries.join("|")})(?:/[^"'\`\\s]*)?)`
  const quoted = new RegExp(`["'\`]${rooted}["'\`/$]`, "g")
  const relative = /(\bfrom\s*|\bimport\s*\(?\s*)?["'`](\.\.\/[^"'`\s]*)/g
  const word = new RegExp(`(?:^|\\s)${rooted}(?=\\s|$)`, "g")
  const covered = [...dirs, ...BASE_INPUTS, ...harnessOf(top)]
  const outside = (rel) => !covered.some((d) => rel === d || rel.startsWith(`${d}/`))
  for (const f of ownFiles(top, own)) {
    const text = fs.readFileSync(path.join(top, own, f), "latin1")
    const found =
      f === "args"
        ? [...text.matchAll(word)].map((m) => m[1])
        : [
            ...[...text.matchAll(quoted)].map((m) => m[1]),
            ...[...text.matchAll(relative)]
              .filter((m) => m[1] === undefined)
              .map((m) => within(top, path.resolve(top, own, path.dirname(f), m[2]))),
          ]
    for (const named of found) {
      if (named === null) {
        return `${own}/${f}: a relative path outside the checkout`
      }
      // A template literal names the directory its first `${` is in.
      const rel = named.split("${")[0].replace(/\/+$/, "")
      if (rel !== "" && outside(rel) && fs.existsSync(path.join(top, rel))) {
        return rel
      }
    }
  }
  return null
}

/** Whether a record is one to keep: some check, every check passed, nothing logged. */
export const keepable = (record) =>
  Array.isArray(record?.steps) &&
  record.steps.some((s) => s.kind === "check") &&
  record.steps.every((s) => s.kind === "check" && s.ok === true)

/** The most reasons `reasonsLine` spells out: past this a line says less, not more. */
const REASONS = 8

/**
 * Why programs were left out, counted, the commonest first: ` (3: a, 1: b)`, or
 * nothing for none. It is one line whatever a reason holds, because
 * scripts/ci-test-summary.mjs reads the line it ends up in, and a failed build
 * is one reason whatever the compiler printed.
 *
 * @param {Map<string, string>} whys each program with its reason
 * @returns {string} the text, with a space before it
 */
export const reasonsLine = (whys) => {
  const counts = new Map()
  for (const why of whys.values()) {
    const kind = why.replace(/^(the build failed, exit [^:]*):.*$/s, "$1").replace(/\s+/g, " ")
    counts.set(kind, (counts.get(kind) ?? 0) + 1)
  }
  const kinds = [...counts].sort((a, b) => b[1] - a[1])
  const rest = kinds.slice(REASONS).reduce((sum, [, n]) => sum + n, 0)
  const said = kinds.slice(0, REASONS).map(([why, n]) => `${n}: ${why}`)
  return kinds.length === 0
    ? ""
    : ` (${[...said, ...(rest > 0 ? [`${rest}: other reasons`] : [])].join("; ")})`
}

/**
 * The results file of one run, read and written by the link-program loop.
 *
 * The keys come from the caller, because tests/output-key.js imports this file.
 *
 * @param {object} options the run
 * @param {string | null} options.file the results file (`--link-results`), or null for none
 * @param {string} options.base `baseKey` of this run
 * @param {(name: string) => Promise<{output: string, link: string, refusal: null} | {refusal: string}>} options.keyOf
 *   a program's `outputKey`, which costs a compile: asked at most once for each
 *   program, and only when there is a record to compare or one to keep
 * @param {Iterable<string>} [options.never] programs that always run
 * @param {{has: (name: string) => boolean}} [options.shares] the programs this run may
 *   build in a shared program (`--share`)
 * @param {() => number} [options.now] the clock, which a check replaces
 * @returns {{
 *   lookup: (name: string) => Promise<object | null>,
 *   keep: (name: string, record: object) => Promise<string | null>,
 *   keepShared: (steps: object[], records: Map<string, object>) => Promise<void>,
 *   save: () => void,
 *   replayed: string[],
 *   kept: string[],
 *   refused: Map<string, string>,
 *   unkeyed: Map<string, string>,
 * }} the cache: `lookup` gives a kept record or null, `keep` stores a fresh one
 *   (or says why not), `keepShared` stores those of one shared program, given the
 *   program's own steps, and `save` writes every entry of this run. `unkeyed` is
 *   the programs with no key, each with why, and `refused` the others not kept.
 */
export const openLinkResults = ({ file, base, keyOf, never = [], shares = new Set(), now = Date.now }) => {
  const nevers = new Set(never)
  let old = {}
  if (file !== null && fs.existsSync(file)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(file, "utf8"))
      old =
        parsed?.format === FORMAT && parsed.entries && typeof parsed.entries === "object"
          ? parsed.entries
          : {}
    } catch {
      old = {}
    }
  }
  const fresh = {}
  const replayed = []
  const kept = []
  const refused = new Map()
  const unkeyed = new Map()
  const keys = new Map()
  /** The program's key, or null when it has none: a key that cannot be made only costs the run. */
  const makeKey = async (name) => {
    const { output, link, refusal } = await keyOf(name).catch((e) => ({ refusal: `no key: ${e.message}` }))
    if (refusal !== null) {
      unkeyed.set(name, refusal)
      return null
    }
    return sha([base, output, link].join("\n"))
  }
  const programKey = (name) => {
    if (!keys.has(name)) {
      keys.set(name, makeKey(name))
    }
    return keys.get(name)
  }
  /** Stores a record, or says why not. Everything that needs no key is asked first. */
  const keepAs = async (name, record, shared, failed) => {
    if (file === null) {
      return "no results file"
    }
    if (nevers.has(name)) {
      unkeyed.set(name, "a later section reads its output")
      return unkeyed.get(name)
    }
    const reason = keepable(record) ? failed : "not every check passed"
    if (reason !== null) {
      refused.set(name, reason)
      return reason
    }
    const key = await programKey(name)
    if (key === null) {
      return unkeyed.get(name)
    }
    fresh[name] = {
      key,
      built: now(),
      shared,
      record: { steps: record.steps, irDelegated: record.irDelegated === true },
    }
    kept.push(name)
    return null
  }
  return {
    lookup: async (name) => {
      const entry = old[name]
      if (file === null || nevers.has(name) || !entry) {
        return null
      }
      const age = now() - Number(entry.built)
      if (!(age >= 0 && age <= MAX_AGE_MS) || !keepable(entry.record)) {
        return null
      }
      if (entry.shared !== false && !shares.has(name)) {
        return null
      }
      if ((await programKey(name)) !== entry.key) {
        return null
      }
      fresh[name] = entry
      replayed.push(name)
      return { ...entry.record, replayed: entry.key.slice(0, 12) }
    },
    keep: (name, record) => keepAs(name, record, false, null),
    keepShared: async (steps, records) => {
      const passed = steps.every((s) => s.ok === true) && [...records.values()].every(keepable)
      const failed = passed ? null : "a check of its shared program, or of a test in it, failed"
      await pool([...records], defaultJobs(), ([name, record]) => keepAs(name, record, true, failed))
    },
    save: () => {
      if (file === null) {
        return
      }
      fs.mkdirSync(path.dirname(file), { recursive: true })
      const tmp = `${file}.${process.pid}.tmp`
      fs.writeFileSync(tmp, JSON.stringify({ format: FORMAT, entries: fresh }))
      fs.renameSync(tmp, file)
    },
    replayed,
    kept,
    refused,
    unkeyed,
  }
}
