/**
 * nish/png — reads a PNG picture into pixels: 4 bytes a pixel, red, green, blue
 * and alpha, in rows from the top.
 *
 * ```ts
 * import { decodePng } from "nish/png"
 *
 * export const main = (): i32 => {
 *   const read = readBytesSync("picture.png")
 *   if (read.isErr()) {
 *     console.log("no such picture")
 *     return 1
 *   }
 *   // At most 4096 × 4096 pixels, which take 64 MiB.
 *   const decoded = decodePng(read.value, 16777216)
 *   if (decoded.isErr()) {
 *     console.log(decoded.error)
 *     return 1
 *   }
 *   const { width, height, pixels } = decoded.value
 *   console.log(`${width} by ${height}, ${toI32(pixels.length)} bytes`)
 *   return 0
 * }
 * ```
 *
 * **What is read.** Every colour type and bit depth, interlaced or not, with the
 * palette and the transparency of the file. A sample of 16 bits becomes the nearest
 * one of 8. Alpha is straight: a pixel keeps its colour however transparent it is,
 * so a renderer that wants colours multiplied by alpha multiplies them itself.
 *
 * **What is left out.** Colours are the numbers in the file: `gAMA`, `iCCP`, `sRGB`
 * and the other colour space chunks are skipped, and so are text and dates. An
 * animated PNG gives its still image. Bytes after the end of the picture are not
 * looked at.
 *
 * **It fails closed.** A picture is untrusted bytes. The caller says how many pixels
 * it is ready to hold, and a picture with more is refused before room is made for
 * it. Every read is checked against the length of the file, the checksum of every
 * chunk and of the image data must be right, and a file that breaks a rule this
 * module checks is refused with an error that says which. Of a chunk that is skipped,
 * only the length and the checksum are checked. No picture can make this panic, but a
 * `maxPixels` of more than there is memory for can end the program. The record is
 * `docs/security/png.md`.
 *
 * Written from the W3C recommendation Portable Network Graphics (PNG) Specification,
 * third edition.
 */
import { Crc32 } from "./compress/checksum"
import { DEFLATE_ERR_OUTPUT_LIMIT, DEFLATE_ERR_TRAILING, DEFLATE_ERR_TRUNCATED } from "./compress/deflate"
import { ZlibDecompressor } from "./compress/zlib"

/** The widest and the highest picture that is read, in pixels. */
export const PNG_MAX_SIDE: i32 = 16384

// The types of chunk that are read, each four letters as one number.
const IHDR: i32 = 0x49484452
const PLTE: i32 = 0x504c5445
const TRNS: i32 = 0x74524e53
const IDAT: i32 = 0x49444154
const IEND: i32 = 0x49454e44
// Set in the first letter of a chunk that a decoder may skip.
const ANCILLARY: i32 = 0x20000000

// The bits of a colour type.
const HAS_COLOUR: i32 = 2
const HAS_ALPHA: i32 = 4
const INDEXED: i32 = 3

// The first chunk starts after the signature, and the second after IHDR.
const FIRST_CHUNK: i32 = 8
const SECOND_CHUNK: i32 = 33
// The length, the type and the checksum of a chunk.
const CHUNK_FRAME: i32 = 12
// Deflate's best is a match of 258 bytes for 2 bits, so data never grows more.
const MOST_GROWTH: i64 = 1032
const I32_MOST: i64 = 2147483647
// Stands for the colour that tRNS makes transparent when there is none.
const NONE: i32 = -1

// The 8 bytes a PNG file starts with, as two numbers.
const SIGNATURE_START: i64 = 0x89504e47
const SIGNATURE_END: i64 = 0x0d0a1a0a

// Where each pass of an interlaced picture starts, and how far apart its pixels are.
const PASS_X: readonly i32[] = [0, 4, 0, 2, 0, 1, 0]
const PASS_Y: readonly i32[] = [0, 0, 4, 0, 2, 0, 1]
const PASS_ACROSS: readonly i32[] = [8, 8, 4, 4, 2, 2, 1]
const PASS_DOWN: readonly i32[] = [8, 8, 8, 4, 4, 2, 2]

/** How large a picture is, as `readPngSize` answers it. */
export class PngSize {
  /** How many pixels a row has, from 1 to `PNG_MAX_SIDE`. */
  readonly width: i32
  /** How many rows there are, from 1 to `PNG_MAX_SIDE`. */
  readonly height: i32

