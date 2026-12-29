// What a search costs, counted: the instructions the VM's closures visit
// (`Regex.visits`), so the rows answer the same on any machine. A closure
// visits an instruction once for `test`, and at most eight times when groups
// are wanted; a character starts at most two closures. The DFA counts nothing,
// so each row fails when the VM did not run. A file of its own because
// `std_regex_f64` prints the shared suite too.
import { Suite } from "../../../std/testing"
import { Regex, RegexMatch } from "../../../std/regex"
import { compile, rep } from "./suite"

/** The most visits a `test` makes of one instruction for each character. */
const MOST_TEST: i64 = 2
/** The most visits a search for groups makes of one instruction for each character. */
const MOST_GROUPS: i64 = 16

/** The visits of one search of `text`, with `exec` when `groups` and `test` otherwise. */
const visitsOf = (re: Regex, text: string, groups: boolean): i64 => {
  const before: u32 = re.visits
  if (groups) {
    re.exec(text, 0, new RegexMatch())
  } else {
    re.test(text)
  }
  return toI64(re.visits - before)
}

/** Whether a search of `n` characters stays within the bound for a pattern of `instructions` instructions. */
const bounded = (pattern: string, instructions: i64, n: i32, groups: boolean): boolean => {
  const visits: i64 = visitsOf(compile(pattern, ""), rep("a", n), groups)
  const most: i64 = groups ? MOST_GROUPS : MOST_TEST
  // The end of the text is a position too, so `n` characters have `n + 1`.
  return visits > 0 && visits <= most * instructions * (toI64(n) + 1)
}

/** The number of rows that failed. */
export const runSteps = (): i32 => {
  const t = new Suite("regex, steps")
  t.ok("counted repeat: test visits an instruction at most twice a character", bounded("(?:a?){800}[bc]", 1604, 2000, false))
  t.ok("nested counted repeats: test visits an instruction at most twice a character", bounded("(?:a{0,20}){0,25}[bc]", 1079, 2000, false))
  t.ok("counted repeat: exec visits an instruction at most 16 times a character", bounded("(?:a?){800}[bc]", 1604, 100, true))
  t.ok("three marked levels: exec visits an instruction at most 16 times a character", bounded("(?:(?:(?:a?)*b?)*c?){20}[de]", 284, 100, true))
  // The DFA reads the whole text to rule the longer match out, and the VM then
  // goes over the one byte that matched, however long the text is.
  const group: Regex = compile("(a)(?:.*b)?", "")
  const short: i64 = visitsOf(group, rep("a", 1000), true)
  const long: i64 = visitsOf(group, rep("a", 100000), true)
  t.ok("a group costs what the match is long, not what the search read", short > 0 && long === short)
  return t.done()
}
