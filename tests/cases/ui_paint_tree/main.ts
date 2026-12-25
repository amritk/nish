// nish/ui/paint: a tree changed at random and drawn from its damage has the pixels
// of the same tree drawn from nothing, after every frame.
import { Rt } from 'nish/signals'
import { Suite } from 'nish/testing'
import { makeUi, Ui, UiNode } from 'nish/ui/node'
import { Paint } from 'nish/ui/paint'
import { CpuPainter } from 'nish/ui/paint-cpu'
import { wrappingAdd, wrappingMul } from 'nish:unsafe'

const WIDE: i32 = 64
const HIGH: i32 = 48
const NODES: i32 = 14
const STEPS: i32 = 600

const STATE = new Int32Array(1)

// A number from 0 up to `n`.
const pick = (n: i32): i32 => {
  const next = wrappingAdd(wrappingMul(STATE[0], 1103515245), 12345)
  STATE[0] = next
  return n > 0 ? ((next >> 12) & 0x7ffff) % n : 0
}

const colour = (): i32 => (pick(0x1000) << 12) | pick(0x1000)

// A number from `low` up to `low + n`.
const from = (low: i32, n: i32): i32 => {
  const v = pick(n)
  return v >= 0 && v < 100 && low > -100 && low < 100 ? low + v : low
}

const WORDS: string = 'the quick brown fox jumps over the lazy dog, and then it does so again'

const alphaOf = (k: i32): f64 => {
  if (k === 0) {
    return 0
  }
  return k === 1 ? 0.5 : 1
}

const change = (ui: Ui, n: UiNode): void => {
  switch (pick(12)) {
    case 0:
      n.width(pick(40))
      break
    case 1:
      n.height(pick(30))
      break
    case 2:
    case 3:
      n.background(colour())
      break
    case 4:
      n.background(-0x20)
      break
    case 5:
    case 6:
      n.opacity(alphaOf(pick(3)))
      break
    case 7:
      n.borderLeft(pick(4)).borderTop(pick(4))
      break
    case 8:
      n.padding(pick(5)).gap(pick(5))
      break
    case 9:
      n.color(colour())
      break
    case 10:
      n.absolute()
        .left(from(-5, 50))
        .top(from(-5, 40))
      break
    default:
      n.width(from(1, 20))
  }
  if (pick(400) === 0) {
    ui.viewport(WIDE, HIGH, pick(2) === 0 ? 1 : 1.5)
  }
}

const isEqual = (a: CpuPainter, b: CpuPainter): boolean => {
  for (let y: i32 = 0; y < HIGH; y++) {
    for (let x: i32 = 0; x < WIDE; x++) {
      if (a.pixel(x, y) !== b.pixel(x, y)) {
        return false
      }
    }
  }
  return true
}

export const main = (): i32 => {
  const t = new Suite('ui_paint_tree')
  STATE[0] = 75
  const ui = makeUi(new Rt())
  ui.viewport(WIDE, HIGH, 1)
  const nodes: UiNode[] = []
  for (let i: i32 = 0; i < NODES; i++) {
    const n = i % 4 === 3 ? ui.text('') : ui.row()
    nodes.push(n.width(pick(30)).height(pick(20)).background(colour()))
  }
  const kept = new Paint(ui)
  const screen = new CpuPainter()
  const fresh = new CpuPainter()
  if (!screen.resize(WIDE, HIGH) || !fresh.resize(WIDE, HIGH)) {
    return 1
  }
  let wrong: i32 = -1
  let small: i32 = 0
  let most: i32 = 0
  for (let step: i32 = 0; step < STEPS; step++) {
    for (let k = pick(3); k >= 0; k--) {
      const i = pick(toI32(nodes.length))
      if (i >= 0 && i < toI32(nodes.length)) {
        const n = nodes[i]
        change(ui, n)
        if (i % 4 === 3) {
          n.text(WORDS.substring(0, pick(60))).fontSize(from(8, 12))
        }
        // A child is always newer than its parent, so no node is put inside itself.
        const at = pick(i)
        if (at >= 0 && at < i && at < toI32(nodes.length) && pick(4) === 0 && at % 4 !== 3) {
          nodes[at].child(n)
        }
      }
    }
    // One made late, and now and then a frame that `Paint` is not told about.
    if (step % 60 === 59) {
      nodes.push(ui.row().width(9).height(9).background(colour()).absolute().left(pick(50)))
    }
    if (pick(50) === 0) {
      ui.dirty.frame()
    }
    if (pick(100) === 0) {
      kept.backdrop = colour()
    }
    ui.dirty.frame()
    kept.update(WIDE, HIGH)
    screen.repaint(kept)
    const all = new Paint(ui)
    all.backdrop = kept.backdrop
    all.update(WIDE, HIGH)
    fresh.repaint(all)
    if (wrong < 0 && !isEqual(screen, fresh)) {
      wrong = step
    }
    if (kept.damageCount !== 1 || kept.damageLeft(0) > 0 || kept.damageRight(0) < WIDE) {
      small++
    }
    const { length } = kept.list
    most = length > most ? length : most
  }
  t.eqI32('no frame differs from one drawn from nothing', wrong, -1)
  t.ok('most frames drew less than the window', small > STEPS / 2)
  t.ok('the list stays about as long as the tree', most < 300)
  return t.done()
}
