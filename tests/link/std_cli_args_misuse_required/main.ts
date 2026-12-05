// A default then `required` on one flag is the same mistake the other way
// round: the flag could never be missing, so `required` keeps the mistake,
// and the parse answers it as PARSE_ERROR (exit 2 through `finish`).
import { Cli, ROOT, finish } from "nish/cli-args"
import { Style } from "nish/cli"

export const main = (): i32 => {
  const cli = new Cli("api", "1.4.0", "Talk to the Example API")
  const list = cli.command(ROOT, "list", 1, "List users")
  const limit = cli.flag(list, "-l, --limit <n>", "at most n users")
  cli.defaultValue(limit, "10")
  cli.required(limit)
  console.log(cli.declarationError())
  const r = cli.parse(["api", "list"], 1)
  const plain = new Style(false, false)
  finish(r, plain, plain)
  console.log("finish returned on a declaration mistake")
  return 0
}