  /** @internal */
  constructor(width: i32, height: i32) {
    this.width = width
    this.height = height
  }
}

/** A decoded picture. */
export class PngImage {
  /** How many pixels a row has. */
  readonly width: i32
  /** How many rows there are. */
  readonly height: i32
  /**
   * The pixels, `width * height * 4` bytes: rows from the top, each from the left,
   * and red, green, blue and alpha for each pixel. Alpha is straight.
   */
  readonly pixels: u8[]

  /** @internal */
  constructor(width: i32, height: i32, pixels: u8[]) {
    this.width = width
    this.height = height
    this.pixels = pixels
  }
}

// `at + by`, or -1 for a place no file has.
const moved = (at: i32, by: i32): i32 => {
  const to: i64 = toI64(at) + toI64(by)
  return at >= 0 && to >= 0 && to <= I32_MOST ? toI32(to) : -1
}

// The byte at `at`, or -1 outside the file.
const readU8 = (b: u8[], at: i32): i32 => (at >= 0 && at < toI32(b.length) ? toI32(b[at]) : -1)

// The big-endian number of 16 bits at `at`, or -1 outside the file.
const readU16 = (b: u8[], at: i32): i32 => {
  const high = readU8(b, at)
  const low = readU8(b, moved(at, 1))
  return high < 0 || low < 0 ? -1 : (high << 8) | low
}

// The big-endian number of 32 bits at `at`, or -1 outside the file.
const readU32 = (b: u8[], at: i32): i64 => {
  const high = readU16(b, at)
  const low = readU16(b, moved(at, 2))
  return high < 0 || low < 0 ? -1 : (toI64(high) << 16) | toI64(low)
}

const isLetter = (c: i32): boolean => (c >= 65 && c <= 90) || (c >= 97 && c <= 122)

// The type of the chunk at `at`, or -1 for one that is not four letters.
const chunkType = (b: u8[], at: i32): i32 => {
  let type: i32 = 0
  for (let i: i32 = 4; i < 8; i++) {
    const c = readU8(b, moved(at, i))
    if (!isLetter(c)) {
      return -1
    }
    type = ((type & 0xffffff) << 8) | c
  }
  return type
}

// How many values a sample of 1 to 8 bits may have.
const valuesOf = (depth: i32): i32 => {
  const one: i32 = 1
  return depth < 1 || depth > 8 ? 0 : one << depth
}

// The largest value of a sample of 1 to 8 bits: all of its bits.
const lastValueOf = (depth: i32): i32 => (depth < 1 || depth > 8 ? 0 : toI32(255) >> (8 - depth))

// How many samples a pixel of a colour type has, or 0 for a type or a depth that
// is not in the specification.
const channelsOf = (colour: i32, depth: i32): i32 => {
  const isByte = depth === 8 || depth === 16
  const isPart = depth === 1 || depth === 2 || depth === 4
  if (colour === 0) {
    return isByte || isPart ? 1 : 0
  }
  if (colour === INDEXED) {
    return depth === 8 || isPart ? 1 : 0
  }
  if (!isByte) {
    return 0
  }
  if (colour === HAS_COLOUR) {
    return 3
  }
  if (colour === HAS_ALPHA) {
    return 2
  }
  return colour === (HAS_COLOUR | HAS_ALPHA) ? 4 : 0
}

// How many of `side` pixels a pass has, that starts at `from` and takes one in `step`.
const passSide = (side: i32, from: i32, step: i32): i32 =>
  step < 1 || side <= from || side > PNG_MAX_SIDE || from < 0 || from > 8 || step > 8
    ? 0
    : toI32(toI64(side) - toI64(from) + toI64(step) - 1) / step

// How many bytes a row of `width` pixels has, without the byte that names its filter.
const rowBytes = (width: i32, bits: i32): i32 =>
  width < 0 || width > PNG_MAX_SIDE || bits < 0 || bits > 64 ? 0 : (width * bits + 7) >> 3

// Where the pixel at `x` in the row `y` starts among the pixels of a picture, or -1
// outside the largest one.
const byteOf = (width: i32, x: i32, y: i64): i32 => {
  const row = toI32(y)
  return toI64(row) !== y ||
    row < 0 ||
    row >= PNG_MAX_SIDE ||
    width < 0 ||
    width > PNG_MAX_SIDE ||
    x < 0 ||
    x > PNG_MAX_SIDE
    ? -1
    : toI32((toI64(row) * toI64(width) + toI64(x)) * 4)
}

