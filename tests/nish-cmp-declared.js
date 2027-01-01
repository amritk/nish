/**
 * Reads `tests/nish-cmp/`, where each change declares the output differences it
 * means to make in a file of its own, so two pull requests that both move the
 * compiler's output do not conflict in one list. `tests/nish-cmp.js` puts what
 * this returns in front of its own `DECLARED`. `tests/nish-cmp/README.md` is
 * the format.
 *
 * Whatever is wrong with the directory is an error that stops the run, never a
 * file left out: a declaration nobody loaded looks the same as one nobody wrote
 * until the comparison fails on a difference its author did declare.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

/** Where the per-change files live. */
const declaredDirectory = path.join(path.dirname(fileURLToPath(import.meta.url)), "nish-cmp")

const FIELDS = new Set(["program", "file", "undo", "arch", "changelog", "why"])

/** The rows the `nish-cmp` job runs on, by the `process.arch` of each: the values `arch` takes. */
const ROWS = new Map([
  ["x64", "x86_64-linux"],
  ["arm64", "aarch64-linux"],
])

/** The row this run stands for, or the bare architecture of a machine that is neither. */
const thisRow = ROWS.get(process.arch) ?? process.arch

/** Why an entry's `arch` may not stand, or null. Without one, the entry is about every row. */
const archProblem = (entry) =>
  "arch" in entry && ![...ROWS.values()].includes(entry.arch)
    ? `has an "arch" that is not a row of the nish-cmp job (${[...ROWS.values()].join(" or ")})`
    : null

/**
 * `entries` split by whether `row` judges them. One about another row excuses
 * nothing here and is not called stale: this run cannot see what it declares.
 */
const byRow = (entries, row = thisRow) => ({
  here: entries.filter((entry) => entry.arch === undefined || entry.arch === row),
  elsewhere: entries.filter((entry) => entry.arch !== undefined && entry.arch !== row),
})

/**
 * The two names a difference is keyed on, or the text of its `undo`, as one
 * string no path can spell twice. The row is part of it: an output that moved
 * on both rows for different reasons has an entry for each.
 */
const placeOf = (entry) =>
  JSON.stringify([
    ...(entry.undo === undefined ? [entry.program ?? null, entry.file ?? null] : [String(entry.undo)]),
    entry.arch ?? null,
  ])

/** What makes two entries one declaration: the place, and the note that announces it. */
const keyOf = (entry) => `${placeOf(entry)} ${entry.changelog}`

const isWords = (value) => typeof value === "string" && value.trim() !== ""

/**
 * Why one entry may not stand, or null. Narrower than the shared list allows:
 * a file names a program and a file, or carries an `undo`, so an entry here
 * never excuses one file in every program.
 */
const entryProblem = (entry) => {
  if (entry === null || typeof entry !== "object" || Array.isArray(entry)) {
    return "is not an object"
  }
  for (const key of Object.keys(entry)) {
    if (!FIELDS.has(key)) {
      return `has a field nish-cmp does not know, "${key}"`
    }
  }
  for (const key of ["changelog", "why"]) {
    if (!isWords(entry[key])) {
      return `has no "${key}"`
    }
  }
  const problem = archProblem(entry)
  if (problem !== null) {
    return problem
  }
  if ("undo" in entry) {
    if (typeof entry.undo !== "function") {
      return 'has an "undo" that is not a function'
    }
    // An `undo` is tried on every file, so a name beside it would read as a
    // limit that nothing applies.
    return "program" in entry || "file" in entry
      ? 'has an "undo" and a "program" or "file", which an undo ignores'
      : null
  }
  for (const key of ["program", "file"]) {
    if (!isWords(entry[key])) {
      return `has no "${key}", and no "undo"`
    }
  }
  return null
}

