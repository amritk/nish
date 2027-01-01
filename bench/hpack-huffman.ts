// hpackHuffmanDecode (std/net/hpack.ts) timed alone, on the strings HTTP/2 and
// HTTP/3 servers decode: what a desktop browser sends with a long cookie, the
// short strings of a plain API client, and two hostile shapes.
//
//   build/nish bench/hpack-huffman.ts -o build/hpack-huffman/ \
//     --link build/hpack-huffman/run --profile speed --allow-panics
//   build/hpack-huffman/run [rounds]
//
// Each shape is decoded in `rounds` (default 15) timed batches, and stderr gets
// one line for it: `time <shape> <lowest> <median> <coded octets>`, the times
// in ns per 1,000 passes over the shape's strings. stdout gets `checksum <n>` over the decoded
// octets, which two builds agree on or one decodes wrong. To compare two
// versions, build this in a checkout of each and alternate the two programs.
import { hpackHuffmanAppend, hpackHuffmanDecode, HPACK_OK, HpackHuffman } from "nish/net/hpack"
import { httpFieldBytes } from "nish/net/http-fields"
import { monotonicNanos } from "nish:process"

/** The coded octets one batch reads, whatever the shape. */
const BATCH: i32 = 4194304

/** `n` characters of a session token, drawn by a 32-bit LCG. */
const token = (n: i32): string => {
  const letters: string = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_"
  const out: string[] = []
  let x: u32 = 7
  for (let i: i32 = 0; i < n; i += 1) {
    x = x * toU32(1103515245) + toU32(12345)
    const at: i32 = toI32((x >>> 16) & 63)
    out.push(letters.slice(at, at + 1))
  }
  return out.join("")
}

/** `n` octets, `a` and `b` in turn. */
const pair = (n: i32, a: u8, b: u8): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < n; i += 1) {
    out.push(i % 2 === 0 ? a : b)
  }
  return out
}

/** Lowest first. */
const byTime = (a: i64, b: i64): i32 => {
  if (a < b) {
    return -1
  }
  return a > b ? 1 : 0
}

/** Times one shape and answers the sum of what it decoded. */
const time = (h: HpackHuffman, name: string, plain: u8[][], rounds: i32): i64 => {
  const coded: u8[][] = []
  let octets: i32 = 0
  for (const text of plain) {
    const out: u8[] = []
    hpackHuffmanAppend(h, text, 0, toI32(text.length), out)
    octets += toI32(out.length)
    coded.push(out)
  }
  const passes: i32 = Math.max(1, BATCH / Math.max(1, octets))
  const out: u8[] = []
  const took: i64[] = []
  let sum: i64 = 0
  for (let round: i32 = 0; round < rounds; round += 1) {
    const started: i64 = monotonicNanos()
    for (let pass: i32 = 0; pass < passes; pass += 1) {
      for (const src of coded) {
        while (out.length > 0) {
          out.pop()
        }
        if (hpackHuffmanDecode(h, src, 0, toI32(src.length), out) !== HPACK_OK) {
          return -1
        }
        sum += toI64(out.length) + (out.length > 0 ? toI64(out[out.length - 1]) : 0)
      }
    }
    took.push(((monotonicNanos() - started) * 1000) / toI64(passes))
  }
  took.sort(byTime)
  writeError(`time ${name} ${took[0]} ${took[took.length / 2]} ${octets}\n`)
  return sum
}

export const main = (): i32 => {
  let rounds: i32 = 15
  if (process.argv.length > 1) {
    rounds = toI32(parseInt(process.argv[1]))
  }
  if (rounds < 1) {
    writeError("hpack-huffman: the rounds are a positive count\n")
    return 2
  }
  const h = new HpackHuffman()
  const browser: u8[][] = [
    httpFieldBytes(
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"
    ),
    httpFieldBytes("text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8"),
    httpFieldBytes("en-GB,en;q=0.9"),
    httpFieldBytes("gzip, deflate, br, zstd"),
    httpFieldBytes("https://shop.example/products/list?page=3&sort=price"),
    httpFieldBytes(`session=${token(900)}; prefs=${token(120)}; visitor=${token(180)}`),
  ]
  const api: u8[][] = [
    httpFieldBytes("localhost:8443"),
    httpFieldBytes("/items/12"),
    httpFieldBytes("curl/8.5.0"),
    httpFieldBytes("x-id"),
    httpFieldBytes("7"),
  ]
  let sum: i64 = time(h, "browser", browser, rounds)
  sum += time(h, "api", api, rounds)
  // A tab's code is 24 bits and a `!`'s is 10: the slowest octet to decode, and
  // the codes that gain nothing from the eight-bit table.
  sum += time(h, "24-bit", [pair(1024, 9, 9)], rounds)
  sum += time(h, "10-bit", [pair(1024, 33, 33)], rounds)
  console.log(`checksum ${sum}`)
  return 0
}