// The nearest number of 8 bits to one of 16.
const narrow = (v: i32): i32 => (v < 0 || v > 65535 ? 0 : (v * 255 + 32895) >> 16)

const clear = (line: u8[]): void => {
  const n: i32 = toI32(line.length)
  for (let i: i32 = 0; i < n; i++) {
    line[i] = toU8(0)
  }
}

// Whichever of the bytes to the left, above and above to the left is nearest to
// `left + above - corner`, the first of them for a tie.
const paeth = (leftByte: u8, aboveByte: u8, cornerByte: u8): i32 => {
  const left = toI32(leftByte)
  const above = toI32(aboveByte)
  const corner = toI32(cornerByte)
  const toLeft = Math.abs(above - corner)
  const toAbove = Math.abs(left - corner)
  const toCorner = Math.abs(left + above - corner - corner)
  if (toLeft <= toAbove && toLeft <= toCorner) {
    return left
  }
  return toAbove <= toCorner ? above : corner
}

// Undoes the filter of a row: `count` bytes at `from`, into `line` after the `pad`
// zeros it starts with, which stand for the pixel to the left of the first. `above`
// is the row before, laid out the same.
const unfilter = (filter: i32, raw: u8[], from: i32, count: i32, line: u8[], above: u8[], pad: i32): void => {
  const n: i32 = toI32(raw.length)
  const lineEnd: i32 = toI32(line.length)
  const aboveEnd: i32 = toI32(above.length)
  if (from < 0 || count < 0 || pad < 1 || pad > 8 || count > lineEnd - pad || count > aboveEnd - pad) {
    return
  }
  for (let i: i32 = 0; i < count; i++) {
    const at: i32 = toI32(toI64(from) + toI64(i))
    const to: i32 = toI32(toI64(i) + toI64(pad))
    if (at < 0 || at >= n || to < 0 || to >= lineEnd || to >= aboveEnd || i >= lineEnd || i >= aboveEnd) {
      return
    }
    const v = toI32(raw[at])
    const left = toI32(line[i])
    const up = toI32(above[to])
    let guess: i32 = 0
    if (filter === 1) {
      guess = left
    } else if (filter === 2) {
      guess = up
    } else if (filter === 3) {
      guess = (left + up) >> 1
    } else if (filter === 4) {
      guess = paeth(line[i], above[to], above[i])
    }
    line[to] = toU8((v + (guess & 255)) & 255)
  }
}

// One picture while it is read.
class Reader {
  private readonly bytes: u8[]
  private readonly crc: Crc32
  width: i32 = 0
  height: i32 = 0
  private depth: i32 = 0
  private colour: i32 = 0
  private channels: i32 = 0
  private isInterlaced: boolean = false
  // Where the colours of PLTE start and how many there are, and the bytes of tRNS.
  private paletteAt: i32 = 0
  private paletteCount: i32 = 0
  private alphaAt: i32 = 0
  private alphaCount: i32 = 0
  // The first chunk of image data, and how many bytes all of them hold.
  private dataAt: i32 = 0
  private dataBytes: i32 = 0

  constructor(bytes: u8[]) {
    this.bytes = bytes
    this.crc = new Crc32()
  }

  // Reads the signature and IHDR. Each method that can refuse the file answers the
  // error, or "" for none.
  readHeader(): string {
    const { bytes } = this
    if (readU32(bytes, 0) !== SIGNATURE_START || readU32(bytes, 4) !== SIGNATURE_END) {
      return "png: not a PNG file"
    }
    const wrong = this.checkChunk(FIRST_CHUNK)
    if (wrong !== "") {
      return wrong
    }
    if (chunkType(bytes, FIRST_CHUNK) !== IHDR || readU32(bytes, FIRST_CHUNK) !== 13) {
      return "png: IHDR is not the first chunk, or not 13 bytes"
    }
    const width = readU32(bytes, 16)
    const height = readU32(bytes, 20)
    if (width < 1 || height < 1) {
      return "png: IHDR: no width or no height"
    }
    if (width > toI64(PNG_MAX_SIDE) || height > toI64(PNG_MAX_SIDE)) {
      return "png: wider or higher than PNG_MAX_SIDE"
    }
    this.width = toI32(width)
    this.height = toI32(height)
    this.depth = readU8(bytes, 24)
    this.colour = readU8(bytes, 25)
    this.channels = channelsOf(this.colour, this.depth)
    if (this.channels === 0) {
      return "png: IHDR: no such colour type and bit depth"
    }
    if (readU8(bytes, 26) !== 0 || readU8(bytes, 27) !== 0) {
      return "png: IHDR: no such compression or filter method"
    }
    const interlace = readU8(bytes, 28)
    if (interlace !== 0 && interlace !== 1) {
      return "png: IHDR: no such interlace method"
    }
    this.isInterlaced = interlace === 1
    return ""
  }

