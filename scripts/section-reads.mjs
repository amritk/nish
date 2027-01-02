#!/usr/bin/env node
/**
 * Rewrite `tests/section-reads.json`: which files of the repository each
 * section of the suite reads.
 *
 *   node scripts/section-reads.mjs              every row; after a stop, it goes on from the last
 *                                               one finished (kept in build/section-reads/)
 *   node scripts/section-reads.mjs <key> ...    these rows (`startup` is one)
 *
 * Each section runs alone, as `node tests/run.js --sections <key>`, under
 * `strace -f`, with a scratch directory of its own, an empty `build/test/` and
 * no saved link results, and its row is what every process of that run opened,
 * looked at or listed. A row can only name what a run did, so record on a
 * machine with the suite's whole toolchain: the summary lists the checks a
 * section skipped here.
 *
 * **The table.** `startup` is what a run reads before its first section: the
 * suite's own modules and the build of the compiler under test, which are in
 * every run. `sections` has one row for each key of `sectionKeys`:
 *
 * - `files`: the files read, by path. `dir/**` stands for a directory with
 *   more than one file, every one of which was read, at any depth, and
 *   `dir/*.ext` for the files right in `dir` whose names go on from their
 *   first dot as `.ext`, on the same terms. Either covers a file added later.
 * - `resolves`: the files the run only asked for the real path of, by name. It
 *   opened none of them and looked at none, so no change to their text can
 *   reach the section. `readsFile` does not count them.
 * - `lists`: the directories whose entries were read and which no `files` glob
 *   covers, so a file added there can change the section. `**` is git's index,
 *   which names every file.
 * - `everything`: the section read more than half of the tree. Such a row
 *   names no file: any change can reach the section.
 * - `traced: false`: the row is `BY_HAND`'s, not a trace's.
 *
 * Only files git tracks are named, so a row holds no build output, scratch
 * path or absolute path. tests/link programs and golden cases have no row:
 * `--links` and `--cases` name them, and each reads what its name says.
 *
 * `node tests/run.js section-reads` holds the table to the tree with
 * `tableProblems` below. It neither traces nor needs strace.
 */
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import readline from "node:readline"
import { fileURLToPath } from "node:url"
import { START_MARK, sectionKeys } from "../tests/suite/sections.js"

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

/** The share of the tracked files past which a section reads `everything`. */
const EVERYTHING = 0.5

/**
 * The rows no trace can give, each with the reason: the trace changes what a
 * check of the section answers, or the recording machine cannot run it. Such a
 * section is not run for its row. Every other key of an entry goes in the row.
 *
 * Of `std/`, an entry names the modules the section's programs import. What
 * those import in turn is covered by them, and each run in CI on Linux fails for a section
 * that read a module its row does not cover (tests/suite/std-reads.js).
 */
