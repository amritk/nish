#!/usr/bin/env node
// Bring `origin/main` into the current branch and regenerate every generated
// file the merge can have staled.
//
// `ROWS` below is the one table of those files: what makes each stale, what is
// written, the command and its check. The files are written by their
// generators, never by hand (CLAUDE.md, "Generated files"), and a merge that
// reports no conflict regenerates too (.claude/selfhost.md, "The goldens"),
// because two changes to different modules can still move the same golden
// without a textual conflict (#549 after #547). `tests/shard-costs.json` and
// `tests/section-reads.json` are measured rather than generated from source,
// so they are not in the table.
//
//   npm run sync-main                 fetch, merge, regenerate, stage
//   npm run sync-main -- --continue   after resolving the other conflicts by hand
//
// A row runs when a path it reads or writes moved on either side since the
// merge base, or was edited while a conflict was resolved. The rows share
// `build/`, so they run one at a time, and the compiler is built once from the
// merged source before them when one of them runs it.
//
// A conflicted path that a command writes whole is taken out of the index and
// the working tree, so regeneration writes it fresh. A file a command writes
// only a part of is not: `scalar.config.json` and `docs/IR_COOKBOOK.md` hold
// hand-written text around the generated part. Nor is the differential store:
// its rewrites are frozen, not regenerable (the rewriter typed them with
// stage0's checker), and `--update` would answer a deleted `rewrites.txt` by
// moving every program into the unfrozen register. A conflict there, or
// anywhere else -- source, docs, a tracked `.ll` -- is a real one: the script
// names it and stops with the merge still open, and `--continue` picks up from
// there once it is resolved and `git add`ed. The script never commits: it
// stages the regenerated files and prints their stat, and the diff is read
// before `git commit --no-edit` finishes the merge.
//
// Two seeds are used. `npm run build` takes `NISH_BOOTSTRAP`, then
// `build/seed/bin/nish`, which it fetches when it is not there;
// `tests/self/goldens.js` takes `NISH_BOOTSTRAP`, then `build/nish`.
//
// Exit 0 when the files are regenerated and staged, 1 when a conflict outside
// them needs resolving or a command failed, 2 on a usage error or a working
// tree that is not clean.
import { spawnSync } from "node:child_process"
import { rmSync } from "node:fs"
import path from "node:path"

/** The directories `tests/self/corpus.js` takes programs from. */
const CORPUS = [
  "bench",
  "docs/cookbook",
  "examples",
  "src",
  "std",
  "tests/cases",
  "tests/differential/corpus",
  "tests/parser",
]

/**
 * Every generated file. In a path, `*` stands for any run of characters, `/`
 * included (unlike `scripts/ci-scope.mjs`'s globs), and a trailing `/` for
 * everything under the directory.
 *
 * - `reads`: the paths that make the files stale. What the compiler under
 *   `src/` answers is in the files of a `compiler` row, so `src/` is one.
 * - `whole`: the paths the command writes from nothing. A file in conflict
 *   under one is deleted, so none may cover a file the command does not write.
 * - `partly`: the paths it writes a part of, or cannot write again.
 * - `command`: as CLAUDE.md spells it, run by bash at the root.
 * - `check`: exits non-zero on a stale file.
 * - `compiler`: the command runs `build/nish`.
 * - `checkFirst`: the check is cheap and the command writes a new binary for
 *   every compiler, so it runs only when the check fails.
 */
