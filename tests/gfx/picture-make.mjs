// Makes the PNG files the picture checks read. `pngOf` packs any pixels, and
// run as a script this writes tests/gfx/picture.png again:
//
//   node tests/gfx/picture-make.mjs
//
// The file is 8 by 4, no two texels alike, with an alpha from 16 to 240 and a
// `gAMA` chunk that says its values are linear light. A decoder that applies
// the chunk, or multiplies by the alpha, moves the grid of
// tests/gfx/picture.ts.
import { writeFileSync } from "node:fs"
import { fileURLToPath, pathToFileURL } from "node:url"
import { crc32, deflateSync } from "node:zlib"

/** One PNG chunk: its length, kind, data and checksum. */
const chunk = (kind, data) => {
  const body = Buffer.concat([Buffer.from(kind, "latin1"), data])
  const out = Buffer.alloc(body.length + 8)
  out.writeUInt32BE(data.length, 0)
  body.copy(out, 4)
  out.writeUInt32BE(crc32(body), body.length + 4)
  return out
}

/**
 * An RGBA PNG of `pixels`, four bytes a pixel, no row filtered. `gamma`, when
 * given, is the value of its `gAMA` chunk: 100000 is linear light. `claims`
 * is the size its header gives, for a file that lies about it.
 */
export const pngOf = (width, height, pixels, { gamma = 0, claims = [width, height] } = {}) => {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(claims[0], 0)
  header.writeUInt32BE(claims[1], 4)
  header.set([8, 6, 0, 0, 0], 8)
  const rows = Buffer.alloc((width * 4 + 1) * height)
  for (let y = 0; y < height; y++) {
    rows.set(pixels.subarray(y * width * 4, (y + 1) * width * 4), y * (width * 4 + 1) + 1)
  }
  const light = Buffer.alloc(4)
  light.writeUInt32BE(gamma)
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    ...(gamma > 0 ? [chunk("gAMA", light)] : []),
    chunk("IDAT", deflateSync(rows, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ])
}

/** The bytes of the picture tests/gfx/picture.ts draws. */
export const pixels = Uint8Array.from({ length: 8 * 4 * 4 }, (_, i) => {
  const x = (i >> 2) % 8
  const y = i >> 5
  return [x * 32 + 16, y * 64 + 32, 255 - x * 24 - y * 8, 16 + x * 8 + y * 53][i % 4]
})

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(fileURLToPath(new URL("picture.png", import.meta.url)), pngOf(8, 4, pixels, { gamma: 100000 }))
}
