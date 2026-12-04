// `sendJson` with no value begun by `json()` is refused rather than send
// what the writer last held.
import { Taken } from "../net_handler_overlong/taken"

export const main = (): i32 => {
  const t = new Taken()
  const code: i32 = t.h.sendJson(t.req, 200)
  console.log(`${code}: ${t.h.whyRefused()}`)
  return 0
}
