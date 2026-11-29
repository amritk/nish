// A `ParseResult` read of a flag handle its `Cli` never answered (here one
// from another `Cli`) still stops the program, naming the read; the site in
// `checkFlag` is `misuse`, so under the default rule the read builds.
import { Cli, ROOT } from "nish/cli-args"

export const main = (): i32 => {
  const other = new Cli("other", "1.0.0", "Another tree")
  other.flag(ROOT, "--all", "every row")
  const foreign = other.flag(ROOT, "--limit <n>", "at most n rows")
  const cli = new Cli("api", "1.4.0", "Talk to the Example API")
  const r = cli.parse(["api"], 1)
  console.log(r.value(foreign) ?? "unset")
  return 0
}
