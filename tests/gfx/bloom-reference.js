// What nish/gfx/bloom should draw, worked out again here in doubles, for
// tests/gfx/checks/bloom.js. It is written from the filter's description (a
// 13-tap downsample whose first level takes the threshold off, then a 3 by 3
// tent of each level added to the one above) and shares nothing with the
// module but the numbers of a case.

/** A case's numbers, by the names tests/gfx/bloom.ts gives its slots. */
const START = {
  width: 128,
  height: 72,
  scale: 1,
  levels: 5,
  threshold: 1,
  format: 0,
  side: 0,
  resize: [0, 0],
  frames: 3,
  clear: [0, 0, 0],
  flat: [0.25, 0.5, 0.125],
  rects: [
    [40, 20, 48, 26, 12, 6, 1],
    [100, 60, 128, 72, 0.5, 2, 8],
  ],
}

/** The start case with `changes` made to it. */
export const caseOf = (changes = {}) => ({ ...START, ...changes })

/** The arguments tests/gfx/bloom-native.ts takes for `c`. */
export const argumentsOf = (c) =>
  [
    ...[c.width, c.height, c.scale, c.levels, c.threshold, c.format, c.side, ...c.resize, c.frames],
    ...[...c.clear, ...c.flat, ...c.rects.flat()],
  ].map(String)

const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const toEncoded = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)
const eighth = (v) => Math.round(Math.min(Math.max(v, 0), 1) * 255) / 255

/** What a texel of each source format holds of a colour written to it. */
const STORED = [(v) => v, eighth, (v) => toLinear(eighth(toEncoded(v)))]

/** The scene's sides in the frame a case reads: what it is resized to, or what it starts at. */
const sceneOf = (c) => (c.resize[0] > 0 ? c.resize : [c.width, c.height])

/** A black image, how much of it a frame draws, and the share of a level that all of it goes over. */
const image = (w, h, drawnW, drawnH, share) => ({
  w,
  h,
  drawnW,
  drawnH,
  share,
  data: new Float64Array(w * h * 3),
})

/** A target `divisor` below the scene, of which a frame at the case's scale draws a part. */
const imageOf = (c, divisor) => {
  const [width, height] = sceneOf(c)
  const side = (whole) => Math.max(1, Math.ceil(whole / divisor))
  return image(
    side(width),
    side(height),
    side(Math.floor(width * c.scale)),
    side(Math.floor(height * c.scale)),
    1
  )
}

/** The source. One of a fixed size is drawn whole, whatever the scale, and goes over the part of a level drawn. */
const sourceOf = (c) => {
  const source = c.side > 0 ? image(c.side, c.side, c.side, c.side, c.scale) : imageOf(c, 1)
  const inside = ([l, t, r, b], x, y) => x > l && y > t && x < r && y < b
  for (let y = 0; y < source.drawnH; y++) {
    for (let x = 0; x < source.drawnW; x++) {
      const rect = c.rects.find((r) => inside(r, x + 0.5, y + 0.5))
      const colour = rect === undefined ? c.flat : rect.slice(4)
      source.data.set(colour.map(STORED[c.format]), (y * source.w + x) * 3)
    }
  }
  return source
}

/** The two texels round `at` on one side of an image, clamped to what was drawn, and the second's weight. */
const between = (at, drawn) => {
  const held = Math.min(Math.max(at - 0.5, 0), drawn - 1)
  const low = Math.floor(held)
  return [low, Math.min(low + 1, drawn - 1), held - low]
}

/** Draws `from` into `to` through `taps` (`[x, y, weight]`, in texels of `from`), after `finish`. */
const filter = (from, to, taps, finish) => {
  const sum = [0, 0, 0]
  for (let y = 0; y < to.drawnH; y++) {
    for (let x = 0; x < to.drawnW; x++) {
      sum.fill(0)
      for (const [dx, dy, weight] of taps) {
        const [x0, x1, fx] = between(((x + 0.5) / (to.w * from.share)) * from.w + dx, from.drawnW)
        const [y0, y1, fy] = between(((y + 0.5) / (to.h * from.share)) * from.h + dy, from.drawnH)
        for (let k = 0; k < 3; k++) {
          const texel = (tx, ty) => from.data[(ty * from.w + tx) * 3 + k]
          sum[k] +=
            weight *
            ((texel(x0, y0) * (1 - fx) + texel(x1, y0) * fx) * (1 - fy) +
              (texel(x0, y1) * (1 - fx) + texel(x1, y1) * fx) * fy)
        }
      }
      finish(sum, (y * to.w + x) * 3)
    }
  }
}

