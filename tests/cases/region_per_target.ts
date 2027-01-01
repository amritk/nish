// A region per output file (docs/wp56-flat-memory-generators.md §2, shape 3):
// each target's fragments arrive over two passes on the operations, so no
// target is finished when a pass ends. `regionWith` opens a target,
// `enterWith` appends to it, and the last `enter` writes its file from inside
// the region, because `enter` cannot answer the text (NL2611). `free` then
// gives the target back, and the process arena has not moved.
//
// A region's memory is outside the process arena, so the mark does not observe
// `free`: it stands still without it too. What pins `free` is tests/run.js,
// "100,000 freed ten times leave the resident set flat".
// The mark has no control here: tests/link/region_file_io runs the same check
// over targets in the process arena, where it must fail.
import { Region, enter, enterWith, free, regionWith } from "nish:region"

const TAGS: i32 = 3
const OPERATIONS: i32 = 7

const pathOf = (tag: i32): string => `build/test/region_per_target_${tag}.ts`

/** A module's parts, its header first. The region's root. */
const open = (tag: i32): string[] => {
  const parts: string[] = []
  parts.push(`// tag ${tag}\n`)
  return parts
}

const addImport = (parts: string[], operation: i32): i32 => {
  parts.push(`import { Op${operation} } from "./op${operation}"\n`)
  return parts.length
}

const addCall = (parts: string[], operation: i32): i32 => {
  parts.push(`export const call${operation} = () => send(Op${operation})\n`)
  return parts.length
}

/** Writes the file and answers its length, or the negated error code. */
const save = (parts: string[], tag: i32): i32 => {
  const text = parts.join("")
  const wrote = writeFileSync(pathOf(tag), text)
  return wrote.isErr() ? -wrote.error : text.length
}

const count = (parts: string[]): i32 => parts.length

export const main = (): i32 => {
  const targets: Region<string[]>[] = []
  for (let tag: i32 = 0; tag < TAGS; tag++) {
    targets.push(regionWith(tag, open))
  }
  const opened: i64 = Arena.mark()
  for (let operation: i32 = 0; operation < OPERATIONS; operation++) {
    enterWith(targets[operation % TAGS], operation, addImport)
  }
  for (let operation: i32 = 0; operation < OPERATIONS; operation++) {
    enterWith(targets[operation % TAGS], operation, addCall)
  }
  let parts: i32 = 0
  let written: i32 = 0
  for (let tag: i32 = 0; tag < targets.length; tag++) {
    const target = targets[tag]
    parts = parts + enter(target, count)
    written = written + enterWith(target, tag, save)
    free(target)
  }
  const moved: i64 = Arena.mark() - opened

  console.log(`${parts} parts, ${written} bytes written`)
  console.log(`the process arena moved ${moved} bytes`)
  for (let tag: i32 = 0; tag < TAGS; tag++) {
    console.log(readFileSync(pathOf(tag)).unwrapOr("unreadable"))
  }
  return 0
}
