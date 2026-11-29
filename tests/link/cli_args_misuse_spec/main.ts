// A malformed declaration still stops the program with its message, and is a
// `misuse` site from `nish:panic`: built under the default rule, with no
// `--allow-panics`, the call is not refused (NL2458), and `expected.panics`
// lists the site in `Cli.flag` as `{"kind":"misuse",…,"allowed":true}`.
// `cli_args_misuse_denied` is the same call under `--deny-misuse`.
import { Cli, ROOT } from "nish/cli-args"

export const main = (): i32 => {
  const cli = new Cli("api", "1.4.0", "Talk to the Example API")
  cli.flag(ROOT, "limit <n>", "a spec with no dash")
  console.log("declared")
  return 0
}
