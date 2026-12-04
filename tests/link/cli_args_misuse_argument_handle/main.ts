// A `ParseResult` read of an argument handle its `Cli` never answered (here
// one from another `Cli`) is no panic site: it reads as an argument not
// given, and so does `NO_HANDLE`, the answer of a declaration mistake.
import { Cli, NO_HANDLE, ROOT } from "nish/cli-args"

export const main = (): i32 => {
  const other = new Cli("other", "1.0.0", "Another tree")
  const foreign = other.argument(ROOT, "<file>", "the file")
  const cli = new Cli("api", "1.4.0", "Talk to the Example API")
  const r = cli.parse(["api"], 1)
  for (const a of [foreign, NO_HANDLE]) {
    console.log(r.positional(a) ?? "unset")
    console.log(`${r.positionals(a).length} positionals`)
  }
  return 0
}
