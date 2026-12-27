// The pictures `tests/cases/png_*` read. Nothing here comes from another encoder or
// decoder: each file is written from the samples of its pixels, with `node:zlib` for
// the image data, and the pixels it stands for are worked out from the same samples.

import fs from "node:fs"
import path from "node:path"
import zlib from "node:zlib"

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }
/** Every colour type with each bit depth it may have. */
const FORMATS = [
  ...[1, 2, 4, 8, 16].map((depth) => [0, depth]),
  ...[8, 16].map((depth) => [2, depth]),
  ...[1, 2, 4, 8].map((depth) => [3, depth]),
  ...[8, 16].map((depth) => [4, depth]),
  ...[8, 16].map((depth) => [6, depth]),
]
// [first column, first row, columns apart, rows apart]
const ADAM7 = [
  [0, 0, 8, 8],
  [4, 0, 8, 8],
  [0, 4, 4, 8],
  [2, 0, 4, 4],
  [0, 2, 2, 4],
  [1, 0, 2, 2],
  [0, 1, 1, 2],
]

export const chunk = (type, data = Buffer.alloc(0), { length, crc } = {}) => {
  const body = Buffer.concat([Buffer.from(type, "latin1"), Buffer.from(data)])
  const out = Buffer.alloc(body.length + 8)
  out.writeUInt32BE(length ?? data.length, 0)
  body.copy(out, 4)
  out.writeUInt32BE((zlib.crc32(body) ^ (crc ?? 0)) >>> 0, body.length + 4)
  return out
}

const ihdr = ({ width, height, depth, colour, compression = 0, filter = 0, interlace = 0 }) => {
  const data = Buffer.alloc(13)
  data.writeUInt32BE(width, 0)
  data.writeUInt32BE(height, 4)
  data.set([depth, colour, compression, filter, interlace], 8)
  return data
}

const file = (...chunks) => Buffer.concat([SIGNATURE, ...chunks])

/** Numbers that look random and are the same in every run. */
const random = (seed) => {
  let state = seed
  return () => {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0
    return state >>> 16
  }
}

/** One row of samples as bytes: the first sample in the high bits. */
const pack = (samples, depth) => {
  const bytes = Buffer.alloc(Math.ceil((samples.length * depth) / 8))
  samples.forEach((v, i) => {
    if (depth === 16) {
      bytes.writeUInt16BE(v, i * 2)
    } else {
      bytes[Math.floor((i * depth) / 8)] |= v << (8 - depth - ((i * depth) % 8))
    }
  })
  return bytes
}

const predict = (filter, a, b, c) => {
  if (filter === 3) {
    return Math.floor((a + b) / 2)
  }
  if (filter === 4) {
    const near = [a, b, c].map((v) => Math.abs(a + b - c - v))
    return [a, b, c][near.indexOf(Math.min(...near))]
  }
  return [0, a, b][filter]
}

/** The rows of one pass, each after its filter's byte. `filterOf(row)` picks the filter. */
const filtered = (rows, bytesPerPixel, filterOf) => {
  const out = []
  let above = Buffer.alloc(rows[0]?.length ?? 0)
  rows.forEach((row, y) => {
    const filter = filterOf(y)
    out.push(
      Buffer.from([filter]),
      Buffer.from(
        row.map((v, i) => {
          const a = row[i - bytesPerPixel] ?? 0
          const c = above[i - bytesPerPixel] ?? 0
          return v - predict(filter, a, above[i], c)
        })
      )
    )
    above = row
  })
  return Buffer.concat(out)
}

/** The image data before it is deflated, for `at(x, y)`, which answers a pixel's samples. */
const imageData = ({ width, height, depth, colour, interlace, filterOf }, at) => {
  const passes = interlace ? ADAM7 : [[0, 0, 1, 1]]
  return Buffer.concat(
    passes.map(([x0, y0, dx, dy]) => {
      const rows = []
      for (let y = y0; y < height && x0 < width; y += dy) {
        const samples = []
        for (let x = x0; x < width; x += dx) {
          samples.push(...at(x, y))
        }
        rows.push(pack(samples, depth))
      }
      return filtered(rows, Math.max(1, (CHANNELS[colour] * depth) / 8), filterOf)
    })
  )
}