export const ROWS = [
  {
    reads: [...CORPUS.flatMap((dir) => [`${dir}/*.ts`, `${dir}/*.args`, `${dir}/*/args`]), "tests/self/"],
    // Not `support.txt` beside them: `tests/self/support-oracle.js` writes it,
    // from answers recorded while stage0 could still give them.
    whole: [
      "tests/self/goldens/checked/",
      "tests/self/goldens/diagnostics.txt",
      "tests/self/goldens/symbols.txt",
      "tests/self/goldens/types.txt",
    ],
    partly: [],
    command: "node tests/self/goldens.js --update",
    check: "node tests/self/goldens.js",
  },
  {
    reads: ["tests/cases/*.ts", "tests/cases/*.args", "tests/differential/"],
    whole: [],
    partly: ["tests/differential/goldens/"],
    command: "node tests/differential/goldens.js --update",
    check: "node tests/differential/goldens.js --fresh",
  },
  {
    reads: [
      "docs/LANGUAGE.md",
      "runtime/nish.d.ts",
      "schemas/",
      "scripts/codes-registry.js",
      "scripts/flat-lists.mjs",
      "scripts/gen-reference.mjs",
      "scripts/language-pages.mjs",
      "scripts/route-head.mjs",
      "scripts/typedoc-nish-widths.mjs",
      "scripts/undocumented.txt",
      "src/diagnostics/",
      "src/driver/",
      "std/",
      "tests/wordings/",
    ],
    whole: ["docs/reference/"],
    partly: ["scalar.config.json"],
    command: "node scripts/gen-reference.mjs",
    check: "node scripts/gen-reference.mjs --check",
  },
  {
    reads: ["docs/cookbook/", "src/", "std/"],
    whole: [],
    partly: ["docs/IR_COOKBOOK.md"],
    command: "NISH=build/nish bash docs/cookbook/regen.sh",
    check: "NISH=build/nish bash docs/cookbook/regen.sh --check",
    compiler: true,
  },
  {
    reads: [
      "examples/break-web/",
      "runtime/page*.mjs",
      "runtime/runtime-wasm.c",
      "runtime/wasm-memories.mjs",
      "scripts/build.sh",
      "src/",
      "std/",
    ],
    whole: ["docs/site/break/"],
    partly: [],
    command: "node examples/break-web/build.mjs",
    check: "node examples/break-web/build.mjs --check",
    compiler: true,
    checkFirst: true,
  },
  {
    reads: [
      "docs/site/mark.svg",
      "examples/gfx/demos/",
      "runtime/nish.h",
      "runtime/page*.mjs",
      "runtime/runtime-cross.c",
      "runtime/runtime-parallel.c",
      "runtime/runtime-wasm.c",
      "runtime/wasm-memories.mjs",
      "scripts/build.sh",
      "src/",
      "std/",
    ],
    whole: ["demos/"],
    partly: [],
    command: "node examples/gfx/demos/build.mjs",
    check: "node examples/gfx/demos/build.mjs --check",
    compiler: true,
  },
]

const root = path.resolve(import.meta.dirname, "..")

const run = (cmd, args) => spawnSync(cmd, args, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 })

/** Run git, with a path's non-ASCII letters as they are, and stop the script when it fails. */
const git = (...args) => {
  const r = run("git", ["-c", "core.quotePath=false", ...args])
  if (r.status !== 0) {
    fail(1, `git ${args.join(" ")} failed:\n${r.stderr}`)
  }
  return r.stdout
}

const lines = (text) => text.split("\n").filter((line) => line.length > 0)

const fail = (code, message) => {
  process.stderr.write(`sync-main: ${message.trimEnd()}\n`)
  process.exit(code)
}

const merging = () => run("git", ["rev-parse", "-q", "--verify", "MERGE_HEAD"]).status === 0

/** Whether `file` is one of `paths`, spelled as `ROWS` spells them. */
const matches = (file, paths) =>
  paths.some((spec) => {
    const [head, tail] = (spec.endsWith("/") ? `${spec}*` : spec).split("*")
    return tail === undefined ? file === spec : file.startsWith(head) && file.endsWith(tail)
  })

/** Run a row's command, or the build before them, and stop with its output when it fails. */
const generate = (command) => {
  process.stdout.write(`sync-main: ${command}\n`)
  const r = run("bash", ["-c", command])
  if (r.status !== 0) {
    process.stdout.write(r.stdout)
    process.stderr.write(r.stderr)
    // With no merge open the tree had no changes, so all there is to put back
    // is what the commands before this one wrote.
    const next = merging()
      ? "the merge is left open"
      : "`git restore .` puts back the files it rewrote (a new one can stay), and then this can be run again"
    fail(1, `\`${command}\` exited ${r.status ?? r.signal}; ${next}`)
  }
  const tail = lines(r.stdout).at(-1)
  if (tail !== undefined) {
    process.stdout.write(`  ${tail}\n`)
  }
}

/**
 * Stop on an untracked file a generator reads: what is made from it would be
 * staged without it. One under a written path is a generator's own.
 */
const refuseUntracked = (remedy) => {
  const untracked = lines(git("ls-files", "--others", "--exclude-standard")).filter((file) =>
    ROWS.some((row) => matches(file, row.reads) && !matches(file, [...row.whole, ...row.partly]))
  )
  if (untracked.length > 0) {
    const listed = untracked.map((file) => `  ${file}\n`).join("")
    fail(2, `a generated file is made from these untracked files; ${remedy} or move them first:\n\n${listed}`)
  }
}

