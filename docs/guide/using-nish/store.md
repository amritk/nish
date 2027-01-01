# The Nish store: sharing state with a page

The Nish store lets a web page render from the state a Nish module keeps.
A Nish module in a page keeps its state in its own memory. The page can call
the module to read that state, but nothing tells it when a call has changed
it. The `store` option of [`nish/vite`](interop.md#building-with-vite) does: it makes
the module a store that a page subscribes to, and React, Vue, Solid and Svelte
each render from it.

Your Nish code does not change. The state lives in
[module storage](../../reference/language/declarations.md#module-storage), a
`const` array at the top of the file, and the exported functions read and
write it.

## Make an entry a store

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

## Say which exports only read: `readOnly`

`readOnly` lists the exports that change nothing. Every other export counts as
a write, and each call to one tells the subscribers, whether or not it changed
anything. The list is required, and may be empty.

**The plugin believes the list.** It does not check that a listed export only
reads. If you list one that writes, its calls change the state and tell
nobody, and the page goes stale with no error.

**Read the store in a render only through `useNish`, `createNish` or Svelte's
`derived`**, as the sections below do. An export missing from `readOnly` counts
as a write, and a render that calls one directly can fail with an error from
the framework, or render without end.

## React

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

## Vue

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

## Solid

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

## Svelte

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

## TypeScript

TypeScript reads `counter.ts` itself, which has no default export. In a
TypeScript file, import the exports and give them the store's type:

```ts
import * as exports from "./counter.ts";
import type { NishStore } from "nish/vite";

const counter = exports as NishStore<typeof exports>;
```

Pass `counter` to `useNish` or `createNish` as above.

## Rules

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

## What the errors mean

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