export const BY_HAND = {
  fnref: {
    reason: "gdb cannot run a program under strace",
    files: [
      "bench/rss.c",
      "package.json",
      "runtime/**",
      "scripts/build.sh",
      "std/array.ts",
      "std/collections.ts",
      "tests/cases/**",
      "tests/link/fnref_sidecar_emit_header/**",
      "tests/link/fnref_sidecar_emit_header_nullable/**",
      "tests/link/fnref_sidecar_wasm32/**",
    ],
    lists: ["."],
    resolves: ["docs/AI.md"],
  },
  gfx: {
    reason: "its native programs need SDL3 and wgpu-native, which only CI's gfx jobs install",
    files: [
      ".gitignore",
      "LICENSE",
      "README.md",
      "bench/gfx-arena/**",
      "bench/gfx-idle/**",
      "bench/gfx-raytrace/**",
      "bench/gfx-sprites/**",
      "bench/realtime/big.ts",
      "bin/**",
      "docs/.npmignore",
      "docs/AI.md",
      "docs/INSTALL.md",
      "examples/game-starter/**",
      "examples/gfx/**",
      "examples/ui/**",
      "llms.txt",
      "package.json",
      "runtime/**",
      "scripts/**",
      "skills/writing-nish/**",
      "src/driver/run-cache.ts",
      "std/array.ts",
      "std/gfx.ts",
      "std/gfx/actions.ts",
      "std/gfx/bloom.ts",
      "std/gfx/cull.ts",
      "std/gfx/curve.ts",
      "std/gfx/drawing.ts",
      "std/gfx/ease.ts",
      "std/gfx/lettering.ts",
      "std/gfx/mat4.ts",
      "std/gfx/merge.ts",
      "std/gfx/noise.ts",
      "std/gfx/picture.ts",
      "std/gfx/ray.ts",
      "std/gfx/shapes.ts",
      "std/gfx/skin.ts",
      "std/gfx/solids.ts",
      "std/gfx/stream.ts",
      "std/gfx/sweep.ts",
      "std/gfx/text.ts",
      "std/gfx/wgsl.ts",
      "std/host/game.ts",
      "std/host/save.ts",
      "std/math.ts",
      "std/synth.ts",
      "std/text.ts",
      "std/threads.ts",
      "std/ui/app.ts",
      "std/ui/controls.ts",
      "std/ui/text-input.ts",
      "tests/fonts/roboto-subset-base64.ts",
      "tests/gfx/**",
      "tests/host-save/browser.mjs",
      "tests/link/std_host_save_wasm32/**",
      "tests/page-frame/offscreen.mjs",
      "tests/typecheck.js",
      "tsconfig.json",
    ],
    lists: [".", "skills"],
  },
  runtimeChecks: {
    reason: "gdb, lldb and LeakSanitizer cannot run a program under strace",
    files: [
      "examples/add.ts",
      "examples/hello.ts",
      "examples/main.c",
      "examples/merge-patch.ts",
      "examples/node-host.mjs",
      "examples/wasi-host.mjs",
      "examples/wordcount.ts",
      "package.json",
      "runtime/**",
      "scripts/build.sh",
      "scripts/gen-pow10-table.py",
      "src/**",
      "std/array.ts",
      "std/async.ts",
      "std/case.ts",
      "std/cli.ts",
      "std/collections.ts",
      "std/crypto/pki-roots-host.darwin.ts",
      "std/date.ts",
      "std/failure.ts",
      "std/input.ts",
      "std/json-constraints.ts",
      "std/json-pointer.ts",
      "std/map.ts",
      "std/math.ts",
      "std/net/http1-server.ts",
      "std/random.ts",
      "std/raster.ts",
      "std/region.ts",
      "std/sort.ts",
      "std/synth.ts",
      "std/term-io.ts",
      "std/testing.ts",
      "std/threads.ts",
      "tests/cases/**",
      "tests/differential/asan.js",
      "tests/differential/lib.js",
      "tests/driver.c",
      "tests/f64-format-oracle.c",
      "tests/ir/**",
      "tests/link/par_map_reclaim/**",
      "tests/link/region_sessions_soak/**",
      "tests/runtime-test.c",
      "tests/runtime/**",
      "tests/self/seed.js",
      "tools/**",
      "web/**",
    ],
    resolves: ["docs/AI.md"],
  },
  sanitizers: {
    reason: "LeakSanitizer cannot run under strace",
    files: [
      "package.json",
      "runtime/**",
      "scripts/build.sh",
      "scripts/fuzz.sh",
      "scripts/nish-compiler.sh",
      "std/array.ts",
      "std/collate.ts",
      "std/collections.ts",
      "std/crypto/jwt.ts",
      "std/font/raster.ts",
      "std/glob.ts",
      "std/json-recover.ts",
      "std/json-typed.ts",
      "std/net/hpack.ts",
      "std/net/quic-frame.ts",
      "std/net/tls/client.ts",
      "std/net/websocket.ts",
      "std/png.ts",
      "std/regex.ts",
      "std/sort.ts",
      "std/temporal-tzif.ts",
      "tests/fuzz/**",
      "tests/runtime-test.c",
      "tests/runtime/**",
    ],
    resolves: ["docs/AI.md"],
  },
  sectionReads: {
    reason: "it fails until the table has a row for every section, its own included",
    files: [
      "scripts/section-reads.mjs",
      "tests/section-reads.json",
      "tests/suite/harness.js",
      "tests/suite/sections.js",
    ],
    lists: ["**"],
  },
  sqliteObjects: {
    reason: "LeakSanitizer cannot run under strace",
    files: [
      ".github/workflows/release.yml",
      "examples/hello.ts",
      "package.json",
      "runtime/**",
      "scripts/**",
      "std/**",
      "tests/link/sqlite_link/**",
      "tests/link/std_sqlite/**",
      "tests/link/std_sqlite_cursor_count/**",
      "tests/link/std_sqlite_cursor_feed/**",
      "tests/link/std_sqlite_cursor_record/**",
      "tests/link/std_sqlite_cursor_row/**",
      "tests/link/std_sqlite_cursor_rowid/**",
      "tests/link/std_sqlite_cursor_schema/**",
      "tests/link/std_sqlite_cursor_shapes/**",
      "tests/link/std_sqlite_cursor_stale/**",
      "tests/link/std_sqlite_functions/**",
      "tests/runtime/**",
    ],
    resolves: ["docs/AI.md"],
  },
  tlsRecordSizeLimit: {
    reason: "its interop run needs an openssl whose s_client has -record_size_limit",
    files: [
      "package.json",
      "runtime/**",
      "scripts/build.sh",
      "std/net/tls-tcp.ts",
      "std/testing.ts",
      "tests/link/crypto_p256/plain.ts",
      "tests/link/crypto_x25519/plain.ts",
      "tests/link/crypto_x509/hex.ts",
      "tests/link/net_tls_common/client.ts",
      "tests/link/net_tls_common/held.ts",
      "tests/link/net_tls_common/secrets.ts",
      "tests/link/net_tls_common/server.ts",
      "tests/link/net_tls_record_common/bytes.ts",
      "tests/link/net_tls_record_common/client.ts",
      "tests/link/net_tls_record_rfc8448/records.ts",
      "tests/link/net_tls_record_tcp/**",
      "tests/link/net_tls_rfc8448/checks.ts",
      "tests/link/net_tls_rfc8448/trace.ts",
    ],
    resolves: ["docs/AI.md"],
  },
}