/**
 * A picture of `width` by `height` pixels as `{ png, rgba }`. `clear` gives it a tRNS
 * chunk, which names the colour of the pixel in the middle of a grey or an RGB picture;
 * with `alphaForAll` it has an alpha for each colour of a palette.
 * `split` cuts the image data into chunks of so many bytes, and `extra` are chunks to
 * put before it.
 */
const picture = (wanted) => {
  const is = {
    interlace: 0,
    filterOf: (y) => (y + 1) % 5,
    seed: 1,
    clear: false,
    alphaForAll: false,
    keyBits: 0,
    split: 0,
    extra: [],
    level: 6,
    ...wanted,
  }
  const { width, height, depth, colour } = is
  const next = random(is.seed * 7919 + width * 131 + height * 17 + depth * 5 + colour)
  const most = 2 ** depth - 1
  const colours = colour === 3 ? Math.min(most + 1, 200) : most + 1
  // Runs of a colour as well as noise, so that every filter has both.
  const pixels = Array.from({ length: width * height }, () => {
    const one = Array.from({ length: CHANNELS[colour] }, () => (depth === 16 ? next() : next() % colours))
    return one
  })
  for (let i = 1; i < pixels.length; i++) {
    if (next() % 4 === 0) {
      pixels[i] = pixels[i - 1]
    }
  }
  const at = (x, y) => pixels[y * width + x]
  const chunks = [chunk("IHDR", ihdr(is)), ...is.extra]
  const palette = Array.from({ length: colours * 3 }, () => next() % 256)
  let alphas = []
  let key = null
  if (colour === 3) {
    chunks.push(chunk("PLTE", Buffer.from(palette)))
  }
  if (is.clear && colour === 3) {
    // As a rule one fewer than the palette has: the colours after it are opaque.
    const count = is.alphaForAll ? colours : Math.max(1, colours - 1)
    alphas = Array.from({ length: count }, () => next() % 256)
    chunks.push(chunk("tRNS", Buffer.from(alphas)))
  } else if (is.clear) {
    key = at(width >> 1, height >> 1)
    // A colour that differs in the lowest bit of one sample is not transparent.
    for (let sample = 0; sample < key.length; sample++) {
      pixels[sample] = key.map((v, i) => (i === sample ? v ^ 1 : v))
    }
    const data = Buffer.alloc(key.length * 2)
    for (const [i, v] of key.entries()) {
      data.writeUInt16BE(v | is.keyBits, i * 2)
    }
    chunks.push(chunk("tRNS", data))
  }
  const data = zlib.deflateSync(imageData(is, at), { level: is.level })
  const step = is.split || data.length
  for (let i = 0; i < data.length; i += step) {
    chunks.push(chunk("IDAT", data.subarray(i, i + step)))
    if (is.split) {
      chunks.push(chunk("IDAT"))
    }
  }
  const rgba = Buffer.alloc(width * height * 4)
  pixels.forEach((samples, i) => {
    const eight = samples.map((v) => Math.round((v * 255) / most))
    if (colour === 3) {
      const [v] = samples
      rgba.set([...palette.slice(v * 3, v * 3 + 3), alphas[v] ?? 255], i * 4)
      return
    }
    const [r, g, b] = colour & 2 ? eight : [eight[0], eight[0], eight[0]]
    const isClear = key !== null && samples.every((v, j) => v === key[j])
    const alpha = isClear ? 0 : 255
    rgba.set([r, g, b, colour & 4 ? eight.at(-1) : alpha], i * 4)
  })
  return { png: file(...chunks, chunk("IEND")), rgba }
}

