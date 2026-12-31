// WP68 S8 (docs/wp68-shared-libraries.md §16): the sizes a growing byte buffer
// can take, over the needs each caller has. It calls the shipped functions:
// `growDoubled` and `growToFit` (std/atoms/grow.ts) for the size with
// `growBytes` (std/molecules/grow.ts) for the copy, and `grow` (std/array.ts),
// which allocates exactly what is asked for. `doubledB` is `doubledA` again, so
// the distance between those two is the run's noise band.
//
//   build/nish bench/wp68-grow-policy.ts --allow-panics --link build/wp68-grow-policy --profile speed
//   taskset -c 2 build/wp68-grow-policy
//
// Each load starts from the length its module's buffer starts at, asks for
// each need in turn and writes one byte at the end of it. After the times, a
// line per load and policy gives the length the buffer ends at (its peak) and
// the bytes of every array allocated on the way, all of which an arena keeps.
// `parts_1460` and `parts_3000` stop at totals on either side of a power of
// two, because which policy ends smaller depends on that.
import { monotonicNanos } from "nish:process"
import { Region, enterWith, free, regionWith } from "nish:region"
import { grow } from "nish/array"
import { growDoubled, growToFit } from "nish/atoms/grow"
import { growBytes } from "nish/molecules/grow"
import { least, report } from "./wp68-report"

const ROUNDS: i32 = 9
const PASSES: i32 = 40
const SIDES: i32 = 4
const EXACT: i32 = 3

/** One caller's buffer: the length it starts at, the first size, and what it is asked to hold. */
class Load {
  name: string
  start: i32
  first: i32
  step: i32
  total: i32
  side: i32 = 0

  constructor(name: string, start: i32, first: i32, step: i32, total: i32) {
    this.name = name
    this.start = start
    this.first = first
    this.step = step
    this.total = total
  }
}

/** What one pass leaves in its region. */
class Filled {
  length: i32
  allocated: i64
  sum: i64

  constructor(length: i32, allocated: i64, sum: i64) {
    this.length = length
    this.allocated = allocated
    this.sum = sum
  }
}

const fill = (load: Load): Filled => {
  let buf: u8[] = new Array<u8>(load.start < 0 ? 0 : load.start)
  let allocated: i64 = toI64(buf.length)
  let live: i32 = 0
  while (live < load.total) {
    const need: i32 = load.total - live < load.step ? load.total : live + load.step
    const have: i32 = toI32(buf.length)
    if (need > have) {
      if (load.side === EXACT) {
        buf = grow(buf, need)
      } else {
        const size: i32 = load.side === 2 ? growToFit(have, need) : growDoubled(have, need, load.first)
        buf = growBytes(buf, 0, live, size)
      }
      allocated += toI64(buf.length)
    }
    const last: i32 = need - 1
    if (last >= 0 && last < buf.length) {
      buf[last] = toU8(1 + (live % 251))
    }
    live = need
  }
  // Read back where each write went, so a byte lost in a move shows.
  let sum: i64 = 0
  let at: i32 = 0
  while (at < load.total) {
    const need: i32 = load.total - at < load.step ? load.total : at + load.step
    const last: i32 = need - 1
    if (last >= 0 && last < buf.length) {
      sum = (sum * 31 + toI64(buf[last])) % 1000000007
    }
    at = need
  }
  return new Filled(toI32(buf.length), allocated, sum)
}

const readOut = (filled: Filled, out: i64[]): i32 => {
  if (out.length >= 3) {
    out[0] = toI64(filled.length)
    out[1] = filled.allocated
    out[2] = filled.sum
  }
  return 0
}

export const main = (): i32 => {
  const loads: Load[] = [
    // `http1Reserve` and `http1ClientReserve` fed 1000 bytes at a time.
    new Load("input_1000", 0, 1024, 1000, 300000),
    // The same fed whole segments, ending above and below a power of two.
    new Load("parts_1460", 0, 1024, 1460, 262000),
    new Load("parts_3000", 256, 256, 3000, 100000),
    // `http1HeadGrow` and `http1ClientKeep`: a line at a time.
    new Load("head_200", 0, 256, 200, 8000),
    // The bodies handler.ts and serve.ts grow, and a websocket message in one frame:
    // the whole length is known at the first need.
    new Load("whole", 0, 64, 300000, 300000),
    new Load("message", 256, 256, 100000, 100000),
  ]
  const policies: string[] = ["doubledA", "doubledB", "toFit", "exact"]
  const out: i64[] = [0, 0, 0]
  let failed: i32 = 0
  const lines: string[] = []
  for (const load of loads) {
    const names: string[] = policies.map((p) => `${load.name}_${p}`)
    const best: i64[] = [-1, -1, -1, -1]
    const sums: i64[] = [0, 0, 0, 0]
    for (let round: i32 = 0; round < ROUNDS; round += 1) {
      // Each round starts at a different side, so no side always runs first.
      for (let k: i32 = 0; k < SIDES; k += 1) {
        const side: i32 = (round + k) % SIDES
        if (side < 0 || side >= best.length || side >= sums.length || side >= names.length) {
          return 1
        }
        load.side = side
        const from: i64 = monotonicNanos()
        for (let pass: i32 = 0; pass < PASSES; pass += 1) {
          const r: Region<Filled> = regionWith(load, fill)
          enterWith(r, out, readOut)
          free(r)
          sums[side] = (sums[side] * 31 + out[2]) % 1000000007
        }
        best[side] = least(best[side], monotonicNanos() - from)
        if (round === 0) {
          lines.push(`${names[side]}: peak ${out[0]} bytes, ${out[1]} allocated`)
        }
      }
    }
    failed = report(names, best, sums) !== 0 ? 1 : failed
  }
  for (const line of lines) {
    console.log(line)
  }
  return failed
}
