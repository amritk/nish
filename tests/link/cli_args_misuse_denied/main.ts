// `cli_args_misuse_spec` under `--deny-misuse`: the declaration's only
// unproven site is `misuse`, which the flag refuses again, so the call into
// `Cli.flag` is NL2458 at the `misuse` site.
import { Cli, ROOT } from "nish/cli-args"

export const main = (): i32 => {
  const cli = new Cli("api", "1.4.0", "Talk to the Example API")
  cli.flag(ROOT, "limit <n>", "a spec with no dash")
  return 0
}
