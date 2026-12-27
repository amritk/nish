// Text in a loaded font (std/ui/text.ts and std/ui/atlas.ts) under an
// instruction count: a column of 8 texts in the Roboto subset of tests/fonts,
// painted into a 200 by 240 picture with no window. A round gives one text other
// words, so it is read, kerned, broken into lines and measured again, and its
// glyphs are drawn from the atlas. One round in 32 moves the width, so all of them
// break again, and one in 64 moves a text to another size, whose atlas starts
// empty. It prints a sum over a pixel under each text and the heights.
import { parseFont } from "nish/font/ttf"
import { Rt } from "nish/signals"
import { makeUi, UiError, UiNode } from "nish/ui/node"
import { Paint } from "nish/ui/paint"
import { CpuPainter } from "nish/ui/paint-cpu"
import { Face } from "nish/ui/text"

/** The font, which bench/run.mjs places beside the program. */
const FILE: string = "font.ttf"

/** The picture's size. */
const WIDE: i32 = 200
const HIGH: i32 = 240

/** One round: a text, sometimes the width or a size. */
const round = (page: UiNode, texts: UiNode[], words: string[], k: i32): void => {
  const at: i32 = k & 7
  const count: i32 = toI32(words.length)
  const next: i32 = (k * 5) % count
  texts[at].text(words[next])
  if ((k & 31) === 0) {
    page.width(WIDE - ((k >> 5) & 3) * 16)
  }
  if ((k & 63) === 0) {
    const more: i32 = (k >> 6) & 3
    texts[at].fontSize(more + 9)
  }
}

export const main = (): i32 => {
  const n: i32 = 1000 // bench:n
  const read = readBytesSync(FILE)
  if (read.isErr()) {
    console.log("std-ui-text: font.ttf is not there")
    return 1
  }
  const font = parseFont(read.value)
  if (font.isErr()) {
    console.log(font.error)
    return 1
  }
  const words = [
    "Take a very well-known text",
    "AVAST, To the Wave!",
    "Coins",
    "a line that is broken more than once at this width, and cut after it",
    "Vol. 11, 7/7",
  ]
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.font(new Face(font.value))
  const page = ui.column().width(WIDE).height(HIGH).padding(4).gap(2).background(0xf0f0f0)
  const texts: UiNode[] = []
  for (let i: i32 = 0; i < 8; i++) {
    const line = ui.text("").fontSize(12).maxLines(2).color(0x203040)
    texts.push(line)
    page.child(line)
  }
  ui.viewport(WIDE, HIGH, 1)
  const paint = new Paint(ui)
  const painter = new CpuPainter()
  if (!painter.resize(WIDE, HIGH)) {
    panic("std-ui-text: the picture was refused")
  }
  let sum: i32 = 0
  for (let k: i32 = 0; k < n; k++) {
    round(page, texts, words, k)
    ui.dirty.frame()
    paint.update(WIDE, HIGH)
    painter.repaint(paint)
    const text = texts[k & 7]
    const pixel = painter.pixel(8, toI32(text.y()) + 8)
    sum = (sum * 3 + pixel + toI32(text.h())) & 16777215
  }
  if (page.error !== UiError.None) {
    panic("std-ui-text: a setter was refused")
  }
  if (!rt.close()) {
    panic("std-ui-text: the runtime did not close")
  }
  console.log(`${sum}`)
  return 0
}
