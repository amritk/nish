// A search from inside a character of several bytes, where an assertion can
// read that character's first bytes in the pass for the groups and not in the
// search before it, so the two can end the match apart. A file of its own
// because `std_regex_f64` prints the shared suite too.
import { Suite } from "../../../std/testing"
import { RegexMatch } from "../../../std/regex"
import { compile } from "./suite"

/** The number of rows that failed. */
export const runInside = (): i32 => {
  const t = new Suite("regex, from inside a character")
  const m = new RegexMatch()
  t.ok("exec from inside a word character", compile("[^x](?:\\b|..)(z)?", "iu").exec("\u017fab", 1, m))
  t.eqI32("exec from inside a word character: end", m.end(), 4)
  t.ok("exec from inside a line separator", compile("[^x]{1,2}(?:^(a))?", "m").exec("\u2028a", 1, m))
  t.eqI32("exec from inside a line separator: group", m.groupStart(1), 3)
  return t.done()
}
