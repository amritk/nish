// The PNG decoder (`nish/png`) as a libFuzzer target: `fuzzOne` takes one input and
// keeps nothing past it, and a refusal is an `Err`, so a panic here is a finding
// (docs/security/png.md).
//
// The first byte says what an input is. From 128 up, which a PNG file's is, the whole
// input is a file. It is read as it stands, and then with the checksum of each chunk
// made right, because a changed byte would otherwise be refused at the checksum and
// nothing behind that would be reached.
//
// Below 128, the input is a picture that this file wraps: a byte each for the format,
// the width, the height and the options, 6 bytes of `tRNS`, and the rest is repeated
// for as many bytes as the rows need. That reaches the filters, the passes and the
// drawing with any bytes at all, behind image data that inflates.
//
// A picture that is read is held to what the decoder promises: its size is what
// `readPngSize` answers, it has 4 bytes a pixel, a budget of one pixel less refuses it,
// and a second reading gives the same bytes.
import { crc32 } from "nish/compress/checksum"
import { zlibCompress } from "nish/compress/zlib"
import { PNG_MAX_SIDE, decodePng, readPngSize } from "nish/png"

// The most pixels of an input, which has a second to be read in.
const PIXELS: i32 = 1048576

// The colour type and the bit depth of each format, and how many bits a pixel has.
const COLOURS: readonly i32[] = [0, 0, 0, 0, 0, 2, 2, 3, 3, 3, 3, 4, 4, 6, 6]
const DEPTHS: readonly i32[] = [1, 2, 4, 8, 16, 8, 16, 1, 2, 4, 8, 8, 16, 8, 16]
const BITS: readonly i32[] = [1, 2, 4, 8, 16, 24, 48, 1, 2, 4, 8, 16, 32, 32, 64]
const TRNS_LENGTHS: readonly i32[] = [2, 0, 6, 1, 0, 0, 0]
// The pass each pixel of an 8 by 8 square is in, in rows, as the specification draws it.
const PASSES: string = "0535153566666666454545456666666625352535666666664545454566666666"

/** The big-endian number of 32 bits at `at`, or -1 past the end. */
const numberAt = (b: u8[], at: i32): i64 =>
  at < 0 || at + 4 > toI32(b.length)
    ? -1
    : (toI64(b[at]) << 24) | (toI64(b[at + 1]) << 16) | (toI64(b[at + 2]) << 8) | toI64(b[at + 3])

/** `b` with the checksum of each whole chunk made right. */
const repaired = (b: u8[]): u8[] => {
  const out = b.slice()
  let at: i32 = 8
  for (;;) {
    const length = numberAt(out, at)
    if (length < 0 || toI64(at) + length + 12 > toI64(toI32(out.length))) {
      return out
    }
    const end = at + 8 + toI32(length)
    const sum = crc32(out, at + 4, toI32(length) + 4)
    for (let i: i32 = 0; i < 4; i++) {
      out[end + i] = toU8((sum >> toI64(24 - i * 8)) & 255)
    }
    at = end + 4
  }
}

/** Panics unless `file` is refused, or read as the decoder promises. */
const probe = (file: u8[]): boolean => {
  const size = readPngSize(file)
  const decoded = decodePng(file, PIXELS)
  if (size.isErr()) {
    if (!size.error.startsWith("png: ")) {
      panic("png: a refusal that does not say png")
    }
    if (decoded.isOk()) {
      panic("png: a picture of no size")
    }
    return false
  }
  const { width, height } = size.value
  if (width < 1 || height < 1 || width > PNG_MAX_SIDE || height > PNG_MAX_SIDE) {
    panic("png: a size outside PNG_MAX_SIDE")
  }
  if (decoded.isErr()) {
    if (!decoded.error.startsWith("png: ")) {
      panic("png: a refusal that does not say png")
    }
    return false
  }
  const image = decoded.value
  if (image.width !== width || image.height !== height) {
    panic("png: a picture of another size than its header")
  }
  if (width * height > PIXELS || toI32(image.pixels.length) !== width * height * 4) {
    panic("png: a picture without 4 bytes a pixel, or over its budget")
  }
  if (decodePng(file, width * height - 1).isOk()) {
    panic("png: a picture over its budget")
  }
  const again = decodePng(file, width * height)
  if (again.isErr()) {
    panic("png: a picture that a second reading refuses")
  }
  for (let i: i32 = 0; i < toI32(image.pixels.length); i++) {
    if (image.pixels[i] !== again.value.pixels[i]) {
      panic("png: a second reading has another pixel")
    }
  }
  return true
}

