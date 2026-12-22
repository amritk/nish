// The routes a failing entropy source takes through `nish/net/multipart-random`,
// for the check in `tests/run.js` that runs this program twice: as it is, and
// under a helper that makes `getrandom` answer EPERM to every size but 16 (the
// Map seed). It prints `<boundary> <writer> <finish> <kept>`: the error each
// function answered, 0 for none, and whether the writer kept the boundary its
// one part holds. A route that unwrapped the draw would panic instead.
import { MultipartWriter } from "nish/net/multipart"
import { multipartBoundary, multipartFinish, multipartWriter } from "nish/net/multipart-random"

export const main = (): i32 => {
  const boundary: Result<string, i32> = multipartBoundary()
  const writer: Result<MultipartWriter, i32> = multipartWriter()
  const collides: MultipartWriter = new MultipartWriter("XyZ")
  collides.field("a", "\r\n--XyZ")
  const body: Result<u8[], i32> = multipartFinish(collides)
  const a: i32 = boundary.isErr() ? boundary.error : 0
  const b: i32 = writer.isErr() ? writer.error : 0
  const c: i32 = body.isErr() ? body.error : 0
  console.log(`${a} ${b} ${c} ${collides.boundary === "XyZ"}`)
  return 0
}
