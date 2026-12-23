// What a search costs, compared rather than clocked: each row times two
// searches that do the same number of steps when the bound it names holds, in
// turn, so a slow or loaded machine moves both. Fails with the ratio when the
// second takes more than MOST_RATIO times the first; a missed bound gives 8 or
// more. `steps.ts` counts the steps themselves. The suite's own rows are run
// under two number modes and these once.
import { Regex, RegexMatch } from "../../../std/regex"
import { compile, rep } from "./suite"

/** Between the 1 of a kept bound and the 8 of a missed one. */
const MOST_RATIO: f64 = 3.0
/** Rounds of each measurement; the fastest one counts. */
const ROUNDS: i32 = 3

/** One side of a row: `times` searches of `text`, none of which finds a match. */
class Side {
  re: Regex
  text: string
  /** The fastest round so far, in nanoseconds. */
  best: f64
  times: i32
  /** Whether the search is `exec`, which wants every group, rather than `test`. */
  groups: boolean
  /** Whether no search has found a match. */
  held: boolean

  constructor(pattern: string, text: string, times: i32, groups: boolean) {
    this.re = compile(pattern, "")
    this.text = text
    this.times = times
    this.groups = groups
    this.best = 1.0e18
    this.held = true
  }

  round(m: RegexMatch): void {
    const start: i64 = monotonicNanos()
    for (let i: i32 = 0; i < this.times; i += 1) {
      const found: boolean = this.groups ? this.re.exec(this.text, 0, m) : this.re.test(this.text)
      this.held = !found && this.held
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
  console.log(held ? `PASS  ${name}` : `FAIL  ${name}: ${b.best / a.best} times its share, no match found: ${right}`)
  return held
}

/** Every row; whether all of them held. */
export const runCosts = (): boolean => {
  // Past 500 bytes these repeats have every one of their copies live at once,
  // so both texts below are read at the full cost of a step per instruction.
  const nested: string = "(?:a{0,20}){0,25}[bc]"
  const short: string = rep("a", 2000)
  const long: string = rep("a", 16000)
  let held: boolean = costs(
    "nested counted repeats: test costs in proportion to the text",
    new Side(nested, short, 8, false),
    new Side(nested, long, 1, false)
  )
  held =
    costs(
      "nested counted repeats: exec costs in proportion to the text",
      new Side(nested, short, 8, true),
      new Side(nested, long, 1, true)
    ) && held
  return (
    costs(
      "nested counted repeats: exec costs in proportion to the copies",
      new Side("(?:a{0,10}){0,10}[bc]", short, 8, true),
      new Side("(?:a{0,10}){0,80}[bc]", short, 1, true)
    ) && held
  )
}
