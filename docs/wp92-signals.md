# WP92: Signals for std/ui — design note

**Status: design only.** Nothing here ships yet. Plan:
`.claude/plans/wp92-ui.plan.md` (issue
[#2417](https://github.com/amritk/nish/issues/2417)); this note is its stage S1
([#2418](https://github.com/amritk/nish/issues/2418)). S2 builds the graph from
sections 2 to 6, S3 the dirty marking from section 7, and S4, S5, S12 and S13
the widgets from section 8.

Every rule below is backed by a program in [`wp92-signals/`](wp92-signals/)
that compiles and runs on the seed, by a refusal the compiler gave, or by a
measurement. A sketch asserts what it claims, and `node tests/run.js
wp92-signals` runs them all in CI. Where a rule is only read from the code or
has no check yet, the text says so.

## 1. What this settles

| question | answer | where |
| --- | --- | --- |
| the graph | alien-signals 3.2.1's push-pull algorithm on flat `i32` columns with free lists | section 2 |
| how an app writes a derivation | a top-level function and its context, never a capturing arrow | section 3 |
| how a node reaches its function | one `Store<C>` per context type, and one bridge function per store that the app writes | section 4 |
| a stale or foreign handle | a generation per node; `false` or a `Result`, never a panic | section 5 |
| text | a derivation writes into a byte buffer its node owns; it does not return a `string` | section 6 |
| what a write marks | layout marks up to the nearest fixed box, paint marks the node | section 7 |
| the four scenarios | recycled rows, text input, theme swap, HUD | section 8 |

Six answers differ from the plan. The compiler refuses what the plan wrote (2),
it cannot be flat in memory (1), or the sketch found a simpler form (3 to 6):

1. **`computedStr` takes `Write<C>`, not `Derive<C, string>`.** The function
   writes into a buffer instead of returning a string (section 6).
2. **`Rt` closes with `rt.close()`, not `using`.** `using` on an ordinary class
   is refused, NL2393 (section 5).
3. **`read` moves from `Store` to `Ref`.** It needs only the handle, so a
   reader needs no store in reach (section 3).
4. **`handler` and `effect` take `Act<C>`, not `Derive<C, void>`.** It is the
   same function under a name that says it answers nothing (section 3).
5. **A batch is `rt.begin()` and `rt.end()`, not `batch(...)`.** The caller's
   own code sits between them, so it needs no function and no context.
6. **`virtualList` re-points a row by an `index` signal, not `setCtx(i, item)`.**
   One write moves everything the row shows (section 8).

## 2. The graph

`Rt` ([`lib/graph.ts`](wp92-signals/lib/graph.ts)) is a port of alien-signals'
`createReactiveSystem`, MIT, listed in `THIRD_PARTY_NOTICES.md` with its licence
in [`lib/LICENSE-alien-signals`](wp92-signals/lib/LICENSE-alien-signals). It is a
push of flags and a pull of values:

1. **A write pushes.** `propagate` walks the subscribers of the changed node
   and marks each `PENDING`, and queues each effect it reaches. It calls no
   user function.
2. **A read or the flush pulls.** `checkDirty` walks back from a pending node
   to the first dirty dependency and refreshes it. When the value changed,
   `shallowPropagate` marks its other subscribers `DIRTY`. A computed whose new
   value equals the old one stops there: its subscribers stay clean. This is the
   cut-off.
3. **A run records its dependencies.** `track` calls `link` from the node being
   read to the one that is running. Links kept from the last run are reused in
   order, and `purge` calls `unlink` on what the last run read and this one did
   not.

| flag | on a node that |
| --- | --- |
| `MUTABLE` | holds a value others can read: a signal or a computed |
| `WATCHING` | is an effect not in the queue; queueing clears it |
| `CHECK` | is running, and records what it reads |
| `RECURSED` | was marked by a write made inside a run |
| `DIRTY` | must run again |
| `PENDING` | may have to: something above it changed |

Upstream's `HasChildEffect` (64) has no counterpart: the owner columns below
replace it.

### Storage

A node is an `i32` index into 13 parallel columns, a link an index into 7:

| | columns |
| --- | --- |
| node | `flags`, `kind`, `gen`, `deps`, `depsTail`, `subs`, `subsTail`, `store`, `slot`, `owner`, `owned`, `ownNext`, `ownPrev` |
| link | `linkDep`, `linkSub`, `prevDep`, `nextDep`, `prevSub`, `nextSub`, and `linkRun: u32[]` |

Index 0 is the nil node and the nil link, and node 0 is also the root owner.
Freed links chain through `nextDep`, freed nodes through `ownNext`. There is
one node free list per store and kind, so freeing never has to call back into a
generic store to release the slot, and a queued node reused before the flush is
still an effect. The price is that a freed handler's slot cannot become an
effect.

The class holds no panic site. A column read goes through `at` and a write
through `put`, which guard the index against 0 and the length, because the
compiler proves an index only from a guard in the same function. The sketches
are built without `--allow-panics`, which is the check.

### The run counter

Upstream's `cycle` counter becomes `run: u32`. Each run of a computed or effect
takes a new number, and a link stamped with the current number is one this run
has already made, so reading a signal twice in a row of reads links it once. When
another node ran between the two reads, the number has moved on and the second
read may add a second link. That costs a link and changes no value.

It is compared only for equality, so wrapping is harmless unless a stamp left
by one run is met again exactly 2^32 runs later, inside a single tracking pass.
A `u32` wraps by its type and is not a panic site. An `i32` would overflow
after 2^31 runs, which is about 36 minutes at a million updates a second
(2147483648 / 1000000 / 60), and would be one.

### Where it differs from upstream

- **Ownership has its own columns.** Upstream makes an inner effect or a scope
  a dependency of the outer one and flags it `HasChildEffect`. Here `owner`,
  `owned`, `ownNext` and `ownPrev` hold a tree beside the graph, so disposing a
  scope walks what it owns and nothing else. Children are disposed newest
  first, without recursion.
- **A signal's value is stored at once.** `set` compares, stores and
  propagates. Upstream holds a pending value until it is read. The difference
  shows in one case: a write reverted inside a batch re-runs its direct
  subscribers once, and their own cut-off stops it there.
- **`NaN` always counts as changed** for an `f64`, because the compare is
  `===`. A signal kept at `NaN` marks its readers on each write. Writing `-0`
  over `0` is dropped, since `===` holds them equal.
- **An effect never follows its own writes.** What marks it during its run is
  forgotten when the run ends, and its dependencies are settled so that the next
  change still reaches it. A running owner is not queued for an inner effect's
  sake, and a queue entry whose slot a new effect took is skipped.
- **The walks share one explicit stack.** A walk started inside another begins
  above it, so an effect that writes a signal does not disturb the outer walk.

One limit stays: the first evaluation of a chain of computeds recurses on the
native stack, one level per computed, because each derivation is a user
function that reads the next. S2 states the depth it tests.

### Order

- Effects run in the order they were reached. When an outer and an inner effect
  both are due, the outer runs first and disposes the inner it made before
  (`graph.ts`: "the outer one runs first and replaces the inner").
- A `Scope` between the two breaks that rule, as it does upstream: a scope is
  not an effect, so the walk from the inner one stops at it.
- An effect does not run again for a write made while it runs, even when a
  nested effect makes the write after the outer one read the signal. The outer
  one keeps the old value until the next change (`graph.ts`: "a write an
  effect’s own child makes does not run it again"). This holds when what it wrote
  reaches it through a reader it made ("an effect that made a reader of what it
  writes does not run again", "and runs once for the next change") and when an
  inner effect ran in between ("a write of its own is forgotten when an inner
  effect runs", "and a write from outside is not", "and the next change below
  still reaches it").
- An effect freed while it waits in the queue does not run, and neither does a
  new one in its slot ("and its place in the queue does not run the new one").
- An effect may dispose the one it interrupts, as its child or because a write
  reached it. The interrupted run finishes, and what it makes from then on goes
  to its owner, so it is freed with that owner (`graph.ts`: "and what that makes
  next still goes with its owner").
- `rt.begin()` and `rt.end()` bracket a batch and nest. The flush runs at the
  last `end`. A handler is a batch of its own, so its two writes run an effect
  once.
- A handler runs untracked: firing one from inside an effect adds no
  dependency to that effect.

## 3. What an app writes

```ts
const rowLabel = (t: Todo, out: TextBuf): void => {
  out.str(t.done.get() ? '[x] ' : '[ ] ')
  out.str(t.title.get())
}

const toggle = (t: Todo): void => {
  t.done.set(!t.done.peek())
}

const todoRow = (a: App, t: Todo): UiNode =>
  a.ui
    .row()
    .gap(8)
    .padding(4)
    .child(a.ui.text('').bindChecked(t.done.ref))
    .child(a.ui.text('').bindText(a.perTodo.computedStr(t, rowLabel)))
    .child(a.ui.text('x').onClick(a.perTodo.handler(t, toggle)))
```

This is [`todo.ts`](wp92-signals/todo.ts).

**One spelling.** The owner decided on 2026-12-21 (#2418) that a derivation is
a top-level function that takes its context. No `Store` method takes a
context-free function. A capturing arrow still type-checks where `Derive<C, T>`
is wanted, because it is an ordinary function reference, but the guide, the
examples and std/ui do not use one.

### Types

```ts
type Derive<C, T> = (ctx: C) => T
type Write<C> = (ctx: C, out: TextBuf) => void
type Act<C> = (ctx: C) => void
type Updater = (rt: Rt, node: i32) => boolean
enum Stale { Disposed = 1 }
```

| type | members |
| --- | --- |
| `Rt` | `addStore(update: Updater): i32`, `begin()`, `end()`, `close(): boolean` |
| `Signal<T>`, from `signal(rt, value)` | `ref: Ref<T>`, `get(): T`, `peek(): T`, `set(v): boolean`, `dispose(): boolean` |
| `Ref<T>` | `get(): T`, `peek(): T`, `read(): Result<T, Stale>`, `live(): boolean`, `dispose(): boolean` |
| `Text`, from `new Text(rt, s)` | `ref: Ref<TextBuf>`, `get(): TextBuf`, `set(s): boolean`, `splice(from, to, s): boolean`, `dispose(): boolean` |
| `Store<C>`, from `new Store<C>(rt, id)` | `computedI32`, `computedF64`, `computedBool` (`(c, f: Derive<C, T>): Ref<T>`), `computedStr(c, f: Write<C>): Ref<TextBuf>`, `effect(c, f: Act<C>): Effect`, `handler(c, f: Act<C>): Handler`, `setCtxStr(ref, c): boolean`, `update(node): boolean` |
| `Effect` | `dispose(): boolean` |
| `Handler` | `fire(): boolean`, `dispose(): boolean` |
| `Scope`, from `new Scope(rt)` | `enter()`, `leave()`, `dispose()`, each `boolean` |

- `get` records a dependency when something is running, `peek` never does.
- `Ref<T>` is the one thing a widget takes. It is made once with its node and
  is not made again by a read: `sig.ref` on a signal, and what a computed
  returns.
- `set` answers `true` when the write was accepted, even if the value was equal
  and nothing was marked. It answers `false` when the handle is stale or a
  computed is running.
- A creator takes its context and its function directly. There is no staging
  field that a second call could overwrite.
- `setCtx` re-points a computed at another context and invalidates it. The
  sketch has the string one, `setCtxStr`; S2 adds one per kind. An equal new
  value runs no reader (`graph.ts`: "re-pointing to the same text runs no
  reader").

### Setters

The owner decided on 2026-12-21 (#2420): `.gap(8)` sets a value and
`.bindGap(r: Ref<i32>)` binds one. One name for both cannot be written; see the
refusals in section 4. `.gap(8)` makes no graph node (`bindings.ts`: "a
constant style makes no graph node"). `.onClick(h)` takes a `Handler`.

### Ownership

A node made while an effect runs belongs to that effect, and one made while a
`Scope` is entered belongs to the scope. Anything else belongs to the root and
lives until `rt.close()`.

Scopes are left in the reverse order of entering them. The sketch does not check
it: `a.enter(); b.enter(); a.leave(); b.leave()` leaves `a` current, and what is
made next goes with it. S2's `leave` answers `false` when the scope is not the
current owner.

A handler fired from the event loop owns nothing, so nodes it makes belong to
the scope current at the time, which is then the root. A handler that builds UI
must enter a scope first, or what it builds is never freed.

## 4. The bridge, and what the compiler decides

A graph node must call a derivation over a context whose type the graph does
not know. Nish has no inheritance (NL2278) and no erased type, so `Rt` cannot
hold a list of stores. It holds one `Updater` per store instead, and the app
writes that function against a root slot:

```ts
const APP = new Array<App | null>(1)

const updateTodo = (_rt: Rt, n: i32): boolean => {
  const a = APP[0]
  if (a === null) {
    return false
  }
  return a.perTodo.update(n)
}
```

`new Store<Todo>(rt, rt.addStore(updateTodo))` ties the two together. The app
writes one bridge per context type, not one per node. The bridge gets the
**node**, and the store reads the slot and the kind from `rt`, so the graph
passes no store-private number through user code. std/ui's own stores have their
bridges inside the library.

A bridge takes no context, so it finds its store through a root slot, and one
slot means one app and one `Ui` in a process. A second `Ui` would take the slot
from the first. A process with two needs a slot per instance and a way for the
bridge to choose, which this design does not have.

The root slot is an array of one because a module constant cannot be an object
(NL2026) and an array with a literal length can.

### Refused spellings

`node docs/wp92-signals/refused.mjs` compiles each of these and compares the
code. All 14 match on nish 0.74.0 and on `build/nish`.

| spelling | code | what the compiler says |
| --- | --- | --- |
| `gap(v: i32 \| Ref<i32>)` | NL1053 | Union types other than `T \| null` are forbidden in Nish (values have one fixed layout) |
| overloads over a number and a string | NL1053 | the same |
| an `f64` ref passed to `bindGap` | NL2117 | Argument 1 of `Box.bindGap`: expected Ref\<i32>, got Ref\<f64> |
| `put(t: T, f: (t: T) => string)` as a method | NL2338 | `f` cannot have a function type here: a function type may only annotate a parameter of a top-level function […] and this is a parameter of a method or a constructor |
| `s.get` where a function reference is wanted | NL2732 | `s.get` is a method: a function reference names a top-level function, and a method needs its receiver |
| `const S: Sig = new Sig()` in a module | NL2026 | Module constant `S` must be a number, boolean, string, or a `readonly` array of numbers written out as a literal, not Sig […] |
| `class Store<C> extends Table` | NL2278 | `extends` is not supported: Nish has no inheritance. […] |
| `signal<f64>(0)` | NL2303 | Type arguments are not written at a call site in Nish: `T` is inferred from the arguments, so write `signal(...)` |
| a computed over `this` before the last field is set | NL2161 | `this` cannot be used as a value in the constructor of `App` before field `ink` is assigned |
| `using rt = new Rt()` | NL2393 | `Rt` cannot declare `[Symbol.dispose]`: in this version `using` takes only `scope()` or a `Mutex`'s `lock()` […] |
| JSX | NL0001 | syntax error: expected `>`, found `IDENT` |
| a derivation that links, called in an arena block | NL2424 | […] is called inside the `using arena()` block at 40:3 and stores an allocation into memory, where this analysis stops following it […] |
| the same in a region | NL2615 | `derive` runs inside a region, and hands `n.ctx` to […], which may grow it: storage outside the region that grows inside it would move into the region and be freed with it |
| `enter(r, label)`, where `label` answers a string | NL2611 | `label` answers `string`, and the function `enter` or `enterWith` runs may answer only a number, a `boolean`, an `enum` or a `Region`: anything else would point into the region from outside it |

Three of them shape how an app is written:

- `signal(rt, 0)` is a `Signal<i32>`. An `f64` signal is `signal(rt,
  toF64(0))`.
- An app whose computed is stored in its own field cannot pass `this` as the
  context while it is being built. It passes another object: `theme.ts` uses a
  `Store<Signal<Theme>>` with `this.theme`.
- A method cannot be a derivation, so `bindText(s.ref)` binds the handle and
  not the getter.

### Plan probes on the current seed

The plan probed the compiler on nish 0.44.0 and again on 0.73.0. These are the
same questions on 0.74.0. No answer moved between 0.73.0 and 0.74.0; the four
that WP93 changed say so.

| probe | on 0.74.0 | where it is checked |
| --- | --- | --- |
| a generic type alias, `type F<C> = (c: C) => string` | runs (refused on 0.44.0) | `Derive<C, T>` in `lib/signals.ts` |
| an inline function type on a method parameter | refused, NL2338: use an alias | `refused.mjs` |
| a generic factory that stores a parameter of an inline function type | refused, NL2334: use an alias | probed by hand |
| a method that stores a `Derive<C, T>` in a field and later calls it | runs | `Store` in `lib/signals.ts` |
| an arrow that captures a `const`, stored in a field | runs (NL2731 on 0.44.0) | probed by hand |
| a capturing arrow passed as a `Derive<Todo, string>` | runs since WP93 | probed by hand |
| an arrow that captures a `let` | refused, NL2889 | probed by hand |
| an arrow that captures nothing, as a value | runs (NL2336 on 0.44.0) | probed by hand |
| a parameter of `i32 \| Sig`, or overloads over `i32 \| string` | refused, NL1053 | `refused.mjs` |
| a method as a function reference, `s.get` | refused, NL2732 | `refused.mjs` |
| a module constant that holds an object | refused, NL2026 | `refused.mjs` |
| a root slot, `const APP = new Array<App \| null>(1)` | runs, with no `--allow-panics` | `APP` in `todo.ts` |
| JSX | refused, NL0001 | `refused.mjs` |
| a `Store<C>` with a bridge, the cut-off and chained setters | runs | `graph.ts`, `todo.ts` |
| a string computed that keeps every string | runs, and grows without a bound | section 6 |

### What a call through a store costs

The plan timed dispatch with a harness that is not in this repository (0.49 ns
a direct call and 0.92 ns through a one-member set, nish 0.44.0). WP93's bench
replaces it. Re-run for this note with

```sh
npm run build
bash scripts/fetch-seed.sh 0.68.0
node bench/wp93-dispatch/run.mjs --rounds 7 --base build/seed/bin/nish
bash scripts/fetch-seed.sh --force
```

(the bench needs a base that emits a `switch` at 16 members, which 0.74.0 no
longer does). 100,000,000 calls a run, 7 interleaved rounds, Intel(R) Xeon(R)
Processor @ 2.30GHz, 4 threads; `ship` is the compiler at `67fab246`, the bench
code `79ffae0a`. Each cell is the best ns a call, then the median ms of the
run, for the mix of targets a signals graph has. The spread is the largest among
the sides of the row, as the bench prints it. The bench builds the first two rows
with `ship` only and prints no spread for them:

| callee | base 0.68.0 | ship | largest spread |
| --- | --- | --- | --- |
| direct | not built | 1.161 (138.8 ms) | not printed |
| reference, set of one | not built | 1.104 (120.2 ms) | not printed |
| reference, 8 members | 7.641 (773.4 ms) | 7.590 (797.1 ms) | 16.5% |
| reference, 16 members | 8.579 (924.7 ms) | 8.870 (915.6 ms) | 22.5% |
| reference, 32 members | 9.180 (948.5 ms) | 8.753 (900.6 ms) | 19.7% |
| reference, 64 members | 9.445 (972.9 ms) | 9.009 (922.3 ms) | 19.5% |

The A-vs-A band on this mix is 2.0%. When every call goes to the same target the same sets
cost 1.111 to 1.128 ns on `ship` (A-vs-A 0.3%; one row's rounds spread up to
83.1% on this shared machine, so only the best is quoted). So the branch
predictor matters most: on `ship` a call at 8 members goes from 1.1 to 7.6 ns
when the target changes from call to call. The size of the set matters less: 64
members cost 19% more than 8, which is past the band and inside the rounds'
spread.

### What capturing closures change

WP93 shipped arrows that capture, so `computed(() => count.get() * 2)` can now
be compiled. It changes nothing in the graph: a closure is a tag and up to four
inline slots, and dispatches the same way. WP93's own table measured the
context form at 1.778 ns and the closure form at 1.809 ns with a band of 1.1%
([S5](wp93-closures.md)). Re-run here with `node bench/wp93-dispatch/run.mjs
--signals --rounds 7`, 100,000 propagations through 1,000 derivations, same
machine and commits as above, A-vs-A 0.5%:

| form | best ns a derivation | median ms | spread | peak KiB | arena bytes a propagation |
| --- | --- | --- | --- | --- | --- |
| context | 1.348 | 139.4 | 36.6% | 1612 | 0 |
| closure | 1.340 | 141.0 | 55.0% | 1612 | 0 |
| switch, the floor | 1.103 | 118.0 | 39.7% | 1612 | 0 |

The two forms are 0.6% apart on their best and 1.1% on their medians, in
opposite directions, with rounds that spread far more than that: speed does not
choose between them. The one spelling is a choice for readers.

## 5. Misuse

The owner's rule on #2417 is that std has no `misuse` and no panic site. Each
mistake is a compile error or an answer:

| mistake | answer | checked by |
| --- | --- | --- |
| a handle of the wrong kind | does not type-check: `Ref`, `Signal`, `Text`, `Effect`, `Handler` and `Scope` are separate types | `refused.mjs`, for the `f64` ref |
| reading a disposed node | `get` answers the last value and records nothing; `read` answers `Err(Stale.Disposed)` | `graph.ts`: "its checked read is an error" |
| writing a disposed signal | `false` | `graph.ts`: "and takes no write" |
| disposing twice | `false` | `graph.ts`: "an effect is disposed once" |
| an old handle on a reused slot | the same answers as a disposed one | `graph.ts`: "the old handle never reads the new text", "and it cannot re-point or free the new node" |
| firing a disposed handler | `false` | `graph.ts`: "a disposed handler answers false" |
| a write, a dispose or a close inside a computed | `false`, and nothing changes | `graph.ts`: "a write, a dispose or a close inside a computed answers false" |
| `setCtx` with another runtime's handle | `false` | `graph.ts`: "a store refuses another runtime’s handle" |
| reading another runtime's `Ref` in a computation | the right value, but not recorded | `graph.ts`: "a foreign read is right, and is not tracked" |
| binding a dead or foreign `Ref` to a widget | the chain goes on, no node is made, and `UiNode.usable` answers `UiError.DeadRef` | `bindings.ts`: "nor is a disposed one, and the chain goes on" |
| a store id `addStore` never gave out | the creator answers a dead handle | `graph.ts`: "a store the runtime does not know makes a dead handle" |
| leaving a scope that was disposed while entered | `false`, and the current owner stays | `graph.ts`: "and leaving it then answers false" |
| leaving a scope whose outer owner was disposed | `true`, and what is made next has no owner | `graph.ts`: "leaving into a disposed owner leaves no owner" |
| firing a handler or editing a `Text` inside a computed | `false`, and nothing runs or changes | `graph.ts`: "a computed fires no handler and edits no text", "so the text keeps its bytes" |
| a splice outside the text | `false` | `graph.ts`: "a splice outside the text answers false" |
| two stores with one id on one `Rt` | **wrong in the sketch**: the bridge reaches one of them, which writes its own `Ref` at that slot, and each accepts the other's handles. S2 refuses the second store | not checked |

A creator called inside a computed, or after `close`, answers a handle that is
already dead, so what uses it gets the answers above (`graph.ts`: "a signal made
inside a computed is dead", "also when a freed node waits for one", "a signal
made after the close is dead", "and so is a scope, of which none was freed").

### Telling a stale handle apart

Each node slot has a generation. Freeing the slot raises it, and a handle keeps
the generation it was made with, so an old handle on a reused slot does not
match. A slot whose generation is spent (2147483646) is not reused: it is
leaked rather than allowed to match an old handle. No check reaches that many
frees.

The check costs about 1.0 ns on a read. `node
docs/wp92-signals/read-cost/run.mjs`, nish 0.74.0, Intel(R) Xeon(R) Processor @
2.30GHz, 7 interleaved rounds of 1,000,000,000 reads over 1,000 `Ref<i32>`,
A-vs-A band 0.9%:

| read | median ns | spread ns |
| --- | --- | --- |
| the field | 0.269 | 0.267-0.282 |
| the generation check, then the field | 1.261 | 1.237-1.318 |
| `get()`, nothing recording | 2.487 | 2.382-3.232 |
| the field again (A-vs-A) | 0.271 | 0.267-0.286 |

`get()` is the check, a look at whether the node is due a refresh, a look at
whether something is recording, and the load. It is 2.2 ns more than a bare
field, once per read per frame at most, so S2 keeps one checked `get` and adds
no unchecked variant.

### Closing a runtime

The plan has the explicit runtime close with `using`. The compiler refuses that
for an ordinary class: `using` takes `scope()`, a `Mutex`'s `lock()`,
`arena()`, or a
[handle class](LANGUAGE.md#a-handle-class-a-class-that-owns-a-cptr), and `Rt`
owns no native handle.

So **`rt.close(): boolean`** frees every node. Every handle of the runtime is
stale after it, a second close answers `false`, and other runtimes go on
(`graph.ts`: "closing answers true, then false", "and every handle of it is
stale", "while the other runtime goes on"). A missed close leaks nothing past
the process, since the arena is released when `main` returns.

Giving `Rt` a dummy native handle to reach `using` is rejected: it would cost a
native allocation and a libc call for a syntax. If the language later lets any
class dispose, `close` becomes that method's body.

## 6. Memory

**Nodes and links are reused.** A disposed node's slot and links go back to
their free lists. 1,000 scopes made and disposed one after another use the
nodes and links of one (`graph.ts`: "1000 scopes use the nodes of one", "and
the links of one").

**A disposed handle object is not.** Nish has no garbage collector and a
`Ref` or `Effect` is an ordinary object, so it stays in the arena until `main`
returns. The same holds for a widget. A steady UI makes none: writes, scrolls
and typing keep the arena where it was (`hud.ts`: "the arena has not moved",
`input.ts`: "typing does not move the arena", and `list.ts`: "no scroll made a
graph node"). A program that builds and disposes screens for ever does grow, by
the size of its handles and widgets. That is why `virtualList` recycles rows
instead of making them.

### Strings

A string computed that keeps each result grows without a bound, because the
arena never frees a string on its own. Four ways to hold the result, `node
docs/wp92-signals/text-memory/run.mjs`, nish 0.74.0, Intel(R) Xeon(R) Processor
@ 2.30GHz, 7 interleaved rounds, A-vs-A band 0.9%. Peak memory is the whole
process, start-up included:

| option | peak at 1,000 updates | peak at 20,000,000 | median ms at 20,000,000 | spread ms |
| --- | --- | --- | --- | --- |
| keep each string | 1608 KiB | 470556 KiB | 767 | 731-808 |
| derive in an arena block, copy to the slot | 1480 KiB | 1480 KiB | 639 | 617-950 |
| **write into the slot** | 1480 KiB | 1480 KiB | 990 | 968-1072 |
| a region per node | 1612 KiB | 1612 KiB | 1220 | 1182-1315 |
| keep each string again (A-vs-A) | 1608 KiB | 470556 KiB | 760 | 750-784 |

Keeping each string costs about 24 bytes an update. (The plan's older figures,
nish 0.44.0: 76 MB at 1,000 and 862 MB at 20,000,000.)

**Decision: the derivation writes into its node's own buffer.** The arena block
is faster in this table, but it cannot be used for a real derivation:

- The derivation here reads plain fields. A derivation that reads a **signal**
  may link, and a new link may grow the link columns. Inside an arena block that
  is an allocation stored into outer memory, refused as NL2424, and inside a
  region it is NL2615. Both programs are in `refused.mjs`.
- Text cannot leave a region (NL2611 lets `enter` answer only a number, a
  boolean, an enum or a region; `refused.mjs` has it), and a program that uses `nish:region` needs
  `--allow-panics`.

So a `Derive<C, string>` computed cannot be both tracked and flat, and
`computedStr` takes `Write<C>`. The cost is 1.29 times the time of keeping each
string, about 11 ns more an update. The app still writes a top-level function over
its context; only `return` becomes `out.str(...)`.

`TextBuf` ([`lib/text.ts`](wp92-signals/lib/text.ts)) is a growable byte buffer
that doubles from 16 bytes and keeps its capacity. `begin` starts a rewrite and
`end` answers whether any byte changed, so the cut-off compares while it writes
and needs no second copy. `toStr` is the one method that makes a string. The
sketch holds ASCII; S2 encodes UTF-8 and adds the writers the sketch has not
(`f64` at least; if formatting one allocates, it does so in an arena block that
calls no user function, which is allowed).

When a freed string node's slot is reused, the bytes move to the new node's
buffer, so an old handle reads empty text and not the new node's.

## 7. What a write marks

Two queues, `layoutDirty` and `paintDirty`, and a flag on each node so that it
is queued once.

| property | kind | marks |
| --- | --- | --- |
| gap, text, font, font size, line limit, child list, how the children are placed | layout, inside | the node, then its ancestors up to the nearest fixed box |
| width, height, their limits, padding, border, grow, shrink, basis, margin, position | layout, its own size | the node **and its parent**, then on up to the nearest fixed box |
| colour, background, opacity, checked and pressed looks | paint | the node's rectangle, and nothing else |

- A **fixed box** has both a width and a height in pixels, each at least its
  padding and border, no grow and no basis. Its parent did not look inside it for
  the least it can shrink to, and no row above it that lines up by baseline, the
  parent or one further up, takes its baseline through it. It is marked
  itself and the walk stops there: what is inside it moved, but its own size did
  not (`bindings.ts`: "the mark stops at the fixed box").
- A property of its own size also marks the parent even on a fixed box, because
  its siblings move ("its own width also marks what is around it").
- The walk stops early at a node that is already marked: the walk that marked it
  went on to the nearest fixed box, as far as this one would.
- A node marked for layout is not also queued for paint. Layout repaints it.

**A binding is an effect** in the scope that was current when the builder ran.
It reads its `Ref` and calls the constant's setter, so `.bindGap(r)` and
`.gap(8)` share one path. The setter compares, so an unchanged value marks
nothing ("an unchanged write marks nothing"). A text binding marks whenever it
runs, because the text computed has already compared its bytes.

**Flush order**, for one batch:

1. App effects and bindings run, in the order the graph reached them. An effect
   that writes a signal runs its readers in the same flush.
2. Bindings mark nodes. They do not measure.
3. Layout runs over the marked subtrees.
4. Paint makes the ops of the marked nodes again, and draws only the rectangles
   they changed (`nish/ui/paint`).
5. One `requestRedraw()`.

Steps 1 and 2 are one queue, not two passes: an app effect may write what a
binding reads, and the graph orders that. Steps 3 and 4 run in the frame, not in
the flush, so three flushes before a frame lay out once. Step 5 is therefore
raised by the **first** mark since the last frame and not again until the next
one ("three writes ask for one frame"). `requestRedraw` is a function-reference
field the runner sets, `onRedraw` in the sketch, and headless it does nothing.

The sketch ([`lib/ui.ts`](wp92-signals/lib/ui.ts)) lays out rows and columns
without flex and counts `measured` and `painted` nodes. `nish/ui/layout` and
`nish/ui/paint` replace both; the marking rules are what they keep.

## 8. The four scenarios

### virtualList

[`list.ts`](wp92-signals/list.ts). `virtualList(count: Ref<i32>, rowHeight,
buildRow)`, where `buildRow` is a top-level function over a row context that
holds `index: Signal<i32>`.

- The list owns `scroll: Signal<f64>` and a fixed pool of `viewHeight /
  rowHeight + 2` rows, made once in the list's scope.
- Item `i` is always shown by row `i % n`, so moving by two rows re-points two
  rows ("two rows further, two rows are re-pointed"). A row past the end has
  index -1 and shows nothing, however far the scroll goes ("nor does a scroll
  far past it: no row holds an item").
- Re-pointing is one `index.set(i)`. What the row shows reads `index` and
  follows. It needs no `setCtx` and makes no graph node ("no scroll made a
  graph node"). `setCtx` stays for a row whose context is the item itself.
- Rows are fixed boxes and the list places them, so a scroll inside a row is
  paint only ("a scroll inside a row measures nothing"), and a re-pointed row
  re-lays out itself and nothing around it.
- Disposing the list's scope frees the pool ("disposing the scope takes the list
  with it").

### textInput

[`input.ts`](wp92-signals/input.ts). `textInput(value: Text)`.

- `Text` is a signal over a `TextBuf`. `splice(from, to, s)` replaces a range in
  place and reuses the capacity; a range outside the text answers `false`. The
  app and the input hold the same `Text`, so it is bound both ways without a
  copy, and the app makes a string only when it calls `toStr`.
- The input owns three signals: `cursor`, `anchor` (the other end of the
  selection, equal to `cursor` when there is none) and `scroll`.
- One effect follows them. It brings the cursor back inside the text when the
  app has shortened it, and scrolls to show it. **It also clamps `scroll` to
  the end of the text**, `max(0, length - fits)`: without that, a write by the
  app that shortens the text leaves what remains out of sight ("the app shortens
  it, and the box scrolls back to its end", "and nothing stays scrolled out of
  sight").
- Typing measures the box and its text ("only the box and its text are
  measured") and 10,000 keys do not move the arena.

Offsets are bytes. S13 moves the cursor by whole code points, and S2's `splice`
refuses a range that would cut one.

### Theme hot-swap

[`theme.ts`](wp92-signals/theme.ts). The theme is one `Signal<Theme>`. The
sketch makes a `Theme` with its constructor; the plan's `Theme.fromTokens`
shipped in S11 as `themeFromTokens` (`std/ui/tokens.ts`). A swap is one `set`, which is one batch.

A widget binds to a computed per token, not to the theme, so the cut-off decides
what a swap touches: a theme that changes a colour measures nothing and paints
the two lines whose colour changed ("a colour swap measures nothing", "and
paints the two lines, not the button"). A theme that changes the font marks
layout for the lines and what holds them.

### Game HUD

[`hud.ts`](wp92-signals/hud.ts). The game calls `hp.set(x)` on every tick. An
unchanged value asks for no frame, and a changed one re-lays out its own label
and the row that holds it, not the score beside it. After 100,000 ticks the
arena has not moved.

## 9. Models considered and rejected

| model | works today | why not |
| --- | --- | --- |
| Immediate mode: rebuild the tree each frame, ask for clicks by id | yes | it burns the CPU when nothing happens; scroll, cursor and focus need storage keyed by id that outlives a per-frame arena; every frame lays out everything |
| Function references over one app state and an `i32` key | yes | this was the first choice, then replaced: the key goes stale when a row is removed, and a whole-state parameter says nothing about what a widget reads. Section 3 keeps its dispatch and gives each node a typed context instead |
| A `Msg` queue into one `update(state, msg)` | yes | every message invalidates the whole view, so it needs a tree diff to be cheap |
| Retained state owned by the library's widgets | yes | kept, but as signals inside the widget (section 8), not as a second state model |
| Dirty tracking and idle redraw instead of reactivity | yes | kept as the loop's mode (section 7); it does not say how the app's state reaches a widget |

For someone who comes from the web: a jotai atom is a `Signal`; pinia getters
are a `Store`'s computeds; a zustand store is the app class that holds the
signals, and its actions are top-level functions.

## 10. What S2 and S3 take from here

S2 ships the graph and the types of sections 2 to 6, and adds what the sketch
leaves out:

- `setCtx` for each kind, UTF-8 in `TextBuf`, and a writer for `f64`;
- alien-signals' own test suite, ported;
- the stated depth for a chain of computeds (section 2);
- a check that scopes are left in order (section 3), and one that refuses a
  second store with an id that has one (section 5).

S3 ships section 7 with flex, and asserts for each scenario which nodes are
marked after each write.

S9 ships the controls that show state (`std/ui/controls.ts`). They take the
`Signal` they show and write, where the plan's sketch bound a `Ref`: a `Ref` can
only be read, and a click has to write. A handler reads its event from
`ui.event`, one record that each event writes over, because `Act<C>` is given its
context and nothing else. `hovered`, `pressed` and `focused` are signals that a
node makes when something first asks for `states()`, so a tree where nothing
asks has none. A scope that nothing but `Rt.close` frees owns them and the signal
of `Focus.current`, so they outlive the effect or scope that asked first and the
one `makeUi` ran in; a computed can make no signal, so asking first in one is
`UiError.NoStates`.

S11 ships the theme of section 8. It is one `Signal<Theme>`, `Ui.theme()`, and
`makeUi` makes it: a signal made while a computed runs is a dead handle, so it
cannot wait for the first control that asks. What a control takes from the theme
alone (a corner, a font size) is a computed that every control shares, and what
also depends on the control's own state (hovered, pressed) is a computed of that
control. The colour of the focus ring is an effect, not a computed: a program
with no computed skips a test on every update, and `nish/ui/node` keeps it so.
A swap marks what section 7 says: paint for a colour, layout for a font size.

S12 ships the list of sections 1 and 8. A row is not re-pointed by writing its
context's fields: item `i` is on row `i % n`, and one `set` of the row's
`index: Signal<i32>` moves it, so whatever a row binds follows by the usual
marking and a step makes no graph node, no string and no arena memory. While the
number of rows stays, an item in view keeps its row. An offset is a paint-only
write, like an opacity: it moves boxes the last layout placed, and only the
re-pointed rows are laid out. The heights a list measured are not signals but a
tree of sums, 8 bytes an item up to the furthest one seen, so the row at an
offset is found in one step for each bit of the count.

## Reproduce

```sh
for f in docs/wp92-signals/*.ts; do build/seed/bin/nish run "$f" || exit 1; done
node docs/wp92-signals/refused.mjs
node docs/wp92-signals/text-memory/run.mjs
node docs/wp92-signals/read-cost/run.mjs
node tests/run.js wp92-signals
```