/** Fetch `origin/main` and start the merge, which stays uncommitted. */
const merge = () => {
  if (merging()) {
    fail(2, "a merge is already in progress; resolve it and run with --continue")
  }
  if (lines(git("status", "--porcelain", "--untracked-files=no")).length > 0) {
    fail(2, "the working tree has uncommitted changes; commit or stash them first")
  }
  refuseUntracked("commit")
  git("fetch", "origin", "main")
  // A conflict makes `git merge` exit 1, which `settleConflicts` handles, so
  // its status is not git()'s to judge.
  const merged = run("git", ["merge", "--no-commit", "origin/main"])
  process.stdout.write(merged.stdout)
  if (merged.status !== 0 && !merging()) {
    fail(1, `git merge origin/main failed:\n${merged.stderr}`)
  }
}

/** Take out the conflicted files a command writes whole, and stop on any other conflict. */
const settleConflicts = () => {
  const whole = ROWS.flatMap((row) => row.whole)
  const unmerged = lines(git("diff", "--name-only", "--diff-filter=U"))
  const regenerate = unmerged.filter((file) => matches(file, whole))
  if (regenerate.length > 0) {
    git("rm", "--cached", "-q", "--", ...regenerate)
    for (const file of regenerate) {
      rmSync(path.join(root, file), { force: true })
    }
    process.stdout.write(`sync-main: ${regenerate.length} conflicted generated file(s) left to regenerate\n`)
  }
  const real = unmerged.filter((file) => !regenerate.includes(file))
  if (real.length > 0) {
    fail(
      1,
      "these conflicts cannot be regenerated, so resolve them by hand:\n\n" +
        real.map((file) => `  ${file}\n`).join("") +
        "\nthen `git add` them and run `npm run sync-main -- --continue`"
    )
  }
}

/**
 * The rows a moved path can have staled. A conflict resolved by hand can put
 * back the merge base's text, or edit a file neither side did, so both sides
 * and the working tree are each compared with the base.
 */
const dueRows = () => {
  const theirs = merging() ? "MERGE_HEAD" : "origin/main"
  const base = git("merge-base", "HEAD", theirs).trim()
  const since = (...to) => lines(git("diff", "--name-only", "--no-renames", base, ...to))
  const moved = [...since("HEAD"), ...since(theirs), ...since()]
  return ROWS.filter((row) =>
    moved.some((file) => matches(file, [...row.reads, ...row.whole, ...row.partly]))
  )
}

/** Say what is left to do by hand, when something is. */
const finish = (staged) => {
  if (merging()) {
    process.stdout.write("\nRead the staged diff, then finish the merge: git commit --no-edit\n")
  } else if (staged) {
    process.stdout.write("\nRead the staged diff, then commit it.\n")
  }
}

const main = (argv) => {
  const unknown = argv.filter((arg) => arg !== "--continue")
  if (unknown.length > 0) {
    fail(2, `unknown argument ${unknown[0]}; usage: npm run sync-main [-- --continue]`)
  }
  if (!argv.includes("--continue")) {
    merge()
  } else if (!merging()) {
    fail(2, "--continue needs a merge in progress, and there is none")
  } else {
    refuseUntracked("`git add`")
  }
  settleConflicts()

  const due = dueRows()
  if (due.length === 0) {
    process.stdout.write("sync-main: nothing a generated file is made from moved\n")
    finish(false)
    return
  }
  // The index as the merge left it, so the stat below shows what regeneration
  // moved rather than everything `main` brought in.
  const merged = git("write-tree").trim()
  if (due.some((row) => row.compiler)) {
    generate("npm run build")
  }
  for (const row of due) {
    if (row.checkFirst && run("bash", ["-c", row.check]).status === 0) {
      process.stdout.write(`sync-main: ${row.check}\n  up to date\n`)
    } else {
      generate(row.command)
    }
  }

  const written = due.flatMap((row) => [...row.whole, ...row.partly])
  git("add", "-A", "--", ...written)
  const stat = git("diff", "--cached", "--stat", merged, "--", ...written)
  process.stdout.write(stat.length > 0 ? stat : "sync-main: regeneration moved no file\n")
  process.stdout.write(`\nTo check them again:\n${due.map((row) => `  ${row.check}\n`).join("")}`)
  finish(stat.length > 0)
}

if (path.resolve(process.argv[1] ?? "") === import.meta.filename) {
  main(process.argv.slice(2))
}