/** Four taps on the diagonals, `reach` texels off on each side, and four straight across and up. */
const corners = (reach, weight) => [-reach, reach].flatMap((y) => [-reach, reach].map((x) => [x, y, weight]))
const edges = (reach, weight) => [
  [0, -reach, weight],
  [-reach, 0, weight],
  [reach, 0, weight],
  [0, reach, weight],
]
const DOWN_TAPS = [[0, 0, 1 / 8], ...corners(1, 1 / 8), ...corners(2, 1 / 32), ...edges(2, 1 / 16)]
const UP_TAPS = [[0, 0, 1 / 4], ...edges(1, 1 / 8), ...corners(1, 1 / 16)]

/** The glow of a case: `{ w, h, drawnW, drawnH, data }`, three numbers a texel. */
export const glowOf = (c) => {
  const chain = []
  let from = sourceOf(c)
  for (let i = 0; i < c.levels; i++) {
    const to = imageOf(c, 2 ** (i + 1))
    filter(from, to, DOWN_TAPS, (sum, at) => {
      const luminance = 0.2126 * sum[0] + 0.7152 * sum[1] + 0.0722 * sum[2]
      const taken = i === 0 ? c.threshold : 0
      const kept = luminance > taken ? (luminance - taken) / luminance : 0
      to.data.set(
        sum.map((v) => v * kept),
        at
      )
    })
    chain.push(to)
    from = to
  }
  for (let i = c.levels - 1; i > 0; i--) {
    const to = chain[i - 1]
    filter(chain[i], to, UP_TAPS, (sum, at) => {
      for (let k = 0; k < 3; k++) {
        to.data[at + k] += sum[k]
      }
    })
  }
  return chain[0]
}

/**
 * How far the numbers a frame carries are from a case's glow: the most any
 * texel's channel is off by, as `v / (1 + v)` in 16 bits, and where. `numbers`
 * is the frame's pixels; its quadrants hold the glow's red, green and blue.
 * With an odd side the last green column and blue row fall off the frame, and
 * at a scale below 1 the frame holds red alone.
 */
export const farthest = (c, glow, numbers) => {
  const [width, height] = sceneOf(c)
  if (numbers.length !== width * height) {
    return { apart: Number.POSITIVE_INFINITY, at: `${numbers.length} pixels, not ${width}x${height}` }
  }
  let worst = { apart: 0, at: "" }
  const compare = (k, x, y, got) => {
    const v = glow.data[(y * glow.w + x) * 3 + k]
    const want = (v / (1 + v)) * 65535
    const apart = Math.abs(want - got)
    if (!(apart <= worst.apart)) {
      worst = { apart, at: `${"rgb"[k]} ${x},${y}: ${got}, not ${want.toFixed(1)}` }
    }
  }
  if (c.scale < 1) {
    // The frame pixel nearest the middle of a texel's 2 by 2 block, once the
    // part of the side the frame drew is stretched over all of it.
    const pixel = (texel, side) => Math.round(((2 * texel + 1) * side) / Math.floor(side * c.scale) - 0.5)
    for (let y = 0; y < glow.drawnH && pixel(y, height) < height; y++) {
      for (let x = 0; x < glow.drawnW && pixel(x, width) < width; x++) {
        compare(0, x, y, numbers[pixel(y, height) * width + pixel(x, width)])
      }
    }
    return worst
  }
  for (let k = 0; k < 3; k++) {
    const left = k === 1 ? glow.w : 0
    const top = k === 2 ? glow.h : 0
    for (let y = 0; y < glow.drawnH && top + y < height; y++) {
      for (let x = 0; x < glow.drawnW && left + x < width; x++) {
        compare(k, x, y, numbers[(top + y) * width + left + x])
      }
    }
  }
  return worst
}
