// A `ParseResult` read of an argument handle its `Cli` never answered (here
// one from another `Cli`) still stops the program, naming the read; the site
// in `checkArgument` is `misuse`, so under the default rule the read builds.
import { Cli, ROOT } from "nish/cli-args"

export const main = (): i32 => {
  const other = new Cli("other", "1.0.0", "Another tree")
  const foreign = other.argument(ROOT, "<file>", "the file")
  const cli = new Cli("api", "1.4.0", "Talk to the Example API")
  const r = cli.parse(["api"], 1)
  console.log(r.positional(foreign) ?? "unset")
  return 0
}
