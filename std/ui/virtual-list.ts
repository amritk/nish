/**
 * `nish/ui/virtual-list` — a list of any number of items that has nodes only for the ones in
 * view. A row that scrolls out at one end is pointed at the item that comes in at the other,
 * so scrolling makes no node and lays out only the rows that changed.
 *
 *     import { Rt, Store, signal, TextBuf } from "nish/signals"
 *     import { makeUi, UiNode } from "nish/ui/node"
 *     import { Row, virtualList } from "nish/ui/virtual-list"
 *
 *     const ROWS = new Array<Store<Row> | null>(1)
 *
 *     const updateRows = (_rt: Rt, n: i32): boolean => ROWS[0]?.update(n) ?? false
 *
 *     const title = (row: Row, out: TextBuf): void => {
 *       out.str("item ")
 *       out.i32(row.index.get())
 *     }
 *
 *     const buildRow = (row: Row): UiNode => {
 *       const label = row.ui.text("")
 *       const rows = ROWS[0]
 *       return rows === null ? label : label.bindText(rows.computedStr(row, title))
 *     }
 *
 *     export const main = (): i32 => {
 *       const rt = new Rt()
 *       ROWS[0] = new Store<Row>(rt, rt.addStore(updateRows))
 *       const ui = makeUi(rt)
 *       const list = virtualList(ui, signal(rt, 1000000), 20, buildRow)
 *       list.view.width(200).height(100)
 *       ui.dirty.frame()
 *       console.log(`${list.first()} ${list.last()}`) // 0 4
 *       list.scrollToIndex(500000)
 *       ui.dirty.frame()
 *       console.log(`${list.first()} ${list.last()}`) // 500000 500004
 *       return 0
 *     }
 *
 * **What a row is.** `buildRow` is called once for each row there is, not once for each item.
 * It reads `row.index` in a computed or an effect, and so follows the item that the row shows.
 * The index is -1 while the row shows none. A row keeps nothing about its item: what a user
 * can change, such as whether it is chosen, belongs in the data.
 *
 * **What it takes.** The rows that fit in the view, two more, and three on each side of it, up
 * to 4,096. A larger view makes more rows, and a smaller one keeps them.
 *
 * **Two kinds of height.** `virtualList` gives every row the same. `measuredList` starts from
 * an estimate, and takes the height that the layout gives to a row once it was near the view.
 *
 * **The focus.** When a row with the focus scrolls so far out that it is given another item,
 * the focus goes to the view of the list, where the keys go on scrolling. Tab goes through the
 * items in their order and scrolls to them. A frame may lay out the list more than once, and a
 * row that another item had in between loses the focus or its press, though it ends as it was.
 *
 * The view scrolls as in `nish/ui/scroll`, which also says what size it needs.
 */

import { Rt, Scope, Signal, Store, signal } from "../signals"
import { Ui, UiNode } from "./node"
import { Scroll, scrollView } from "./scroll"

const NONE: f64 = 0
const ZERO: i32 = 0
const NO_ITEM: i32 = -1

// The rows kept ready on each side of the view, so that Tab finds one to go to, and the most
// rows of a list. They are bounds of a loop that runs at each step.
const NEAR: i32 = 3
const MOST_ROWS: i32 = 4096

// The most items: a list of fixed rows ends where an `i32` has no room for a few more, and one
// that keeps a height for each has 8 bytes for each up to the last one that was in view.
const MOST_ITEMS: i32 = 1 << 30
const MOST_HEIGHTS: i32 = 1 << 24

// How high a row counts as at least. A row with nothing in it yet would let any number of them
// into the view, and the list would go through all its items.
const LEAST: f64 = 1

// Less than this is the rounding of the sums, and not another height.
const SAME: f64 = 0.01

/** What a row is built over. */
export class Row {
  /** The tree to make nodes in. */
  readonly ui: Ui
  /** The item the row shows now, or -1 for none. The list writes it. */
  readonly index: Signal<i32>
  /** What the list places, which holds the node that `buildRow` made. @internal */
  readonly slot: UiNode
  /** Which layout was the last before the row got its item. @internal */
  since: f64 = 0

  /** @internal */
  constructor(ui: Ui) {
    this.ui = ui
    this.index = signal(ui.rt, NO_ITEM)
    this.slot = ui.column().absolute().left(0).right(0).top(0).opacity(0)
  }
}

/** Makes the node of a row. */
export type BuildRow = (row: Row) => UiNode

/**
 * What the heights that were measured differ from the estimate, as a tree of sums: an entry
 * holds the sum of as many as the lowest bit of its index says, up to itself. Where a row
 * starts and which row is at a place take one step for each bit.
 */