const pushNumber = (out: u8[], v: i64): void => {
  for (let i: i32 = 24; i >= 0; i -= 8) {
    out.push(toU8((v >> toI64(i)) & 255))
  }
}

/** Adds a chunk, whose type is four letters. */
const pushChunk = (out: u8[], type: string, data: u8[]): void => {
  pushNumber(out, toI64(toI32(data.length)))
  const from = toI32(out.length)
  for (let i: i32 = 0; i < 4; i++) {
    out.push(toU8(type.charCodeAt(i) & 255))
  }
  for (const byte of data) {
    out.push(byte)
  }
  pushNumber(out, crc32(out, from, toI32(out.length) - from))
}

/**
 * How many bytes each row of the image data has, with its filter. The pixels are
 * counted one at a time, so that the decoder's sums are held to another way of
 * finding them.
 */
const rowsOf = (width: i32, height: i32, bits: i32, isInterlaced: boolean): i32[] => {
  const rows: i32[] = []
  for (let pass: i32 = 0; pass < (isInterlaced ? toI32(7) : toI32(1)); pass++) {
    for (let y: i32 = 0; y < height; y++) {
      let across: i32 = 0
      for (let x: i32 = 0; x < width; x++) {
        if (!isInterlaced || PASSES.charCodeAt((y & 7) * 8 + (x & 7)) - 48 === pass) {
          across++
        }
      }
      if (across > 0) {
        rows.push(1 + (across * bits + 7) / 8)
      }
    }
  }
  return rows
}

/** Wraps the picture that a framed input stands for, and reads it. */
const probeFramed = (data: u8[]): void => {
  const n = toI32(data.length)
  if (n < 11) {
    return
  }
  const format = toI32(data[0]) % 15
  const width = (toI32(data[1]) & 63) + 1
  const height = (toI32(data[2]) & 63) + 1
  const options = toI32(data[3])
  const isInterlaced = (options & 1) !== 0
  const colour = COLOURS[format]
  const depth = DEPTHS[format]

  const raw: u8[] = []
  let next: i32 = 10
  let isRight = true
  for (const length of rowsOf(width, height, BITS[format], isInterlaced)) {
    for (let i: i32 = 0; i < length; i++) {
      const byte = toI32(data[next])
      next = next + 1 < n ? next + 1 : 10
      // Most rows get a filter there is.
      const filter = byte < 250 ? byte % 5 : byte
      raw.push(toU8(i === 0 ? filter : byte))
      isRight = isRight && (i > 0 || filter < 5)
    }
  }
  const room: u8[] = new Array<u8>(toI32(raw.length) + 1024)
  const packed = zlibCompress(raw, 0, toI32(raw.length), room, 0, 1)
  if (packed < 0) {
    panic("png: image data that does not compress")
  }

  const file: u8[] = [137, 80, 78, 71, 13, 10, 26, 10]
  const header: u8[] = []
  pushNumber(header, toI64(width))
  pushNumber(header, toI64(height))
  for (const field of [depth, colour, 0, 0, isInterlaced ? toI32(1) : toI32(0)]) {
    header.push(toU8(field))
  }
  pushChunk(file, "IHDR", header)
  if (colour === 3) {
    const palette: u8[] = []
    for (let i: i32 = 0; i < (1 << depth) * 3; i++) {
      palette.push(toU8((i * 7) & 255))
    }
    pushChunk(file, "PLTE", palette)
  }
  if ((options & 2) !== 0 && TRNS_LENGTHS[colour] > 0) {
    pushChunk(file, "tRNS", data.slice(4, 4 + TRNS_LENGTHS[colour]))
  }
  // The image data in two chunks, or in one.
  const half = (options & 4) !== 0 ? packed / 2 : packed
  pushChunk(file, "IDAT", room.slice(0, half))
  if (half < packed) {
    pushChunk(file, "IDAT", room.slice(half, packed))
  }
  pushChunk(file, "IEND", [])
  if (probe(file) !== isRight) {
    panic("png: a right picture that is refused, or a wrong one that is read")
  }
}

/** One file, or one picture to wrap. */
export const fuzzOne = (data: u8[]): void => {
  if (toI32(data.length) === 0) {
    return
  }
  if (toI32(data[0]) < 128) {
    probeFramed(data)
    return
  }
  probe(data)
  probe(repaired(data))
}
