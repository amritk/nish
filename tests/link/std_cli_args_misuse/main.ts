// A declaration mistake never panics: the call that made it is kept, by its
// message naming the call and the command, as the tree's `declarationError`,
// and every parse answers it as PARSE_ERROR, so `finish` exits 2 with it on
// standard error. Here a second `--limit` on the same command.
import { Cli, ROOT, finish } from "nish/cli-args"
import { Style } from "nish/cli"

export const main = (): i32 => {
  const cli = new Cli("api", "1.4.0", "Talk to the Example API")
  const list = cli.command(ROOT, "list", 1, "List users")
  cli.flag(list, "-l, --limit <n>", "at most n users")
  cli.flag(list, "--limit <n>", "the same flag again")
  console.log(cli.declarationError())
  const r = cli.parse(["api", "list"], 1)
  const plain = new Style(false, false)
  finish(r, plain, plain)
  console.log("finish returned on a declaration mistake")
  return 0
}