  // Whether the chunk at `at` is whole and its checksum right.
  private checkChunk(at: i32): string {
    const { bytes } = this
    const length = readU32(bytes, at)
    if (at < 0 || length < 0 || length > I32_MOST) {
      return "png: the file ends inside a chunk"
    }
    const end: i64 = toI64(at) + toI64(CHUNK_FRAME) + toI64(toI32(length))
    if (end > toI64(toI32(bytes.length))) {
      return "png: the file ends inside a chunk"
    }
    if (chunkType(bytes, at) < 0) {
      return "png: a chunk with no name"
    }
    const sumAt = toI32(end - 4)
    return this.crc.ofRange(bytes, moved(at, 4), sumAt) === readU32(bytes, sumAt)
      ? ""
      : "png: a chunk with a wrong checksum"
  }

  // Reads the chunks after IHDR, up to IEND.
  readChunks(): string {
    const { bytes } = this
    let at: i32 = SECOND_CHUNK
    let last: i32 = IHDR
    for (;;) {
      const wrong = this.checkChunk(at)
      if (wrong !== "") {
        return wrong
      }
      const type = chunkType(bytes, at)
      const length = toI32(readU32(bytes, at))
      const refused = this.readChunk(type, at, length, last)
      if (refused !== "") {
        return refused
      }
      if (type === IEND) {
        return ""
      }
      last = type
      // The chunk is inside the file, so the next one starts at a place it has.
      at = moved(moved(at, CHUNK_FRAME), length)
    }
  }

  private readChunk(type: i32, at: i32, length: i32, last: i32): string {
    if (type === IDAT) {
      if (this.dataAt !== 0 && last !== IDAT) {
        return "png: IDAT: the image data is in two places"
      }
      if (this.dataAt === 0) {
        if (this.colour === INDEXED && this.paletteCount === 0) {
          return "png: no PLTE for a picture that needs one"
        }
        this.dataAt = at
      }
      // At most the length of the file, which is an `i32`.
      this.dataBytes = toI32(toI64(this.dataBytes) + toI64(length))
      return ""
    }
    if (type === PLTE) {
      return this.readPalette(at, length)
    }
    if (type === TRNS) {
      return this.readAlpha(at, length)
    }
    if (type === IEND) {
      if (length !== 0) {
        return "png: IEND is not empty"
      }
      return this.dataAt === 0 ? "png: no IDAT" : ""
    }
    // A second IHDR is one of these.
    return (type & ANCILLARY) === 0 ? "png: a chunk that is needed and not known" : ""
  }

  private readPalette(at: i32, length: i32): string {
    if (this.dataAt !== 0 || this.paletteCount !== 0 || this.alphaCount !== 0) {
      return "png: PLTE: a second one, or one after tRNS or IDAT"
    }
    const count = length / 3
    const most = this.colour === INDEXED ? valuesOf(this.depth) : toI32(256)
    if ((this.colour & HAS_COLOUR) === 0 || length < 3 || length % 3 !== 0 || count > most) {
      return "png: PLTE: not a palette for this colour type and bit depth"
    }
    this.paletteAt = moved(at, 8)
    this.paletteCount = count
    return ""
  }

  private readAlpha(at: i32, length: i32): string {
    if (this.dataAt !== 0 || this.alphaCount !== 0) {
      return "png: tRNS: a second one, or one after IDAT"
    }
    const { colour } = this
    const isRight =
      colour === INDEXED
        ? length >= 1 && length <= this.paletteCount
        : (colour === 0 && length === 2) || (colour === HAS_COLOUR && length === 6)
    if (!isRight) {
      return "png: tRNS: not one for this colour type and palette"
    }
    this.alphaAt = moved(at, 8)
    this.alphaCount = length
    return ""
  }

