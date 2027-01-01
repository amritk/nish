// What `WsDecoder` takes to answer one whole client frame: one frame is masked
// once, then fed and read over and over, and only that loop is timed.
//
// ASCII, text with a two-byte character in every nine bytes, and binary, at
// sizes on both sides of the 4-byte and 16-byte steps the unmasking takes and
// of the 125-byte short header. `bench/websocket-decode/run.mjs` compares two
// builds of it.
import { WS_MESSAGE, WS_OP_BINARY, WS_OP_TEXT, WsDecoder, websocketWriteFrame } from "nish/net/websocket"

/** Bytes, and frames' worth of overhead, each row works through. */
const WORK: i64 = 60000000

const filled = (size: i32, kind: string): u8[] => {
  const payload: u8[] = new Array<u8>(size)
  for (let i: i32 = 0; i < payload.length; i += 1) {
    payload[i] = toU8(97 + (i % 26))
  }
  if (kind === "accented") {
    for (let i: i32 = 0; i < payload.length - 1; i += 9) {
      payload[i] = 0xc3
      payload[i + 1] = 0xa9
    }
  }
  return payload
}

/** Prints the row: the kind, the payload's size, ns per frame, and whether every frame arrived. */
const measure = (size: i32, kind: string): void => {
  const payload: u8[] = filled(size, kind)
  const mask: u8[] = [0x12, 0x9a, 0x56, 0xfe]
  const frame: u8[] = new Array<u8>(size + 32)
  const opcode: i32 = kind === "binary" ? WS_OP_BINARY : WS_OP_TEXT
  const end: i32 = websocketWriteFrame(frame, 0, true, opcode, payload, 0, size, mask)
  const decoder: WsDecoder = new WsDecoder(true, 1 << 20)
  const rounds: i32 = toI32(WORK / toI64(size + 60))
  let arrived: i32 = 0
  const start: i64 = monotonicNanos()
  for (let r: i32 = 0; r < rounds; r += 1) {
    decoder.feed(frame, 0, end)
    if (decoder.next() === WS_MESSAGE && decoder.dataLen === size) {
      arrived += 1
    }
  }
  const took: i64 = monotonicNanos() - start
  console.log(`${kind} ${size} ${toF64(took) / toF64(rounds)} ${arrived === rounds ? "ok" : "WRONG"}`)
}

const SIZES: readonly i32[] = [7, 15, 40, 125, 1024, 16384]

export const main = (): i32 => {
  for (const size of SIZES) {
    measure(size, "ascii")
    measure(size, "accented")
    measure(size, "binary")
  }
  return 0
}
