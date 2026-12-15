// Small JSON bodies, the HTTP response case: each file named on the command
// line gzipped by a reused `GzipCompressor` at `DEFLATE_FAST` (dynamic
// Huffman, 32 KB window), by a reused `GzipFixedCompressor` (fixed Huffman,
// 32 KB window, a hash table it keeps between calls and skips clearing by
// moving its key base) and by `gzipInto` itself, the shipped one-shot call
// with its tables in module storage, into one `dst` reused across calls.
// Every output is checked to gunzip back to its input, and `gzipInto`'s is
// written to `<file>.nish.gz` so `small.mjs` can compare it byte for byte
// with the C twin's. Prints one row per file and encoder: the input size, the
// compressed size, the nanoseconds and the calls; `small.mjs` reads the
// lines.
import { readBytesSync, writeFileSync } from "nish:fs"
import { monotonicNanos } from "nish:process"
import { DEFLATE_FAST, compressBound } from "nish/compress/deflate"
import {
  GzipCompressor,
  GzipDecompressor,
  GzipFixedCompressor,
  gzipFixedBound,
  gzipInto,
} from "nish/compress/gzip"

/** Panics unless `out[0 .. end)` gunzips to `body`. */
const check = (gunzip: GzipDecompressor, body: u8[], out: u8[], end: i32, what: string): void => {
  const n: i32 = toI32(body.length)
  const back: u8[] = new Array<u8>(n + 1)
  const got: i32 = gunzip.decompress(out, 0, end, back, 0, n + 1)
  if (got !== n) {
    panic(`${what}: gunzip answered ${got} for ${n} bytes`)
  }
  for (let i: i32 = 0; i < n; i++) {
    if (back[i] !== body[i]) {
      panic(`${what}: byte ${i} differs after the round trip`)
    }
  }
}

export const main = (): number => {
  const calls: i32 = parseInt(process.argv[1])
  const fast = new GzipCompressor(DEFLATE_FAST)
  const fixed = new GzipFixedCompressor()
  const gunzip = new GzipDecompressor()
  for (let f: i32 = 2; f < process.argv.length; f++) {
    const read: Result<u8[], i32> = readBytesSync(process.argv[f])
    if (read.isErr()) {
      console.log(`cannot read ${process.argv[f]}`)
      return 1
    }
    const body: u8[] = read.value
    const n: i32 = toI32(body.length)
    const out: u8[] = new Array<u8>(compressBound(n) + gzipFixedBound(n))
    let end: i32 = 0
    for (let i: i32 = 0; i < 200; i++) {
      end = fast.compress(body, 0, n, out, 0)
    }
    let started: i64 = monotonicNanos()
    for (let i: i32 = 0; i < calls; i++) {
      end = fast.compress(body, 0, n, out, 0)
    }
    let ns: i64 = monotonicNanos() - started
    check(gunzip, body, out, end, "fast")
    console.log(`fast ${n} ${end} ${ns} ${calls}`)
    const room: i32 = toI32(out.length)
    for (let i: i32 = 0; i < 200; i++) {
      end = fixed.compress(body, 0, n, out, 0, room)
    }
    started = monotonicNanos()
    for (let i: i32 = 0; i < calls; i++) {
      end = fixed.compress(body, 0, n, out, 0, room)
    }
    ns = monotonicNanos() - started
    check(gunzip, body, out, end, "fixed")
    console.log(`fixed ${n} ${end} ${ns} ${calls}`)
    const dst: u8[] = new Array<u8>(gzipFixedBound(n))
    for (let i: i32 = 0; i < 200; i++) {
      end = gzipInto(body, 0, n, dst, 0)
    }
    started = monotonicNanos()
    for (let i: i32 = 0; i < calls; i++) {
      end = gzipInto(body, 0, n, dst, 0)
    }
    ns = monotonicNanos() - started
    if (end < 0) {
      panic(`into: gzipInto answered ${end} for ${n} bytes`)
    }
    check(gunzip, body, dst, end, "into")
    if (writeFileSync(`${process.argv[f]}.nish.gz`, dst.slice(0, end)).isErr()) {
      panic(`into: cannot write ${process.argv[f]}.nish.gz`)
    }
    console.log(`into ${n} ${end} ${ns} ${calls}`)
  }
  return 0
}