  private bitsPerPixel(): i32 {
    const { channels, depth } = this
    return channels < 0 || channels > 4 || depth < 0 || depth > 16 ? 0 : channels * depth
  }

  // How many bytes the image data inflates to: each row of each pass, and a byte
  // before it for its filter. In 64 bits, because the largest picture has more
  // than an `i32` counts.
  private inflatedSize(): i64 {
    const { width, height, isInterlaced } = this
    const bits = this.bitsPerPixel()
    if (!isInterlaced) {
      return toI64(height) * (toI64(rowBytes(width, bits)) + 1)
    }
    let size: i64 = 0
    for (let pass: i32 = 0; pass < 7; pass++) {
      // Already more than an array holds, which the caller refuses.
      if (size < 0 || size > I32_MOST) {
        return size
      }
      const across = passSide(width, PASS_X[pass], PASS_ACROSS[pass])
      const down = passSide(height, PASS_Y[pass], PASS_DOWN[pass])
      if (across > 0) {
        size = toI64(toI32(size)) + toI64(down) * (toI64(rowBytes(across, bits)) + 1)
      }
    }
    return size
  }

  // Joins the image data of all the IDAT chunks, which are next to each other.
  private joinData(): u8[] {
    const { bytes, dataBytes } = this
    if (dataBytes < 0) {
      return []
    }
    const joined: u8[] = new Array<u8>(dataBytes)
    const n: i32 = toI32(bytes.length)
    const room: i32 = toI32(joined.length)
    let at = this.dataAt
    let to: i32 = 0
    while (to < room && at >= 0) {
      const length = toI32(readU32(bytes, at))
      const from = moved(at, 8)
      for (let i: i32 = 0; i < length; i++) {
        const p: i32 = toI32(toI64(from) + toI64(i))
        if (p < 0 || p >= n || to < 0 || to >= room) {
          return joined
        }
        joined[to] = bytes[p]
        to++
      }
      at = moved(moved(at, CHUNK_FRAME), length)
    }
    return joined
  }

  // Inflates the image data into `raw`, which it fills.
  private inflate(raw: u8[]): string {
    const { bytes, dataAt, dataBytes } = this
    const size: i32 = toI32(raw.length)
    const isOne = readU32(bytes, dataAt) === toI64(dataBytes)
    const from: i32 = isOne ? moved(dataAt, 8) : 0
    const data = isOne ? bytes : this.joinData()
    const end = new ZlibDecompressor().decompressRange(data, from, moved(from, dataBytes), raw, 0, size)
    if (end === size) {
      return ""
    }
    if (end >= 0 || end === DEFLATE_ERR_TRUNCATED) {
      return "png: IDAT: the image data ends early"
    }
    return end === DEFLATE_ERR_OUTPUT_LIMIT || end === DEFLATE_ERR_TRAILING
      ? "png: IDAT: more image data than the picture has"
      : "png: IDAT: the image data is damaged"
  }

  // The colour of each value a sample of up to 8 bits may have, 4 bytes a value, for
  // a grey picture or one with a palette.
  private table(): u8[] {
    const { bytes, colour, depth } = this
    const colours: u8[] = []
    const most: i32 = lastValueOf(depth)
    // Only the bits of the depth count in the grey that tRNS names.
    const clearGrey = this.alphaCount === 2 && colour === 0 ? readU16(bytes, this.alphaAt) & most : NONE
    const isIndexed = colour === INDEXED
    const count: i32 = isIndexed ? this.paletteCount : valuesOf(depth)
    for (let v: i32 = 0; v < count && v < 256; v++) {
      if (isIndexed) {
        const at = moved(this.paletteAt, v * 3)
        colours.push(toU8(readU8(bytes, at) & 255))
        colours.push(toU8(readU8(bytes, moved(at, 1)) & 255))
        colours.push(toU8(readU8(bytes, moved(at, 2)) & 255))
        colours.push(toU8(v < this.alphaCount ? readU8(bytes, moved(this.alphaAt, v)) & 255 : toI32(255)))
      } else {
        const grey = toU8(most > 0 ? ((v * 255) / most) & 255 : toI32(0))
        colours.push(grey)
        colours.push(grey)
        colours.push(grey)
        colours.push(toU8(v === clearGrey ? toI32(0) : toI32(255)))
      }
    }
    return colours
  }

