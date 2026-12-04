// `Response.bytes` takes its window as a caller contract (docs/security/serve.md,
// SERVE-19). A window the checker cannot prove inside its buffer, here a
// length from the command line, is refused by default, so a program built
// without `--allow-panics` cannot stop at `Response.bytes`. Built with
// `--allow-panics`, the same call compiles and its window is checked at run
// time. `tryBytes` answers a window from runtime data as an `Err` instead.
// The harness builds with `--allow-panics`; `args` gives `--deny-panics`, the
// refusal a build without either flag makes.
import { Response } from "nish/net/serve"

export const main = (): i32 => {
  const n: i32 = toI32(process.argv.length)
  const r: Response = new Response(200).bytes("text/plain", [toU8(1), toU8(2), toU8(3), toU8(4)], 0, n)
  return r.status
}
