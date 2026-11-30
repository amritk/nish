// The gzip side of bench/brotli/run.mjs: each json-comp body through the
// shipped `HttpCompressor.compressAnyway`, the call HttpArena's entry
// (bench/httparena/server.ts) makes, into the compressor's reused `output`.
// Four rows a body: `HTTP_ENCODER_LEVEL` at DEFLATE_FAST, DEFLATE_DEFAULT and
// DEFLATE_BEST, so the level picks the encoder, and the entry's own setting,
// DEFLATE_FAST under `HTTP_ENCODER_AUTO`, which sends a body this small
// through the fixed-Huffman encoder.
//
// Usage: main <calls> <out dir> <body>... Per row it prints
// `gzip <label> <body index> <input bytes> <output bytes> <ns> <calls>` and
// writes the output to `<out dir>/gzip-<label>-<body index>.gz`, which
// run.mjs decodes and compares with the body.
import { readFileBytesSync, writeFileBytesSync } from "nish:fs"
import { monotonicNanos } from "nish:process"
import { DEFLATE_BEST, DEFLATE_DEFAULT, DEFLATE_FAST } from "nish/compress/deflate"
import {
  HTTP_CODING_GZIP,
  HTTP_ENCODER_AUTO,
  HTTP_ENCODER_LEVEL,
  HttpCompressor,
} from "nish/net/http-compress"

/** The longest body the entry's compressor takes, as server.ts builds it. */
const MAX_LENGTH: i32 = 1048576

/** Times `calls` compressions of `body` and prints and writes one row. */
const timeRow = (
  label: string,
  level: i32,
  encoder: i32,
  index: i32,
  body: u8[],
  calls: i32,
  dir: string
): i32 => {
  const n: i32 = toI32(body.length)
  const enc = new HttpCompressor(level, 1, MAX_LENGTH)
  enc.encoder = encoder
  let end: i32 = 0
  for (let i: i32 = 0; i < 200; i++) {
    end = enc.compressAnyway(HTTP_CODING_GZIP, body, 0, n)
  }
  const started: i64 = monotonicNanos()
  for (let i: i32 = 0; i < calls; i++) {
    end = enc.compressAnyway(HTTP_CODING_GZIP, body, 0, n)
  }
  const ns: i64 = monotonicNanos() - started
  if (end < 0) {
    console.error(`compressAnyway refused body ${index}: decision ${enc.decision}`)
    return 1
  }
  const kept: u8[] = new Array<u8>(end)
  for (let i: i32 = 0; i < end && i < toI32(enc.output.length); i++) {
    kept[i] = enc.output[i]
  }
  const path: string = `${dir}/gzip-${label}-${index}.gz`
  if (writeFileBytesSync(path, kept) < 0) {
    console.error(`cannot write ${path}`)
    return 1
  }
  console.log(`gzip ${label} ${index} ${n} ${end} ${ns} ${calls}`)
  return 0
}

export const main = (): i32 => {
  const args: string[] = process.argv
  if (args.length < 4) {
    console.log("usage: main <calls> <out dir> <body>...")
    return 2
  }
  const calls: i32 = parseInt(args[1])
  const dir: string = args[2]
  const labels: string[] = ["1", "6", "9", "1-auto"]
  const levels: i32[] = [DEFLATE_FAST, DEFLATE_DEFAULT, DEFLATE_BEST, DEFLATE_FAST]
  const encoders: i32[] = [HTTP_ENCODER_LEVEL, HTTP_ENCODER_LEVEL, HTTP_ENCODER_LEVEL, HTTP_ENCODER_AUTO]
  for (let f: i32 = 3; f < toI32(args.length); f++) {
    const read: u8[] | null = readFileBytesSync(args[f])
    if (read === null) {
      console.error(`cannot read ${args[f]}`)
      return 1
    }
    const body: u8[] = read
    for (
      let r: i32 = 0;
      r < toI32(labels.length) && r < toI32(levels.length) && r < toI32(encoders.length);
      r++
    ) {
      if (timeRow(labels[r], levels[r], encoders[r], f - 3, body, calls, dir) !== 0) {
        return 1
      }
    }
  }
  return 0
}