  // Makes the picture, once the chunks are read.
  decode(): Result<PngImage, string> {
    const { width, height } = this
    const size = this.inflatedSize()
    const room = toI32(size)
    if (size > I32_MOST || room < 0) {
      return Err("png: more image data than 2147483647 bytes")
    }
    // Before there is room for it, so that a small file cannot take much memory.
    if (size > toI64(this.dataBytes) * MOST_GROWTH) {
      return Err("png: IDAT: too little image data for the size of the picture")
    }
    const raw: u8[] = new Array<u8>(room)
    const wrong = this.inflate(raw)
    if (wrong !== "") {
      return Err(wrong)
    }
    // Where the last row ends.
    const end = byteOf(width, width, toI64(height) - 1)
    if (end < 0) {
      return Err("png: wider or higher than PNG_MAX_SIDE")
    }
    const pixels: u8[] = new Array<u8>(end)
    const refused = this.drawAll(raw, pixels)
    return refused === "" ? Ok(new PngImage(width, height, pixels)) : Err(refused)
  }

  private drawAll(raw: u8[], pixels: u8[]): string {
    const { width, height, isInterlaced } = this
    const bits = this.bitsPerPixel()
    const pad: i32 = bits < 8 ? 1 : bits >> 3
    const colours: u8[] =
      this.depth <= 8 && (this.colour === 0 || this.colour === INDEXED) ? this.table() : []
    const room: i32 = toI32(toI64(rowBytes(width, bits)) + toI64(pad))
    if (room < 1) {
      return ""
    }
    let line: u8[] = new Array<u8>(room)
    let above: u8[] = new Array<u8>(room)
    let at: i32 = 0
    for (let pass: i32 = isInterlaced ? 0 : 7; pass < (isInterlaced ? 7 : 8); pass++) {
      const x0: i32 = pass >= 0 && pass < 7 ? PASS_X[pass] : 0
      const y0: i32 = pass >= 0 && pass < 7 ? PASS_Y[pass] : 0
      const dx: i32 = pass >= 0 && pass < 7 ? PASS_ACROSS[pass] : 1
      const dy: i32 = pass >= 0 && pass < 7 ? PASS_DOWN[pass] : 1
      const across = passSide(width, x0, dx)
      // A pass with no columns has no rows either, not even their filters.
      const down: i32 = across > 0 ? passSide(height, y0, dy) : 0
      const count = rowBytes(across, bits)
      clear(above)
      for (let row: i32 = 0; row < down; row++) {
        const filter = readU8(raw, at)
        if (filter < 0 || filter > 4) {
          return "png: IDAT: no such filter"
        }
        at = moved(at, 1)
        unfilter(filter, raw, at, count, line, above, pad)
        at = moved(at, count)
        const to = byteOf(width, x0, toI64(y0) + toI64(row) * toI64(dy))
        if (toI32(colours.length) > 0) {
          if (!this.drawValues(line, across, colours, pixels, to, (dx & 15) * 4)) {
            return "png: IDAT: a colour that is not in the palette"
          }
        } else {
          this.drawSamples(line, pad, across, pixels, to, (dx & 15) * 4)
        }
        const drawn = line
        line = above
        above = drawn
      }
    }
    return ""
  }

  // Draws a row of one sample a pixel, of up to 8 bits, through the table of its
  // colours. `false` is a value the table does not have.
  private drawValues(line: u8[], across: i32, colours: u8[], pixels: u8[], from: i32, step: i32): boolean {
    const { depth } = this
    if (depth < 1 || depth > 8) {
      return false
    }
    const mask: i32 = lastValueOf(depth)
    const lineEnd: i32 = toI32(line.length)
    const known: i32 = toI32(colours.length)
    const n: i32 = toI32(pixels.length)
    let to: i32 = from
    for (let x: i32 = 0; x < across && x < PNG_MAX_SIDE; x++) {
      const bit: i32 = x * depth
      // The byte of the filter's zeros is in front of the row.
      const at: i32 = (bit >> 3) + 1
      if (at >= lineEnd) {
        return false
      }
      // The first pixel is in the high bits.
      const v = (toI32(line[at]) >> ((8 - depth - (bit & 7)) & 7)) & mask
      const c: i32 = (v & 255) * 4
      if (c + 3 >= known) {
        return false
      }
      if (to < 0 || to > 1073741820 || to + 3 >= n) {
        return false
      }
      pixels[to] = colours[c]
      pixels[to + 1] = colours[c + 1]
      pixels[to + 2] = colours[c + 2]
      pixels[to + 3] = colours[c + 3]
      to = moved(to, step)
    }
    return true
  }