/** What a trace has to hold: the calls that name a file, and the ones that move a process's directory. */
const FILE_CALLS =
  "open openat openat2 access faccessat faccessat2 stat lstat newfstatat statx readlink readlinkat execve getdents64"
const CWD_CALLS = "chdir fchdir clone clone3 fork vfork"
/** The calls that look at a file without opening it. */
const LOOKS = /^(?:l?stat|newfstatat|statx)$/

/** The calls that resolve a path, and the answer of one on a file that is no link: nothing of the file is in it. */
const RESOLVES = /^readlink(?:at)?$/
const NO_LINK = /\) += -1 EINVAL\b/

/** A C string literal as strace prints one, without its quotes. */
const unquote = (text) =>
  text.replace(/\\(?:([0-7]{1,3})|(.))/g, (_, octal, c) =>
    octal === undefined
      ? ({ n: "\n", t: "\t", r: "\r" }[c] ?? c)
      : String.fromCharCode(Number.parseInt(octal, 8))
  )

/**
 * A reader of `strace -f -y -Y` lines, one at a time. `reads` is what was touched
 * before `START_MARK` (`startup`) and after it (`section`): absolute paths, in
 * `files` for a path a call named or an open answered with, in `resolves` for
 * one a `readlink` found to be no link, and in `lists` for a directory whose
 * entries were read. A `readlink` with any other answer, or with none in the
 * trace, is a read: a link's text is what it holds.
 *
 * What git only looks at is left out. `git status` looks at every tracked file,
 * and `go build` runs it for the version it stamps, so a section that builds
 * one Go program would seem to read the whole tree. The answer is the same in
 * any clean checkout; git's index and each file git opens still count.
 */
