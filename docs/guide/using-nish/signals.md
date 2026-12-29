# Signals

`nish/signals` keeps values in step with each other. You write to a **signal**,
and everything computed from it is brought up to date: a **computed** when it is
next read, an **effect** right away. Only what depends on the signal runs, and
setting a signal to the value it has runs nothing.

| You need | Reach for |
| --- | --- |
| a value the program writes | [`signal`](#a-signal-a-computed-and-an-effect) |
| a value worked out from others | [`computedI32`, `computedF64`, `computedBool`, `computedStr`](#a-signal-a-computed-and-an-effect) |
| something that happens when a value changes | [`effect`](#a-signal-a-computed-and-an-effect) |
| a list whose items come and go | [`ListSignal`](#a-list-that-changes) |
| what a key press or a click does | [`handler`](#a-list-of-rows) |
| several writes seen as one | [`begin` and `end`](#several-writes-as-one) |
| to free a row or a screen at once | [`Scope`](#freeing-what-you-made) |
| text edited in place | [`Text`](#text) |

Every declaration is in the [library reference](../../reference/signals.md).

## A signal, a computed and an effect

Nish has no closure that captures, so a derivation is a **top-level function
and its context**: an object that holds the signals the function reads. You
pass both to a `Store`, one store for each context class:

<!-- nish:ok -->
```ts counter.ts
import { Ref, Rt, signal, Signal, Store } from "nish/signals";

class Counter {
  count: Signal<i32>;
  store: Store<Counter>;
  isBig: Ref<boolean> | null = null;

  constructor(rt: Rt) {
    this.count = signal(rt, 0);
    this.store = new Store<Counter>(rt, rt.addStore(updateCounter));
  }
}

// How the runtime finds the store again. A module constant cannot be reassigned,
// so the program's one Counter lives in an array of one.
const COUNTER = new Array<Counter | null>(1);

const updateCounter = (_rt: Rt, node: i32): boolean => {
  const c = COUNTER[0];
  return c !== null && c.store.update(node);
};

const isBig = (c: Counter): boolean => c.count.get() > 9;

const show = (c: Counter): void => {
  const big = c.isBig;
  if (big !== null) {
    console.log(big.get() ? "big" : "small");
  }
};

export const main = (): i32 => {
  const rt = new Rt();
  const c = new Counter(rt);
  COUNTER[0] = c;
  c.isBig = c.store.computedBool(c, isBig);
  c.store.effect(c, show);
  c.count.set(5);
  c.count.set(12);
  c.count.set(20);
  rt.close();
  return 0;
};
```

```console
$ nish run counter.ts
small
big
```

- `new Rt()` is the graph everything belongs to. `rt.close()` frees all of it.
- `rt.addStore(update)` registers a store's **update function**, which is the
  same three lines for every store. Put the store where that function finds it
  before you read a computed or make an effect. One read or made too early finds
  no store: it keeps a zero, `false` or an empty text, and never runs.
- `get()` inside a computed or an effect records that it depends on the value.
  Which values those are is worked out again on every run, so a branch not taken
  is not a dependency. `peek()` reads without recording.
- `effect` runs its function once when it is made, and again after each change
  to something it read. Here `count` changed three times, but `isBig` only
  once, so `show` printed twice.
- A signal keeps any type you give it. Two values are equal when `===` says so,
  so a signal of an object notices a new object, not a field written inside the
  same one. For an `f64`, `NaN` counts as a change each time.

## A list of rows

Give each row an object of its own, and pass that object as the context. The
functions are written once, for one row. A `computedStr` does not return its
text: it writes it into the `TextBuf` it is given, which is reused, so a label
that changes a million times does not leave a million strings behind.

<!-- nish:ok -->
```ts todo.ts
import { Handler, Ref, Rt, signal, Signal, Store, TextBuf } from "nish/signals";

class Todo {
  title: Signal<string>;
  done: Signal<boolean>;

  constructor(rt: Rt, title: string) {
    this.title = signal(rt, title);
    this.done = signal(rt, false);
  }
}

class Row {
  label: Ref<TextBuf>;
  onEnter: Handler;

  constructor(label: Ref<TextBuf>, onEnter: Handler) {
    this.label = label;
    this.onEnter = onEnter;
  }
}

class App {
  todos: Store<Todo>;
  rows: Store<Row>;

  constructor(rt: Rt) {
    this.todos = new Store<Todo>(rt, rt.addStore(updateTodo));
    this.rows = new Store<Row>(rt, rt.addStore(updateRow));
  }
}

const APP = new Array<App | null>(1);

const updateTodo = (_rt: Rt, node: i32): boolean => {
  const app = APP[0];
  return app !== null && app.todos.update(node);
};

const updateRow = (_rt: Rt, node: i32): boolean => {
  const app = APP[0];
  return app !== null && app.rows.update(node);
};

const rowLabel = (t: Todo, out: TextBuf): void => {
  out.str(t.done.get() ? "[x] " : "[ ] ");
  out.str(t.title.get());
};

const toggle = (t: Todo): void => {
  t.done.set(!t.done.peek());
};

const draw = (row: Row): void => {
  console.log(row.label.get().toStr());
};

const addRow = (app: App, t: Todo): Row => {
  const row = new Row(app.todos.computedStr(t, rowLabel), app.todos.handler(t, toggle));
  app.rows.effect(row, draw);
  return row;
};

export const main = (): i32 => {
  const rt = new Rt();
  const app = new App(rt);
  APP[0] = app;
  const milk = addRow(app, new Todo(rt, "Buy milk"));
  addRow(app, new Todo(rt, "Water the plants"));
  milk.onEnter.fire();
  rt.close();
  return 0;
};
```

```console
$ nish run todo.ts
[ ] Buy milk
[ ] Water the plants
[x] Buy milk
```

Only the row that changed is drawn again. `fire()` runs a handler as one
[batch](#several-writes-as-one), and what a handler reads makes it depend on
nothing.

`TextBuf` has a writer for each kind of value: `str`, `i32`, `f64`, `text` for
another buffer, and `put` for one byte. `toStr()` copies the text out as a
string. Copy it before the computed is next brought up to date if you want to
keep it, because the buffer is written over.

To point a computed at another object, such as a row that now shows another
item, call the store's `setCtxStr` (or `setCtxI32`, `setCtxF64`, `setCtxBool`)
with the computed and its new context.

## A list that changes

`ListSignal` is an array that readers follow. It also gives every item a
**stamp**, a number that says which items are new to a reader, with no need to
compare them:

<!-- nish:ok -->
```ts inbox.ts
import { ListSignal, Rt, Store } from "nish/signals";

class Mail {
  subject: string;
  read: boolean;

  constructor(subject: string, read: boolean) {
    this.subject = subject;
    this.read = read;
  }
}

class Inbox {
  mails: ListSignal<Mail>;
  store: Store<Inbox>;
  seen: i32 = 0;
  epoch: i32 = 0;

  constructor(rt: Rt) {
    this.mails = new ListSignal<Mail>(rt);
    this.store = new Store<Inbox>(rt, rt.addStore(updateInbox));
  }
}

const INBOX = new Array<Inbox | null>(1);

const updateInbox = (_rt: Rt, node: i32): boolean => {
  const inbox = INBOX[0];
  return inbox !== null && inbox.store.update(node);
};

const isUnread = (_inbox: Inbox, mail: Mail): boolean => !mail.read;

const count = (inbox: Inbox): void => {
  console.log(`${inbox.mails.count.get()} in the list`);
};

const showNew = (inbox: Inbox): void => {
  const mails = inbox.mails;
  if (mails.epoch() !== inbox.epoch) {
    inbox.epoch = mails.epoch();
    inbox.seen = 0;
  }
  for (let i: i32 = 0; i < mails.length(); i++) {
    const mail = mails.at(i);
    if (mail !== null && mails.stamp(i) > inbox.seen) {
      console.log(`  ${i}: ${mail.subject}${mail.read ? " (read)" : ""}`);
    }
  }
  inbox.seen = mails.version.get();
};

export const main = (): i32 => {
  const rt = new Rt();
  const inbox = new Inbox(rt);
  INBOX[0] = inbox;
  inbox.store.effect(inbox, count);
  inbox.store.effect(inbox, showNew);
  inbox.mails.push(new Mail("Lunch?", false));
  inbox.mails.push(new Mail("Invoice", false));
  inbox.mails.set(0, new Mail("Lunch?", true));
  inbox.mails.insert(0, new Mail("Hello", false));
  console.log(`dropped ${inbox.mails.retain(inbox, isUnread)}`);
  rt.close();
  return 0;
};
```

```console
$ nish run inbox.ts
0 in the list
1 in the list
  0: Lunch?
2 in the list
  1: Invoice
  0: Lunch? (read)
3 in the list
  0: Hello
2 in the list
dropped 1
```

- `push`, `set`, `insert`, `remove`, `retain` and `clear` write the list.
  `length()`, `at(i)`, `stamp(i)` and `epoch()` read it, and a computed or an
  effect that calls one runs again after any change. `count` changes only when
  the length does: `set` above printed no new count.
- A write gives the item it writes a new stamp, and a stamp moves with its item.
  So `insert` printed one mail, although the other two moved.
- A change raises `version`, and no stamp is above it. After about two thousand
  million changes both start again from a low number and `epoch()` moves: forget
  the stamps you kept, as `showNew` does.
- The list does not see a field written inside an item. Call `set` with the same
  object to say that it changed.
- `insert` and `remove` move every item after the index. To take out many, call
  `retain` with a function that says which to keep: it goes over the list once.
  That function can read the list and cannot write it.
- An index out of range is no error: `at` answers `null`, `stamp` answers 0, and
  a write answers `false`.
- `dispose()` frees the list's place in the graph. The list keeps its items and
  takes no more writes.
- A computed cannot write a list either. A refused `set`, `insert` or `remove`
  answers `false` and a refused `retain` answers 0, but `push` and `clear` answer
  nothing, so they give no sign.

An item has to be of a type that can be `null`, such as a class or a string,
because `at` answers `T | null`. Keep numbers in a class:

<!-- nish:ok -->
```ts
import { ListSignal, Rt } from "nish/signals";

class Score {
  value: i32;

  constructor(value: i32) {
    this.value = value;
  }
}

export const main = (): i32 => {
  const rt = new Rt();
  const scores = new ListSignal<Score>(rt);
  scores.push(new Score(40));
  const first = scores.at(0);
  console.log(first === null ? 0 : first.value);  // 40
  rt.close();
  return 0;
};
```

## Several writes as one

Between `rt.begin()` and `rt.end()` a write runs no effect. The last `end` runs
each effect that became due, once, however many of its values changed:

<!-- nish:ok -->
```ts size.ts
import { Rt, signal, Signal, Store } from "nish/signals";

class Size {
  width: Signal<i32>;
  height: Signal<i32>;
  store: Store<Size>;

  constructor(rt: Rt) {
    this.width = signal(rt, 80);
    this.height = signal(rt, 24);
    this.store = new Store<Size>(rt, rt.addStore(updateSize));
  }
}

const SIZE = new Array<Size | null>(1);

const updateSize = (_rt: Rt, node: i32): boolean => {
  const s = SIZE[0];
  return s !== null && s.store.update(node);
};

const show = (s: Size): void => {
  console.log(`${s.width.get()}x${s.height.get()}`);
};

export const main = (): i32 => {
  const rt = new Rt();
  const s = new Size(rt);
  SIZE[0] = s;
  s.store.effect(s, show);
  rt.begin();
  s.width.set(120);
  s.height.set(40);
  rt.end();
  rt.close();
  return 0;
};
```

```console
$ nish run size.ts
80x24
120x40
```

A computed read inside the batch already sees the new values. Batches nest, and
every `begin` needs its `end`: a batch left open holds back every effect.

An effect may write signals. The effects its write makes due run at the write,
before the effect goes on, unless a batch is open. An effect does not run again
for its own write.

## Freeing what you made

Everything made while a scope is entered belongs to it, and one `dispose` frees
all of it, newest first:

<!-- nish:ok -->
```ts
import { Rt, Scope, signal } from "nish/signals";

export const main = (): i32 => {
  const rt = new Rt();
  const row = new Scope(rt);
  row.enter();
  const title = signal(rt, "Buy milk");
  row.leave();
  row.dispose();
  console.log(title.set("Buy bread"));  // false: it went with the row
  rt.close();
  return 0;
};
```

A freed place in the graph is used again by the next thing of its kind, so a list
whose rows come and go does not grow the graph. The handles themselves, and the
contexts you make, are ordinary objects, which stay until the arena they were
made in is freed: about 40 MB for a million rounds of a scope, a computed and an
effect. A scope made inside another belongs to it, and what
an effect makes, with no scope entered there, is freed when the effect runs
again. A handler owns nothing: what it makes belongs to the scope or the effect
that is current when it fires. For one your program fires from outside both, that
is nothing at all, so enter a scope in it, or what it makes lives until its own
`dispose()` or `rt.close()`. Every handle has a `dispose()`.

## Text

`Text` is a signal of text that is edited in place, for an input field:

<!-- nish:ok -->
```ts
import { Rt, Text } from "nish/signals";

export const main = (): i32 => {
  const rt = new Rt();
  const name = new Text(rt, "Ada Lovelace");
  name.splice(4, 12, "Byron");
  console.log(name.get().toStr());  // Ada Byron
  console.log(name.splice(4, 99, ""));  // false: past the end
  rt.close();
  return 0;
};
```

`splice(from, to, s)` replaces the bytes from `from` up to `to`. It answers
`false`, and changes nothing, when the range is not inside the text or cuts a
UTF-8 character in two.

## When something is wrong

Nothing here stops the program. A call that cannot be done answers `false`, or
an `Err` from `read()`, and changes nothing:

| What happened | The answer |
| --- | --- |
| `set`, `splice`, `fire` or `dispose` on something already disposed | `false` |
| `get` or `peek` on something disposed | its last value, and no dependency. A `computedStr` reads as empty once its place is used again |
| `read` on something disposed | `Err` holding `Stale.Disposed` |
| `set`, `dispose`, `fire` or `rt.close()` inside a computed | `false`: a computed only reads |
| a signal, computed or effect made inside a computed, or after `rt.close()` | a handle that is disposed from the start |
| `leave` on a scope that is not the one entered last | `false` |
| a second store with a number another store has | everything it makes is disposed from the start |

`set` answers `true` for a value equal to the last one. It was accepted; there
was only nothing to do.

A handle kept after its place was given to something else is still refused: it
never reaches the new one.

## What to know

- **A computed that reads itself** gets the last value it had rather than
  looping. Do not let computeds read each other in a circle: a later read of one
  of them may never return, and nor may a write to a signal the circle reads
  while an effect follows it.
- **A batch does not look back.** A signal set to something else and then set
  back inside one batch still runs its effects, once. An effect made inside a
  batch runs at once, as it does anywhere else.
- **One `Rt` for things that depend on each other.** Each `Rt` knows only what
  it is running itself. If an effect of one reads or writes the signals of
  another, the first does not run again when those change. If the other was
  itself in the middle of an effect, the read counts as that effect's. And a
  computed is refused a write only to its own `Rt`: a write to another is done.
- **A long chain needs stack.** Computeds that read each other are worked out
  one inside the other the first time, and again the first time after the last
  thing that read the chain is disposed. A chain of 10,000 is tested, and needs a
  native stack of 2 MiB, or 4 under `nish run`; Linux gives a program 8 MiB
  unless you change it. A later write, or the read after it, may work the chain
  out one inside the other again, whichever signal is written, so allow for the
  stack of a first read every time.
- **One thread.** A graph and its handles belong to the thread that made them.
- **The licence travels with your program.** The graph is ported from
  [alien-signals](https://github.com/stackblitz/alien-signals), under the MIT
  License. A program that uses this module and is given to others carries
  [its notice](https://github.com/amritk/nish/blob/main/std/LICENSE-alien-signals).
