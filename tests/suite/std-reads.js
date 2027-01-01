/**
 * Which files of `std/` a section read, by their access times.
 *
 * A row of `tests/section-reads.json` that names modules of `std/` one by one
 * is only as good as the list: a change to a module that the section reaches
 * and the row leaves out would not start the section. So each run holds the
 * rows of the sections it runs to what they do. When a section starts, the
 * access time of every file and directory under `std/` is set to a day long ago, and
 * when it ends, one that has moved was read by the section or by a process it
 * started: the compiler, a script or a copy.
 *
 * Only a run on Linux does this. The rows are recorded there, and a CI mac read
 * nearly all of `std/` in a section that opens a few modules (#4544).
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

/**
 * Whether `scripts/section-reads.mjs` records this run. In a run that says it is in CI, as the
 * suite's own nested ones do, the variable counts only under a tracer, so it cannot turn the check off there.
 */
export const isRecording = (env = process.env) =>
  env.SECTION_READS_RECORDING !== undefined &&
  (env.GITHUB_ACTIONS !== "true" ||
    (process.platform === "linux" && !/^TracerPid:\s*0$/m.test(fs.readFileSync("/proc/self/status", "utf8"))))

/** Every file and directory under `dir`, itself included, as a path from `root`. */
const walk = (root, dir) => [
  dir,
  ...fs
    .readdirSync(path.join(root, dir), { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory() ? walk(root, `${dir}/${entry.name}`) : [`${dir}/${entry.name}`]
    ),
]

/** A time no file here was read at. */
const LONG_AGO = "198001010000"
/** What tells {@link LONG_AGO}, in any time zone, from the time of a read. */
const RECENT = Date.UTC(2000, 0)

/**
 * Set the access time of each of `files` to {@link LONG_AGO}. The time it was
 * last changed stays exactly as it is, which `fs.utimes` cannot do.
 */
const age = (files) => spawnSync("touch", ["-a", "-t", LONG_AGO, ...files])

/**
 * Keep git from reading `std/` because of the watch itself. Setting an access
 * time moves the time a file's entry was changed, and git reads a file again
 * when that has moved, so a section that asks `git status` would seem to read
 * every module. From here on the git of `env` goes by the time a file was
 * written and its size. The index of `root` is refreshed first: git also reads,
 * whatever it goes by, a file as young as its index, as after a checkout.
 */
export const steadyGit = (root, env = process.env) => {
  const at = Number(env.GIT_CONFIG_COUNT ?? 0)
  env[`GIT_CONFIG_KEY_${at}`] = "core.trustctime"
  env[`GIT_CONFIG_VALUE_${at}`] = "false"
  env.GIT_CONFIG_COUNT = String(at + 1)
  spawnSync("git", ["update-index", "-q", "--refresh"], { cwd: root, env })
}

/** Whether a read and a copy of a file beside `root`'s own each move its access time. */
export const keepsAccessTimes = (dir) => {
  const at = fs.mkdtempSync(path.join(dir, "std-reads-"))
  try {
    const file = path.join(at, "probe")
    fs.writeFileSync(file, "probe")
    const moves = (read) => {
      age([file])
      const before = fs.statSync(file).atimeMs
      read()
      return before < RECENT && fs.statSync(file).atimeMs > RECENT
    }
    return moves(() => fs.readFileSync(file)) && moves(() => fs.copyFileSync(file, `${file}.copy`))
  } finally {
    fs.rmSync(at, { recursive: true, force: true })
  }
}

/**
 * What each section read of `std/` that its row does not cover, as one line a
 * section: the check's failures.
 *
 * @param {Map<string, Set<string>>} reads the files each section read
 * @param {Record<string, object>} rows the rows of `tests/section-reads.json`
 * @param {(row: object, file: string) => boolean} covers whether a change to `file` starts the
 *   section with this row
 * @returns {{key: string, missing: string[]}[]} the sections whose row misses a file, and the files
 */
export const uncovered = (reads, rows, covers) =>
  [...reads]
    .map(([key, files]) => ({ key, missing: [...files].filter((f) => !covers(rows[key] ?? {}, f)).sort() }))
    .filter(({ missing }) => missing.length > 0)

/**
 * Keeps what each section reads of `watched`. `enter` ends the window of the
 * section before and begins `key`'s; `leave` ends it and begins none, for work
 * that is no section's; and `reads` ends it and gives every section's files.
 *
 * @param {{start: () => void, stop: () => {files: string[]}}} watched from {@link readsUnder}
 */
export const perSection = (watched) => {
  const reads = new Map()
  let open
  const leave = () => {
    if (open !== undefined) {
      const files = reads.get(open) ?? new Set()
      for (const file of watched.stop().files) {
        files.add(file)
      }
      reads.set(open, files)
      open = undefined
    }
  }
  return {
    enter: (key) => {
      leave()
      open = key
      watched.start()
    },
    leave,
    reads: () => {
      leave()
      return reads
    },
  }
}

/**
 * Watches `dir` under `root`. `start` begins a window and `stop` ends it with
 * the files and the directories that were read in it.
 */
export const readsUnder = (root, dir) => {
  let names = []
  return {
    start: () => {
      // The walk reads the directories, so it comes before their times are set.
      names = walk(root, dir)
      age(names.map((name) => path.join(root, name)))
    },
    stop: () => {
      const read = { files: [], dirs: [] }
      for (const name of names) {
        const now = fs.statSync(path.join(root, name), { throwIfNoEntry: false })
        if (now !== undefined && now.atimeMs > RECENT) {
          read[now.isDirectory() ? "dirs" : "files"].push(name)
        }
      }
      return read
    },
  }
}