/** The pictures that are read, by group. */
const goodPictures = () => {
  const groups = {}
  const add = (group, name, wanted) => {
    groups[group] ??= []
    groups[group].push([`${group}-${name}`, picture(wanted)])
  }
  for (const [colour, depth] of FORMATS) {
    for (const interlace of [0, 1]) {
      const name = `c${colour}-d${depth}-i${interlace}`
      add("format", name, { width: 37, height: 29, colour, depth, interlace })
      if (colour < 4) {
        add("clear", name, { width: 23, height: 19, colour, depth, interlace, clear: true })
      }
      for (let filter = 0; filter < 5; filter++) {
        const filterOf = () => filter
        add("filter", `${name}-f${filter}`, { width: 11, height: 9, colour, depth, interlace, filterOf })
      }
    }
  }
  // Every size up to 9 × 9 has another set of passes with nothing in them.
  for (let width = 1; width < 10; width++) {
    for (let height = 1; height < 10; height++) {
      for (const interlace of [0, 1]) {
        const name = `${width}x${height}-i${interlace}`
        add("size", `bit-${name}`, { width, height, colour: 0, depth: 1, interlace })
        add("size", `rgb-${name}`, { width, height, colour: 2, depth: 8, interlace })
      }
    }
  }
  const usual = { width: 40, height: 30, colour: 2, depth: 8 }
  add("chunks", "split", { ...usual, split: 100 })
  add("chunks", "split-each-byte", { width: 9, height: 9, colour: 6, depth: 8, split: 1 })
  add("chunks", "stored", { ...usual, level: 0 })
  add("chunks", "skipped", {
    ...usual,
    extra: [
      chunk("gAMA", Buffer.from([0, 0, 0xb1, 0x8f])),
      chunk("iCCP", Buffer.from("name\0\0junk")),
      chunk("acTL", Buffer.from([0, 0, 0, 1, 0, 0, 0, 0])),
      chunk("tEXt"),
      chunk("aAZz"),
    ],
  })
  add("chunks", "suggested-palette", { ...usual, extra: [chunk("PLTE", Buffer.from([1, 2, 3]))] })
  // 256 colours at most, whatever the depth of the picture is.
  add("chunks", "suggested-palette-16-bit", {
    ...usual,
    depth: 16,
    extra: [chunk("PLTE", Buffer.alloc(768, 7))],
  })
  // Bits of a tRNS sample above the depth are ignored.
  add("chunks", "key-with-high-bits", { ...usual, colour: 0, depth: 4, clear: true, keyBits: 0xa50 })
  add("chunks", "alpha-for-each-colour", { ...usual, colour: 3, clear: true, alphaForAll: true })
  const tail = picture(usual)
  groups.chunks.push([
    "chunks-after-the-end",
    { ...tail, png: Buffer.concat([tail.png, Buffer.from("more")]) },
  ])
  // One row, or one column, of the most pixels there may be.
  add("wide", "row", { width: 16384, height: 1, colour: 3, depth: 2 })
  add("wide", "column", { width: 1, height: 16384, colour: 0, depth: 1, interlace: 1 })
  add("wide", "square", { width: 300, height: 200, colour: 6, depth: 16, interlace: 1 })
  return groups
}

