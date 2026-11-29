// `cli_args_misuse_spec` under `--deny-misuse`: a malformed declaration is
// no `misuse` site any more, so the call into `Cli.flag` is not refused
// (NL2458) and the program runs, reading the kept mistake.
import { Cli, ROOT } from "nish/cli-args"

export const main = (): i32 => {
  const cli = new Cli("api", "1.4.0", "Talk to the Example API")
  cli.flag(ROOT, "limit <n>", "a spec with no dash")
  console.log(cli.declarationError())
  return 0
}
