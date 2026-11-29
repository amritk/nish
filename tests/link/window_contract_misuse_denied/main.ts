// `window_contract_misuse` under `--deny-misuse` (`args`): the `misuse` site
// of a call into a window guard spelled with `misuse` is refused at the call,
// and the diagnostic names the window the caller did not prove.
import { Sink } from "./sink"

const send = (s: Sink, buf: u8[]): i32 => s.write(buf, 1, 2)

export const main = (): i32 => send(new Sink(), [1, 2, 3, 4])
