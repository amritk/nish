// The callers of `nish/bytes` `getU32BE` outside Postgres (WP68 S4), one
// kernel each; ./main.ts's `rows` times the Postgres ones. The runner is
// `bench/pg-decode/run.mjs --loads`, and the contract is main.ts's:
//
//   be-load <kernel> <size> <iterations>
//
//   sha1 <n>    `Sha1.digestInto` over n bytes: 16 loads a block
//   zlib <n>    `ZlibDecompressor.decompress` back to n bytes: one load, the
//               Adler-32 trailer
//   ws <n>      `websocketWriteFrame` of a masked n-byte frame: one load, the
//               mask key
//   h2 <n>      `http2ReadHeader` and `http2ParseFrame` of a WINDOW_UPDATE
//               frame: one load, the increment (n is not used)
//
// Every kernel calls the shipped function, on input that changes with the
// iteration but for zlib's, and folds what it answered into the checksum.
import { Args, foldStart, now, parseArgs, report } from "../crypto/lib/gen"
import { ZlibCompressor, ZlibDecompressor } from "nish/compress/zlib"
import { SHA1_SIZE, Sha1 } from "nish/crypto/sha1"
import { Http2Frame, http2ParseFrame, http2ReadHeader } from "nish/net/http2-frame"
import { WS_OP_BINARY, websocketWriteFrame } from "nish/net/websocket"

/** One value into the checksum: FNV-1a's step on a whole word. */
const mix = (h: u32, v: u32): u32 => (h ^ v) * 16777619

/** `n` bytes of 200, which `ws` masks and `zlib` packs to a short stream. */
const message = (n: i32): u8[] => {
  const msg: u8[] = new Array<u8>(n)
  msg.fill(200)
  return msg
}

const sha1 = (size: i32, iterations: i32): u32 => {
  const msg = message(size)
  const h = new Sha1()
  const digest: u8[] = new Array<u8>(SHA1_SIZE)
  let sum = foldStart()
  for (let i: i32 = 0; i < iterations; i++) {
    msg[0] = toU8(i & 255)
    h.digestInto(msg, 0, size, digest, 0)
    sum = mix(sum, toU32(digest[0]))
  }
  return sum
}

const zlib = (size: i32, iterations: i32): u32 => {
  const msg = message(size)
  const packed: u8[] = new Array<u8>(size + 64)
  const end = new ZlibCompressor(6).compress(msg, 0, size, packed, 0)
  const z = new ZlibDecompressor()
  const back: u8[] = new Array<u8>(size)
  let sum = foldStart()
  for (let i: i32 = 0; i < iterations; i++) {
    const n = z.decompress(packed, 0, end, back, 0, size)
    sum = mix(sum, toU32(n) ^ toU32(back[0]))
  }
  return sum
}

const ws = (size: i32, iterations: i32): u32 => {
  const msg = message(size)
  const key: u8[] = [255, 1, 2, 131]
  const out: u8[] = new Array<u8>(size + 14)
  let sum = foldStart()
  for (let i: i32 = 0; i < iterations; i++) {
    key[0] = toU8(i & 255)
    const n = websocketWriteFrame(out, 0, true, WS_OP_BINARY, msg, 0, size, key)
    sum = mix(sum, toU32(n) ^ toU32(out[10]))
  }
  return sum
}

const h2 = (iterations: i32): u32 => {
  const frame = new Http2Frame()
  const wire: u8[] = [0, 0, 4, 8, 0, 0, 0, 0, 1, 0, 1, 2, 3]
  let sum = foldStart()
  for (let i: i32 = 0; i < iterations; i++) {
    wire[12] = toU8(i & 127)
    http2ReadHeader(frame, wire, 0, 13)
    http2ParseFrame(frame, wire, 0, 16384)
    sum = mix(sum, toU32(frame.increment))
  }
  return sum
}

export const main = (): i32 => {
  const a: Args | null = parseArgs("be-load")
  if (a === null) {
    return 2
  }
  const size: i32 = a.size
  if (size < 1 || size > 1000000) {
    writeError("be-load: size must be 1 to 1000000\n")
    return 2
  }
  const t0 = now()
  let sum: u32 = 0
  if (a.kernel === "sha1") {
    sum = sha1(size, a.iterations)
  } else if (a.kernel === "zlib") {
    sum = zlib(size, a.iterations)
  } else if (a.kernel === "ws") {
    sum = ws(size, a.iterations)
  } else if (a.kernel === "h2") {
    sum = h2(a.iterations)
  } else {
    writeError(`be-load: unknown kernel ${a.kernel}\n`)
    return 2
  }
  report(sum, t0)
  return 0
}