class Heights {
  readonly each: f64
  private readonly sums: f64[] = [0, 0]
  // A power of two. Every difference after it is 0, so a list has entries only up to where it was scrolled.
  private size: i32 = 1

  constructor(each: f64) {
    this.each = each
  }

  /** Where row `i` starts. */
  at(i: i32): f64 {
    const { sums } = this
    let sum = NONE
    let pos: i32 = 0
    for (let bit = this.size; bit > 0; bit >>= 1) {
      const next = pos | bit
      if (next <= i && next < toI32(sums.length) && next >= 0) {
        sum += sums[next]
        pos = next
      }
    }
    return toF64(i) * this.each + sum
  }

  /** The last row that starts at a place or before it, of the first `n`. */
  find(place: f64, n: i32): i32 {
    if (n < 1) {
      return 0
    }
    const { each, sums } = this
    let sum = NONE
    let pos: i32 = 0
    for (let bit = this.size; bit > 0; bit >>= 1) {
      const next = pos | bit
      if (next < n && next < toI32(sums.length) && next >= 0) {
        const more = sum + sums[next]
        if (toF64(next) * each + more <= place) {
          sum = more
          pos = next
        }
      }
    }
    if (pos >= this.size) {
      const more = Math.floor((place - sum) / each)
      pos = more < toF64(n) ? toI32(more) : n
      // The division is rounded, and what `at` says is what counts.
      if (pos > 0 && this.at(pos) > place) {
        pos--
      } else if (pos >= 0 && pos < MOST_ITEMS && this.at(pos + 1) <= place) {
        pos++
      }
    }
    return Math.max(ZERO, Math.min(pos, n - 1))
  }

  /** Whether row `i` had another height until now. */
  put(i: i32, height: f64): boolean {
    if (i < 0 || i >= MOST_HEIGHTS) {
      return false
    }
    const by = height - (this.at(i + 1) - this.at(i))
    if (!(Math.abs(by) > SAME)) {
      return false
    }
    const { sums } = this
    let { size } = this
    while (size <= i && size < MOST_HEIGHTS) {
      // The last entry holds the sum of all.
      const all = sums.length > 0 ? sums[sums.length - 1] : NONE
      for (let k: i32 = 1; k < size; k++) {
        sums.push(0)
      }
      sums.push(all)
      size <<= 1
    }
    this.size = size
    for (let k = i + 1; k > 0 && k < toI32(sums.length) && k <= MOST_HEIGHTS; k += k & -k) {
      sums[k] += by
    }
    return true
  }
}

/** A list that `virtualList` or `measuredList` made. */
export class VirtualList {
  /** The node to put in the tree and to give a size. */
  readonly view: UiNode
  /** Where the list is scrolled to. Its child stands for all the items. */
  readonly scroll: Scroll
  /** How many items there are. */
  readonly count: Signal<i32>
  /** The rows there are, in no order. @internal */
  readonly rows: Row[] = []
  private readonly scope: Scope
  private readonly each: f64
  private readonly heights: Heights | null
  // Where `scrollToIndex` left the list.
  private aimed: f64 = 0
  private readonly build: BuildRow
  private firstSeen: i32 = -1
  private lastSeen: i32 = -1
  // The item `scrollToIndex` was asked for.
  private wanted: i32 = -1
  // The items that have a row: the first, and how many.
  private from: i32 = 0
  private size: i32 = 0

  /** @internal */
  constructor(ui: Ui, count: Signal<i32>, height: i32, isMeasured: boolean, build: BuildRow) {
    this.count = count
    this.build = build
    this.each = Math.max(LEAST, toF64(height))
    this.heights = isMeasured ? new Heights(this.each) : null
    this.scope = new Scope(ui.rt)
    this.scroll = scrollView(ui, ui.column().absolute().left(0).right(0).top(0))
    this.view = this.scroll.view
  }

  /**
   * Which items are in view. One that shows in part counts.
   *
   * @returns the first of them, or -1 when there is none.
   */
  first(): i32 {
    return this.firstSeen
  }

  /**
   * Where the items in view end.
   *
   * @returns the last of them, or -1 when there is none.
   */
  last(): i32 {
    return this.lastSeen
  }

  /**
   * Scrolls so that an item is at the top of the view, or as near to it as the end of the list
   * lets it. In a list that measures, it stays there while the rows around it are measured.
   *
   * @param i - one past either end is the first or the last item.
   */
  scrollToIndex(i: i32): void {
    const n = this.items(this.count.peek())
    if (n > 0) {
      this.scroll.halt()
      this.wanted = Math.max(ZERO, Math.min(i, n - 1))
      this.aim()
    }
  }

  private aim(): void {
    const { down } = this.scroll
    const to = this.startOf(this.wanted)
    // Without a size yet, the view has no end to hold it to.
    this.aimed = down.room > 0 ? down.near(to) : to
    down.at.set(this.aimed)
  }

