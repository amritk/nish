// A window guard spelled with `misuse` (docs/LANGUAGE.md, "Panic sites").
// `checkWindow` stops the program with `misuse` exactly when `[off, off + len)`
// is outside `buf`, and `Sink.write` forwards its window to it, so a call into
// either that nothing proves is a `misuse` site of its caller, not a `window`
// one: `--deny-panics` (`args`) allows it, and `expected.panics` lists it as
// `misuse`. The proven call is a proven `window` site, as with `panic`.
// `window_contract_misuse_denied` is the same call under `--deny-misuse`;
// `window_contract_unproven` is the guard spelled with `panic`, refused.
import { Sink } from "./sink"

const send = (s: Sink, buf: u8[]): i32 => s.write(buf, 1, 2)

export const main = (): i32 => {
  const s = new Sink()
  const buf: u8[] = [1, 2, 3, 4]
  s.write(buf, 0, toI32(buf.length))
  console.log(`${send(s, buf)}`)
  return 0
}
