// What every `ui_layout_*` program of upstream fixtures shares: the text they are
// measured with, and the line each tree prints.
import { Rt } from 'nish/signals'
import { Measured } from 'nish/ui/layout'
import { makeUi, Ui, UiNode } from 'nish/ui/node'

const SPACE: number = 32
const GLYPH: f64 = 10
const BASELINE: f64 = 8

/**
 * Measures text as Chrome does in Ahem at 10px, the font upstream measured with:
 * every letter is a square, a line may break at a space, and a space takes no room.
 */
const ahem = (n: UiNode, room: f64, out: Measured): void => {
  const s = n.shown()
  const size = toI32(s.length)
  let line: f64 = 0
  let widest: f64 = 0
  let word: f64 = 0
  let lines: f64 = size === 0 ? 0 : 1
  for (let i: i32 = 0; i < size; i++) {
    const space = s.charCodeAt(i) === SPACE
    if (!space) {
      word += GLYPH
    }
    if (space || i === size - 1) {
      if (line > 0 && line + word > room) {
        lines += 1
        line = 0
      }
      line += word
      word = 0
      widest = Math.max(widest, line)
    }
  }
  out.w = widest
  out.h = lines * GLYPH
  out.baseline = size === 0 ? 0 : BASELINE
}

/** Makes a tree builder whose text is measured in Ahem. */
export const fixtures = (): Ui => {
  const ui = makeUi(new Rt())
  ui.layout.measure = ahem
  return ui
}

/** Adds the box of `n` and of everything under it, each from its parent's corner. */
const boxes = (n: UiNode, x: f64, y: f64, into: string[]): void => {
  into.push(`${n.x() - x} ${n.y() - y} ${n.w()} ${n.h()}`)
  for (const kid of n.children) {
    boxes(kid, n.x(), n.y(), into)
  }
}

/** Lays the tree out and prints its name and every box in it. */
export const show = (ui: Ui, name: string, root: UiNode): void => {
  ui.dirty.frame()
  const origin: f64 = 0
  const parts: string[] = []
  boxes(root, origin, origin, parts)
  console.log(`${name}: ${parts.join(', ')}`)
}
