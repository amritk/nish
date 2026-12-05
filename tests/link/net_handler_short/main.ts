// A response ended short of its declared length is refused, also while part of
// what was written is still pending behind a full carrier output.
import { halfWritten, Taken } from "../net_handler_overlong/taken"

export const main = (): i32 => {
  const t = new Taken()
  halfWritten(t)
  const code: i32 = t.h.end(t.req)
  console.log(`${code}: ${t.h.whyRefused()}`)
  return 0
}