/** The files that are refused: `[name, bytes]`. */
const badFiles = () => {
  const usual = { width: 5, height: 4, depth: 8, colour: 2 }
  const head = (more = {}) => chunk("IHDR", ihdr({ ...usual, ...more }))
  const raw = (rows, bytes) => Buffer.alloc(rows * (bytes + 1))
  const idat = (data = raw(4, 15)) => chunk("IDAT", zlib.deflateSync(data))
  const end = chunk("IEND")
  const palette = (count) => chunk("PLTE", Buffer.alloc(count * 3, 7))
  const clear = (length) => chunk("tRNS", Buffer.alloc(length, 1))
  const good = file(head(), idat(), end)
  const indexed = (depth) => head({ colour: 3, depth })
  const bits = (depth) => idat(raw(4, Math.ceil((5 * depth) / 8)))
  // Every index is the highest that the depth has.
  const high = (depth) => {
    const bytes = Math.ceil((5 * depth) / 8)
    return idat(Buffer.concat(Array.from({ length: 4 }, () => Buffer.from([0, ...Buffer.alloc(bytes, 255)]))))
  }
  const change = (at, v) => {
    const out = Buffer.from(good)
    out[at] = v
    return out
  }
  const deflated = zlib.deflateSync(raw(4, 15))
  const damaged = (edit) => {
    const data = Buffer.from(deflated)
    return file(head(), chunk("IDAT", edit(data)), end)
  }
  const filterAt = (row, filter, more = {}) => {
    const data = more.interlace ? Buffer.alloc(4 * 15 + 12) : raw(4, 15)
    data[row] = filter
    return file(head(more), idat(data), end)
  }
  return [
    ["empty", Buffer.alloc(0)],
    ["signature-only", SIGNATURE],
    ["signature-short", SIGNATURE.subarray(0, 7)],
    ["signature-first", change(0, 138)],
    ["signature-last", change(7, 11)],
    ["chunk-name", file(head(), chunk("ab1d"), idat(), end)],
    ["chunk-name-between-cases", file(head(), chunk("ab[d"), idat(), end)],
    ["chunk-name-after-z", file(head(), chunk("ab{d"), idat(), end)],
    ["chunk-length-past-the-end", file(head(), chunk("teXt", [], { length: 5000 }))],
    ["chunk-length-one-past-the-end", file(head(), chunk("IDAT", deflated, { length: deflated.length + 1 }))],
    ["chunk-length-over-31-bits", file(head(), chunk("teXt", [], { length: 0xfffffff4 }), idat(), end)],
    ["crc-ihdr", file(chunk("IHDR", ihdr(usual), { crc: 1 }), idat(), end)],
    ["crc-idat", file(head(), chunk("IDAT", deflated, { crc: 0x80000000 }), end)],
    ["crc-skipped-chunk", file(head(), chunk("teXt", [], { crc: 1 }), idat(), end)],
    ["crc-iend", file(head(), idat(), chunk("IEND", [], { crc: 1 }))],
    ["ihdr-second", file(chunk("teXt"), head(), idat(), end)],
    ["ihdr-other-name", file(chunk("teXt", ihdr(usual)), idat(), end)],
    ["ihdr-short", file(chunk("IHDR", ihdr(usual).subarray(0, 12)), idat(), end)],
    ["ihdr-long", file(chunk("IHDR", Buffer.concat([ihdr(usual), Buffer.alloc(1)])), idat(), end)],
    ["ihdr-twice", file(head(), head(), idat(), end)],
    ["width-0", file(head({ width: 0 }), idat(), end)],
    ["height-0", file(head({ height: 0 }), idat(), end)],
    ["width-16385", file(head({ width: 16385 }), idat(), end)],
    ["height-16385", file(head({ height: 16385 }), idat(), end)],
    ["width-over-31-bits", file(head({ width: 0x80000001 }), idat(), end)],
    ["height-over-31-bits", file(head({ height: 0xffffffff }), idat(), end)],
    ...[
      [0, 0],
      [0, 3],
      [0, 32],
      [1, 8],
      [2, 4],
      [3, 16],
      [4, 4],
      [5, 8],
      [6, 1],
      [7, 8],
      [8, 8],
    ].map(([colour, depth]) => [
      `colour-${colour}-depth-${depth}`,
      file(head({ colour, depth }), idat(), end),
    ]),
    ["compression-1", file(head({ compression: 1 }), idat(), end)],
    ["filter-method-1", file(head({ filter: 1 }), idat(), end)],
    ["interlace-2", file(head({ interlace: 2 }), idat(), end)],
    ["plte-none", file(indexed(8), bits(8), end)],
    ["plte-empty", file(indexed(8), palette(0), bits(8), end)],
    ["plte-4-bytes", file(indexed(8), chunk("PLTE", Buffer.alloc(4)), bits(8), end)],
    ["plte-257", file(indexed(8), palette(257), bits(8), end)],
    ["plte-257-suggested", file(head(), palette(257), idat(), end)],
    ["plte-257-16-bit", file(head({ depth: 16 }), palette(257), bits(48), end)],
    ["plte-3-for-1-bit", file(indexed(1), palette(3), bits(1), end)],
    ["plte-17-for-4-bits", file(indexed(4), palette(17), bits(4), end)],
    ["plte-grey", file(head({ colour: 0 }), palette(1), bits(8), end)],
    ["plte-grey-alpha", file(head({ colour: 4 }), palette(1), bits(16), end)],
    ["plte-twice", file(indexed(8), palette(1), palette(1), bits(8), end)],
    ["plte-after-trns", file(head(), clear(6), palette(1), idat(), end)],
    ["plte-after-idat", file(head(), idat(), palette(1), end)],
    ["trns-before-plte", file(indexed(8), clear(1), palette(1), bits(8), end)],
    ["trns-longer-than-plte", file(indexed(8), palette(2), clear(3), bits(8), end)],
    ["trns-empty", file(indexed(8), palette(2), clear(0), bits(8), end)],
    ["trns-grey-1-byte", file(head({ colour: 0 }), clear(1), bits(8), end)],
    ["trns-grey-6-bytes", file(head({ colour: 0 }), clear(6), bits(8), end)],
    ["trns-rgb-2-bytes", file(head(), clear(2), idat(), end)],
    ["trns-grey-alpha", file(head({ colour: 4 }), clear(2), bits(16), end)],
    ["trns-rgba", file(head({ colour: 6 }), clear(6), bits(32), end)],
    ["trns-twice", file(head(), clear(6), clear(6), idat(), end)],
    ["trns-after-idat", file(head(), idat(), clear(6), end)],
    ["idat-in-two-places", file(head(), idat(), chunk("teXt"), idat(), end)],
    ["idat-none", file(head(), end)],
    ["idat-empty", file(head(), chunk("IDAT"), end)],
    ["iend-none", file(head(), idat())],
    ["iend-with-data", file(head(), idat(), chunk("IEND", [0]))],
    ["critical-chunk", file(head(), chunk("ABCD"), idat(), end)],
    ["data-one-byte-short", file(head(), idat(Buffer.alloc(63)), end)],
    ["data-one-byte-long", file(head(), idat(Buffer.alloc(65)), end)],
    ["data-cut", damaged((data) => data.subarray(0, data.length - 5))],
    ["data-checksum", damaged((data) => data.with(-1, data.at(-1) ^ 1))],
    ["data-more-after-it", damaged((data) => Buffer.concat([data, Buffer.from([0])]))],
    ["data-not-zlib", damaged((data) => data.with(0, 0))],
    ["data-dictionary", damaged((data) => Buffer.concat([Buffer.from([0x78, 0xbb]), data.subarray(2)]))],
    ["data-block-type", damaged((data) => data.with(2, data[2] | 7))],
    ["data-too-little", file(head({ width: 16384, height: 16384 }), idat(), end)],
    ["data-over-31-bits", file(head({ width: 16384, height: 16384, depth: 16, colour: 6 }), idat(), end)],
    ["filter-5", filterAt(0, 5)],
    ["filter-255-last-row", filterAt(48, 255)],
    ["index-1-bit", file(indexed(1), palette(1), high(1), end)],
    ["index-2-bits", file(indexed(2), palette(3), high(2), end)],
    ["index-4-bits", file(indexed(4), palette(15), high(4), end)],
    ["index-8-bits", file(indexed(8), palette(255), high(8), end)],
  ]
}

/** Writes the pictures under `dir`, with an `index` for each group that names its files. */
export const writePngImages = (dir) => {
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  for (const [group, pictures] of Object.entries(goodPictures())) {
    for (const [name, { png, rgba }] of pictures) {
      fs.writeFileSync(path.join(dir, `${name}.png`), png)
      fs.writeFileSync(path.join(dir, `${name}.rgba`), rgba)
    }
    fs.writeFileSync(path.join(dir, `${group}.index`), pictures.map(([name]) => name).join("\n"))
  }
  const bad = badFiles()
  for (const [name, bytes] of bad) {
    fs.writeFileSync(path.join(dir, `bad-${name}.png`), bytes)
  }
  fs.writeFileSync(path.join(dir, "bad.index"), bad.map(([name]) => name).join("\n"))
}
