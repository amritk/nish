// `Response.bytes` takes its window as a caller contract (docs/security/serve.md,
// SERVE-19): a body window the checker sees outside its buffer is refused as
// the program compiles, where it panicked the server's task before. Here 2
// bytes at offset 3 of a 4-byte literal, so `len > buf.length - off` holds.
// `tryBytes` answers such a window as an `Err`.
import { Response } from "nish/net/serve"

export const main = (): i32 => {
  const r: Response = new Response(200).bytes("text/plain", [toU8(1), toU8(2), toU8(3), toU8(4)], 3, 2)
  return r.status
}
