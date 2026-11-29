// A required flag with a default is a declaration mistake: the default would
// never be read. The second call keeps it, whichever order they come in, and
// the parse answers it as PARSE_ERROR (exit 2 through `finish`).
import { Cli, ROOT, finish } from "nish/cli-args"
import { Style } from "nish/cli"

export const main = (): i32 => {
  const cli = new Cli("api", "1.4.0", "Talk to the Example API")
  const list = cli.command(ROOT, "list", 1, "List users")
  const limit = cli.flag(list, "-l, --limit <n>", "at most n users")
  cli.required(limit)
  cli.defaultValue(limit, "10")
  console.log(cli.declarationError())
  const r = cli.parse(["api", "list"], 1)
  const plain = new Style(false, false)
  finish(r, plain, plain)
  console.log("finish returned on a declaration mistake")
  return 0
}