  private items(n: i32): i32 {
    return Math.min(n, this.heights === null ? MOST_ITEMS : MOST_HEIGHTS)
  }

  private startOf(i: i32): f64 {
    return this.heights?.at(i) ?? toF64(i) * this.each
  }

  private rowAt(place: f64, n: i32): i32 {
    if (n < 1) {
      return 0
    }
    const { each, heights } = this
    if (heights !== null) {
      return heights.find(place, n)
    }
    const i = place / each
    if (i >= toF64(n)) {
      return n - 1
    }
    return i > 0 ? toI32(i) : 0
  }

  /** Points the rows at what is in view, and puts them there. @internal */
  place(): void {
    const { down } = this.scroll
    const n = this.items(this.count.peek())
    this.scroll.tall(this.startOf(n))
    this.firstSeen = -1
    this.lastSeen = -1
    let from: i32 = 0
    let size: i32 = 0
    if (n > 0 && down.room > 0) {
      const top = down.now()
      const first = this.rowAt(top, n)
      let last = this.rowAt(top + down.room, n)
      // One that starts where the view ends is not in it.
      if (last > 0 && last > first && this.startOf(last) >= top + down.room) {
        last--
      }
      this.firstSeen = first
      this.lastSeen = last
      this.grow(this.need(first, last), n)
      size = Math.min(toI32(this.rows.length), n)
      if (first > NEAR && size >= 0 && n > size) {
        from = Math.min(first - NEAR, n - size)
      }
    }
    this.point(from, size)
  }

  private need(first: i32, last: i32): i32 {
    let between = toI32(Math.min(this.scroll.down.room / this.each, toF64(MOST_ROWS)))
    const { from, heights, size } = this
    if (heights !== null) {
      between = first >= 0 && last >= first ? last - first : ZERO
      let height: f64 = 0
      if (size > 0 && size <= MOST_ROWS && from >= 0 && from < MOST_HEIGHTS) {
        height = heights.at(from + size) - heights.at(from)
      }
      if (height > 0) {
        // What is not measured yet is likely as high as what is, and not as the estimate says.
        const others = (this.scroll.down.room * toF64(size)) / height
        between = Math.max(between, toI32(Math.min(others, toF64(MOST_ROWS))))
      }
    }
    // The first and the last can both be cut, and so there is one more than fits at some places only.
    return between >= 0 && between < MOST_ROWS ? between + 2 + 2 * NEAR : MOST_ROWS
  }

  private grow(need: i32, n: i32): void {
    const { rows, scope } = this
    const { body, view } = this.scroll
    const size = Math.min(need, Math.min(n, MOST_ROWS))
    if (toI32(rows.length) >= size || !scope.enter()) {
      return
    }
    const build = this.build
    while (toI32(rows.length) < size) {
      const row = new Row(view.ui)
      if (this.heights === null) {
        row.slot.height(toI32(this.each))
      }
      row.slot.child(build(row).grow(1))
      body.child(row.slot)
      rows.push(row)
    }
    scope.leave()
    this.sort()
  }

  // Puts each row where `point` looks for its item, now that there are more of them. A turn
  // finds one that is there or puts one there, and so there are at most two for each.
  private sort(): void {
    const { rows } = this
    const all = toI32(rows.length)
    let k: i32 = 0
    for (let turn: i32 = 0; turn < 2 * MOST_ROWS && k >= 0 && k < toI32(rows.length); turn++) {
      const row = rows[k]
      const i = row.index.peek()
      const at = i >= 0 && all > 0 ? i % all : k
      if (at !== k && at >= 0 && at < toI32(rows.length) && k < toI32(rows.length)) {
        rows[k] = rows[at]
        rows[at] = row
      } else {
        k++
      }
    }
  }

  // Item `i` is always on the same row while the number of rows stays, so one that stays in
  // view keeps its row.
  private point(from: i32, size: i32): void {
    this.from = from
    this.size = size
    const { rows, view } = this
    const { ui } = view
    const all = toI32(rows.length)
    const order = this.scroll.body.children
    const { input } = ui.routing
    for (let k: i32 = 0; k < all && k < MOST_ROWS && from >= 0 && from < MOST_ITEMS; k++) {
      const i = from + k
      const at = all > 0 ? i % all : ZERO
      if (at >= 0 && at < toI32(rows.length)) {
        const row = rows[at]
        const { slot } = row
        const item = k < size ? i : NO_ITEM
        if (row.index.peek() !== item) {
          if (input !== null) {
            input.drop(slot, view)
          }
          row.since = ui.dirty.rounds
          if (this.heights !== null) {
            // It is measured even when the item looks the same as the last one.
            ui.dirty.content(slot)
          }
          row.index.set(item)
          slot.opacity(item >= 0 ? 1 : 0)
        }
        if (item >= 0) {
          slot.shift(NONE, this.startOf(item))
        }
        // Tab goes from child to child.
        if (k < toI32(order.length)) {
          order[k] = slot
        }
      }
    }
  }

