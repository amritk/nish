# Native UI

`nish/ui/node` is a tree of rows, columns and texts that you build once and then
keep. Give a property a value and it stays; **bind** it to a signal and it
follows. `nish/ui/dirty` records what each change touched, so that the next
frame redoes only that.

It has no window yet, and neither computes a position nor draws. What works today
is the tree, its bindings and the marks, which is also what a test of a screen
needs.

Those two modules have no window of their own. A third, `nish/ui/app`, gives the
tree [a window](#a-tree-in-a-window), where your program draws the nodes itself.

| You need | Reach for |
| --- | --- |
| a tree | [`makeUi`](#a-tree-that-follows-its-state), then `row`, `column`, `text` and `child` |
| a property that never changes | [its value setter](#a-tree-that-follows-its-state): `gap(8)` |
| a property that follows a signal | [its bind setter](#a-tree-that-follows-its-state): `bindGap(gap.ref)` |
| what a click does | [`onClick`](#a-tree-that-follows-its-state) |
| to know when to draw, and what | [`ui.dirty`](#what-a-change-touches) |
| to end the bindings of a part of the screen | [a `Scope`](#ending-a-binding) |
| a window that sleeps until something changes | [`UiApp`](#a-tree-in-a-window) from `nish/ui/app` |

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
  out. So what the event changes is on the screen in that same frame. Nothing
  finds the node under the mouse yet: compare `event.x` and `event.y` yourself.
  They count in the window's pixels, not in the camera's units, and `UiApp.width`
  and `UiApp.height` are the window's size in the same pixels. Read them in
  `onEvent`: they are set just before it is called, so in `painter` they can be 0
  or the size at an earlier event.
- **`onEvent` is not given touches or gamepads.** A turn of the mouse wheel is
  given as a press of a `MOUSE_WHEEL_*` button. How far it turned, `wheelX` and
  `wheelY`, is not given.
- **`painter` draws every node, each frame.** Nothing works out positions or draws
  text yet, so the program does. `ui.dirty.laidOut` and `ui.dirty.painted` are the
  nodes that changed, so keep what you read from the others and read only those
  again.
- **Keep one `Camera2D` and one `SpriteBatch`**, and set the batch's `count` to 0
  to start a frame. A new camera for each frame keeps its memory until the
  program ends.

One frame does its work in this order: the events, the layout, the painter. A
change the painter makes comes too late for its own frame, so it asks for the
next one.

### Over a game

A game keeps the loop's own mode, which draws all the time. It draws itself first
and calls `UiApp.draw` last, and the tree lands on top, in the same frame. Leave
`onEvent` unset in a game that reads its own input: an event is read once, so the
two would each see some of them.

The repository has both kinds, for a window and for a page:
[a todo list](https://github.com/amritk/nish/blob/main/examples/ui/todos.ts) that
sleeps and [a health bar over a game](https://github.com/amritk/nish/blob/main/examples/ui/hud.ts).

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
