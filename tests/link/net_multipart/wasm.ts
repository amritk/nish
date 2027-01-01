// A wasm32 program that writes a form and reads it back. It compiles only while
// `nish/net/multipart` imports nothing that draws random numbers, which wasm32
// refuses (NL2404); `net_multipart: ... wasm32` in tests/run.js compiles it.
import { MULTIPART_PART, MultipartLimits, MultipartReader, MultipartWriter } from "nish/net/multipart"

export const parts = (): i32 => {
  const w: MultipartWriter = new MultipartWriter("XyZ")
  w.field("a", "1")
  w.file("b", "b.bin", "", [1, 2, 3])
  const body: Result<u8[], i32> = w.finish()
  if (body.isErr()) {
    return body.error
  }
  const r: MultipartReader = new MultipartReader(body.value, toI32(body.value.length), w.boundary, new MultipartLimits())
  let n: i32 = 0
  while (r.next() === MULTIPART_PART) {
    n = n + 1
  }
  return n
}