  /** Takes the heights that the layout gave, and keeps what is in view where it is. @internal */
  measure(): void {
    const { heights, rows } = this
    const { dirty } = this.view.ui
    const { down } = this.scroll
    const y = down.at.peek()
    if (this.wanted >= 0 && y !== this.aimed && y !== down.near(this.aimed)) {
      // Something else scrolled since.
      this.wanted = -1
    }
    if (heights !== null) {
      const first = this.firstSeen
      const inside = down.now() - heights.at(Math.max(ZERO, first))
      const isAtEnd = down.end > 0 && down.now() >= down.end - 0.5
      let isOther = false
      for (const row of rows) {
        const i = row.index.peek()
        // One that got its item after the layout still has the height of the item before.
        if (i >= 0 && row.since < dirty.rounds && heights.put(i, Math.max(LEAST, dirty.tall(row.slot)))) {
          isOther = true
        }
      }
      if (isOther && first >= 0) {
        this.scroll.tall(heights.at(this.items(this.count.peek())))
        if (this.wanted >= 0) {
          this.aim()
        } else {
          down.carry(isAtEnd ? down.end : down.near(heights.at(first) + inside))
        }
      }
    }
    this.place()
  }
}

const LISTS = new Array<Lists | null>(1)

/** The lists of one graph. */
class Lists {
  readonly rt: Rt
  readonly made: Store<VirtualList>
  before: Lists | null = null

  constructor(rt: Rt) {
    this.rt = rt
    this.made = new Store<VirtualList>(rt, rt.addStore(updateLists))
  }
}

// The one it finds goes first: a program with several graphs changes one of them many times over.
const listsOf = (rt: Rt): Lists | null => {
  const first = LISTS[0]
  let at = first
  let passed: Lists | null = null
  while (at !== null && at.rt !== rt) {
    passed = at
    at = at.before
  }
  if (at !== null && passed !== null) {
    passed.before = at.before
    at.before = first
    LISTS[0] = at
  }
  return at
}

const makeLists = (rt: Rt): Lists => {
  const had = listsOf(rt)
  if (had !== null) {
    return had
  }
  const lists = new Lists(rt)
  lists.before = LISTS[0]
  LISTS[0] = lists
  return lists
}

const updateLists = (rt: Rt, n: i32): boolean => listsOf(rt)?.made.update(n) ?? false

const follow = (l: VirtualList): void => {
  l.count.get()
  l.scroll.y.get()
  l.place()
}

const measure = (l: VirtualList): void => {
  l.measure()
}

const start = (l: VirtualList): VirtualList => {
  const { made } = makeLists(l.view.ui.rt)
  made.effect(l, follow)
  l.view.ui.dirty.afterLayout(made.handler(l, measure))
  return l
}

/**
 * Makes a list whose rows are all as high as each other. It has at most 4,096 of them, so a
 * view that is higher than those stays empty below the last one.
 *
 * @param ui - the tree the list is for.
 * @param count - how many items there are. Below 0 is none, and the list follows a change: one
 *   that is scrolled past the new end goes to it.
 * @param rowHeight - in the pixels of `UiNode.height`. Below 1 is 1.
 * @param build - makes a row. The node it gives fills the row, and is of this tree.
 * @returns the list. Its `view` goes in the tree.
 */
export const virtualList = (ui: Ui, count: Signal<i32>, rowHeight: i32, build: BuildRow): VirtualList =>
  start(new VirtualList(ui, count, rowHeight, false, build))

/**
 * Makes a list whose rows are as high as what is in them. The first item in view stays where
 * it is while rows are measured, and a list at its end stays at its end. It shows the first
 * 16,777,216 items in at most 4,096 rows, and counts a row lower than 1 as 1. It keeps 8 bytes for each item up to
 * the furthest one that was in view, rounded up to a power of two. The height of a row must
 * not follow `scroll.y`: such a list never settles, and asks for a frame for ever.
 *
 * @param ui - the tree the list is for.
 * @param count - how many items there are, as for `virtualList`.
 * @param estimate - how high a row is until it was near the view. The nearer it is to the
 *   truth, the less the thumb of the scrollbar moves by itself.
 * @param build - makes a row, as for `virtualList`.
 * @returns the list. Its `view` goes in the tree.
 */
export const measuredList = (ui: Ui, count: Signal<i32>, estimate: i32, build: BuildRow): VirtualList =>
  start(new VirtualList(ui, count, estimate, true, build))
