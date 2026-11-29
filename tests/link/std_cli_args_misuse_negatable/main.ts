// A command's own `--no-color <when>` is declared first, so making the global
// `--color` negatable would shadow it: `negatable` keeps the mistake, and the
// parse answers it as PARSE_ERROR (exit 2 through `finish`).
import { Cli, ROOT, finish } from "nish/cli-args"
import { Style } from "nish/cli"

export const main = (): i32 => {
  const cli = new Cli("api", "1.4.0", "Talk to the Example API")
  const list = cli.command(ROOT, "list", 1, "List users")
  cli.flag(list, "--no-color <when>", "when not to paint")
  const color = cli.globalFlag("--color", "paint the output")
  cli.negatable(color)
  console.log(cli.declarationError())
  const r = cli.parse(["api", "list"], 1)
  const plain = new Style(false, false)
  finish(r, plain, plain)
  console.log("finish returned on a declaration mistake")
  return 0
}
