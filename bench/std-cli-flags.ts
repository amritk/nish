// Flag parsing (std/cli-flags.ts) under an instruction count: the table
// tests/link/std_cli_flags reads (three commands and every flag kind; no
// shipped program imports the module yet), and `n` parses of command lines
// that take `--x=v` and `--x v`, a repeated flag, a `--no-` boolean,
// positionals and, one round in four, a usage error. A later rewrite of the
// module shows here as a count that holds or falls. It prints a sum over what
// it parsed.
import { FlagTable } from "nish/cli-flags"

export const main = (): i32 => {
  const n: i32 = 40000 // bench:n
  const t = new FlagTable("git-lite")
  t.command("status", "", "show the state")
  t.command("remote add", "<name> <url>", "add a remote")
  t.command("remote remove", "<name>", "drop a remote")
  t.string("output", "<file>", "where to write")
  t.number("jobs", "<n>", "parallel jobs")
  t.boolean("verbose", "say more")
  t.repeatable("include", "<dir>", "search here too")
  const lines: string[][] = [
    ["remote", "add", "origin", "https://example.com/r.git", "--output=out.txt", "--jobs", "8", "--verbose"],
    ["status", "--include", "a", "--include=b", "--include", "c", "--no-verbose", "--", "--literal"],
    ["remote", "remove", "origin", "--jobs=2.5", "--output", "-"],
    ["status", "--jobs", "many"],
  ]
  let sum: u64 = 0
  for (let round: i32 = 0; round < n; round++) {
    const k = round % 4
    if (k < 0 || k >= lines.length) {
      return 1
    }
    const got = t.parse(lines[k])
    if (!got.ok) {
      sum += toU64(got.code) + toU64(got.usageError().length)
      continue
    }
    sum += toU64(got.command.length) + toU64(got.positionals.length) + toU64(got.all("include").length)
    sum += toU64(got.str("output").length) + toU64(toI64(got.num("jobs"))) + (got.bool("verbose") ? 1 : 0)
  }
  console.log(`${sum}`)
  return 0
}
