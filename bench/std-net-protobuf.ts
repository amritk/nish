// Protocol Buffers wire format (std/net/protobuf.ts) under an instruction
// count, with the shapes its callers use: `n` rounds that each write a
// SumRequest as bench/httparena/server.ts's gRPC client sends it (two int32
// fields) and a message with a string, a negative int32, a sint32 and an
// embedded message, as src/tools/proto/emit.ts's generated encoders write
// them, into one reused ProtoWriter; then read both back with one reused
// ProtoReader the way the server's `sum` handler and the generated decoders
// do (`reset`, `next`, `field`, `int32`, `len`, `enter`/`leave`). It prints a
// sum over what it read.
import { PROTO_OK, ProtoReader, ProtoWriter } from "nish/net/protobuf"

export const main = (): i32 => {
  const n: i32 = 60000 // bench:n
  const w = new ProtoWriter(new Array<u8>(16))
  const r = new ProtoReader(w.buf, 0, 0)
  let sum: u64 = 0
  for (let round: i32 = 0; round < n; round++) {
    const a: i32 = round % 1000
    w.reset()
    w.int32(1, a)
    w.int32(2, -a)
    r.reset(w.buf, 0, w.end)
    while (r.next()) {
      if (r.field === 1) {
        sum += toU64(toI64(r.int32()) + 2000)
      } else if (r.field === 2) {
        sum += toU64(toI64(r.int32()) + 2000)
      }
    }
    sum += r.failed === PROTO_OK ? 1 : 0

    w.reset()
    w.string(1, "pet-store/v1")
    w.int32(2, -7)
    w.sint32(3, a - 500)
    w.beginMessage(4)
    w.int32(1, a)
    w.string(2, "tag")
    w.endMessage()
    r.reset(w.buf, 0, w.end)
    while (r.next()) {
      if (r.field === 1 || (r.field === 2 && r.wireType !== 0)) {
        sum += toU64(toI64(r.len()))
      } else if (r.field === 2) {
        sum += toU64(toI64(r.int32()) + 10)
      } else if (r.field === 3) {
        sum += toU64(toI64(r.sint32()) + 1000)
      } else if (r.field === 4) {
        if (!r.enter()) {
          return 1
        }
        while (r.next()) {
          if (r.field === 1) {
            sum += toU64(toI64(r.int32()))
          } else if (r.field === 2) {
            sum += toU64(toI64(r.len()))
          }
        }
        if (!r.leave()) {
          return 1
        }
      }
    }
    if (r.failed !== PROTO_OK) {
      return 1
    }
  }
  console.log(`${sum}`)
  return 0
}
