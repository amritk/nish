// `window_contract_proven` with its guard's file left off the command: no host
// can call `checkWindow` or `Sink.write`, so the guard's `panic` and the call
// that forwards a window into it are proven by the calls below. The report
// prints the symbol the object has, `checkWindow$`.
import { Sink } from "./sink"

export const main = (): i32 => {
  const s = new Sink()
  const buf: u8[] = [1, 2, 3, 4]
  s.write(buf, 0, toI32(buf.length))
  if (buf.length >= 3) {
    s.write(buf, 1, 2)
  }
  console.log(`${s.total}`)
  return 0
}
