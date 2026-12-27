// The generator `main.ts` measures: a batch of output files is open at once
// and every one of them is appended to on two passes, so none is finished
// before the batch is. `regionBatch` gives each file a region of its own and
// does its file I/O inside it; `arenaBatch` runs the same functions over parts
// in the process's arena.
//
// A region's memory is outside the process arena, so the mark does not observe
// `free`: it stands still without it too. What pins `free` is tests/run.js,
// "100,000 freed ten times leave the resident set flat".
import { Region, enter, enterWith, free, regionWith } from "nish:region"

/** Files open at once. */
export const OPEN: i32 = 4
/** Fragments a pass appends to each file. */
const FRAGMENTS: i32 = 8

/**
 * Where the files of slot `slot` go: a batch overwrites the one before it.
 * `build/test/` itself, because it is the one directory both tests/run.js and
 * tests/nish/run.ts create. They build this program in different places, so
 * the directory it is built in has no name they share.
 */
const pathOf = (slot: i32): string => `build/test/region_file_io_link_${slot}.txt`

/** One output file: its number, and the parts gathered for it so far. */
class Target {
  file: i32
  parts: string[]
  constructor(file: i32) {
    this.file = file
    this.parts = []
    this.parts.push(`// file ${file}\n`)
  }
}

const open = (file: i32): Target => new Target(file)

/** Appends one pass's fragments, each a fresh string where the target lives. */
const append = (t: Target, pass: i32): i32 => {
  for (let k: i32 = 0; k < FRAGMENTS; k++) {
    t.parts.push(`export const p${pass}_${k} = ${t.file}\n`)
  }
  return t.parts.length
}

/** Writes the file, reads it back and compares: the bytes written, or -1. */
const save = (t: Target): i32 => {
  const text = t.parts.join("")
  const path = pathOf(t.file % OPEN)
  if (writeFileSync(path, text).isErr()) {
    return -1
  }
  return readFileSync(path).unwrapOr("") === text ? text.length : -1
}

/** Writes one batch, each file in its own region: the bytes written, or -1. */
export const regionBatch = (first: i32): i64 => {
  const targets: Region<Target>[] = []
  for (let k: i32 = 0; k < OPEN; k++) {
    targets.push(regionWith(first + k, open))
  }
  for (let pass: i32 = 0; pass < 2; pass++) {
    for (const target of targets) {
      enterWith(target, pass, append)
    }
  }
  let bytes: i64 = 0
  for (const target of targets) {
    const wrote: i32 = enter(target, save)
    free(target)
    if (wrote < 0) {
      return -1
    }
    bytes = bytes + toI64(wrote)
  }
  return bytes
}

/** The table `arenaBatch` keeps its open targets in, for the whole run. */
export const openTable = (): Target[] => {
  const targets: Target[] = []
  for (let k: i32 = 0; k < OPEN; k++) {
    targets.push(open(k))
  }
  return targets
}

/**
 * The same batch with its targets in the process's arena. They are held in a
 * table that outlives the batch, as a generator's open files are: a batch
 * whose targets were all local would be released when this function returned,
 * and there would be no growth for a region to remove.
 */
export const arenaBatch = (targets: Target[], first: i32): i64 => {
  for (let k: i32 = 0; k < targets.length; k++) {
    targets[k] = open(first + k)
  }
  for (let pass: i32 = 0; pass < 2; pass++) {
    for (const target of targets) {
      append(target, pass)
    }
  }
  let bytes: i64 = 0
  for (const target of targets) {
    const wrote: i32 = save(target)
    if (wrote < 0) {
      return -1
    }
    bytes = bytes + toI64(wrote)
  }
  return bytes
}
