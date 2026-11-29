// A negatable global `--color` answers to `--no-color` in every command, so a
// command's own `--no-color <when>` would be shadowed: the declaration keeps
// the mistake, and the parse answers it as PARSE_ERROR (exit 2 through `finish`).
import { Cli, ROOT, finish } from "nish/cli-args"
import { Style } from "nish/cli"

export const main = (): i32 => {
  const cli = new Cli("api", "1.4.0", "Talk to the Example API")
  const color = cli.globalFlag("--color", "paint the output")
  cli.negatable(color)
  const list = cli.command(ROOT, "list", 1, "List users")
  cli.flag(list, "--no-color <when>", "when not to paint")
  console.log(cli.declarationError())
  const r = cli.parse(["api", "list"], 1)
  const plain = new Style(false, false)
  finish(r, plain, plain)
  console.log("finish returned on a declaration mistake")
  return 0
}