export const traceReader = () => {
  const phase = () => ({ files: new Set(), resolves: new Set(), lists: new Set() })
  const reads = { startup: phase(), section: phase(), started: false }
  /** Each live process's directory, and the relative paths of one whose directory is not known yet. */
  const cwds = new Map()
  const waiting = new Map()
  /** The directory each process's unfinished `chdir` names. */
  const leaving = new Map()
  /** The path each process's unfinished `readlink` names. */
  const resolving = new Map()
  const now = () => (reads.started ? reads.section : reads.startup)
  const touch = (pid, name, into = now().files) => {
    if (path.isAbsolute(name)) {
      into.add(path.normalize(name))
    } else if (cwds.has(pid)) {
      into.add(path.join(cwds.get(pid), name))
    } else {
      waiting.set(pid, [...(waiting.get(pid) ?? []), [name, into]])
    }
  }
  const enter = (pid, dir) => {
    cwds.set(pid, dir)
    for (const [name, into] of waiting.get(pid) ?? []) {
      touch(pid, name, into)
    }
    waiting.delete(pid)
  }
  const chdir = (pid, name, args) => {
    if (/\) += 0$/.test(args) && (path.isAbsolute(name) || cwds.has(pid))) {
      enter(pid, path.resolve(cwds.get(pid) ?? "/", name))
    }
  }
  const resolve = (pid, name, args) => touch(pid, name, NO_LINK.test(args) ? now().resolves : now().files)
  /** A process that ends in the middle of a `readlink` is not known to have found no link. */
  const settle = (pid) => {
    if (resolving.has(pid)) {
      touch(pid, resolving.get(pid))
      resolving.delete(pid)
    }
  }
  const line = (text) => {
    const [, pid, program, rest = ""] = text.match(/^(\d+)(?:<(.*?)>)? +(.*)$/s) ?? []
    if (rest.startsWith("+++")) {
      settle(pid)
      cwds.delete(pid)
      return
    }
    const [, call, args] = rest.match(/^(?:<\.\.\. )?(\w+)(?:\(| resumed>)(.*)$/s) ?? []
    if (call === undefined) {
      return
    }
    // A child starts in its parent's directory, and may run before the call that made it returns.
    const [, child] = /^(?:clone3?|v?fork)$/.test(call) ? (args.match(/\) += (\d+)/) ?? []) : []
    if (child !== undefined) {
      if (cwds.has(pid) && !cwds.has(child)) {
        enter(child, cwds.get(pid))
      }
      return
    }
    const [, answered] = args.match(/\) += \d+<(\/.*?)>$/) ?? []
    if (answered !== undefined) {
      touch(pid, answered)
    }
    if (rest.startsWith("<...")) {
      if (call === "chdir" && leaving.has(pid)) {
        chdir(pid, leaving.get(pid), args)
        leaving.delete(pid)
      }
      if (RESOLVES.test(call) && resolving.has(pid)) {
        resolve(pid, resolving.get(pid), args)
        resolving.delete(pid)
      }
      return
    }
    const [, fd, dir] = args.match(/^(AT_FDCWD|\d+)<(.*?)>/) ?? []
    if (fd === "AT_FDCWD") {
      enter(pid, dir)
    }
    if (call === "getdents64" || call === "fchdir") {
      if (dir !== undefined) {
        call === "fchdir" ? enter(pid, dir) : now().lists.add(dir)
      }
      return
    }
    const [, quoted] = args.match(/^(?:(?:AT_FDCWD|\d+)(?:<.*?>)?, )?"((?:[^"\\]|\\.)*)"/) ?? []
    if (quoted === undefined || quoted === "") {
      return
    }
    if (program === "git" && LOOKS.test(call)) {
      return
    }
    const name = unquote(quoted)
    if (name === START_MARK) {
      reads.started = true
    } else if (call === "chdir") {
      args.endsWith("<unfinished ...>") ? leaving.set(pid, name) : chdir(pid, name, args)
    } else {
      const at = dir !== undefined && fd !== "AT_FDCWD" ? path.join(dir, name) : name
      if (!RESOLVES.test(call)) {
        touch(pid, at)
      } else if (args.endsWith("<unfinished ...>")) {
        resolving.set(pid, at)
      } else {
        resolve(pid, at, args)
      }
    }
  }
  /** The end of the trace: a `readlink` it holds no answer of is a read. */
  const end = () => [...resolving.keys()].forEach(settle)
  return { reads, line, end }
}

/** Each directory of `files`, with every file under it. */
const directories = (files) => {
  const under = new Map()
  for (const file of files) {
    for (let dir = path.posix.dirname(file); dir !== "."; dir = path.posix.dirname(dir)) {
      const inside = under.get(dir)
      if (inside === undefined) {
        under.set(dir, [file])
      } else {
        inside.push(file)
      }
    }
  }
  return under
}

