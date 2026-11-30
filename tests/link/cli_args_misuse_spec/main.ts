// A malformed declaration is no panic site: `Cli.flag` answers `NO_HANDLE`
// and keeps the mistake, which `declarationError` reads and every parse
// answers as PARSE_ERROR. Built under the default rule, with no
// `--allow-panics`, the call is not refused (NL2458), and `expected.panics`
// lists no `misuse` site in `Cli.flag`. `cli_args_misuse_denied` is the same
// call under `--deny-misuse`.
import { Cli, NO_HANDLE, PARSE_ERROR, ROOT } from "nish/cli-args"

export const main = (): i32 => {
  const cli = new Cli("api", "1.4.0", "Talk to the Example API")
  const f = cli.flag(ROOT, "limit <n>", "a spec with no dash")
  console.log(f === NO_HANDLE ? "no handle" : `handle ${f}`)
  console.log(cli.declarationError())
  const r = cli.parse(["api"], 1)
  console.log(r.kind === PARSE_ERROR ? `parse error, exit ${r.exitCode}: ${r.message}` : "parsed")
  return 0
}