  // Draws a row whose samples are 8 or 16 bits and are the colour themselves.
  private drawSamples(line: u8[], pad: i32, across: i32, pixels: u8[], from: i32, step: i32): void {
    const { bytes, colour } = this
    const isWide = this.depth === 16
    const size: i32 = isWide ? 2 : 1
    const hasColour = (colour & HAS_COLOUR) !== 0
    const toGreen: i32 = hasColour ? size : 0
    const toBlue: i32 = hasColour ? size * 2 : 0
    const hasAlpha = (colour & HAS_ALPHA) !== 0
    const toAlpha: i32 = hasAlpha ? toBlue + size : 0
    // The one colour that tRNS makes transparent. All the bits of a sample count,
    // so it is compared before 16 of them become 8.
    const hasClear = this.alphaCount > 0
    const most: i32 = isWide ? 65535 : 255
    const clearRed: i32 = hasClear ? readU16(bytes, this.alphaAt) & most : NONE
    const clearGreen: i32 = hasClear && hasColour ? readU16(bytes, moved(this.alphaAt, 2)) & most : clearRed
    const clearBlue: i32 = hasClear && hasColour ? readU16(bytes, moved(this.alphaAt, 4)) & most : clearRed
    const n: i32 = toI32(pixels.length)
    let to: i32 = from
    let at: i32 = pad
    for (let x: i32 = 0; x < across; x++) {
      const red = sampleAt(line, at, isWide)
      const green = sampleAt(line, moved(at, toGreen), isWide)
      const blue = sampleAt(line, moved(at, toBlue), isWide)
      let alpha: i32 = most
      if (hasAlpha) {
        alpha = sampleAt(line, moved(at, toAlpha), isWide)
      } else if (hasClear && red === clearRed && green === clearGreen && blue === clearBlue) {
        alpha = 0
      }
      if (to < 0 || to > 1073741820 || to + 3 >= n) {
        return
      }
      pixels[to] = toU8((isWide ? narrow(red) : red) & 255)
      pixels[to + 1] = toU8((isWide ? narrow(green) : green) & 255)
      pixels[to + 2] = toU8((isWide ? narrow(blue) : blue) & 255)
      pixels[to + 3] = toU8((isWide ? narrow(alpha) : alpha) & 255)
      to = moved(to, step)
      at = moved(at, pad)
    }
  }
}

const sampleAt = (line: u8[], at: i32, isWide: boolean): i32 =>
  isWide ? readU16(line, at) : readU8(line, at)

/**
 * Reads how large a picture is, from the start of the file. The two sides are at
 * most `PNG_MAX_SIDE`, so `width * height` is a number of pixels that `decodePng`
 * can be given.
 *
 * @param bytes - the file, or its first 33 bytes or more.
 * @returns the width and the height, or an error that says what is wrong.
 */
export const readPngSize = (bytes: u8[]): Result<PngSize, string> => {
  const reader = new Reader(bytes)
  const wrong = reader.readHeader()
  return wrong === "" ? Ok(new PngSize(reader.width, reader.height)) : Err(wrong)
}

/**
 * Decodes a picture. While it does, it holds more than the pixels: the data of the
 * image, which is up to 8 bytes a pixel and one more for each row of each pass, and a
 * copy of the compressed data when the file splits it over several chunks.
 *
 * @param bytes - the whole file. It is only read.
 * @param maxPixels - the most pixels the picture may have, its width times its
 *   height. One with more is an error before room is made for it. Each pixel takes
 *   4 bytes, so 16,777,216 of them (4096 × 4096) take 64 MiB.
 * @returns the picture, or an error that says what is wrong with the file.
 */
export const decodePng = (bytes: u8[], maxPixels: i32): Result<PngImage, string> => {
  const reader = new Reader(bytes)
  const wrong = reader.readHeader()
  if (wrong !== "") {
    return Err(wrong)
  }
  if (toI64(reader.width) * toI64(reader.height) > toI64(maxPixels)) {
    return Err("png: more pixels than maxPixels")
  }
  const refused = reader.readChunks()
  return refused === "" ? reader.decode() : Err(refused)
}
