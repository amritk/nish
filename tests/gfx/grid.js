// A frame read back as a grid of pixels, and the golden grids the gfx checks
// compare it with. A grid is rows of `r,g,b` cells (or `none` for one off
// the frame), a row a line, as a native test prints it and `gridOf` reads it
// from Chromium's RGBA pixels. A device rounds a sample its own way, so two
// grids match when every channel is within a tolerance, not byte for byte.
//
// The goldens under tests/gfx/grids/ are written only by an update run:
// `UPDATE_GFX_GRIDS=1 node tests/run.js gfx` rewrites each that differs from
// what its leg drew, and never in a plain run.
import fs from "node:fs"
import path from "node:path"

const GRIDS_DIR = path.join(import.meta.dirname, "grids")

/** Whether this run rewrites the goldens (`UPDATE_GFX_GRIDS=1`). */
export const updatingGrids = () => process.env.UPDATE_GFX_GRIDS === "1"

/**
 * The cells of a grid's text: an array per line, each cell `[r, g, b]` or
 * null for `none`. Blank lines are dropped.
 *
 * @param {string} text the grid, a row a line
 * @returns {(number[] | null)[][]} the rows
 */
export const parseGrid = (text) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => line.split(" ").map((cell) => (cell === "none" ? null : cell.split(",").map(Number))))

/**
 * The grid of an RGBA frame `width` pixels wide: `rows` by `columns` cells,
 * each its cell's centre pixel, cells `cell` pixels square.
 *
 * @param {number[]} pixels the frame's RGBA bytes, a row after another
 * @param {number} width the frame's width in pixels
 * @param {{ columns: number, rows: number, cell: number }} shape the grid
 * @returns {string} the grid, a row a line
 */
export const gridOf = (pixels, width, { columns, rows, cell }) => {
  const lines = []
  for (let row = 0; row < rows; row++) {
    const cells = []
    for (let column = 0; column < columns; column++) {
      const at = ((row * cell + cell / 2) * width + column * cell + cell / 2) * 4
      cells.push(at + 3 < pixels.length ? `${pixels[at]},${pixels[at + 1]},${pixels[at + 2]}` : "none")
    }
    lines.push(cells.join(" "))
  }
  return lines.join("\n")
}

/**
 * How far apart two cells are: the most any channel differs by, 0 for two
 * empty cells, and infinity when one is empty or not three channels.
 *
 * @param {number[] | null} x a wanted cell
 * @param {number[] | null} y a drawn cell
 * @returns {number} the widest channel difference
 */
const cellApart = (x, y) => {
  if (x === null || y === null) {
    return x === y ? 0 : Number.POSITIVE_INFINITY
  }
  if (x.length !== 3 || y.length !== 3) {
    return Number.POSITIVE_INFINITY
  }
  return Math.max(...x.map((v, i) => Math.abs(v - y[i])))
}

/**
 * Where two grids differ by more than `tolerance` in a channel, or differ in
 * shape: null when they match, else how many cells differ and the worst of
 * them, the cell whose channels differ most, with its channel values.
 *
 * @param {string} want the golden grid
 * @param {string} got the grid drawn
 * @param {number} tolerance the most a channel may differ by
 * @returns {string | null} the difference, or null
 */
export const gridDifference = (want, got, tolerance) => {
  const a = parseGrid(want)
  const b = parseGrid(got)
  if (a.length === 0 || a.length !== b.length) {
    return `${a.length} rows wanted, ${b.length} drawn`
  }
  let far = 0
  let worst = null
  for (let row = 0; row < a.length; row++) {
    if (a[row].length !== b[row].length) {
      return `row ${row}: ${a[row].length} cells wanted, ${b[row].length} drawn`
    }
    for (let column = 0; column < a[row].length; column++) {
      const x = a[row][column]
      const y = b[row][column]
      const apart = cellApart(x, y)
      if (!(apart <= tolerance)) {
        far++
        if (worst === null || !(apart <= worst.apart)) {
          worst = { row, column, apart, x, y }
        }
      }
    }
  }
  if (worst === null) {
    return null
  }
  const { row, column, apart, x, y } = worst
  const by = Number.isFinite(apart) ? apart : "shape"
  return `${far} cells differ; worst row ${row} column ${column} by ${by}: ${x?.join(",") ?? "none"} wanted, ${y?.join(",") ?? "none"} drawn`
}

/**
 * The golden grid `name` (tests/gfx/grids/<name>.txt), or null when there
 * is none.
 *
 * @param {string} name the golden's name, `passes-lavapipe` say
 * @returns {string | null} its text
 */
export const readGrid = (name) => {
  const file = path.join(GRIDS_DIR, `${name}.txt`)
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null
}

/**
 * Compares `got` with the golden `name` within `tolerance`, and under
 * `UPDATE_GFX_GRIDS=1` first rewrites a golden that is missing or differs.
 *
 * @param {string} name the golden's name
 * @param {string} got the grid drawn
 * @param {number} tolerance the most a channel may differ by
 * @returns {string | null} the first difference, or null when it matches
 */
export const matchGrid = (name, got, tolerance) => {
  const want = readGrid(name)
  if (updatingGrids() && (want === null || gridDifference(want, got, tolerance) !== null)) {
    fs.mkdirSync(GRIDS_DIR, { recursive: true })
    fs.writeFileSync(path.join(GRIDS_DIR, `${name}.txt`), `${got.trim()}\n`)
    return null
  }
  return want === null
    ? `no golden tests/gfx/grids/${name}.txt: run with UPDATE_GFX_GRIDS=1`
    : gridDifference(want, got, tolerance)
}
