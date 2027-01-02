// Compares what tests/ui-pixels/gpu.ts prints: a picture of the CPU painter with the
// same one of the GPU painter. The tolerance is the plan's (WP92 S14) and holds for
// every picture: at most TOLERANCE levels in each channel, and at most 1 pixel in
// PIXELS_IN past that.
import { fileURLToPath } from "node:url"
import { readPictures } from "./png.js"

/** The program that draws every picture with both painters. */
export const BOTH = fileURLToPath(import.meta.resolve("./gpu.ts"))
/** The same pictures, as an app for a page. */
export const PAGE = fileURLToPath(import.meta.resolve("./page.ts"))
/** One UI on the frame loop of `nish/gfx`. */
export const LOOPED = fileURLToPath(import.meta.resolve("./loop.ts"))

const TOLERANCE = 2
const PIXELS_IN = 200

// The pictures of `gpu` lines, each with its draw calls. One that was handed back has -1.
export const readDrawn = (text) => {
  const lines = text.split("\n")
  const isPixels = (line) => line !== undefined && /^[0-9a-f]{6,}$/.test(line)
  const drawn = new Map()
  for (let i = 0; i < lines.length; i++) {
    const named = /^gpu (\S+) (\d+) (\d+) (-?\d+)$/.exec(lines[i])
    if (named === null) {
      continue
    }
    const rows = []
    while (isPixels(lines[i + 1])) {
      rows.push(lines[i + 1])
      i++
    }
    drawn.set(named[1], {
      width: Number(named[2]),
      height: Number(named[3]),
      calls: Number(named[4]),
      rgb: Buffer.from(rows.join(""), "hex"),
    })
  }
  return drawn
}

// Why `b` is not `a` within the tolerance, or null when it is.
const difference = (a, b) => {
  if (a.width !== b.width || a.height !== b.height || a.rgb.length !== b.rgb.length) {
    return `${a.width}x${a.height} against ${b.width}x${b.height}, ${a.rgb.length} bytes against ${b.rgb.length}`
  }
  const size = a.width * a.height
  let past = 0
  let most = 0
  let where = ""
  for (let i = 0; i < a.rgb.length; i += 3) {
    const off = Math.max(...[0, 1, 2].map((c) => Math.abs(a.rgb[i + c] - b.rgb[i + c])))
    past += off > TOLERANCE ? 1 : 0
    if (off > most) {
      most = off
      where = `${(i / 3) % a.width},${Math.floor(i / 3 / a.width)}`
    }
  }
  return size > 0 && past * PIXELS_IN <= size
    ? null
    : `${past} of ${size} pixels are past ${TOLERANCE} levels, the most ${most} at ${where}`
}

// Each picture that `text` has of both painters which differs, and each that it has of one.
export const compareAll = (text) => {
  const drawn = readDrawn(text)
  const pictures = readPictures(text)
  const faults = []
  for (const [name, picture] of pictures) {
    const other = drawn.get(name)
    const why =
      other === undefined || other.calls < 0 ? "the GPU painter did not draw it" : difference(picture, other)
    if (why !== null) {
      faults.push(`${name}: ${why}`)
    }
  }
  // gpu.ts draws a `held-` picture with the GPU painter alone.
  for (const name of drawn.keys()) {
    if (!name.startsWith("held-") && !pictures.has(name)) {
      faults.push(`${name}: the CPU painter did not draw it`)
    }
  }
  return faults
}

// The draw calls of each list at a limit, or -1 where it has to be handed back.
export const LIMITS = {
  "most-quads": 1,
  "held-quads": -1,
  "most-clips": 1,
  "held-clips": -1,
  "most-textures": 14,
  "held-textures": -1,
  "most-batches": 256,
  "held-batches": -1,
  "slow-picture": 1,
  "shared-first": 1,
  "shared-over": 4,
  "shared-rest": 1,
  "shared-again": 1,
  "shared-full": 6,
  "vast-text": 1,
  "held-glyph": -1,
  last: 1,
}

/** How many lists of random ops there are, named `mix-` and a number. */
export const MIXES = 64
