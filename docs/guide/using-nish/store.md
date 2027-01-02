# The Nish store: sharing state with a page

The Nish store lets a web page render from state that Nish code keeps. You
write a class whose public members are [signals](signals.md), and the page
makes a store from it with `createStore`. A component that reads one signal
renders again when that signal changes, and not when another one does.

Build the page with [`nish/vite`](interop.md#building-with-vite). React, Vue
and Solid have a hook each, and Svelte needs none.

A module that keeps its state in module storage instead of a class can use
[the plugin's `store` option](#a-whole-module-as-a-store-the-store-option).

## Write the store as a class

This class keeps a to-do list, and counts the items that are not done:

<!-- nish:ok --target wasm32 --emit-dts build/todos.d.ts -->
```ts src/todos.ts
import { ListSignal, Ref, Rt, Store } from "nish/signals";

class Todo {
  readonly id: i32;
  readonly text: string;
  readonly done: boolean;

  constructor(id: i32, text: string, done: boolean) {
    this.id = id;
    this.text = text;
    this.done = done;
  }
}

const countLeft = (list: ListSignal<Todo>): i32 => {
  let n: i32 = 0;
  for (let i: i32 = 0; i < list.length() && i < 1000000; i++) {
    const t = list.at(i);
    if (t !== null && !t.done && n < 1000000) n++;
  }
  return n;
};

export class Todos {
  readonly items: ListSignal<Todo>;
  readonly left: Ref<i32>;
  private next: i32;

  constructor(rt: Rt, lists: Store<ListSignal<Todo>>) {
    this.items = new ListSignal<Todo>(rt);
    this.left = lists.computedI32(this.items, countLeft);
    this.next = 1;
  }

  add(text: string): void {
    const id = this.next;
    this.items.push(new Todo(id, text, false));
    if (id < 1000000) this.next = id + 1;
  }

  rename(id: i32, text: string): void {
    for (let i: i32 = 0; i < this.items.length() && i < 1000000; i++) {
      const t = this.items.at(i);
      if (t !== null && t.id === id) this.items.set(i, new Todo(t.id, text, t.done));
    }
  }
}
```

The constructor's first parameter is `Rt`, which makes this a *store class*.
`createStore` passes the constructor its arguments, so the page gives none. To
start from a value the page has, call a method after you make the store.

Every public field is a signal. Keep anything else `private`, as `next` is.
[What a store class can hold](interop.md#exporting-a-store-signals-a-page-can-watch)
lists the types that reach the page.

Name the file in `entries`, and add your framework's own plugin beside it:

```js vite.config.js
import nish from "nish/vite";

export default {
  plugins: [nish({ entries: ["src/todos.ts"] })],
};
```

A page that must run in stable Safari needs
[`NISH_WASM_MEMORIES=1`](interop.md#building-with-vite) in the environment of
both the dev server and the build.

## Make a store: `createStore`

Import the class and pass it to `createStore`. Made at the top of a module, it
is one store that every file importing it shares:

```js src/store.js
import { createStore } from "nish/store";
import { Todos } from "./todos.ts";

export const todos = createStore(Todos);
```

The store has the class's methods and one object for each signal:

```js
todos.add("Buy milk");
todos.items.value; // [{ id: 1, text: "Buy milk", done: false }]
todos.left.value; // 1

const stop = todos.left.subscribe((n) => {
  document.title = `${n} left`;
});
```

- `value` is what the signal holds now.
- `subscribe(run)` calls `run` with the value at once, and again after each
  method call that changed the signal. It returns a function that ends the
  subscription. `run` may call the store's methods.

A list's `value` is the same array until the list changes. After a change it
is a new array, in which every unchanged item is the same object as before, so
`===` tells you what changed. The arrays and their items are frozen: to sort a
list for display, copy it first with `toSorted` or `[...list]`.

## Several stores, and `dispose`

Each call to `createStore` makes a separate store:

```js
const work = createStore(Todos);
const home = createStore(Todos);
work.add("Write the report"); // home.items.value is still empty

work.dispose();
home.add("Buy milk"); // home goes on working
```

Call `dispose()` when the page is done with a store. It frees the store's
memory in the module and ends its subscriptions. After it, reading a signal,
subscribing to one or calling a method throws an `Error`. A second `dispose()`
does nothing.

A store you drop without `dispose()` may be freed when JavaScript collects it,
but the engine decides when, or whether, that happens, and a store that still
has a subscriber is never collected. Do not rely on it.

The stores of one entry share one WebAssembly module, so
[a panic](interop.md#when-the-module-panics) in any of them ends them all. Every
later use of each one throws, and so does making another, until the page is
loaded again or the server process restarts.

## React

`nish/react` works with React 18 and 19. Pass `useNish` a signal, and it
returns the value:

```jsx src/List.jsx
import { useNish } from "nish/react";
import { todos } from "./store.js";

export function List() {
  const items = useNish(todos.items);
  return (
    <ul>
      {items.map((t) => (
        <li key={t.id}>{t.text}</li>
      ))}
    </ul>
  );
}

export function Left() {
  return <p>{useNish(todos.left)} left</p>;
}
```

`todos.add("Buy milk")` renders both. `todos.rename(1, "Buy bread")` renders
`List` alone, because the number left is the same.

Do not call `createStore` in the body of a component: React runs the body on
each render, and each run would make another store.

## Vue

`nish/vue` works with Vue 3. `useNish` returns a ref that TypeScript lets you
only read: change the list with the store's methods. Call it in a component's
setup:

```vue src/List.vue
<script setup>
import { useNish } from "nish/vue";
import { todos } from "./store.js";

const items = useNish(todos.items);
</script>

<template>
  <ul>
    <li v-for="t in items" :key="t.id">{{ t.text }}</li>
  </ul>
</template>
```

## Solid

`nish/solid` works with Solid 1 and 2. `createNish` returns an accessor, like a
Solid signal's. Call it in a component:

```jsx src/Left.jsx
import { createNish } from "nish/solid";
import { todos } from "./store.js";

export function Left() {
  const left = createNish(todos.left);
  return <p>{left()} left</p>;
}
```

## Svelte

Svelte needs no binding, because each signal follows Svelte's own store
contract. Take the signal out of the store and read it with `$`:

```svelte src/List.svelte
<script>
  import { todos } from "./store.js";

  const { items } = todos;
</script>

<ul>
  {#each $items as t (t.id)}
    <li>{t.text}</li>
  {/each}
</ul>
```

## TypeScript

The types come from the class, so there is nothing to declare. `todos.items` is
a `PageSignal` of a read-only array of items, and the private members are
absent. These lines are errors:

```ts
todos.add(1); // the argument is a string
todos.next; // private in the class
todos.items.value = []; // only the store's methods change a signal
```

TypeScript reads `todos.ts` itself, so its `compilerOptions` need
`"types": ["nish"]` and `"allowImportingTsExtensions": true`. A page that also
has the DOM's types needs `"skipLibCheck": true`: both declare `crypto`, and
without the flag TypeScript reports the clash as TS2403.

An `i64` or `u64` has the type `number` there, but the page gets a `bigint` and
has to pass one to a method. Use `i32` or `f64` for a number the page works
with.

TypeScript also reads any other `nish/` module the class imports, under your
page's own flags. With a flag that `"strict"` does not turn on, such as
`noUncheckedIndexedAccess` or `erasableSyntaxOnly`, it can report errors inside
one. `nish/signals` is a declaration file, so these flags find none in it.

## On a server

Server code can import the class and make stores too, and a hook reads the
signal's current value during a server render. **A store at the top of a module
is shared by every request the server answers**, so one user's data can reach
another's page. Make a store for each request, and dispose it when the page is
rendered:

```jsx src/server.jsx
import { renderToString } from "react-dom/server";
import { createStore } from "nish/store";
import { App } from "./App.jsx";
import { Todos } from "./todos.ts";

export const renderPage = (texts) => {
  const todos = createStore(Todos);
  try {
    for (const text of texts) todos.add(text);
    return renderToString(<App todos={todos} />);
  } finally {
    todos.dispose();
  }
};
```

Here `App` takes the store as a prop instead of importing one.

## What it costs

A store class brings the signals library with it. For a page with one counter,
the built module is about 14 kB gzipped, against about 3 kB with the `store`
option below, and one call that changes the counter and tells its subscriber
takes about nine times as long, still under a microsecond. In a list of
10,000 items, only the changed item is copied. Changing one and reading the list
again takes about 0.3 ms, but one read in five takes about 4 ms, because the
store tidies its memory in it. The measurements are in
[BENCHMARKS.md](../../BENCHMARKS.md#a-store-class-in-a-page-a-list-of-10000-and-a-counter).

## When `createStore` throws

`createStore` was given something that is not a store class from an entry. Often
the file is missing from `entries`:

```log
nish/store: createStore takes a store class imported from a Nish entry that the nish/vite plugin lists in `entries`.
```

The class has a public member with the name the store needs. Rename it:

```log
nish/store: a store class has no public member called `dispose`: that is how the page frees the store.
```

A class the page cannot be given is refused earlier, when Nish compiles it.
The rules are in
[LANGUAGE.md → Store classes](../../reference/language/declarations.md#store-classes-a-class-of-signals-the-page-holds).

## A whole module as a store: the `store` option

A Nish module can also keep its state in
[module storage](../../reference/language/declarations.md#module-storage), a
`const` array at the top of the file that the exported functions read and
write. The plugin's `store` option makes such a module one store. There is no
class and no signal: the page subscribes to the whole module, and you list the
exports that only read.

### Turn the option on

This module keeps one number:

<!-- nish:ok --target wasm32 -->
```ts src/counter.ts
const COUNT = new Int32Array(1);

export const count = (): i32 => COUNT[0];

export const increment = (): void => {
  const n: i32 = COUNT[0];
  if (n >= 0 && n < 1000000) {
    COUNT[0] = n + 1;
  }
};
```

Name it in `entries`, as for any module `nish/vite`
[builds](interop.md#building-with-vite), and again under `store`:

```js vite.config.js
import nish from "nish/vite";

export default {
  plugins: [
    nish({
      entries: ["src/counter.ts"],
      store: { "src/counter.ts": { readOnly: ["count"] } },
    }),
  ],
};
```

Add your framework's own Vite plugin to `plugins` too. The module's default
export is now the store. It has the exports of `counter.ts` and two more:

- `subscribe(run)` calls `run` with the store at once, and again after each
  call to an export that writes. It returns a function that ends the
  subscription.
- `version()` returns a number that moves with each call to an export that
  writes.

A page with no framework uses them directly:

```js src/main.js
import counter from "./counter.ts";

const button = document.querySelector("button");
button.addEventListener("click", () => counter.increment());

const stop = counter.subscribe((m) => {
  button.textContent = `${m.count()}`;
});
```

Call `stop()` when the page no longer shows the count.

### Say which exports only read: `readOnly`

`readOnly` lists the exports that change nothing. Every other export counts as
a write, and each call to one tells the subscribers, whether or not it changed
anything. The list is required, and may be empty.

**The plugin believes the list.** It does not check that a listed export only
reads. If you list one that writes, its calls change the state and tell
nobody, and the page goes stale with no error.

**Read the store in a render only through `useNish`, `createNish` or Svelte's
`derived`**, as the next sections do. An export missing from `readOnly` counts
as a write, and a render that calls one directly can fail with an error from
the framework, or render without end.

### The option with React

`nish/react` works with React 18 and 19. `useNish` takes the store and a
function that reads it, and returns what the function returns:

```jsx src/Counter.jsx
import { useNish } from "nish/react";
import counter from "./counter.ts";

export function Counter() {
  const count = useNish(counter, (m) => m.count());
  return <button onClick={() => counter.increment()}>{count}</button>;
}
```

The function may use props and state, and may return a new object or array each
time. A server render reads the store as it is at that moment.

### The option with Vue

`nish/vue` works with Vue 3. `useNish` returns a ref, which its type
makes read-only: do not assign to it. Call it in a component's setup:

```vue src/Counter.vue
<script setup>
import { useNish } from "nish/vue";
import counter from "./counter.ts";

const count = useNish(counter, (m) => m.count());
</script>

<template>
  <button @click="counter.increment()">{{ count }}</button>
</template>
```

The function runs again when the store changes, not when a prop or a ref it
reads changes. Read those in a `computed` over the ref:

```js
const total = computed(() => count.value * props.price);
```

### The option with Solid

`nish/solid` works with Solid 1 and 2. `createNish` returns an accessor, like a
signal's. Call it in a component:

```jsx src/Counter.jsx
import { createNish } from "nish/solid";
import counter from "./counter.ts";

export function Counter() {
  const count = createNish(counter, (m) => m.count());
  return <button onClick={() => counter.increment()}>{count()}</button>;
}
```

The function runs again when the store changes, not when a signal it reads
changes. Read those in a `createMemo` over the accessor:

```js
const total = createMemo(() => count() * props.price);
```

Solid 1 runs an effect inside the call that changed what the effect reads, and
the store refuses a write there. An effect that writes back does it later:

```js
createEffect(() => {
  if (count() === 13) {
    queueMicrotask(() => counter.increment());
  }
});
```

### The option with Svelte

Svelte needs no binding: the store follows Svelte's own store contract, so
`derived` from `svelte/store` reads it:

```svelte src/Counter.svelte
<script>
  import { derived } from "svelte/store";
  import counter from "./counter.ts";

  const count = derived(counter, (m) => m.count());
</script>

<button onclick={() => counter.increment()}>{$count}</button>
```

Do not write `{$counter.count()}` in the markup. If `count` is missing from
`readOnly`, that is a write during a render, and Svelte 5 can stop with its own
`state_unsafe_mutation` error, which does not name the export.

### The option with TypeScript

TypeScript reads `counter.ts` itself, which has no default export. In a
TypeScript file, import the exports and give them the store's type:

```ts
import * as exports from "./counter.ts";
import type { NishStore } from "nish/vite";

const counter = exports as NishStore<typeof exports>;
```

Pass `counter` to `useNish` or `createNish` as above.

An `i64` or `u64` has the type `number` here too, and the page gets and passes a
`bigint`.

### Rules of the option

- **A subscriber only reads.** While subscribers are being told of a change, a
  call to an export that writes throws, and the write does not happen.
- **The function you give `useNish` or `createNish` only reads.** If it calls an
  export that writes, the binding throws, but the write may already have
  happened.
- **Only calls to exports are seen.** A write through a view of the module's
  memory tells nobody.
- **A write that throws still tells.** The subscribers run, and then the error
  reaches the caller. In a build a panic, or an error a host function throws,
  [ends the module](interop.md#when-the-module-panics): every later call throws, a
  subscriber's read included.
- **A subscriber that throws does not stop the others.** They all run, and then
  the call that wrote throws the subscriber's error.
- **`subscribe` and `version` are taken.** An entry that is a store cannot
  export either name.

Under `vite serve`, a store entry runs as its own TypeScript with the same
store around it, so it tells its subscribers and refuses the same calls as in
a build. One that reads a `nish/` package module, directly or through another
file, runs as the wasm build there too. The members the wasm loader adds
(`memory`, `layout` and `views()`) exist only where the wasm runs, and
`views()` counts as a write unless `readOnly` names it.

### What the option's errors mean

Vite does not start, or the build stops, when the options are wrong. The entry
has to be in both lists:

```log
nish/vite: `store` names src/counter.ts, which is not in `entries`.
```

`readOnly` is missing:

```log
nish/vite: the `store` entry src/counter.ts needs `readOnly`, an array of the exports that only read. It may be empty: every other export counts as a write.
```

The next two come when Vite loads the module, so a build stops, and `vite
serve` shows them when the page asks for it. A name in `readOnly` is misspelled
or not exported:

```log
nish/vite: `readOnly` names `total`, which src/counter.ts does not export to JavaScript. It exports memory, layout, views, count, increment.
```

The entry exports a name the store needs:

```log
nish/vite: src/counter.ts exports `version`, which the store adds to its module: rename the export.
```

The last two are thrown in the page. A subscriber called an export that
counts as a write:

```log
nish/vite: `increment` was called while the store's subscribers were being told of a change. If it only reads, name it in the entry's `readOnly`; if it writes, call it after they return.
```

The function given to `useNish` or `createNish` called one, and the call may
already have run. The first word names your binding:

```log
nish/react: `read` called an export that counts as a write. Name the exports it calls in the entry's `readOnly`.
```

Both usually mean that an export which only reads is missing from `readOnly`.

With Solid 2 in development, Solid may stop the call first with its own
`REACTIVE_WRITE_IN_OWNED_SCOPE` error. The cause and the fix are the same.
