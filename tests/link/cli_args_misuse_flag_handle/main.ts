// A `ParseResult` read of a flag handle its `Cli` never answered (here one
// from another `Cli`) is no panic site: it reads as a flag never given with
// no default, and so does `NO_HANDLE`, the answer of a declaration mistake.
import { Cli, NO_HANDLE, ROOT, SOURCE_UNSET } from "nish/cli-args"

export const main = (): i32 => {
  const other = new Cli("other", "1.0.0", "Another tree")
  other.flag(ROOT, "--all", "every row")
  const foreign = other.flag(ROOT, "--limit <n>", "at most n rows")
  const cli = new Cli("api", "1.4.0", "Talk to the Example API")
  const r = cli.parse(["api"], 1)
  for (const f of [foreign, NO_HANDLE]) {
    console.log(r.value(f) ?? "unset")
    console.log(r.flag(f) ? "given" : "not given")
    console.log(`${r.values(f).length} values`)
    console.log(r.source(f) === SOURCE_UNSET ? "source unset" : "source set")
  }
  console.log(cli.declarationError().length === 0 ? "no mistake" : cli.declarationError())
  return 0
}
