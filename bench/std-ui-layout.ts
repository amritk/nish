// Flexbox layout (std/ui/layout.ts) under an instruction count: a page of 24
// cards in a wrapping row, each an auto-sized column of a header row that
// justifies a title against a badge, a paragraph and a bar with a grown and a
// shrunk part, one child in it absolutely placed. A round changes one card's
// title, so its boxes are asked again up to the page, and draws a frame; one
// round in 16 also narrows the window, so the page breaks its lines again and
// grows or shrinks what is in them. So a change to how a width or a height is
// worked out, to the measure cache or to the placement shows here. It prints a
// sum over where the changed boxes went and how many nodes each frame redid.
import { Rt } from "nish/signals"
import { makeUi, Ui, UiError, UiNode } from "nish/ui/node"

/** Cards on the page. */
const CARDS: i32 = 24

const makeCard = (ui: Ui, titles: UiNode[]): UiNode => {
  const title = ui.text("Card")
  titles.push(title)
  const badge = ui.row().padding(2).border(1).child(ui.text("new"))
  const header = ui.row().justifyBetween().itemsCenter().gap(6).child(title).child(badge)
  const bar = ui
    .row()
    .height(6)
    .child(ui.row().grow(2.0).basis(40))
    .child(ui.row().width(120).shrink(3.0))
    .child(ui.row().absolute().right(0).top(0).width(4).height(4))
  return ui
    .column()
    .grow(1.0)
    .minWidth(90)
    .gap(4)
    .padding(8)
    .child(header)
    .child(ui.text("what it says"))
    .child(bar)
}

export const main = (): i32 => {
  const n: i32 = 2000 // bench:n
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(640, 480, 2.0)
  const page = ui.row().flexWrap().gap(8).padding(8)
  const titles: UiNode[] = []
  // What the titles change to, each of another width.
  const words = ["Coins", "A longer title", "Hits", "Misses taken"]
  for (let i: i32 = 0; i < CARDS; i++) {
    page.child(makeCard(ui, titles))
  }
  ui.dirty.frame()
  let sum: i32 = 0
  for (let k: i32 = 0; k < n; k++) {
    const at: i32 = (k * 7) % CARDS
    if (at >= 0 && at < titles.length) {
      const title = titles[at]
      const next: i32 = k & 3
      if (next < words.length) {
        title.text(words[next])
      }
      if ((k & 15) === 0) {
        ui.viewport((k & 16) === 0 ? 500 : 640, 480, 2.0)
      }
      ui.dirty.frame()
      const place: i32 = toI32(title.x() + title.y() * 2.0 + page.h())
      sum = (sum * 3 + place + ui.dirty.laidOut.length) & 16777215
    }
  }
  if (page.error !== UiError.None) {
    panic("std-ui-layout: a setter was refused")
  }
  if (!rt.close()) {
    panic("std-ui-layout: the runtime did not close")
  }
  console.log(`${sum}`)
  return 0
}