/** The `dir/*.ext` that stands for `file`: `.ext` is all of its name from the first dot. */
const patternOf = (file) => {
  const { dir, base } = path.posix.parse(file)
  const dot = base.indexOf(".")
  return dir === "" || dot === -1 ? undefined : `${dir}/*${base.slice(dot)}`
}

/**
 * What a row's `files` stand for, kept for each list: a change asks every row
 * about every file it names, and the backtest does that for hundreds of them.
 * A name is a file, a directory's `dir/**` or a `dir/*.ext` as {@link patternOf} writes it.
 */
const namesOf = new WeakMap()

/** Whether the section with this `row` reads `file`, as `rowOf` writes a row. */
export const readsFile = (row, file) => {
  if (row.everything === true) {
    return true
  }
  if (row.files === undefined) {
    return false
  }
  let names = namesOf.get(row.files)
  if (names === undefined) {
    const dirs = row.files.filter((name) => name.endsWith("/**")).map((name) => name.slice(0, -2))
    names = { listed: new Set(row.files), dirs }
    namesOf.set(row.files, names)
  }
  return (
    names.listed.has(file) ||
    names.listed.has(patternOf(file)) ||
    names.dirs.some((dir) => file.startsWith(dir))
  )
}

/** Whether the section with this `row` lists the directory `dir`, so that a new name in it changes what it sees. */
export const listsDirectory = (row, dir) => (row.lists ?? []).some((name) => name === "**" || name === dir)

/** How many of `files` each `dir/*.ext` stands for. */
const patternCounts = (files) => {
  const counts = new Map()
  for (const file of files) {
    const pattern = patternOf(file)
    if (pattern !== undefined) {
      counts.set(pattern, (counts.get(pattern) ?? 0) + 1)
    }
  }
  return counts
}

/**
 * The row for `reads` (absolute paths under `root`), of which only the
 * `tracked` files count. `index` is git's index, outside `root` in a worktree.
 */
export const rowOf = (reads, root, tracked, index = path.join(root, ".git", "index")) => {
  const inRepo = (paths) => new Set([...paths].map((p) => path.relative(root, p) || "."))
  const touched = inRepo(reads.files)
  const read = tracked.filter((file) => touched.has(file))
  if (read.length > tracked.length * EVERYTHING) {
    return { everything: true }
  }
  const whole = directories(read)
  const under = directories(tracked)
  for (const [dir, files] of whole) {
    if (files.length < 2 || files.length < under.get(dir).length) {
      whole.delete(dir)
    }
  }
  /** The outermost whole directory `name` is in or is, if any. */
  const covering = (name) => {
    let found
    for (let dir = name; dir !== "."; dir = path.posix.dirname(dir)) {
      found = whole.has(dir) ? dir : found
    }
    return found
  }
  const alike = patternCounts(read)
  const allAlike = patternCounts(tracked)
  const nameOf = (file) => {
    const dir = covering(file)
    if (dir !== undefined) {
      return `${dir}/**`
    }
    const pattern = patternOf(file)
    return alike.get(pattern) > 1 && alike.get(pattern) === allAlike.get(pattern) ? pattern : file
  }
  const files = new Set(read.map(nameOf))
  const listed = [...inRepo(reads.lists)].filter(
    (dir) => dir === "." || (under.has(dir) && covering(dir) === undefined)
  )
  const lists = reads.files.has(index) ? ["**"] : listed
  const asked = inRepo(reads.resolves ?? [])
  const resolves = tracked.filter((file) => asked.has(file) && !touched.has(file)).sort()
  return {
    files: [...files].sort(),
    ...(lists.length > 0 ? { lists: lists.sort() } : {}),
    ...(resolves.length > 0 ? { resolves } : {}),
  }
}

/** The table as its file holds it: one row to a line of keys, sorted. */
export const render = (table) => {
  const sections = Object.fromEntries(Object.entries(table.sections).sort(([a], [b]) => (a < b ? -1 : 1)))
  return `${JSON.stringify({ startup: table.startup, sections }, null, 2)}\n`
}

