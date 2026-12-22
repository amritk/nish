// File reads and writes inside a region (docs/wp56-flat-memory-generators.md
// §2, shape 3). `enter` cannot answer a string (NL2611), so a file made from
// region memory is written by the function that runs inside the region, and
// the text a read answers is the region's: `free` gives it back, and the
// process arena's `Arena.mark()` stays where it was. The figures that leave
// are lengths and error codes, which are numbers.
//
// A region's memory is outside the process arena, so the mark does not observe
// `free`: it stands still without it too. What pins `free` is tests/run.js,
// "100,000 freed ten times leave the resident set flat".
// The mark has no control here: tests/link/region_file_io runs the same check
// over targets in the process arena, where it must fail.
import { Region, enter, enterWith, free, region, regionWith } from "nish:region"

const PATH: string = "build/test/region_file_io.txt"
const COPY: string = "build/test/region_file_io_copy.txt"
const MISSING: string = "build/test/region_file_io_missing/out.txt"

class Doc {
  text: string = ""
  /** `path` is only read here, so no reference to the caller's string is kept. */
  load(path: string): i32 {
    const read = readFileSync(path)
    if (read.isErr()) {
      return -read.error
    }
    this.text = read.value
    return this.text.length
  }
}

const lines = (count: i32): string[] => {
  const parts: string[] = []
  for (let i: i32 = 0; i < count; i++) {
    parts.push(`line ${i}\n`)
  }
  return parts
}

/** Writes the region's parts from inside it: 0, or the error code. */
const write = (parts: string[], path: string): i32 => {
  const wrote = writeFileSync(path, parts.join(""))
  return wrote.isErr() ? wrote.error : 0
}

const append = (parts: string[], path: string): i32 => {
  const wrote = appendFileSync(path, `${parts.length} lines\n`)
  return wrote.isErr() ? wrote.error : 0
}

const empty = (): Doc => new Doc()

const load = (doc: Doc, path: string): i32 => doc.load(path)

/** Writes the text an earlier `enterWith` loaded, which the region still holds. */
const store = (doc: Doc, path: string): i32 => {
  const wrote = writeFileSync(path, `${doc.text}copied\n`)
  return wrote.isErr() ? wrote.error : 0
}

const lengthOf = (doc: Doc): i32 => doc.text.length

export const main = (): i32 => {
  const before: i64 = Arena.mark()
  const out: Region<string[]> = regionWith(3, lines)
  const wrote: i32 = enterWith(out, PATH, write)
  const appended: i32 = enterWith(out, PATH, append)
  const refused: i32 = enterWith(out, MISSING, write)
  free(out)

  const doc: Region<Doc> = region(empty)
  const loaded: i32 = enterWith(doc, PATH, load)
  const missing: i32 = enterWith(doc, MISSING, load)
  const kept: i32 = enter(doc, lengthOf)
  const stored: i32 = enterWith(doc, COPY, store)
  free(doc)
  const moved: i64 = Arena.mark() - before

  console.log(`write ${wrote}, append ${appended}, into a missing directory ${refused}`)
  console.log(`load ${loaded}, missing ${missing}, still held ${kept}, store ${stored}`)
  console.log(`the process arena moved ${moved} bytes`)
  // Read back outside any region, after both are freed: what reached the disk.
  console.log(readFileSync(PATH).unwrapOr("unreadable"))
  console.log(readFileSync(COPY).unwrapOr("unreadable"))
  return 0
}