/** Why one module's exports may not stand, or null. */
const moduleProblem = (exported) => {
  // A second list under another name would be read by nobody.
  const names = Object.keys(exported)
  if (names.length !== 1 || names[0] !== "declared") {
    return `must export "declared" and nothing else, and exports ${names.length === 0 ? "nothing" : names.join(", ")}`
  }
  if (!Array.isArray(exported.declared) || exported.declared.length === 0) {
    return 'exports a "declared" that is not a list with an entry in it'
  }
  const places = new Set()
  for (const [i, entry] of Array.from(exported.declared).entries()) {
    const problem = entryProblem(entry)
    if (problem !== null) {
      return `entry ${i + 1} ${problem}`
    }
    if (entry.undo !== undefined) {
      continue
    }
    if (places.has(placeOf(entry))) {
      return `entry ${i + 1} declares ${entry.program} ${entry.file} a second time`
    }
    places.add(placeOf(entry))
  }
  return null
}

/**
 * Every entry of every file in `directory`, in file-name order, with the file
 * each came from: `{ entries, sources }`, or `{ error }`. `shared` is the list
 * the entries go in front of, so an entry copied into a file and left behind in
 * the list is found too.
 *
 * Two files may name the same program and file for different release notes: two
 * pull requests can each move one output, and the second to merge must not turn
 * `main` red. The same place for the same note is a copy, and is refused.
 */
const loadDeclared = async (directory, shared = []) => {
  const label = path.basename(directory)
  let found
  try {
    found = fs.readdirSync(directory, { withFileTypes: true })
  } catch (error) {
    return { error: `the declarations directory ${label}/ could not be read: ${error.message}` }
  }
  const files = []
  for (const item of found) {
    if (item.isFile() && item.name === "README.md") {
      continue
    }
    if (!item.isFile() || !/^[a-z0-9]+(-[a-z0-9]+)*\.js$/.test(item.name)) {
      return {
        error: `${label}/${item.name} would not be loaded: only kebab-case .js files (and README.md) belong there`,
      }
    }
    files.push(item.name)
  }
  files.sort()

  const entries = []
  const sources = new Map()
  const seen = new Map()
  for (const entry of shared) {
    if (entry.undo === undefined) {
      seen.set(keyOf(entry), "the shared DECLARED list")
    }
  }
  for (const name of files) {
    const source = `${label}/${name}`
    let exported
    try {
      exported = await import(pathToFileURL(path.join(directory, name)).href)
    } catch (error) {
      return { error: `${source} could not be loaded: ${error?.message ?? error}` }
    }
    const problem = moduleProblem(exported)
    if (problem !== null) {
      return { error: `${source} ${problem}` }
    }
    for (const entry of exported.declared) {
      if (entry.undo === undefined) {
        const before = seen.get(keyOf(entry))
        if (before !== undefined) {
          return {
            error: `${source} declares ${entry.program} ${entry.file} for "${entry.changelog}", and so does ${before}`,
          }
        }
        seen.set(keyOf(entry), source)
      }
      entries.push(entry)
      sources.set(entry, source)
    }
  }
  return { entries, sources }
}

/**
 * The entries of `mine` that `base` does not have, both as `loadDeclared`
 * answers them: `{ entries, reworded }`. An entry is the base's when the base
 * has its place for the same note, whichever file holds it, so renaming a file
 * adds nothing. `reworded` is the added ones whose own file already declares
 * that place on the base: the note was corrected, no output need have moved. It
 * is in force like any added entry, so it also excuses an output that did move
 * there: the reader of its new note is told about both.
 */
const addedSince = (mine, base) => {
  const filed = (entry, { sources }) => JSON.stringify([placeOf(entry), sources.get(entry)])
  const notes = new Set(base.entries.map(keyOf))
  const files = new Set(base.entries.map((entry) => filed(entry, base)))
  const entries = mine.entries.filter((entry) => !notes.has(keyOf(entry)))
  return { entries, reworded: new Set(entries.filter((entry) => files.has(filed(entry, mine)))) }
}

export { addedSince, archProblem, byRow, declaredDirectory, loadDeclared, thisRow }
