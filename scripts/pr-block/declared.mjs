/**
 * The `nish-cmp` declarations a pull request adds.
 *
 * A declaration file is a program the author wrote, and running it is the only
 * way to know what it declares. Each one is therefore loaded in a process of
 * its own (`load-declared.mjs`): whatever it does to the globals there, it can
 * change what is read from itself and from no other file.
 */
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { addedSince } from "../../tests/nish-cmp-declared.js"
import { pool, run } from "../../tests/pool.js"
import { fileAt, listFiles } from "./git.mjs"
import { NAME, objectLiterals } from "./source.mjs"
import { Refusal } from "./text.mjs"

const DIRECTORY = "tests/nish-cmp"
const LOADER = path.join(import.meta.dirname, "load-declared.mjs")
const LOAD_TIMEOUT_MS = 60_000

export const isDeclaredFile = (file) => file.startsWith(`${DIRECTORY}/`) && file.endsWith(".js")

/** What one file declares, as plain data. */
const loadFile = async (tree, file, out) => {
  const { status, stderr } = await run(process.execPath, [LOADER, path.join(tree, file), out], {
    encoding: "utf8",
    timeout: LOAD_TIMEOUT_MS,
  })
  let declared
  try {
    declared = JSON.parse(fs.readFileSync(out, "utf8"))
  } catch {
    throw new Refusal(`${file} could not be loaded (exit ${status}): ${stderr.trim().slice(0, 2000)}`)
  }
  const isPlain = (entry) =>
    typeof entry?.why === "string" &&
    typeof entry.changelog === "string" &&
    ["program", "file", "arch", "undo"].every((key) => ["string", "undefined"].includes(typeof entry[key])) &&
    (entry.undo !== undefined || (entry.program !== undefined && entry.file !== undefined))
  if (!Array.isArray(declared) || !declared.every(isPlain)) {
    throw new Refusal(`${file} declares an entry without a program, a file, a changelog and a why`)
  }
  return declared
}

/** Writes the declarations of `commit` to `dir`, where their imports find what they find in the checkout. */
const writeTree = (root, commit, dir) => {
  const files = listFiles(root, commit, DIRECTORY).filter(isDeclaredFile)
  for (const file of ["package.json", ...files]) {
    const text = fileAt(root, commit, file)
    if (text !== undefined) {
      fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })
      fs.writeFileSync(path.join(dir, file), text)
    }
  }
  return files
}

/** The declarations of `commit` in the shape `addedSince` takes. */
const loadCommit = async (root, commit, dir) => {
  const files = writeTree(root, commit, dir)
  const lists = await pool(files, os.availableParallelism(), (file, i) =>
    loadFile(dir, file, path.join(dir, `${i}.json`))
  )
  const entries = lists.flat()
  const sources = new Map(lists.flatMap((list, i) => list.map((entry) => [entry, files[i]])))
  return { entries, sources }
}

/** The entries of `head` that `base` has not, each with its `source` file and whether it only rewords one. */
export const addedEntries = async (root, base, head) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-pr-block-"))
  try {
    const mine = await loadCommit(root, head, path.join(dir, "head"))
    const { entries, reworded } = addedSince(mine, await loadCommit(root, base, path.join(dir, "base")))
    return entries.map((entry) => ({
      ...entry,
      source: mine.sources.get(entry),
      reworded: reworded.has(entry),
    }))
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

const SHOWN = ["program", "file", "why"]
/**
 * Fields a literal may hold beside those: `nish-cmp` reads them, and refuses any
 * other. The block does not show them, so each has to be a string or a name, and
 * not code.
 */
const UNSHOWN = ["changelog", "arch"]

/**
 * Where a file spells one of `entries` out. An entry the file computes is still
 * shown, but no line of the file is that entry, so its lines stay unaccounted for.
 */
export const spansOfEntries = (file, text, entries) =>
  objectLiterals(file, text)
    .filter(
      ({ fields }) =>
        [...fields].every(
          ([name, value]) =>
            (typeof value === "string" && [...SHOWN, ...UNSHOWN].includes(name)) ||
            (value === NAME && UNSHOWN.includes(name))
        ) && entries.some((e) => e.source === file && SHOWN.every((name) => e[name] === fields.get(name)))
    )
    .map(({ span }) => span)
