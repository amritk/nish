// What a search costs, compared rather than clocked: each row times two
// searches that do the same number of steps when the bound it names holds, in
// turn, so a slow or loaded machine moves both. Fails with the ratio when the
// second takes more than MOST_RATIO times the first; a missed bound gives 8 or
// more. The suite's own rows are run under two number modes and these once.
import { Regex, RegexMatch, regexCompile } from "../../../std/regex"

/** Between the 1 of a kept bound and the 8 of a missed one. */
const MOST_RATIO: f64 = 3.0
/** Rounds of each measurement; the fastest one counts. */
const ROUNDS: i32 = 3

const compiled = (pattern: string): Regex => {
  const c = regexCompile(pattern, "")
  if (c.isErr()) {
    panic(c.error)
  }
  return c.value
}

/** `unit`, `n` times over. */
const copies = (unit: string, n: i32): string => {
  const parts: string[] = []
  for (let i: i32 = 0; i < n; i += 1) {
    parts.push(unit)
  }
  return parts.join("")
}

/** One side of a row: `times` searches of `text`, each to end at `end`, or at `-1` for no match. */
class Side {
  re: Regex
  text: string
  /** The fastest round so far, in nanoseconds. */
  best: f64
  times: i32
  end: i32
  /** Whether the search is `exec`, which wants every group, rather than `test`. */
  groups: boolean
  /** Whether every search has ended where it should. */
  held: boolean

  constructor(pattern: string, text: string, times: i32, end: i32, groups: boolean) {
    this.re = compiled(pattern)
    this.text = text
    this.times = times
    this.end = end
    this.groups = groups
    this.best = 1.0e18
    this.held = true
  }

  round(m: RegexMatch): void {
    const start: i64 = monotonicNanos()
    for (let i: i32 = 0; i < this.times; i += 1) {
      const found: boolean = this.groups ? this.re.exec(this.text, 0, m) : this.re.test(this.text)
      const right: boolean = found ? this.groups && m.end() === this.end : this.end < 0
      this.held = right && this.held
    }
    const took: f64 = toF64(monotonicNanos() - start)
    this.best = took < this.best ? took : this.best
  }
}

/** Whether `b` takes no more than its share of `a`'s time. Prints the ratio only when it does not. */
const costs = (name: string, a: Side, b: Side): boolean => {
  const m = new RegexMatch()
  for (let round: i32 = 0; round < ROUNDS; round += 1) {
    a.round(m)
    b.round(m)
  }
  const right: boolean = a.held && b.held
  const held: boolean = right && b.best <= a.best * MOST_RATIO
  console.log(held ? `PASS  ${name}` : `FAIL  ${name}: ${b.best / a.best} times its share, the right answers: ${right}`)
  return held
}

/** Every row; whether all of them held. */
export const runCosts = (): boolean => {
  // Past 500 bytes these repeats have every one of their copies live at once,
  // so both texts below are read at the full cost of a step per instruction.
  const nested: string = "(?:a{0,20}){0,25}[bc]"
  const short: string = copies("a", 2000)
  const long: string = copies("a", 16000)
  let held: boolean = costs(
    "nested counted repeats: test costs in proportion to the text",
    new Side(nested, short, 8, -1, false),
    new Side(nested, long, 1, -1, false)
  )
  held =
    costs(
      "nested counted repeats: exec costs in proportion to the text",
      new Side(nested, short, 8, -1, true),
      new Side(nested, long, 1, -1, true)
    ) && held
  held =
    costs(
      "nested counted repeats: exec costs in proportion to the copies",
      new Side("(?:a{0,10}){0,10}[bc]", short, 8, -1, true),
      new Side("(?:a{0,10}){0,80}[bc]", short, 1, -1, true)
    ) && held
  // Both searches read the whole text to rule the longer match out, and then
  // the second goes back over the one byte that matched for its group.
  const far: string = copies("a", 1000000)
  return (
    costs(
      "a group costs what the match is long, not what the search read",
      new Side("a(?:.*b)?", far, 1, 1, true),
      new Side("(a)(?:.*b)?", far, 1, 1, true)
    ) && held
  )
}
