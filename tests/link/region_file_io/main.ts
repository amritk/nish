// File I/O inside a region keeps a generator's memory flat
// (docs/wp56-flat-memory-generators.md §2, shape 3). A program writes files in
// batches of four, each file built over two passes in a region of its own,
// written and read back from inside that region, then freed. The process
// arena's `Arena.mark()` must stand at the same position after every batch,
// so neither the parts nor what `readFileSync` answers is in it.
//
// The same check then runs over the same functions with the targets in the
// process's arena, and must fail: a check that passed there too would show
// nothing about regions.
import { writeError } from "nish:io"
import { Suite } from "nish/testing"
import { OPEN, arenaBatch, openTable, regionBatch } from "./targets.js"

const BATCHES: i32 = 250

/** Runs `BATCHES` batches and records the mark after each. */
class Run {
  marks: i64[]
  bytes: i64 = 0
  failed: i32 = 0
  constructor(regions: boolean) {
    this.marks = new Array<i64>(BATCHES)
    const table = openTable()
    for (let batch: i32 = 0; batch < this.marks.length; batch++) {
      const wrote: i64 = regions ? regionBatch(batch * OPEN) : arenaBatch(table, batch * OPEN)
      if (wrote < 0) {
        this.failed = this.failed + 1
      } else {
        this.bytes = this.bytes + wrote
      }
      this.marks[batch] = Arena.mark()
    }
  }
}

/** Whether every batch after the first left the mark where the first did. */
const flat = (run: Run): boolean => {
  for (const mark of run.marks) {
    if (mark !== run.marks[0]) {
      return false
    }
  }
  return true
}

const moved = (run: Run): i64 => run.marks[BATCHES - 1] - run.marks[0]

export const main = (): i32 => {
  const t = new Suite("region file io")
  const inRegions = new Run(true)
  const inArena = new Run(false)
  writeError(`region_file_io: the mark moved ${moved(inRegions)} bytes with regions, ${moved(inArena)} without\n`)

  const files: i32 = BATCHES * OPEN
  const wrote: string = `${files} files written and read back inside their regions, ${inRegions.bytes} bytes`
  if (inRegions.failed === 0 && inRegions.bytes === inArena.bytes) {
    t.pass(wrote)
  } else {
    t.fail(wrote, `${inRegions.failed} batches failed, against ${inArena.bytes} bytes without regions`)
  }
  const still: string = `Arena.mark() is the same after every one of ${BATCHES} batches`
  if (flat(inRegions)) {
    t.pass(still)
  } else {
    t.fail(still, `${moved(inRegions)} bytes moved`)
  }
  const negative: string = "the same check fails with the targets in the process's arena"
  if (inArena.failed === 0 && !flat(inArena)) {
    t.pass(negative)
  } else {
    t.fail(negative, `${inArena.failed} batches failed, ${moved(inArena)} bytes moved`)
  }
  t.done()
  return 0
}