/** What is wrong with the table in `text`, for a suite with these section keys and a tree of these files. */
export const tableProblems = (text, keys, tracked, byHands = BY_HAND) => {
  const table = JSON.parse(text)
  const again = "node scripts/section-reads.mjs"
  const problems = []
  if (render(table) !== text) {
    problems.push(`the table is not as ${again} writes it`)
  }
  const files = new Set(tracked)
  const dirs = directories(tracked)
  const patterns = patternCounts(tracked)
  const exists = (name) =>
    name.endsWith("/**") ? dirs.has(name.slice(0, -3)) : files.has(name) || patterns.has(name)
  const listable = (dir) => dir === "**" || dir === "." || dirs.has(dir)
  const rows = { ...(table.startup === undefined ? {} : { startup: table.startup }), ...table.sections }
  const wantedKeys = ["startup", ...keys]
  for (const key of wantedKeys.filter((name) => rows[name] === undefined)) {
    problems.push(`${key} has no row: ${again} ${key}`)
  }
  for (const [key, row] of Object.entries(rows)) {
    if (!wantedKeys.includes(key)) {
      problems.push(`${key} has a row and is no section: delete the row`)
      continue
    }
    if (row.everything !== true && !Array.isArray(row.files)) {
      problems.push(`${key} does not say what it reads: ${again} ${key}`)
    }
    for (const name of [
      ...(row.files ?? []).filter((file) => !exists(file)),
      ...(row.resolves ?? []).filter((file) => !files.has(file)),
      ...(row.lists ?? []).filter((dir) => !listable(dir)),
    ]) {
      problems.push(`${key} reads ${name}, which is gone: ${again} ${key}`)
    }
    const { reason, ...byHand } = byHands[key] ?? {}
    const wanted = reason === undefined ? undefined : JSON.stringify({ traced: false, ...byHand })
    if ((row.traced === false || wanted !== undefined) && JSON.stringify(row) !== wanted) {
      problems.push(`${key} is not the row BY_HAND in scripts/section-reads.mjs gives: ${again} ${key}`)
    }
  }
  return problems
}

/** The files git tracks in the checkout at `root`. */
export const trackedFiles = (root) => {
  const { stdout, status } = spawnSync("git", ["ls-files", "-z"], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 2 ** 28,
  })
  return status === 0
    ? stdout.split("\0").filter((file) => file !== "" && fs.existsSync(path.join(root, file)))
    : []
}

/** What `git` prints for `args` at the root of the checkout, without its last newline. */
const git = (...args) => execFileSync("git", args, { cwd: repoRoot, encoding: "utf8" }).trimEnd()

const tablePath = path.join(repoRoot, "tests", "section-reads.json")
/** The rows a whole recording has finished, a file each, so that a stop loses only the row it was on. */
const progress = path.join(repoRoot, "build", "section-reads")

/** Run the section `key` alone, traced into `trace` or not at all, and answer its exit code, output and skips. */
const runSection = (key, trace) => {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "section-reads-"))
  const skips = path.join(scratch, "skips")
  fs.writeFileSync(skips, "")
  fs.rmSync(path.join(repoRoot, "build", "test"), { recursive: true, force: true })
  const calls = `${FILE_CALLS} ${CWD_CALLS}`.replaceAll(/(\w+) ?/g, "?$1,").slice(0, -1)
  const strace = [
    "strace",
    "-f",
    "--seccomp-bpf",
    "-qq",
    "-y",
    "-Y",
    "-s",
    "4096",
    "-e",
    "signal=none",
    "-e",
    `trace=${calls}`,
  ]
  const run = [process.execPath, "tests/run.js", "--sections", key]
  const [command, ...args] = trace === undefined ? run : [...strace, "-o", trace, ...run]
  const tmp = path.join(scratch, "tmp")
  fs.mkdirSync(tmp)
  const { status, stdout, stderr } = spawnSync(command, args, {
    cwd: repoRoot,
    encoding: "utf8",
    env: {
      ...process.env,
      TMPDIR: tmp,
      XDG_CACHE_HOME: path.join(scratch, "cache"),
      NISH_SKIP_REPORT: skips,
      // The suite's own check of the rows reads std/, which would be taken for the section's reads.
      SECTION_READS_RECORDING: "1",
    },
    maxBuffer: 2 ** 30,
  })
  const skipped = fs.readFileSync(skips, "utf8").split("\n").filter(Boolean)
  fs.rmSync(scratch, { recursive: true, force: true })
  return {
    passed: status === 0,
    output: `${stdout}${stderr}`,
    skipped: skipped.map((line) => JSON.parse(line).reason),
  }
}

