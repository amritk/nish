# Native UI

`nish/ui/node` is a tree of rows, columns and texts that you build once and then
keep. Give a property a value and it stays; **bind** it to a signal and it
follows. `nish/ui/dirty` records what each change touched, so that the next
frame redoes only that.

`nish/ui/layout` works out where each box goes, by the rules of CSS flexbox.

Those three modules have no window of their own and draw nothing, which is also
what a test of a screen needs. `nish/ui/app` gives the tree
[a window](#a-tree-in-a-window) and draws it there, with the GPU
[where it can](#which-renderer-draws-it), and
[`nish/ui/paint` and `nish/ui/paint-cpu`](#drawing-a-tree) draw it into memory.

| You need | Reach for |
| --- | --- |
| a tree | [`makeUi`](#a-tree-that-follows-its-state), then `row`, `column`, `text` and `child` |
| a property that never changes | [its value setter](#a-tree-that-follows-its-state): `gap(8)` |
| a property that follows a signal | [its bind setter](#a-tree-that-follows-its-state): `bindGap(gap.ref)` |
| a long list, with nodes for the rows in view | [`ListSignal`](#a-long-list) and a row for each place |
| what a click does | [`onClick`](#a-tree-that-follows-its-state) |
| a button, a checkbox, a slider | [`makeControls`](#controls) |
| dark mode, or your brand's colours and sizes | [`ui.theme`](ui-theming.md) from [Themes and design tokens](ui-theming.md) |
| a node that answers the mouse or the keys | [`onPointerDown`, `onKey` and the others](#what-a-node-is-told) |
| to choose which node gets the keys | [`tabIndex`](#the-keyboard), and `input.focus` |
| to know when to draw, and what | [`ui.dirty`](#what-a-change-touches) |
| boxes that share the room, wrap or line up | [the layout setters](#where-each-box-goes): `grow`, `flexWrap`, `itemsCenter` |
| where a box ended up | [`x`, `y`, `w` and `h`](#where-each-box-goes) |
| content larger than its place | [`scrollView`](#scrolling-and-long-lists) |
| a list of thousands or millions of items | [`virtualList`](#a-long-list) |
| text in your own font, broken into lines | [`ui.font`](ui-text.md) from [Text in your own font](ui-text.md) |
| a field to type in | [`textInput`](ui-text.md#a-field-to-type-in) |
| to end the bindings of a part of the screen | [a `Scope`](#ending-a-binding) |
| a window that sleeps until something changes | [`UiApp`](#a-tree-in-a-window) from `nish/ui/app` |
| a tree's pixels, with no window | [`Paint` and `CpuPainter`](#drawing-a-tree) |
| a shape, a shadow or a gradient of your own | [a `DisplayList`](#a-list-of-your-own) |
| to know what draws the tree, and how often | [which renderer draws it](#which-renderer-draws-it) |

Every declaration is in the library reference, under
[`nish/ui/node`](../../reference/ui/node.md),
[`nish/ui/controls`](../../reference/ui/controls.md),
[`nish/ui/events`](../../reference/ui/events.md),
[`nish/ui/focus`](../../reference/ui/focus.md),
[`nish/ui/scroll`](../../reference/ui/scroll.md),
[`nish/ui/virtual-list`](../../reference/ui/virtual-list.md),
[`nish/ui/text-input`](../../reference/ui/text-input.md),
[`nish/ui/theme`](../../reference/ui/theme.md),
[`nish/ui/tokens`](../../reference/ui/tokens.md),
[`nish/ui/dirty`](../../reference/ui/dirty.md),
[`nish/ui/layout`](../../reference/ui/layout.md),
[`nish/ui/paint`](../../reference/ui/paint.md),
[`nish/ui/paint-cpu`](../../reference/ui/paint-cpu.md),
[`nish/ui/paint-gpu`](../../reference/ui/paint-gpu.md) and
[`nish/ui/display-list`](../../reference/ui/display-list.md). The state comes from
[`nish/signals`](signals.md), so read that page first.

## A tree that follows its state

<!-- nish:ok -->
```ts counter-ui.ts
import { Ref, Rt, signal, Signal, Store, TextBuf } from "nish/signals";
import { makeUi, UiNode } from "nish/ui/node";

class Counter {
  count: Signal<i32>;
  store: Store<Counter>;

  constructor(rt: Rt) {
    this.count = signal(rt, 0);
    this.store = new Store<Counter>(rt, rt.addStore(updateCounter));
  }
}

const COUNTER = new Array<Counter | null>(1);

const updateCounter = (_rt: Rt, node: i32): boolean => {
  const c = COUNTER[0];
  return c !== null && c.store.update(node);
};

const label = (c: Counter, out: TextBuf): void => {
  out.str("Count: ");
  out.i32(c.count.get());
};

const ink = (c: Counter): i32 => (c.count.get() > 1 ? 0xc02020 : 0x202020);

const add = (c: Counter): void => {
  const now = c.count.peek();
  if (now < 1000) {
    c.count.set(now + 1);
  }
};

const click = (n: UiNode): void => {
  const h = n.click;
  if (h !== null) {
    h.fire();
  }
};

export const main = (): i32 => {
  const rt = new Rt();
  const c = new Counter(rt);
  COUNTER[0] = c;
  const ui = makeUi(rt);
  const text = ui.text("").bindText(c.store.computedStr(c, label)).bindColor(c.store.computedI32(c, ink));
  const button = ui.text("Add").padding(8).onClick(c.store.handler(c, add));
  const page = ui.column().padding(16).gap(8).child(text).child(button);
  ui.dirty.frame();
  console.log(`${text.shown()}, ${ui.dirty.laidOut.length} laid out`);
  click(button);
  ui.dirty.frame();
  console.log(`${text.shown()}, ${ui.dirty.laidOut.length} laid out`);
  rt.close();
  return page.children.length === 2 ? 0 : 1;
};
```

```console
$ nish run counter-ui.ts
Count: 0, 3 laid out
Count: 1, 2 laid out
```

- Each setter answers its node, so they chain. `child` answers the parent.
- Every property has the pair: `fontSize`, `color`, `background`, `opacity`,
  `checked`, `pressed` and `text` here, and the ones that size and place a box
  [below](#where-each-box-goes), each with a `bind` twin.
- A bind setter takes a `Ref`: the `ref` of a signal or a `Text`, or what a
  store's `computedI32` and its siblings answer. `bindOpacity`,
  `bindGrow`, `bindShrink`, `bindAspectRatio` and the percentages take a
  `Ref<f64>`, `bindChecked`, `bindPressed` and `bindAbsolute` a `Ref<boolean>`, `bindText` a
  `Ref<TextBuf>`, and the rest a `Ref<i32>`.
- A value setter adds nothing to the signal graph. A bind setter adds one effect.
- The second frame laid out the text and the column around it. The button was
  left alone.

## A long list

A list of 10,000 items needs nodes only for the rows in view. Make one row for
each place on the screen, and let it show whichever item is at that place. The
items are in a [`ListSignal`](signals.md#a-list-that-changes), and its `count`
says how tall the whole list is:

<!-- nish:ok -->
```ts rows-ui.ts
import { ListSignal, Rt, signal, Signal, Store, TextBuf } from "nish/signals";
import { makeUi, UiNode } from "nish/ui/node";

const ROW_HEIGHT: i32 = 20;
const ROWS_IN_VIEW: i32 = 3;
const MOST_ITEMS: i32 = 1000000;

class Item {
  title: string;

  constructor(title: string) {
    this.title = title;
  }
}

class List {
  items: ListSignal<Item>;
  first: Signal<i32>;
  store: Store<List>;
  rows: Store<Row>;

  constructor(rt: Rt) {
    this.items = new ListSignal<Item>(rt);
    this.first = signal(rt, 0);
    this.store = new Store<List>(rt, rt.addStore(updateList));
    this.rows = new Store<Row>(rt, rt.addStore(updateRow));
  }
}

class Row {
  list: List;
  place: i32;

  constructor(list: List, place: i32) {
    this.list = list;
    this.place = place;
  }
}

const LIST = new Array<List | null>(1);

const updateList = (_rt: Rt, node: i32): boolean => {
  const list = LIST[0];
  return list !== null && list.store.update(node);
};

const updateRow = (_rt: Rt, node: i32): boolean => {
  const list = LIST[0];
  return list !== null && list.rows.update(node);
};

const pixels = (rows: i32): i32 => (rows > 0 && rows < MOST_ITEMS ? rows * ROW_HEIGHT : 0);

const wholeHeight = (list: List): i32 => pixels(list.items.count.get());

const itemOf = (row: Row): i32 => {
  const first = row.list.first.get();
  const place = row.place;
  return first >= 0 && first < MOST_ITEMS && place >= 0 && place < ROWS_IN_VIEW ? first + place : 0;
};

const rowTop = (row: Row): i32 => pixels(itemOf(row));

const rowTitle = (row: Row, out: TextBuf): void => {
  const item = row.list.items.at(itemOf(row));
  out.str(item === null ? "" : item.title);
};

const show = (whole: UiNode): void => {
  let line = `${whole.h()}px:`;
  for (const row of whole.children) {
    line = `${line} [${row.shown()} at ${row.y()}]`;
  }
  console.log(line);
};

export const main = (): i32 => {
  const rt = new Rt();
  const list = new List(rt);
  LIST[0] = list;
  for (let i: i32 = 0; i < 10000; i++) {
    list.items.push(new Item(`Item ${i}`));
  }
  const ui = makeUi(rt);
  const whole = ui.column().width(200).bindHeight(list.store.computedI32(list, wholeHeight));
  for (let place: i32 = 0; place < ROWS_IN_VIEW; place++) {
    const row = new Row(list, place);
    const node = ui.text("").absolute().height(ROW_HEIGHT);
    node.bindTop(list.rows.computedI32(row, rowTop)).bindText(list.rows.computedStr(row, rowTitle));
    whole.child(node);
  }
  ui.dirty.frame();
  show(whole);
  list.first.set(500);
  ui.dirty.frame();
  show(whole);
  list.items.remove(501);
  ui.dirty.frame();
  show(whole);
  rt.close();
  return 0;
};
```

```console
$ nish run rows-ui.ts
200000px: [Item 0 at 0] [Item 1 at 20] [Item 2 at 40]
200000px: [Item 500 at 10000] [Item 501 at 10020] [Item 502 at 10040]
199980px: [Item 500 at 10000] [Item 502 at 10020] [Item 503 at 10040]
```

- Three nodes show the 10,000 items. A scroll sets `first`, and a row changes
  its text and its place.
- `count` changes only when the length does, so writing an item with `set`
  leaves the height alone.
- `pixels` answers 0 from `MOST_ITEMS` items on, so a list that long has no
  height here. Raise the limit for a longer one: the height in pixels has to fit
  an `i32`.
- Every write to the list works out the titles of the rows in view again. A row
  whose title comes out the same is left alone, as `Item 500` was here.

## What a change touches

A setter compares first, and so does a binding, because it calls the same
setter: a value that is the same marks nothing. `bindText` is the exception. It
does not compare, and marks the node each time it runs. A change marks by what
it can move:

| You change | The next frame redoes |
| --- | --- |
| gap, wrapping, how the children are packed, text, font, font size, most lines, the children | the layout of the node and what holds it, up to the nearest fixed box |
| width, height, their limits, padding, border, `grow`, `shrink`, `basis`, margin, position | the same, and always the parent |
| colour, background, opacity, checked, pressed | the node's paint, and no layout |

A **fixed box** has a width and a height in pixels, and neither `grow` nor
`basis`. Nothing inside it can move
what is around it, so give one to anything that changes often. Three things make
such a box an ordinary one, and a change inside it then reaches its parent:

- Its padding and border are larger than its size.
- A row lines up by baseline and takes the baseline of one of its children through
  the box: where the text in the box stands moves what is around it. The row lines up
  with `itemsBaseline`, or that child has `selfBaseline`. The row can be the parent or
  any row further up, because the baseline of a box is that of a child inside it.
- The parent has too little room, so the box shrinks, and it has no least size: it
  shrinks no further than its content. `shrink(0)`, or a `minWidth` in a row and a
  `minHeight` in a column, keeps the box fixed.

The first mark after a frame calls `requestRedraw`, and the ones after it do not,
so any number of writes ask for one frame:

<!-- nish:ok -->
```ts redraw.ts
import { Rt, signal } from "nish/signals";
import { Dirty } from "nish/ui/dirty";
import { makeUi } from "nish/ui/node";

const ask = (_dirty: Dirty): void => {
  console.log("a frame, please");
};

export const main = (): i32 => {
  const rt = new Rt();
  const ui = makeUi(rt);
  const hp = signal(rt, 80);
  const bar = ui.row().height(8).bindWidth(hp.ref);
  const hud = ui.row().width(200).height(20).child(bar);
  const page = ui.column().child(hud).child(ui.text("Score"));
  ui.dirty.frame();
  ui.dirty.requestRedraw = ask;
  hp.set(80);  // unchanged: asks for nothing
  hp.set(60);
  hp.set(40);  // already asked for
  ui.dirty.frame();
  console.log(`${ui.dirty.laidOut.length} laid out, the bar is ${bar.widthPx} wide`);
  rt.close();
  return page.children.length === 2 ? 0 : 1;
};
```

```console
$ nish run redraw.ts
a frame, please
2 laid out, the bar is 40 wide
```

The bar and the fixed box around it were laid out, and the page was not.

`requestRedraw` runs in the middle of a write, so have it ask for a frame, not
draw one, and have it read no signal: the binding that is running would follow
that signal too. Set it before you make the first node. A change made earlier has
already asked, so the hook is not called again until the next frame.

Call `ui.dirty.frame()` once for each frame. Afterwards `laidOut` and `painted`
hold the nodes it visited.

## Where each box goes

Tell the tree how large the window is with `viewport`, and each frame gives every
box a place. The third argument is how many device pixels one pixel of yours has,
and edges are rounded to whole device pixels:

<!-- nish:ok -->
```ts split.ts
import { Rt, signal } from "nish/signals";
import { makeUi, UiNode } from "nish/ui/node";

const show = (name: string, n: UiNode): void => {
  console.log(`${name}: at ${n.x()},${n.y()}, ${n.w()} by ${n.h()}`);
};

export const main = (): i32 => {
  const rt = new Rt();
  const ui = makeUi(rt);
  const width = signal(rt, 200);
  const side = ui.column().bindWidth(width.ref);
  const title = ui.text("Hello");
  const body = ui.column().grow(1).padding(10).child(title);
  const page = ui.row().heightPct(100).child(side).child(body);
  ui.viewport(800, 600, 1);
  ui.dirty.frame();
  show("side", side);
  show("body", body);
  width.set(300);
  ui.dirty.frame();
  show("body", body);
  show("title", title);
  rt.close();
  return page.children.length === 2 ? 0 : 1;
};
```

```console
$ nish run split.ts
side: at 0,0, 200 by 600
body: at 200,0, 600 by 600
body: at 300,0, 500 by 600
title: at 310,10, 480 by 16
```

The top of a tree is as wide as the window and as high as its content, so the page
asks for the window's height with `heightPct(100)`. `x`, `y`, `w` and `h` answer
what the last frame decided, and 0 before the first one.

The setters have the names and the meanings of the CSS properties:

| For | Setters |
| --- | --- |
| the direction | `flexRow`, `flexCol`, `flexRowReverse`, `flexColReverse` |
| wrapping | `flexNowrap`, `flexWrap`, `flexWrapReverse` |
| a child's share of the room | `grow`, `shrink`, `basis`, `basisPct`, `basisAuto` |
| packing along the direction | `justifyStart`, and `End`, `Center`, `Between`, `Around`, `Evenly` |
| lining up across it | `itemsStretch`, and `Start`, `End`, `Center`, `Baseline`; `self…` for one child |
| the lines of a wrapped box | `contentStretch`, and `Start`, `End`, `Center`, `Between`, `Around`, `Evenly` |
| size | `width`, `height`, and `min…` and `max…` of each, with `Pct` and `Auto` (`None` for a maximum); `aspectRatio` |
| space | `gap`, `gapX`, `gapY`; `padding`, `border` and `margin`, each with `Left`, `Top`, `Right` and `Bottom`; `marginAuto` |
| out of the flow | `absolute` and `relative`, then `left`, `top`, `right`, `bottom` |

- A size includes the padding and the border, as `border-box` does in CSS.
- A choice such as the direction is bound as a whole: `bindFlow`, `bindWrap`,
  `bindJustify`, `bindItems`, `bindContent` and `bindSelf` follow a `Ref<i32>` of
  the constants in `nish/ui/layout`, such as `FLOW_COL` or `PACK_CENTER`.
- Pixels and percentages are two ways to set one property, so `bindWidthPct` ends
  what `bindWidth` started.
- A child shrinks when the room runs out, as in CSS. `shrink(0)` stops that.
- `ui.image(w, h)` keeps its shape when you set one side.

What to expect that differs from a browser:

- A wrapping column with no width does not count a `maxHeightPct` of its own when it
  works out how many columns it will have, so it can be too narrow for them. Give it
  a width, or a `maxHeight` in pixels.
- An `absolute` child with none of `left`, `top`, `right` and `bottom` can be as wide
  as the inside of its parent. A browser takes off how far in the child starts.
- `basisPct` in a column whose height depends on its content is as `basisAuto`, so it
  starts from a `height` you set, where a browser starts from the content. In a row
  whose width depends on its content, it is so only while the row finds its own width,
  and then it is a share of that width.
- Every edge is on a whole device pixel, where a browser keeps parts of one.
- Percentages are for sizes and `basis` only, not for padding, margin, gap or
  `left` and its siblings, which take pixels.
- There is no right-to-left direction, no `display: none` and no scrolling box.
- A text is measured with a built-in 5 by 7 pixel font, or with
  [the font you give it](ui-text.md). To measure it another way, set
  `ui.layout.measure`. The function you set is asked about every node without
  children, images and empty rows too. Keep the one that was there in a field of an
  object of yours, and call it for the nodes you do not measure yourself.

## Drawing a tree

`Paint` turns a tree into a list of things to draw, and a `CpuPainter` draws the
list into memory. A `UiApp` does both for you, so use them for a picture with no
window: a test, an image file, a terminal.

<!-- nish:ok -->
```ts picture.ts
import { Rt, signal } from "nish/signals";
import { makeUi } from "nish/ui/node";
import { Paint } from "nish/ui/paint";
import { CpuPainter } from "nish/ui/paint-cpu";

const damage = (paint: Paint): string =>
  `${paint.damageLeft(0)},${paint.damageTop(0)} to ${paint.damageRight(0)},${paint.damageBottom(0)}`;

export const main = (): i32 => {
  const rt = new Rt();
  const ui = makeUi(rt);
  const dot = signal(rt, 0xff0000);
  const light = ui.row().width(20).height(20).bindBackground(dot.ref);
  ui.row().width(200).height(60).padding(10).gap(10).background(0xf0f0f0)
    .child(light)
    .child(ui.text("Recording"));

  const paint = new Paint(ui);
  const painter = new CpuPainter();
  if (!painter.resize(200, 60)) {
    return 1;
  }

  ui.dirty.frame();
  paint.update(200, 60);
  painter.repaint(paint);
  console.log(`drew ${damage(paint)}, the dot is ${painter.pixel(15, 15)}`);

  dot.set(0x00ff00);
  ui.dirty.frame();
  paint.update(200, 60);
  painter.repaint(paint);
  console.log(`drew ${damage(paint)}, the dot is ${painter.pixel(15, 15)}`);
  rt.close();
  return 0;
};
```

```console
$ nish run picture.ts
drew 0,0 to 200,60, the dot is 16711680
drew 10,10 to 30,30, the dot is 65280
```

- **A node draws** its background, its border and its text. The border has the
  colour of the text. A node with no `background`, or with one below 0, shows
  what is under it.
- **Children are drawn over their parent**, in order. One that is larger than its
  parent is not cut off.
- **`opacity` makes each thing in a node fainter on its own**, its children
  included. Where two of them overlap, the lower one shows through.
- **Text without a font of your own is drawn in one small font**, scaled to the
  `fontSize`. It has the printable characters of ASCII, and draws one `?` for each
  byte of any other character, a tab or a line break included.
  [Text in your own font](ui-text.md) breaks into lines and has every character
  that the font has.
- **An image is drawn inside the border and the padding**, over the background.
  What is outside them is cut off.
- **`checked` and `pressed` change nothing you can see.**

`update` also works out the **damage**: the rectangles whose pixels may have
changed since the last `update`, at most 8 of them. `repaint` draws only those.
`damageCount` says how many there are.

### A list of your own

A `DisplayList` takes more than a node draws: round corners, gradients, shadows,
arcs, images and clips. Its lengths are in pixels, and its colours have an alpha
in front, `0xAARRGGBB`:

<!-- nish:ok -->
```ts card.ts
import { DisplayList, opaque, Shape } from "nish/ui/display-list";
import { CpuPainter } from "nish/ui/paint-cpu";

export const main = (): i32 => {
  const list = new DisplayList();
  const card = new Shape().place(10, 10, 80, 40).round(8);
  list.shadow(card, 12, 0x60000000);
  list.fill(card, opaque(0xffffff));
  list.gradient(new Shape().place(20, 20, 60, 6).round(3), 90);
  list.stop(0, opaque(0x3366cc));
  list.stop(1, opaque(0xcc3366));

  const painter = new CpuPainter();
  if (!painter.resize(100, 60)) {
    return 1;
  }
  painter.clear(0xe0e0e0);
  painter.draw(list);
  console.log(painter.pixel(50, 40) === 0xffffff);   // the card
  console.log(painter.pixel(11, 11) === 0xffffff);   // outside its round corner
  console.log(painter.pixel(50, 53) < 0xe0e0e0);     // its shadow
  return 0;
};
```

```console
$ nish run card.ts
true
false
true
```

## Ending a binding

A binding belongs to the [`Scope`](signals.md#freeing-what-you-made) that is
entered when the bind setter runs, or to the effect that is running. When that is
disposed, or the effect runs again, the binding ends, and the property keeps the last value it had:

<!-- nish:ok -->
```ts
import { Rt, Scope, signal } from "nish/signals";
import { makeUi } from "nish/ui/node";

export const main = (): i32 => {
  const rt = new Rt();
  const ui = makeUi(rt);
  const gap = signal(rt, 4);
  const screen = new Scope(rt);
  screen.enter();
  const row = ui.row().bindGap(gap.ref);
  screen.leave();
  gap.set(8);
  screen.dispose();
  gap.set(12);
  console.log(row.gapPx);  // 8
  rt.close();
  return 0;
};
```

Binding a property a second time ends its first binding. Setting it by hand does
not: the value holds until what the property follows changes again.

## When something is wrong

A setter never stops the program. One that is refused changes nothing and answers
the node as usual, and the node keeps the first reason in `error`:

| What happened | `error` |
| --- | --- |
| the `Ref` was disposed, belongs to another `Rt`, or `rt.close()` ran | `UiError.DeadRef` |
| a bound choice is none of its constants | `UiError.BadChoice` |
| a bind setter ran inside a computed | `UiError.NoBinding` |
| `states()` was first asked for inside a computed, or after `rt.close()` | `UiError.NoStates` |
| the child has a parent already, holds this node, or is from another `Ui` | `UiError.BadChild` |

A number outside its range is brought into it: a negative gap, padding, border,
`grow`, `shrink`, font size or `maxLines` is 0, and an opacity stays between 0 and 1. A
negative width or height means as large as the content, and a negative `basis`
means the width or height that is set. Those are also what a node starts with.

## Controls

`makeControls(ui)` answers the maker of the basic controls. Each one is a node like
any other, so every setter still works on it. A control keeps no state: a
checkbox, a toggle and a slider are given the signal they show and write.

<!-- nish:ok -->
```ts controls.ts
import { Rt, signal } from "nish/signals";
import { ACTION_PRESS, KEY_RIGHT, KEY_SPACE, KEY_TAB } from "nish/term";
import { makeControls } from "nish/ui/controls";
import { Input } from "nish/ui/events";
import { makeUi } from "nish/ui/node";

export const main = (): i32 => {
  const rt = new Rt();
  const ui = makeUi(rt);
  const make = makeControls(ui);
  const isLoud = signal(rt, false);
  const speed = signal(rt, toF64(5));
  ui.column().gap(8).padding(16).child(make.checkbox(isLoud)).child(make.slider(speed, 0, 10, 1));
  ui.dirty.frame();

  const input = new Input(ui);
  input.press(20, 20);  // the checkbox is under this point
  input.release(20, 20);
  console.log(isLoud.get());  // true
  input.key(KEY_SPACE, 0, 0, ACTION_PRESS);  // it has the keys now
  console.log(isLoud.get());  // false
  input.key(KEY_TAB, 0, 0, ACTION_PRESS);  // on to the slider
  input.key(KEY_RIGHT, 0, 0, ACTION_PRESS);
  console.log(speed.get());  // 6
  rt.close();
  return 0;
};
```

```console
$ nish run controls.ts
true
false
6
```

In a window, a [`UiApp`](#a-tree-in-a-window) has the `Input`, as `app.input`, and
gives it every event. Make one yourself only for a tree that has no `UiApp`.

| Make | What it is |
| --- | --- |
| `make.text(words)` | a text in the theme's text colour, or the `color` you set |
| `make.button(label)` | a button. Say what it does with `onClick` |
| `make.checkbox(on)` | a box that is checked while `on` is `true`. A click turns `on` over |
| `make.toggle(on)` | the same, as a switch |
| `make.slider(value, min, max, step)` | a knob on a track. A drag, the arrow keys, Page Up, Page Down, Home and End move `value`. A `step` of 0 allows every value |
| `make.image(rgba, w, h)` | a picture from its bytes, four a pixel: red, green, blue, alpha |

- **Your own `onClick` replaces the control's.** A checkbox with one no longer turns
  its signal over, so do that in your handler.
- **Colour a control's background with `bindBackground`.** A button, a checkbox and
  a toggle bind their own, so one you set with `background` lasts only until the
  signal behind it changes. The same goes for the `color` of a checkbox, for the colour
  and size of a text, and for a button's colour, text size, padding and corners.
- **The theme gives a control its look**: the colour and size of its text, its background,
  its padding and its corners. [Set another theme](ui-theming.md#change-the-theme) and
  every control follows.
- **`fit(Fit.Contain)` keeps an image's shape** when its box has another one.
  `Fit.Cover` keeps it too and cuts off what does not fit. The default,
  `Fit.Fill`, stretches it.

### What a node is told

| Setter | Runs when |
| --- | --- |
| `onClick` | the left button came up over the node it went down on, or Enter or Space was pressed |
| `onPointerDown`, `onPointerUp` | a button went down or came up |
| `onPointerMove` | the pointer moved over the node, or anywhere while the node holds it |
| `onKey` | a key was pressed, or repeats, while the node has the keys |
| `onWheel` | the wheel turned over the node |
| `onDrag` | a finger that landed on the node moved at least 8 pixels away |

A handler reads what happened from `ui.event`: `x` and `y` from
the picture's corner in the same pixels as `node.x()`, `button`, `key`, `code`,
`modifiers`, `wheelX` and `wheelY`, and `dragX` and `dragY`. It is one record that the next event writes
again, so copy what you want to keep. The picture's corner is the window's. When you
draw the frames yourself, with `app.painter`, these are the pixels of the window. When
you do not, a window larger than `ui.viewport` stretches the picture, and `x` and `y` are
where the pointer is on it, while `app.onEvent` is given pixels of the window.

- **The node on top is asked first**, then the node it is in, and so on up to one
  with a handler for that event. `pointerEvents(false)` lets the pointer through a node
  and all it holds.
- **`ui.event.pass()` hands the event on.** A handler that has no use for this one calls
  it, and the next node up with a handler gets the event. That is how a view that is at
  its end leaves the wheel to the view it is in.
- **A finger is the left button until it drags.** A tap clicks. Once the finger has moved
  8 pixels, the nearest `onDrag` that does not pass takes it, and the press ends without a
  click. A node with `onPointerMove` keeps the finger instead, as a slider does. Only the
  first finger down counts, and a mouse never fires `onDrag`. On a page, a finger that lands,
  moves and lifts between two frames clicks where it lifted.
- **The left button holds the node it went down on.** Moves and the release go to that node
  until the button comes up, so a slider can be dragged from outside its box. A node with
  `onPointerDown`, `onPointerUp` or `onPointerMove` holds it as one with `onClick` does,
  so a button with such a node inside it does not click when the press starts there and
  ends on the rest of the button.
- **In a browser the pointer stops at the edge of the canvas.** A drag past the
  edge reads as one on it.
- **`node.states()` answers three signals**, `hovered`, `pressed` and `focused`, to
  bind a colour to. Ask once before a computed does: a computed cannot make them, and
  `node.error` is then `UiError.NoStates`. They last until `rt.close()`, whatever effect or
  scope asked for them first.

### The keyboard

Tab goes to the next node with a click handler, a key handler or a `tabIndex` of 0 or
more, in tree order, and Shift+Tab goes back. Escape leaves. A press of the left
button gives the node the keys too.

A `UiApp` with no `painter` draws a ring round the node that has them. The ring is a
tree of its own, made when a node first takes the keys. It is over the trees made
before it and under any made later, and the edge of the window cuts it off.

`tabIndex(1)` puts a node before those without one, and `tabIndex(-1)` takes it out of
Tab's way but still lets the pointer give it the keys. From code, call
`app.input.focus.focus(node)` or `blur()`. A node that has the keys while its `opacity`
is 0 gets none of them, and Tab still goes on from it.

Tab and `focus` also scroll the node into view when it is in a
[scrolled view](#scrolling-and-long-lists). A press does not.

## Scrolling and long lists

`scrollView` from [`nish/ui/scroll`](../../reference/ui/scroll.md) makes a view onto a node
that is larger than its place. The view cuts the node off at its edges, and two signals,
`x` and `y`, say which part of it shows:

<!-- nish:ok -->
```ts scroll.ts
import { Rt } from "nish/signals";
import { Input } from "nish/ui/events";
import { makeUi } from "nish/ui/node";
import { scrollView } from "nish/ui/scroll";

export const main = (): i32 => {
  const rt = new Rt();
  const ui = makeUi(rt);
  ui.viewport(200, 100, 1);
  const page = ui.column();
  for (let i = 0; i < 20; i++) {
    page.child(ui.text(`line ${i}`).height(20));
  }
  const scroll = scrollView(ui, page);
  scroll.view.height(100);
  ui.dirty.frame();
  const input = new Input(ui);
  input.move(10, 10);
  input.wheel(0, 50);
  console.log(`the wheel: ${scroll.y.get()}`);
  scroll.y.set(1000);
  ui.dirty.frame();
  console.log(`past the end: ${scroll.y.get()}`);
  console.log(`one more turn: ${scroll.by(0, 50)}`);
  rt.close();
  return 0;
};
```

```console
$ nish run scroll.ts
the wheel: 50
past the end: 300
one more turn: false
```

In a window, `UiApp` does what `input` does here. Put `scroll.view` in the tree and give it
a `height`, or a `grow` in a parent that has a height. A view that nothing holds lower is
as high as its child, and has nothing to scroll. The child is as wide as the view unless
you give it a `width`; then the view scrolls sideways too.

- **What moves it.** The wheel, a finger, the thumb of the scrollbar, the arrow keys, Page Up,
  Page Down, Home and End.
- **A flick glides on**, as on the web, until friction or an end stops it, and then the
  program sleeps again. A second flick the same way adds its speed to the first. A finger
  that lands on the view stops it and clicks nothing, unless it then drags a node with
  `onPointerMove`. The wheel, a key, a press or a write of
  another value to `x` or `y` stops it too.
- **From code**, write `scroll.x` and `scroll.y`, or call `scroll.by(dx, dy)`, which answers
  whether anything moved. `scroll.show(left, top, width, height)` scrolls no further than it
  takes to show a part of the child.
- **A value outside the child is put right by the next frame**: past the end is the end, and
  NaN is the start. Until that frame the signal holds what you wrote, and a view that has no
  height or width yet keeps it until it has one.
- **Scrolling lays out nothing.** It moves what the last layout placed, and paints the view.
- **The scrollbar has the theme's `border` colour.** It shows only while there is more than
  fits. A press beside the thumb does not scroll.

**A view in a view.** The inner one goes first. When it is at its end, or cannot move that
way, the wheel, the finger or the key goes to the outer one. A drag that the inner view took
stays with it until the finger lifts, even at its end.

**A control in a view.** A finger that drags from a button scrolls the view, and the button
does not click. When no view around the button can move that way, the finger is still on the
button, and lifting it there clicks. One that starts on a slider moves the slider. A key goes to the control with the focus
first, so Home and Page Down move a slider that has it, and scroll when a button has it.

### A long list

`virtualList` from [`nish/ui/virtual-list`](../../reference/ui/virtual-list.md) shows any
number of items with nodes only for those near the view. A row that scrolls out at one end
is given the item that comes in at the other. So a row is built once, and its
content follows `row.index`:

<!-- nish:ok -->
```ts list.ts
import { Rt, signal, Store, TextBuf } from "nish/signals";
import { makeUi, UiNode } from "nish/ui/node";
import { Row, virtualList } from "nish/ui/virtual-list";

const ROWS = new Array<Store<Row> | null>(1);

const updateRows = (_rt: Rt, n: i32): boolean => ROWS[0]?.update(n) ?? false;

const title = (row: Row, out: TextBuf): void => {
  out.str("item ");
  out.i32(row.index.get());
};

const buildRow = (row: Row): UiNode => {
  const label = row.ui.text("");
  const rows = ROWS[0];
  return rows === null ? label : label.bindText(rows.computedStr(row, title));
};

export const main = (): i32 => {
  const rt = new Rt();
  ROWS[0] = new Store<Row>(rt, rt.addStore(updateRows));
  const ui = makeUi(rt);
  const count = signal(rt, 1000000);
  const list = virtualList(ui, count, 20, buildRow);
  list.view.width(200).height(100);
  ui.dirty.frame();
  const nodes = ui.nodes.length;
  console.log(`${list.first()} to ${list.last()}`);
  list.scrollToIndex(500000);
  ui.dirty.frame();
  console.log(`${list.first()} to ${list.last()}`);
  count.set(10);
  ui.dirty.frame();
  console.log(`${list.first()} to ${list.last()}`);
  console.log(`new nodes: ${ui.nodes.length - nodes}`);
  rt.close();
  return 0;
};
```

```console
$ nish run list.ts
0 to 4
500000 to 500004
5 to 9
new nodes: 0
```

- **`buildRow` runs once for each row**, not for each item. Read `row.index` in a computed or
  an effect. It is -1 while the row shows no item, so test it before you index an array.
- **Keep nothing about an item in its row.** Whether it is ticked, or what was typed in it,
  belongs in your data: the row will show another item soon.
- **The rows are those that fit, two more, and three on each side**, up to 4,096. A
  larger view makes more, and a smaller one keeps them.
- **`count` is a signal.** A list that is scrolled past its new end goes to the end, and 0 or
  less shows nothing. `first()` and `last()` are then -1.
- **`list.scrollToIndex(i)`** puts item `i` at the top, or as near to it as the end of the list
  lets it. `list.scroll` is the view's own `Scroll`, for the rest.

**Rows of different heights.** `measuredList` takes an estimate in place of the height, and
measures each row when it comes near the view. A row lower than 1 pixel counts as 1. The
first item in view stays where it is while that happens, and a list at its end stays at its end. The thumb of the scrollbar moves a
little by itself, less when the estimate is close. It shows at most 16,777,216 items, and keeps
8 bytes for each one up to the furthest that was in view, rounded up to a power of two: 8 MB
for a million items scrolled to the end.

**The focus stays in the list.** When the row that has it scrolls so far that it is given
another item, the focus goes to `list.view`, where the keys go on scrolling. A press on such
a row ends without a click. Tab goes from item to item in their order, and scrolls to each.

## What to know

- **A child cannot be taken out again** or moved. Bind a row to a signal and
  point it at another item instead, as [`virtualList`](#a-long-list) does.
- **One `Ui` for each `Rt`.** A second `makeUi` on the same graph answers the
  same one.
- **One thread, and the ordinary heap.** The compiler refuses `nish/ui/node` in a
  program that also imports `nish/threads` or `nish:region` (NL2768).

## A tree in a window

[`nish/ui/app`](../../reference/ui/app.md) runs a tree on the frame loop of
[`nish/gfx`](gpu.md). A `UiApp` asks the loop for a frame when something changes,
and its `draw` does what the frame needs. This program is a bar that the space
key makes longer:

<!-- nish:ok -->
```ts window.ts
import { App, runApp } from "nish/gfx";
import { GFX_RUN_WAIT_EVENTS } from "nish/gfx/clock";
import { Camera2D, SpriteBatch } from "nish/gfx/sprite";
import { Rt, Signal, signal } from "nish/signals";
import { ACTION_PRESS, EVENT_KEY, KEY_SPACE, TermEvent } from "nish/term";
import { UiApp } from "nish/ui/app";
import { makeUi, Ui, UiNode } from "nish/ui/node";

class Panel {
  app: UiApp;
  bar: UiNode;
  wide: Signal<i32>;
  batch: SpriteBatch;

  constructor(app: UiApp, bar: UiNode, wide: Signal<i32>) {
    this.app = app;
    this.bar = bar;
    this.wide = wide;
    this.batch = new SpriteBatch(new Camera2D(160.0, 90.0));
  }
}

const PANEL = new Array<Panel | null>(1);

const onEvent = (event: TermEvent): void => {
  const panel = PANEL[0];
  if (panel !== null && event.type === EVENT_KEY && event.key === KEY_SPACE && event.action === ACTION_PRESS) {
    panel.wide.set(panel.wide.peek() === 40 ? 80 : 40);
  }
};

const paint = (_ui: Ui): void => {
  const panel = PANEL[0];
  if (panel !== null) {
    const batch = panel.batch;
    batch.count = 0;
    batch.clear(0.1, 0.1, 0.1);
    batch.rect(10.0, 10.0, toF64(panel.bar.widthPx), 20.0, 0.2, 0.8, 0.4, 1.0);
    batch.end();
  }
};

export const draw = (_alpha: f64): void => {
  const panel = PANEL[0];
  if (panel !== null) {
    panel.app.draw();
  }
};

export const start = (): i32 => {
  const rt = new Rt();
  const app = new UiApp(makeUi(rt));
  const wide = signal(rt, 40);
  const bar = app.ui.row().bindWidth(wide.ref);
  app.painter = paint;
  app.onEvent = onEvent;
  PANEL[0] = new Panel(app, bar, wide);
  const run = new App(draw);
  run.mode = GFX_RUN_WAIT_EVENTS;
  return runApp(run);
};

export const main = (): i32 => start();
```

```sh
NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish window.ts --link window
./window
```

[Drawing with the GPU](gpu.md) says how to get the libraries it links and how to
run a program in a web page, where the page calls the exported `start` and `draw`.

- **`GFX_RUN_WAIT_EVENTS` lets the program sleep.** The loop then draws only when
  a frame is asked for or an event arrives.
- **`onEvent` is given each key, mouse and focus event**, before the frame is laid
  out. So what the event changes is on the screen in that same frame. The nodes get
  the event after it, so use it for what belongs to no node, such as a shortcut.
  `event.x` and `event.y` count in the window's pixels, not in the camera's units, and `UiApp.width`
  and `UiApp.height` are the window's size in the same pixels. Read them in
  `onEvent`: they are set just before it is called, so in `painter` they can be 0
  or the size at an earlier event.
- **`onEvent` is not given touches or gamepads.** The nodes get the
  [first finger](#what-a-node-is-told), and nothing of a gamepad. A turn of the mouse wheel is
  given as a press of a `MOUSE_WHEEL_*` button. How far it turned goes to
  [a node's `onWheel`](#what-a-node-is-told).
- **`painter` draws every node, each frame.** [`x`, `y`, `w` and `h`](#where-each-box-goes)
  say where each one is.
  `ui.dirty.laidOut` and `ui.dirty.painted` are the nodes that changed, so keep
  what you read from the others and read only those again.
- **Leave `painter` unset and the tree is drawn for you**, as
  [`Paint` draws it](#drawing-a-tree), over white. Give the bar a height and a
  `background` and this program needs no `paint` of its own.
  `app.paint.backdrop` is the colour behind the tree. A viewport with no
  area draws nothing: that frame is left empty.
- **A very large window is drawn smaller and stretched to fit when the
  [CPU draws it](#which-renderer-draws-it).** This
  starts above 7,864,320 pixels: a window of 3840 x 2160 is drawn at 3739 x 2103.
  The layout, and the numbers in `event.x` and `event.y`, stay those of the
  window. A window with a side of more than 16,384 pixels that is within that
  number is not made smaller, and shows nothing.
- **Keep one `Camera2D` and one `SpriteBatch`**, and set the batch's `count` to 0
  to start a frame. A new camera for each frame keeps its memory until the
  program ends.

One frame does its work in this order: the events, the layout, the drawing. A
change `painter` makes comes too late for its own frame, so it asks for the
next one.

### Over a game

A game keeps the loop's own mode, which draws all the time. It draws itself first
and calls `UiApp.draw` last, and the tree lands on top, in the same frame. It
needs a `painter` for that: the picture `UiApp` draws by itself has no see-through
parts, and it is under the frame's sprites. Leave
`onEvent` unset in a game that reads its own input, and give its nodes no handler,
`states` or `tabIndex`: an event is read once, so the two would each see some of them.

The repository has both kinds, for a window and for a page:
[a settings panel](https://github.com/amritk/nish/blob/main/examples/ui/controls.ts)
of every control and
[a todo list](https://github.com/amritk/nish/blob/main/examples/ui/todos.ts) that
sleep, and [a health bar over a game](https://github.com/amritk/nish/blob/main/examples/ui/hud.ts).

### Which renderer draws it

With `painter` unset, a `UiApp` has two renderers and picks one for each frame. You
set nothing.

[`nish/ui/paint-gpu`](../../reference/ui/paint-gpu.md) makes one list of quads, and
the GPU draws it in the window. It is asked first.
[`nish/ui/paint-cpu`](../../reference/ui/paint-cpu.md) draws into memory, and the
window shows that picture. It draws the frames the other cannot. The usual reasons:

- when no `App` runs the tree, as in a test or a terminal;
- while the `App` has a `scene` or a `post` hook, `dynamicResolution` or a
  render divisor over 1;
- in a native window with `windowSamples` over 1 or with `windowDepth`;
- on a page, when the program makes its first `App` in a hook that `runApp` calls each
  frame, and not before;
- when `app.ui.viewport` is not the size of the window;
- when a frame has more than 16,384 quads, 1,023 clips or 256 draw calls. A rounded
  clip counts, and so does one between two pixels;
- while a large picture is still on its way to the GPU, a megabyte a frame.

Both use the same formulas. A test holds their pictures to 2 levels of 255 apart in
each colour, in all but one pixel in 200.

**How often it draws** is for the `App`, whichever renderer it is. Each frame waits for
the display, so 240 Hz is 240 frames a second at most. Set `run.vsync = false`, before
`runApp`, to draw without waiting. A native window then uses Mailbox where the display
offers it, which shows the newest whole frame.
[Frame rate and resolution](gfx-games.md#frame-rate-and-resolution) has the other modes,
and how to read the one it got. A page keeps the browser's rate.

### Without a window

A `UiApp` needs no window, so a test can draw its frames. `gfxTakeRedraw` answers
whether a frame was asked for, and forgets it:

<!-- nish:ok -->
```ts frames.ts
import { gfxTakeRedraw } from "nish/gfx/clock";
import { Rt, signal } from "nish/signals";
import { UiApp } from "nish/ui/app";
import { makeUi, Ui } from "nish/ui/node";

const paint = (ui: Ui): void => {
  console.log(`laid out ${ui.dirty.laidOut.length}, painted ${ui.dirty.painted.length}`);
};

export const main = (): i32 => {
  const rt = new Rt();
  const app = new UiApp(makeUi(rt));
  const gap = signal(rt, 8);
  app.ui.row().bindGap(gap.ref);
  const label = app.ui.row();
  app.painter = paint;
  console.log(gfxTakeRedraw());  // true: the new nodes are owed a frame
  app.draw();
  console.log(gfxTakeRedraw());  // false: nothing changed, so the loop sleeps
  gap.set(12);
  label.opacity(0.5);
  console.log(gfxTakeRedraw());  // true
  console.log(gfxTakeRedraw());  // false: two changes ask for one frame
  app.draw();
  rt.close();
  return 0;
};
```

```console
$ nish run frames.ts
true
laid out 2, painted 0
false
true
false
laid out 1, painted 1
```

`draw` answers `false`, and does nothing, when the painter or `onEvent` calls it:
that frame is being drawn already.
