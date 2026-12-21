// The two loops in std/net/router.ts that the while-loop pass bound proves,
// with their shapes kept: a scan that breaks at `?`, counts a segment at each
// `/` and steps `end` once a pass, in a method that also writes a field and
// calls another method from the body. `descend` counts only; `staticRoute`
// also folds every byte into a wrapping hash. `segments + 1` in the body and
// after the loop are both plain `add nsw` (src/analysis/bounds.ts, "Bounded
// accumulation"), and so is `end + 1`.
class Scan {
  segments: i32
  last: i32

  constructor() {
    this.segments = 0
    this.last = 0
  }

  private span(k: i32, start: i32, end: i32): void {
    this.last = k
  }

  descend(target: u8[], tStart: i32, tEnd: i32): i32 {
    if (tStart < 0 || tStart >= tEnd || tEnd > toI32(target.length)) {
      return -1
    }
    let segments: i32 = 0
    let start: i32 = tStart + 1
    let end: i32 = start
    while (end < tEnd) {
      const c: i32 = toI32(target[end])
      if (c === 63) {
        break
      }
      if (c === 47) {
        this.span(segments, start, end)
        segments = segments + 1
        start = end + 1
      }
      end += 1
    }
    this.span(segments, start, end)
    this.segments = segments + 1
    return end
  }

  staticRoute(target: u8[], tStart: i32, tEnd: i32): u32 {
    if (tStart < 0 || tStart >= tEnd || tEnd > toI32(target.length)) {
      return 0
    }
    let hash: u32 = 2166136261
    let segments: i32 = 0
    let start: i32 = tStart + 1
    let end: i32 = start
    while (end < tEnd) {
      const c: i32 = toI32(target[end])
      if (c === 63) {
        break
      }
      if (c === 47) {
        this.span(segments, start, end)
        segments = segments + 1
        start = end + 1
      }
      hash = (hash ^ toU32(c)) * 16777619
      end += 1
    }
    this.span(segments, start, end)
    this.segments = segments + 1
    return hash
  }
}

export const main = (): number => {
  const scan = new Scan()
  const target: u8[] = [47, 97, 47, 98, 99, 47, 100, 63, 120]
  const end = scan.descend(target, 0, 9)
  const segments = scan.segments
  const hash = scan.staticRoute(target, 0, 9)
  console.log(`${end} ${segments} ${scan.segments} ${scan.last} ${hash}`)
  return 0
}
