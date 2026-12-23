# Native UI

`nish/ui/node` is a tree of rows, columns and texts that you build once and then
keep. Give a property a value and it stays; **bind** it to a signal and it
follows. `nish/ui/dirty` records what each change touched, so that the next
frame redoes only that.

It has no window yet, and neither computes a position nor draws. What works today
is the tree, its bindings and the marks, which is also what a test of a screen
needs.

| You need | Reach for |
| --- | --- |
| a tree | [`makeUi`](#a-tree-that-follows-its-state), then `row`, `column`, `text` and `child` |
| a property that never changes | [its value setter](#a-tree-that-follows-its-state): `gap(8)` |
| a property that follows a signal | [its bind setter](#a-tree-that-follows-its-state): `bindGap(gap.ref)` |
| what a click does | [`onClick`](#a-tree-that-follows-its-state) |
| to know when to draw, and what | [`ui.dirty`](#what-a-change-touches) |
| to end the bindings of a part of the screen | [a `Scope`](#ending-a-binding) |

Every declaration is in the library reference, under
[`nish/ui/node`](../../reference/ui/node.md) and
[`nish/ui/dirty`](../../reference/ui/dirty.md). The state comes from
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
- Every property has the pair: `gap`, `padding`, `width`, `height`, `flex`,
  `fontSize`, `color`, `background`, `opacity`, `checked`, `pressed` and `text`,
  each with a `bind` twin.
- A bind setter takes a `Ref`: the `ref` of a signal or a `Text`, or what a
  store's `computedI32` and its siblings answer. `bindOpacity` takes a
  `Ref<f64>`, `bindChecked` and `bindPressed` a `Ref<boolean>`, `bindText` a
  `Ref<TextBuf>`, and the rest a `Ref<i32>`.
- A value setter adds nothing to the signal graph. A bind setter adds one effect.
- The second frame laid out the text and the column around it. The button was
  left alone.

## What a change touches

A setter compares first, and so does a binding, because it calls the same
setter: a value that is the same marks nothing. `bindText` is the exception. It
does not compare, and marks the node each time it runs. A change marks by what
it can move:

| You change | The next frame redoes |
| --- | --- |
| gap, padding, text, font size, the children | the layout of the node and what holds it, up to the nearest fixed box |
| width, height, flex | the same, and always the parent |
| colour, background, opacity, checked, pressed | the node's paint, and no layout |

A **fixed box** has a width and a height and no flex. Nothing inside it can move
what is around it, so give one to anything that changes often.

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
| a bind setter ran inside a computed | `UiError.NoBinding` |
| the child has a parent already, holds this node, or is from another `Ui` | `UiError.BadChild` |

A number outside its range is brought into it: a negative gap, padding, flex or
font size is 0, and an opacity stays between 0 and 1. A negative width or height
means as large as the content, which is also what a node starts with.

## What to know

- **A child cannot be taken out again** or moved. Bind a row to a signal and
  point it at another item instead.
- **One `Ui` for each `Rt`.** A second `makeUi` on the same graph answers the
  same one.
