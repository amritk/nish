/** What the block reads from git: two trees and the lines between them. */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { Refusal } from "./text.mjs"

/** Every setting of the machine that could change a byte of a diff, put back to git's own default. */
const PLAIN = [
  "core.quotePath=true",
  "core.attributesFile=/dev/null",
  "diff.algorithm=myers",
  // git pairs lines differently without context, so a count taken with it would
  // not be the count of the lines that are listed.
  "diff.context=0",
  "diff.indentHeuristic=true",
  "diff.interHunkContext=0",
  "diff.noprefix=false",
  "diff.mnemonicPrefix=false",
  "diff.orderFile=/dev/null",
  "diff.suppressBlankEmpty=false",
].flatMap((setting) => ["-c", setting])

/** The tree with nothing in it: attributes read from it cannot make git call a file binary to hide its lines. */
const EMPTY_TREE = "4b825dc642cb6eb9a060e54bf8d69288fbee4904"

/** The tree's own `.gitmodules` can say `ignore = all`, and git then leaves a moved submodule out. */
const ALL_SUBMODULES = "--ignore-submodules=none"

const spawnGit = (root, args) => {
  const result = spawnSync("git", [`--attr-source=${EMPTY_TREE}`, ...PLAIN, ...args], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 2 ** 29,
  })
  if (result.error !== undefined) {
    throw result.error
  }
  return result
}

const git = (root, ...args) => {
  const { status, stdout, stderr } = spawnGit(root, args)
  if (status !== 0) {
    throw new Error(`git ${args.join(" ")} failed: ${stderr.trim()}`)
  }
  return stdout
}

/** Refuses a tree whose files are not the commit's, as the block describes the commit. */
export const requireClean = (root) => {
  const changed = git(root, "status", "--porcelain", "--untracked-files=all", ALL_SUBMODULES).trimEnd()
  if (changed !== "") {
    throw new Refusal(
      `commit your changes first; the block describes a commit, and these differ:\n${changed}`
    )
  }
}

export const headCommit = (root) => git(root, "rev-parse", "HEAD").trim()

/** The commit the pull request starts from: the merge base of `base` and the current commit. */
export const mergeBase = (root, base) => {
  const { status, stdout, stderr } = spawnGit(root, ["merge-base", "--end-of-options", base, "HEAD"])
  if (status === 0) {
    return stdout.trim()
  }
  // A clone of one branch does not fetch the others unless they are named.
  const [, branch] = /^origin\/(.+)$/.exec(base) ?? []
  const source = branch === undefined ? "origin" : `origin ${branch}:refs/remotes/origin/${branch}`
  if (git(root, "rev-parse", "--is-shallow-repository").trim() === "true") {
    throw new Refusal(
      `this clone is shallow and does not reach where the branch left ${base}. Run: git fetch --unshallow ${source}`
    )
  }
  throw new Refusal(
    `no commit is in both ${base} and this branch${stderr === "" ? "" : ` (${stderr.trim()})`}. Run: git fetch ${source}`
  )
}

/** The paths of `commit` under `prefixes`. */
export const listFiles = (root, commit, ...prefixes) =>
  git(root, "ls-tree", "-r", "-z", "--name-only", commit, "--", ...prefixes)
    .split("\0")
    .filter((file) => file !== "")

/** The text of a checked-out `file`, or undefined when there is no regular file of that name. */
export const fileInTree = (root, file) => {
  const full = path.join(root, file)
  return fs.lstatSync(full, { throwIfNoEntry: false })?.isFile() ? fs.readFileSync(full, "utf8") : undefined
}

/** The text of `file` at `commit`, or undefined when it has no such file. */
export const fileAt = (root, commit, file) =>
  listFiles(root, commit, file).includes(file)
    ? git(root, "cat-file", "blob", `${commit}:${file}`)
    : undefined

const DIFF = [
  "--no-renames",
  "--no-ext-diff",
  "--no-textconv",
  "--no-color",
  "--submodule=short",
  ALL_SUBMODULES,
]

/** The lines of each `diff --git` section of a patch without context, in the patch's order. */
const readSections = (patch) => {
  const sections = []
  const rows = patch.split("\n")
  for (let at = 0; at < rows.length; at++) {
    const row = rows[at]
    if (row.startsWith("diff --git ")) {
      sections.push({ binary: false, lines: [] })
      continue
    }
    const section = sections.at(-1)
    if (/^Binary files .* differ$/.test(row)) {
      section.binary = true
      continue
    }
    const hunk = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(row)
    if (hunk === null) {
      continue
    }
    // The header says how many rows follow, so a row that looks like a header
    // of the next file is still read as the content it is.
    const sides = [
      { side: "-", first: Number(hunk[1]), count: Number(hunk[2] ?? 1) },
      { side: "+", first: Number(hunk[3]), count: Number(hunk[4] ?? 1) },
    ]
    for (const { side, first, count } of sides) {
      for (let i = 0; i < count; i++) {
        at += 1
        if (rows[at]?.[0] !== side) {
          throw new Error(`cannot read git's diff: ${row} is followed by ${rows[at]}`)
        }
        section.lines.push({ side, number: first + i })
      }
      if (rows[at + 1]?.startsWith("\\ ")) {
        at += 1
      }
    }
  }
  return sections
}

const ABSENT = "000000"
const KINDS = new Map([
  ["120000", "symlink"],
  ["160000", "submodule"],
])

/** What the line numbers of a file leave unsaid, for the reader to be told by name. */
const notesOf = (entry, { binary, lines }) => {
  const notes = []
  const kind = KINDS.get(entry.newMode) ?? KINDS.get(entry.oldMode)
  if (kind !== undefined) {
    notes.push(kind)
  }
  if (binary) {
    notes.push("binary")
  }
  if (entry.oldMode !== ABSENT && entry.newMode !== ABSENT && entry.oldMode !== entry.newMode) {
    notes.push(`mode changed from ${entry.oldMode} to ${entry.newMode}`)
  }
  if (lines.length === 0 && notes.length === 0) {
    notes.push("empty file")
  }
  return notes
}

/**
 * Every file that differs between two commits: `{ file, status, notes, lines }`,
 * where `status` is git's letter and `lines` are `{ side, number }`, an added
 * line by its number in the new file and a deleted one by its number in the old.
 */
export const readDiff = (root, base, head) => {
  const raw = git(root, "diff", "--raw", "-z", "--no-abbrev", ...DIFF, base, head).split("\0")
  const sections = readSections(git(root, "diff", "-U0", ...DIFF, base, head))
  const files = []
  for (let i = 0; i + 1 < raw.length; i += 2) {
    const [oldMode, newMode, , , status] = raw[i].slice(1).split(" ")
    const parts = sections.splice(0, status === "T" ? 2 : 1)
    const section = {
      binary: parts.some((part) => part.binary),
      lines: parts.flatMap((part) => part.lines),
    }
    files.push({
      file: raw[i + 1],
      status,
      notes: notesOf({ oldMode, newMode }, section),
      lines: section.lines,
    })
  }
  if (sections.length > 0) {
    throw new Error(`git's diff holds ${sections.length} more files than its list does`)
  }
  return files
}

/** How many lines git itself says differ, to hold the placed lines against. */
export const countDiff = (root, base, head) =>
  git(root, "diff", "--numstat", "-z", ...DIFF, base, head)
    .split("\0")
    .filter((row) => row !== "")
    .flatMap((row) => row.split("\t", 2))
    .reduce((sum, count) => sum + (count === "-" ? 0 : Number(count)), 0)