const fail = (message) => {
  console.error(`section-reads: ${message}`)
  process.exit(1)
}

/** The row of `key`, or of start-up, from a run of its own; it says what the run skipped. */
const record = async (key, keys, tracked, index) => {
  if (BY_HAND[key] !== undefined) {
    const { reason, ...byHand } = BY_HAND[key]
    console.log(`${key}: by hand, since ${reason}`)
    return { traced: false, ...byHand }
  }
  const started = Date.now()
  // Any section gives the start-up row; the compiler is built anew for it, since a kept one is only copied.
  const section = key === "startup" ? keys[0] : key
  if (key === "startup") {
    fs.rmSync(path.join(repoRoot, "build", "cache", "compiler-under-test"), { recursive: true, force: true })
  }
  const trace = path.join(progress, `${key}.trace`)
  const run = runSection(section, trace)
  if (!run.passed) {
    const log = path.join(progress, `${key}.log`)
    fs.writeFileSync(log, run.output)
    fail(
      runSection(section).passed
        ? `${key} passes, but not under strace (${log}): give it a row in BY_HAND, with the reason`
        : `${key} fails here (${log}), so its reads would be a failing run's: fix it, or give it a row in BY_HAND`
    )
  }
  const { reads, line, end } = traceReader()
  for await (const text of readline.createInterface({ input: fs.createReadStream(trace) })) {
    line(text)
  }
  end()
  fs.rmSync(trace)
  if (!reads.started) {
    fail(`the run of ${key} never opened ${START_MARK}, which tests/run.js does before its first section`)
  }
  const mine = key === "startup" ? reads.startup : reads.section
  const row = rowOf(mine, repoRoot, tracked, index)
  const size = row.everything ? "everything" : `${row.files.length} names`
  console.log(`${key}: ${size}, ${Math.round((Date.now() - started) / 1000)} s`)
  for (const skip of run.skipped) {
    console.log(`  skipped here: ${skip}`)
  }
  for (const file of git("ls-files", "-z", "--others", "--exclude-standard").split("\0")) {
    if (file !== "" && mine.files.has(path.join(repoRoot, file))) {
      console.log(`  read, but not in the row until git tracks it: ${file}`)
    }
  }
  return row
}

const main = async (named) => {
  const keys = sectionKeys(repoRoot)
  const unknown = named.filter((key) => key !== "startup" && !keys.includes(key))
  if (unknown.length > 0) {
    fail(`no such section: ${unknown.join(", ")}`)
  }
  if (spawnSync("strace", ["-V"]).status !== 0) {
    fail("strace is missing, and it is what sees the reads: `apt-get install -y strace` (Linux only)")
  }
  fs.mkdirSync(progress, { recursive: true })
  const tracked = trackedFiles(repoRoot)
  const index = path.resolve(repoRoot, git("rev-parse", "--git-path", "index"))
  const old = fs.existsSync(tablePath) ? JSON.parse(fs.readFileSync(tablePath, "utf8")) : { sections: {} }
  // A whole recording starts from no rows, so a section that is gone takes its row with it.
  const table = named.length > 0 ? old : { sections: {} }
  const whole = named.length === 0
  for (const key of whole ? ["startup", ...keys] : named) {
    const kept = path.join(progress, `${key}.json`)
    const isKept = whole && fs.existsSync(kept)
    const row = isKept ? JSON.parse(fs.readFileSync(kept, "utf8")) : await record(key, keys, tracked, index)
    if (whole) {
      fs.writeFileSync(kept, JSON.stringify(row))
    }
    if (key === "startup") {
      table.startup = row
    } else {
      table.sections[key] = row
    }
  }
  fs.writeFileSync(tablePath, render(table))
  if (whole) {
    fs.rmSync(progress, { recursive: true, force: true })
  }
  console.log("wrote tests/section-reads.json")
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // No top-level await, so that the suite can `require` what imports this file (tests/suite/harness.js).
  main(process.argv.slice(2)).catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
}
