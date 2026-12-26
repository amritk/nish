// The PNG files of tests/ui-pixels, written and read with `node:zlib` alone:
// 8-bit RGB, no filter, one IDAT. A decoder for that one shape is enough, because
// the encoder below wrote every file, and it refuses any other.
import { fileURLToPath } from "node:url"
import { crc32, deflateSync, inflateSync } from "node:zlib"

/** The program that draws the pictures. */
export const PICTURES = fileURLToPath(import.meta.resolve("./pictures.ts"))

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data])
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const check = Buffer.alloc(4)
  check.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, check])
}

/** @param {{ width: number, height: number, rgb: Buffer }} picture */
export const encodePng = ({ width, height, rgb }) => {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  // Eight bits a channel, colour type 2 (RGB).
  header.set([8, 2], 8)
  const stride = width * 3
  // Each row starts with its filter byte, which is 0 for "none".
  const rows = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    rgb.copy(rows, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  }
  return Buffer.concat([
    SIGNATURE,
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ])
}

/** @returns {{ width: number, height: number, rgb: Buffer }} what `encodePng` was given. */
export const decodePng = (file) => {
  if (!file.subarray(0, 8).equals(SIGNATURE)) {
    throw new Error("not a PNG")
  }
  const chunks = new Map()
  for (let at = 8; at + 12 <= file.length; ) {
    const length = file.readUInt32BE(at)
    const type = file.toString("latin1", at + 4, at + 8)
    if (chunks.has(type)) {
      throw new Error(`two ${type} chunks: written by another tool? UPDATE_GOLDENS=1 rewrites it`)
    }
    chunks.set(type, file.subarray(at + 8, at + 8 + length))
    at += 12 + length
  }
  const header = chunks.get("IHDR")
  const data = chunks.get("IDAT")
  if (header === undefined || data === undefined || header.readUInt32BE(8) !== 0x08020000) {
    throw new Error("not 8-bit RGB: written by another tool? UPDATE_GOLDENS=1 rewrites it")
  }
  const width = header.readUInt32BE(0)
  const height = header.readUInt32BE(4)
  const stride = width * 3
  const rows = inflateSync(data)
  const rgb = Buffer.alloc(stride * height)
  for (let y = 0; y < height; y++) {
    if (rows[y * (stride + 1)] !== 0) {
      throw new Error("a filtered row: written by another tool? UPDATE_GOLDENS=1 rewrites it")
    }
    rows.copy(rgb, y * stride, y * (stride + 1) + 1, (y + 1) * (stride + 1))
  }
  return { width, height, rgb }
}

/** The pictures `pictures.ts` prints, by name. */
export const readPictures = (text) => {
  const pictures = new Map()
  const lines = text.split("\n")
  for (let at = 0; at < lines.length; at++) {
    const head = /^picture (\S+) (\d+) (\d+)$/.exec(lines[at])
    if (head) {
      const width = Number(head[2])
      const height = Number(head[3])
      const rgb = Buffer.from(lines.slice(at + 1, at + 1 + height).join(""), "hex")
      if (pictures.has(head[1]) || rgb.length !== width * height * 3) {
        throw new Error(`picture ${head[1]} is there twice or is not ${width} by ${height}`)
      }
      pictures.set(head[1], { width, height, rgb })
      at += height
    }
  }
  return pictures
}
