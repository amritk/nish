# WP46: Memory for programs that do not exit — regions

**Status: built, stages 1 to 3** (2026-11-12). Stage 3, the proof, is
`tests/link/region_sessions_soak`: §1's sessions server with each session in
a region, 1,000 live, serves 2,000,000 requests, and over the 1,900,000 past
warm-up holds `Arena.mark()` unmoved and anonymous resident memory within
512 KiB, where the arena-only baseline fails the same checks within 300,000
(its growth is in the soak's stderr and in §7.1's table). Stage 1, the runtime,
makes, enters, leaves and frees a region (`runtime/runtime-region.c`,
`nish_region_new`, `_enter`, `_leave`, `_free`; its record is RT-41 to RT-44 in
[security/runtime.md](security/runtime.md)), and `node tests/run.js region`
holds the resident set flat over 100,000 of them. Stage 2, the language, is
the `nish:region` module (`region`, `regionWith`, `enter`, `enterWith`,
`free`, `Region<T>`) and the rules NL2609 to NL2618 that keep region memory
and memory outside it from pointing at each other (RT-45 to RT-47).
[LANGUAGE.md](LANGUAGE.md) → "Regions: `nish:region`" is normative and its
cases are compiled by `npm test`; where this note's proposal differs, the
language wins. The anchors below are at `c8a00d6`.

**2026-10-30:** an arrow passed to a function-typed parameter of a top-level
function may read the `const` locals and the parameters of the function it is
written in, each lowered as one more parameter of the direct call: no
environment struct, no indirect call
([LANGUAGE.md](LANGUAGE.md#function-parameters)). `expose`'s arrow still captures nothing; a region proposal that
follows it should say which mode its own arrow takes.

Issue #482 asks what a long-running server does with state whose size is not
known at start-up. WP34's relay does not need an answer: every cap it has is a
compile-time number, so its state lives in pools sized at start-up (N9 in
[wp34-network-stack.md](wp34-network-stack.md)). A game server does need one. Its
sessions come and go, and each one holds what its player did. The arena never
frees an object, so such a server grows until it is killed.

This note weighs four ways out. It measures each against today's arena, and
recommends one: **regions**, a handle to an arena of its own that the program
frees.

## 1. The leak, measured

`bench/wp46-memory/sessions.ts` is the server this note is about. One
keep-alive `Http1Connection` is fed `GET /s/<id>` requests in memory. A cache
holds at most `live` sessions and evicts the oldest; each session holds a
payload of 16 to 255 bytes. The client asks for ten times as many ids as the
cache holds, so about nine requests in ten make a session. Every 250,000
requests the program prints how many sessions it has made and holds,
`Arena.mark()`, `Arena.used()`, and its anonymous resident memory from
`/proc/<pid>/statm`.

```sh
npm run build
build/nish bench/wp46-memory/sessions.ts --link build/wp46/sessions
build/wp46/sessions 2000000 1000 250000
```

| requests | sessions made | held | `Arena.mark()` − first | anonymous resident |
| ---: | ---: | ---: | ---: | ---: |
| 250,000 | 225,247 | 1,000 | 0 | 42.5 MB |
| 500,000 | 450,427 | 1,000 | 42.2 MB | 84.7 MB |
| 1,000,000 | 900,646 | 1,000 | 126.5 MB | 169.1 MB |
| 1,500,000 | 1,350,872 | 1,000 | 210.8 MB | 253.4 MB |
| 2,000,000 | 1,801,019 | 1,000 | 295.2 MB | 337.8 MB |

The cache holds a thousand sessions throughout, and the program grows by
187 bytes for every session it has ever made. That is a session, its payload
and the `Map` entry, none of which is freed when the cache lets it go. The
same run with 10,000 live sessions grows at the same rate: the growth follows
sessions made, not sessions held. `Arena.used()` is no measure of this. It is
the offset in the current 64 KiB chunk, and wobbles between 9,872 and 59,736.
The mark's movement is the figure.

`using a = arena()` cannot help, because a session outlives the request that
made it. Storing one into the cache from inside such a block is refused:
`` `Cache.put` is called inside the `using arena()` block ... and stores an
allocation into memory `` (NL2424).

## 2. The four options

Each option is written below as the toy cache and as the relay's session
code, in the API it would add. The cache is the one in §1:

```ts
class Session {
  id: i64 = 0
  hits: i32 = 0
  payload: u8[]
  constructor(id: i64, size: i32) {
    this.id = id
    this.payload = new Array<u8>(size)
  }
}
```

### 2.1 Regions

**Semantics.** A region is an arena of its own, reached through a handle.
`nish:region` exports:

| Export | Meaning |
| --- | --- |
| `Region<T>` | an opaque handle to a region whose root is a `T` (a class) |
| `region(f)`, `regionWith(arg, f)` | a new region, with `f()` (or `f(arg)`) run while it is the thread's arena; what `f` answers is the root |
| `enter(r, f)`, `enterWith(r, arg, f)` | `f(root)` (or `f(root, arg)`) run while `r` is the thread's arena; answers what `f` answers |
| `free(r)` | gives the region's chunks back to `malloc`; `r` and every copy of it are dead |

`f` is an arrow or a named function. Like `expose`'s, an arrow captures
nothing (NL2335), so the ways in are the root, `arg` and module state, and the
rules below follow each of them.

```ts
import { Region, enterWith, free, regionWith } from "nish:region"

const open = (id: i64): Session => new Session(id, payloadSize(id))

/** Copies the payload into the connection's buffer: only numbers leave. */
const serve = (s: Session, out: u8[]): i32 => {
  s.hits = s.hits + 1
  for (let k: i32 = 0; k < s.payload.length && k < out.length; k++) {
    out[k] = s.payload[k]
  }
  return s.payload.length
}

class Cache {
  regions: Map<i64, Region<Session>>
  order: i64[]
  head: i32 = 0
  held: i32 = 0
  constructor(live: i32) {
    this.regions = new Map<i64, Region<Session>>()
    this.order = new Array<i64>(live)
  }
  get(id: i64, out: u8[]): i32 {
    const hit = this.regions.get(id)
    if (hit !== undefined) {
      return enterWith(hit, out, serve)
    }
    if (this.held === this.order.length) {
      // full: the oldest goes; `order` holds ids only once `held` says so,
      // so a fresh table's zeroes never name a session
      const old: i64 = this.order[this.head]
      const gone = this.regions.get(old)
      if (gone !== undefined) {
        free(gone)
        this.regions.delete(old)
      }
    } else {
      this.held = this.held + 1
    }
    const r = regionWith(id, open)
    this.regions.set(id, r)
    this.order[this.head] = id
    this.head = (this.head + 1) % this.order.length
    return enterWith(r, out, serve)
  }
}
```

`Map.get` answers `Region<Session> | undefined`, and the `!== undefined`
narrows it before `enterWith` and `free` take it.

The relay would keep a region per slot for what a game hangs off a session
(`examples/relay/relay.ts`, `hello` at :701 and `release` at :551, which
`close` at :584 reaches only past its `FREE`/`CLOSING` guard). The relay has
no such field today: the sketch adds two, a handle and a flag, because a slot
that never got past `hello` has no region to free:

```ts
// new fields, sized like the relay's other per-slot arrays
games: Region<Game>[]
hasGame: boolean[]

// hello(), once the grant verifies; `g` is the relay's one reused
// RelayGrant, outer memory, so `gameFromGrant` keeps its numbers and copies
// the host byte by byte into a u8[] it allocates (keeping `g.host` or
// `g.reason` itself is NL2557)
this.games[slot] = regionWith(g, gameFromGrant)
this.hasGame[slot] = true

// release()
if (this.hasGame[slot]) {
  free(this.games[slot])
  this.hasGame[slot] = false
}
```

**The handle is a number.** `Region<T>` lowers to an `i64`: a 24-bit slot and
the slot's 40-bit generation. The slots sit in one process-wide table, made
lazily a page at a time, and each records the thread that made it, its
generation and an entered flag. `enter` panics unless all three agree:

- the slot's thread is the caller's, so a handle that reached another thread
  (through an integer, say) is refused there;
- the generation matches, so a copy of a freed handle is stale, because
  `free` bumps it;
- the slot is not already entered, so `enter(r, …)` inside `r`'s own `f`,
  directly or through a nested `enter` of another region, panics rather than
  swapping the region's arena with itself.

Generations start at 1, so the handle 0, the value a fresh `Region<T>[]`
holds, is never issued. `enter`, `enterWith` and `free` all panic on a zero
handle, a stale one, or one from another thread, and `free` of an entered
region panics as well, so freeing twice is a panic and never a double free of
the chunks.

A slot whose generation would wrap is retired rather than reused. Taking or
giving back a slot takes the table's lock, once per `region` and once per
`free`; `enter` only loads and compares. That check, rather than a move-only
type, is what lets a handle sit in a `Map`, an array or another region's
object. The checker then has nothing to prove about the handle, only about
what `f` does and where the handle travels. The 24-bit slot caps a process at
16,777,216 live regions; `region` past that panics. An allocation that
`malloc` refuses stays the `oom` exit it is today.

**Checker rules.** Inside `f` the region is the arena, and the rule is the
`using a = arena()` block's with one change: memory reachable from the root
is inside, not outside. The rule follows two kinds of value, region memory (the
root and whatever `f` allocates) and outer memory (`arg`, module state, what a
callee answers from outside).

| Route | Code |
| --- | --- |
| region memory stored into outer memory, a field, an element or a module-level binding; a number, a `boolean` or an `enum` is copied out and is not region memory, so `serve`'s `out[k] = s.payload[k]` is allowed | **NL2556** (new) |
| outer memory that is not a number, `boolean`, `enum` or string literal stored into region memory: a pass scope could release it while the region still points at it. Storing covers a field or element store, a constructor argument (`new Game(g.host)` stores `g.host` into the region's `Game`) and a field or element of an object or array literal | **NL2557** (new) |
| `enter`'s `f` answers anything but a number, `boolean` or `enum` | **NL2558** (new) |
| `region`'s or `regionWith`'s `f` answers anything but memory it allocated, directly or through a callee that answers fresh memory: `region(() => moduleValue)` and `regionWith(g, (a) => a)` would make outer memory the root, and `enter` would then hand it to `f` as region memory, where NL2557 no longer guards it. NL2423's rule for a `using a = arena()` block's `return`, turned round | **NL2561** (new) |
| `scope()`, `spawn`, a parallel body or a channel inside `f`, directly or through a callee: another thread allocates from its own arena | **NL2559** (new) |
| a value whose type holds a `Region` at any depth (itself, a field, an element, a `Map` key or value) crossing to another thread: a task's argument or its answer, a parallel body's capture, element or result, a value sent on a channel | **NL2560** (new) |
| growth of outer storage inside `f`, directly or through a callee: a `push` onto an outer array (`out.push` in `serve`), a `Map.set` or `Set.add` on an outer `Map` or `Set`, which would move its storage into the region | NL2422 for `push`, inherited, and its siblings for `Map.set` and `Set.add` as the arena block refuses them today (`reject_using_arena_map_set`) |
| `Arena.release` or `Arena.reset` inside `f`, or a callee that reaches either | NL2426, reused |
| a call the analysis has no facts for | NL2425, reused |
| `region`, `regionWith`, `enter`, `enterWith` or `free` in a parallel body or a task's function, directly or through a callee | NL2351, reused |

NL2560 is a rule on types, not on values, so a handle hidden in a field of a
`regionWith` argument, in a callee's answer or in a parallel body's capture is
caught where it crosses, whatever route brought it there. A handle stored in
region memory or answered by a callee on the same thread is a number and is
allowed; freeing the outer region first leaks the inner one (§6). The runtime's thread check (above) backs the rule for a handle that
crosses as a bare integer.

NL2351's message (`arenaMessage` in `src/features/parallel/parallel.ts`) gains the five names:
"a parallel body may not call `Arena.mark`, `Arena.used`, `Arena.release` or
`Arena.reset`, open a `using a = arena()` block, or call `region`,
`regionWith`, `enter`, `enterWith` or `free`". A spawned task's function
reaches the same message, because `src/driver/compilation.ts` checks a `spawn`'s
callee through `arenaMessage` as it does a parallel body; the facts gain one
bit, `usesRegion`, set by the five calls and folded through callees as
`usesArenaControl` is.

`using a = arena()` inside `f` is allowed: it marks and releases inside the
region, with NL2416–NL2427 as they stand. The automatic pass scopes do the
same. `enter` of a second region inside `f` is allowed too, because only
numbers come out of it. `enter` or `enterWith` of a region already entered
panics, as above, and so does `free(r)` while `r` is entered.

**The three shapes.**

- *`new`*: a constructor run inside `f` is a call and is followed like one. A
  constructor that stores `this` or a field into module state is NL2556.
  `new Region` is refused, as `new Secret` is: the class has a private
  constructor in `runtime/nish.d.ts` and the checker refuses the name.
- *Every declarator of a `using`*: a region is not disposed by a block, so
  `using r = region(f)` is refused by NL2387, the rule that `using` takes only
  `scope()`, `lock()` or `arena()`. Its negative tests cover the declarator in
  every position: `using a = arena(), r = region(f)` and
  `using r = region(f), a = arena()`.
- *`this` leaving a constructor*: `h.l = this` with `h` the `arg` is NL2556,
  and handing `this` to a callee that stores it is NL2424's shape and is
  refused the same way.

**Runtime and ABI.** A new unit, `runtime/runtime-region.c`, holds the
process-wide table. Each slot is a `struct nish_arena`, the thread that made
it, a generation, an entered flag and the size of its next chunk. `nish_region_enter` swaps the
thread's `nish_arena` with the slot's, and `nish_region_leave` swaps it back:
two 32-byte copies. The arena's layout, its 32 bytes and its `_Static_assert`s
do not change.

The one change to the arena itself is the size of a chunk. Today
`nish_arena_grow` takes at least 64 KiB, which is right for one arena a
process and wrong for a hundred thousand of them. Prototype `r` (§4) shows it:
100,000 regions of 64 KiB chunks reserve 6.6 GB of address space and keep
447 MB resident, one touched page per chunk. A region's first chunk is
therefore sized to its first allocation, and each later chunk doubles, or
takes the allocation's own size when that is more. The first allocation is
the one `region`'s `f` makes first: in §1's cache the `Session` root, so the
payload, whose length `f` does not know when the chunk is made, grows a
second chunk. Prototype `rs` measures exactly that. The
size is kept in a thread-local that `enter` sets and `leave` restores, read
only on `nish_arena_grow`'s slow path. `nish_alloc_struct`'s inlined fast path
is unchanged, so a program that does not use regions emits the same `.ll`
(§5).

**Fragmentation.** A region's chunks come from `malloc` and go back to it
whole. Prototype `rs` keeps 33.2 MB resident for 100,000 live sessions whose
payloads average 136 bytes, against 22.8 MB for one `malloc` box each (`c`).
The 10.4 MB between them, about 104 bytes a region, is the region's 32-byte
arena, two chunks where `c` has one (two 16-byte chunk headers and two
`malloc` headers), and the second chunk's slack: it doubles the 72-byte root
chunk to 144 bytes, so a payload shorter than that leaves the rest unused.
What stays is `malloc`'s own fragmentation across sizes, which `rs` did not
show over 2,000,000 requests.

**Child regions (shipped after stage 2, #1357).** `child(f)` and
`childWith(arg, f)` make a region whose parent is the region entered now, and
may be called only in the `f` an `enter` or `enterWith` runs (NL2702; NL2351
in a parallel body or a spawned function). A child may point into the
parent's memory that existed before the current `enter`, what the root
reaches, which removes the copy NL2610 forced on a program that keeps shared
data in one region and per-task data in others. That memory cannot be released
while the child lives: the parent outlives it, since `free(parent)` frees the
children deepest first and retires their handles, and a scope opened during an
`enter` rewinds only to a mark taken after the `enter` began. Memory new in
this `enter` stays NL2610; the child's memory stored into the parent's is
NL2609, growing the parent's collections in the child's `f` NL2615, and the
parent's memory as the child's root NL2614. `src/features/region/rules.ts` adds two
origins, the parent's memory seen in a child's `f` and a value that may be
either, and keeps its fixpoint. In the runtime a slot links its parent,
first child and siblings by index, 96 bytes against 80; making and unlinking
a child is O(1), and `free` of a parent is O(1) a region in its subtree.
Adopting a child or a parent with children panics (ASYNC-19).

### 2.2 A safe arena reset

**Semantics.** `Arena.reset` is gone because nothing checked that the memory
it recycled was dead (NL2244). Making a reset safe for a cache leaves one
form: an *evacuation*. Where a region holds one session, the evacuated arena,
a *heap* below, holds the whole cache. Its root is the table, so evicting a
session is only a `Map.delete`, and the session's bytes stay in the heap
until the next evacuation. That copies what the root reaches into fresh
chunks and frees the old ones. It runs once the heap has bumped twice the
bytes the last evacuation copied, plus 64 KiB so a tiny live set does not
flip on every request. `nish:evacuate` would export:

| Export | Meaning |
| --- | --- |
| `Heap<T>` | an opaque handle to a heap whose root is a `T` (a class) |
| `heap(f)`, `heapWith(arg, f)` | a new heap, with `f()` (or `f(arg)`) run while it is the thread's arena; what `f` answers is the root |
| `enter(h, f)`, `enterWith(h, arg, f)` | `f(root)` (or `f(root, arg)`) run while `h` is the thread's arena; answers what `f` answers |
| `evacuate(h)` | copies what the root reaches into new chunks and frees the old ones; `h` and its copies stay valid, because the slot keeps its handle and swaps its arena |
| `bumped(h)`, `copied(h)` | the bytes allocated since the last evacuation, and the bytes it copied (0 before the first) |
| `free(h)` | gives the heap's chunks back to `malloc`; `h` and every copy of it are dead |

The handle is the region's: an `i64` of slot and generation in a
process-wide table, checked for thread, generation and entry on every
`enter`, `evacuate` and `free`. `evacuate` of an entered heap panics, so a
local of `f` never points into chunks that were freed under it.

```ts
import { Heap, bumped, copied, enterWith, evacuate, heapWith } from "nish:evacuate"

/** The heap's root: the table and the eviction ring, all inside the heap. */
class Sessions {
  byId: Map<i64, Session>
  order: i64[]
  head: i32 = 0
  held: i32 = 0
  constructor(live: i32) {
    this.byId = new Map<i64, Session>()
    this.order = new Array<i64>(live)
  }
}

/** What a request brings in: outer memory, read inside and never kept. */
class Ask {
  id: i64 = 0
  out: u8[]
  constructor() {
    this.out = new Array<u8>(0)
  }
}

const table = (live: i32): Sessions => new Sessions(live)

/** Runs inside the heap: makes a session, evicting the oldest when full. */
const admit = (t: Sessions, id: i64): Session => {
  if (t.held === t.order.length) {
    // the oldest leaves the table; its bytes stay until the next evacuation
    t.byId.delete(t.order[t.head])
  } else {
    t.held = t.held + 1
  }
  const s = new Session(id, payloadSize(id))
  t.byId.set(id, s) // the root's own Map grows inside the heap: allowed
  t.order[t.head] = id
  t.head = (t.head + 1) % t.order.length
  return s
}

/** Runs inside the heap: copies the payload into the caller's buffer, so only numbers leave. */
const serve = (t: Sessions, ask: Ask): i32 => {
  const hit = t.byId.get(ask.id)
  const s = hit !== undefined ? hit : admit(t, ask.id)
  s.hits = s.hits + 1
  for (let k: i32 = 0; k < s.payload.length && k < ask.out.length; k++) {
    ask.out[k] = s.payload[k]
  }
  return s.payload.length
}

class Cache {
  sessions: Heap<Sessions>
  ask: Ask // one, reused: a new Ask a request would leak from the thread's arena
  constructor(live: i32) {
    this.sessions = heapWith(live, table)
    this.ask = new Ask()
  }
  get(id: i64, out: u8[]): i32 {
    this.ask.id = id
    this.ask.out = out
    const n = enterWith(this.sessions, this.ask, serve)
    if (bumped(this.sessions) > 2 * copied(this.sessions) + 65536) {
      evacuate(this.sessions) // copy what the root reaches, free the rest
    }
    return n
  }
}
```

The relay would keep one heap for every slot's game, rather than a region a
slot, and evacuate it from `step`, the loop's turn, so the pause falls
between datagrams rather than inside a handler. `hello` and `release` enter
it; the grant is the relay's one reused `RelayGrant`, outer memory, so
`gameFromGrant` copies the host byte by byte as in §2.1:

```ts
/** The heap's root: a game per slot, null for a slot with none. */
class Games {
  games: (Game | null)[]
  constructor(slots: i32) {
    this.games = new Array<Game | null>(slots) // a nullable element fills with null
  }
}

/** What `hello` brings in: the slot and the verified grant, both outer. */
class Seat {
  slot: i32 = 0
  grant: RelayGrant
  constructor(grant: RelayGrant) {
    this.grant = grant
  }
}

const seatGame = (t: Games, s: Seat): i32 => {
  t.games[s.slot] = gameFromGrant(s.grant) // allocates in the heap
  return 0
}

const unseatGame = (t: Games, slot: i32): i32 => {
  t.games[slot] = null // the game's bytes go at the next evacuation
  return 0
}

// new fields: the heap, made in the constructor with heapWith(slots, …),
// and one reused Seat holding the relay's RelayGrant
games: Heap<Games>
seat: Seat

// hello(), once the grant verifies
this.seat.slot = slot
enterWith(this.games, this.seat, seatGame)

// release()
enterWith(this.games, slot, unseatGame)

// step(), once a turn
if (bumped(this.games) > 2 * copied(this.games) + 65536) {
  evacuate(this.games)
}
```

`new Array<Game>(slots)` would be refused today: `new Array<T>(n)` zero-fills,
so `T` must be a scalar, a vector or a `U | null` (`docs/LANGUAGE.md` →
"`new`"). The root holds `(Game | null)[]`, and `unseatGame`'s `null` is what
drops the game: the next evacuation no longer reaches it.

**Checker rules.** Inside `f` the heap is the arena, and the rule follows two
kinds of value, as §2.1's does: heap memory (the root and whatever `f`
allocates) and outer memory (`arg`, module state, what a callee answers from
outside). The reasons differ from a region's. A region's memory stays where
it is until `free`; a heap's moves at every evacuation. So a pointer into the
heap held outside it is wrong while the heap lives, not only after it is
freed, and a pointer out of the heap would be copied by the walk as if it
were the heap's own. The codes are proposals in a range `src/` does not issue
(it stops at NL2717 today); a stage that builds one takes the next free
number then, as stage 2 renumbered §2.1's.

| Route | Code |
| --- | --- |
| heap memory stored into outer memory, a field, an element or a module-level binding, directly or through a callee: the next evacuation moves the object and the outer pointer reads the old chunk. A number, `boolean` or `enum` is copied out and is not heap memory, so `serve`'s `ask.out[k] = s.payload[k]` is allowed | **NL2780** (proposed) |
| outer memory that is not a number, `boolean`, `enum` or string literal stored into heap memory, by a field or element store, a constructor argument or a literal: the walk would copy it into the heap, so a write through the outer copy would no longer reach the heap's, and a pass scope could release it first. A string literal lies outside every chunk and the walk leaves it where it is | **NL2781** (proposed) |
| `enter`'s or `enterWith`'s `f` answers anything but a number, `boolean`, `enum` or a handle: what it answered would be moved by the next evacuation | **NL2782** (proposed) |
| `heap`'s or `heapWith`'s `f` answers anything but memory it allocated, directly or through a callee that answers fresh memory: `heapWith(g, (a) => a)` would make outer memory the root | **NL2783** (proposed) |
| a root type the walk has no layout for: one that reaches, at any depth, a function value, a `CPtr` from a `declare function`, a `scope()`, a lock, a channel or another `nish/threads` value. Each is a thing the walk cannot copy by its bytes, or one whose copy would be a second owner. A `Region` or `Heap` handle is a number and is copied as one | **NL2784** (proposed) |
| `evacuate(h)` inside an `enter` of `h`, directly or through a callee: the locals of `f` point into the chunks it would free. The runtime's entered check backs this for a handle the checker cannot follow | **NL2785** (proposed) |
| a value whose type holds a `Heap` at any depth crossing to another thread: a task's argument or answer, a parallel body's capture, element or result, a value sent on a channel | **NL2786** (proposed) |
| `new Heap`: a heap is made only by `heap` or `heapWith`, as `new Region` is NL2618 | **NL2787** (proposed) |
| `scope()`, `spawn`, a parallel body or a channel inside `f`, directly or through a callee | NL2612, its message widened to name the heap |
| growth of outer storage inside `f`: a `push` onto an outer array, a `Map.set` or `Set.add` on an outer collection. Growth of the root's own collections, as `admit`'s `t.byId.set`, is heap memory growing inside the heap and is allowed | NL2615, widened |
| a call the analysis has no facts for | NL2616, widened |
| `Arena.mark` or `Arena.used` inside `f` | NL2617, widened |
| any of `heap`, `heapWith`, `enter`, `enterWith`, `evacuate`, `free` in a parallel body or a task's function, directly or through a callee | NL2351, its message gaining the six names |

`nish:evacuate`'s `enter`, `enterWith` and `free` share their names with
`nish:region`'s. A file that imports both renames one on import
(`import { free as freeHeap } from "nish:evacuate"`), and NL2351's widened
message names each with its module, as `` `enter` (`nish:evacuate`) ``, so the
diagnostic says which was called.

`using a = arena()` inside `f` is allowed, as in a region: it marks and
releases inside the heap, and nothing it allocated survives the block for
the walk to find.

**The three shapes.**

- *`new`*: a constructor run inside `f` is a call and is followed like one.
  `new Session(id, …)` in `admit` allocates in the heap; a constructor that
  stores `this` or a field into module state is NL2780, and one that stores
  an outer argument into a field (`new Game(g.host)`) is NL2781. `new Heap` is
  NL2787.
- *Every declarator of a `using`*: a heap is not disposed by a block, so
  `using h = heap(f)` is NL2387 wherever the declarator stands:
  `using a = arena(), h = heap(f)` and `using h = heap(f), a = arena()` each
  get a negative test.
- *`this` leaving a constructor*: `ask.last = this` in a constructor run
  inside `f`, with `ask` the `arg`, is NL2780, and handing `this` to a callee
  that stores it outside is the same code through the callee's facts.

**Runtime and ABI.** The table is the region's, `runtime/runtime-region.c`,
with a heap's slot carrying its bumped and copied counts beside the arena.
`evacuate` is a copying walk over the root's type, Cheney's: a forwarding
word written over each old object as it is copied, so a session reached
twice is copied once. It needs each type's layout at runtime, which the
compiler does not emit today: a table per class of which words are pointers
and to what, and an array's element kind. The walk is a pause proportional
to the live set: 20.0 ms at 100,000 live sessions (§4). The arena's own
layout and `nish_alloc_struct` do not change.

**`Secret<T>`.** A heap that holds a `Secret` loses the wipe twice over. An
evacuation copies the key's bytes into the new chunks and frees the old
chunks unwiped, so every flip leaves one more copy of a live key in memory
that `malloc` hands out again, a copy the program never dropped and cannot
reach to wipe. And a session evicted from the table holds its key until the
next flip frees it, as a region's does until `free`. The second is the
program's, as for a region: wipe before `delete`. The first has to be the
walk's: when it copies a `Secret`, it zeroes the source after the copy,
through the same volatile store `wipe` uses. The layout table marks a
`Secret`'s words, so the cost follows the secret bytes copied, not the heap.
Zeroing the whole old heap instead would cost a `memset` of about three times
the live bytes on every flip: the flip comes once the heap has bumped twice
what the last one copied, so the old chunks hold that copy and the bumped
bytes besides.

**`nish:net` buffers.** A slot's buffers stay outside every heap, for a
reason a region does not have. A buffer lent to a pending send, or a
`BufferPool` buffer whose address a connection holds between turns, must
not move; an evacuation would move it. NL2780 and NL2781 keep the two
apart: a session reads a request by copying bytes in through `arg`, as
`serve` copies them out, and `BufferPool` inside `f` meets two rules. `take` there
pops a buffer off the pool's outer free list, or, with the list empty, makes a
fresh one in the heap, and that one stored into a connection outside the heap
is NL2780. `give` there pushes onto the outer free list: NL2615, and NL2780 for
a fresh buffer it pushes.

### 2.3 Opt-in reference counting, `Rc<T>`

**Semantics.** Only boxed values are counted. A box holds the value and
everything its constructor allocates. If the session sat in the box and its
payload in the thread's arena, freeing the box would leak the payload. So a
box owns an arena of its own, as a region does, and carries a count. The
count is what a region does not have: a value with several owners is freed
by the last one to let go, and none of them needs to know which it is.
`nish:rc` would export:

| Export | Meaning |
| --- | --- |
| `Rc<T>` | an opaque handle to a box whose root is a `T` (a class), counted on the thread that made it |
| `AtomicRc<T>` | the same, with an atomic count and a lock on entry, so it may cross threads |
| `rc(f)`, `rcWith(arg, f)`, `atomicRc(f)`, `atomicRcWith(arg, f)` | a new box with a count of 1, with `f()` (or `f(arg)`) run while it is the thread's arena; what `f` answers is the root |
| `borrow(b, f)`, `borrowWith(b, arg, f)` | `f(root)` (or `f(root, arg)`) run while `b` is the thread's arena; answers what `f` answers. On an `AtomicRc`, it takes the box's lock first |
| `retain(b)` | adds one to the count; an owner that keeps a copy of the handle calls it |
| `release(b)` | takes one from the count, and at zero frees the box's chunks and bumps the handle's generation |

The handle is a number, as a region's is: slot and generation in the
region's table, whose slot gains a count. Copying a handle does not retain
it, because the compiler cannot see a number's copies, so the count is the
program's to keep. A release too few leaks the box; a release too many
reaches a stale generation and panics at the next `borrow`, `retain` or
`release`, never a use after free. `release` of a box its own thread has entered panics. On an `AtomicRc`,
`release` from another thread takes the box's lock first, so it waits for the
`borrow` to leave, and the box is freed only after.

```ts
import { Rc, borrowWith, rcWith, release } from "nish:rc"

const open = (id: i64): Session => new Session(id, payloadSize(id))

/** Copies the payload into the connection's buffer: only numbers leave. */
const serve = (s: Session, out: u8[]): i32 => {
  s.hits = s.hits + 1
  for (let k: i32 = 0; k < s.payload.length && k < out.length; k++) {
    out[k] = s.payload[k]
  }
  return s.payload.length
}

class Cache {
  boxes: Map<i64, Rc<Session>>
  order: i64[]
  head: i32 = 0
  held: i32 = 0
  constructor(live: i32) {
    this.boxes = new Map<i64, Rc<Session>>()
    this.order = new Array<i64>(live)
  }
  get(id: i64, out: u8[]): i32 {
    const hit = this.boxes.get(id)
    if (hit !== undefined) {
      return borrowWith(hit, out, serve)
    }
    if (this.held === this.order.length) {
      const old: i64 = this.order[this.head]
      const gone = this.boxes.get(old)
      if (gone !== undefined) {
        this.boxes.delete(old)
        release(gone) // the table's count was the only one: the box is freed
      }
    } else {
      this.held = this.held + 1
    }
    const b = rcWith(id, open) // count 1, owned by the table
    this.boxes.set(id, b)
    this.order[this.head] = id
    this.head = (this.head + 1) % this.order.length
    return borrowWith(b, out, serve)
  }
}
```

Every count in this cache is 1, and every `release` frees: the cache has one
owner a session, which is §6's case against building `Rc<T>` first. The relay
shows what the count is for only if two slots share a game. It has no such
slots today; the sketch adds a watcher, a slot that follows a host's game,
beside the region version's two fields:

```ts
import { Rc, rcWith, release, retain } from "nish:rc"

// new fields, sized like the relay's other per-slot arrays
games: Rc<Game>[]
hasGame: boolean[]

// hello(), once the grant verifies: a new box, count 1, owned by the slot;
// `gameFromGrant` copies the reused grant's host as in §2.1. hello() and
// watch() run only on a slot release() has cleared, so `slot` holds no box
// here and the store drops no count
this.games[slot] = rcWith(g, gameFromGrant)
this.hasGame[slot] = true

// watch(), a second slot following `host`'s game: count 2. A host slot
// that never got past hello() holds the zero handle, so it is checked first
if (this.hasGame[host]) {
  retain(this.games[host])
  this.games[slot] = this.games[host]
  this.hasGame[slot] = true
}

// release(): whichever of the two lets go last frees the game
if (this.hasGame[slot]) {
  release(this.games[slot])
  this.hasGame[slot] = false
}
```

**Checker rules.** A box is a region with a count, and inside `f` the rule
is the region's with *box memory* for region memory: the reasons are the
same, because the box's memory stays put until the last `release` and then
goes all at once. Where the route is the region's, the row names the code
stage 2 shipped, its message widened to name the box. Where a box differs, the
code is new, and as in §2.2 it is a proposal.

| Route | Code |
| --- | --- |
| box memory stored into outer memory, a field, an element or a module-level binding: it reads freed memory after the last `release`. A number, `boolean` or `enum` is copied out, so `serve`'s `out[k] = s.payload[k]` is allowed | NL2609, widened |
| outer memory that is not a number, `boolean`, `enum` or string literal stored into box memory, by a store, a constructor argument or a literal | NL2610, widened |
| `borrow`'s or `borrowWith`'s `f` answers anything but a number, `boolean`, `enum` or a handle | NL2611, widened |
| `rc`'s or `rcWith`'s `f` (and the atomic pair's) answers anything but memory it allocated: `rcWith(g, (a) => a)` | NL2614, widened |
| `scope()`, `spawn`, a parallel body or a channel inside `f`, directly or through a callee | NL2612, widened |
| a value whose type holds an `Rc` at any depth crossing to another thread: a task's argument or answer, a parallel body's capture, element or result, a value sent on a channel. An `AtomicRc` may cross: its count is atomic, and its lock keeps two threads from entering the box at once. An `Rc` may not, because two threads that `retain` and `release` it without atomics lose counts, and a lost count frees a box that is still owned | **NL2788** (proposed) |
| growth of outer storage inside `f`, as for a region | NL2615, widened |
| a call the analysis has no facts for | NL2616, widened |
| `Arena.mark` or `Arena.used` inside `f` | NL2617, widened |
| `rc`, `rcWith`, `borrow`, `borrowWith`, `retain` or `release` on an `Rc` in a parallel body or a task's function, directly or through a callee; the atomic forms are allowed there | NL2351, its message gaining the names |
| `new Rc` or `new AtomicRc`: a box is made only by its four makers | **NL2789** (proposed) |

The runtime backs NL2788 as it backs NL2613: an `Rc`'s slot records its
thread, and `borrow`, `retain` and `release` on another thread panic.

**The three shapes.**

- *`new`*: a constructor run inside `rc`'s `f` is followed like a call; one
  that stores `this` into module state is NL2609, and `new Game(g.host)` with
  the grant's host is NL2610. `new Rc` is NL2789.
- *Every declarator of a `using`*: a box's last owner is not a block, so
  `using b = rc(f)` is NL2387 in every position, `using a = arena(), b = rc(f)`
  and `using b = rc(f), a = arena()` alike. A block that wants one release at
  its end writes `release` there.
- *`this` leaving a constructor*: `h.l = this` with `h` the `arg` is NL2609,
  and handing `this` to a callee that stores it is the same through the
  callee's facts.

**Runtime and ABI.** The region's table and swap, plus a count in each slot:
a 32-bit field, atomic for `AtomicRc`, whose lock is the entered flag taken
with a compare-and-swap. Prototype `c` measures a box as one `malloc` holding
session and payload together, which a real box cannot be (§6); `ca` measures
the atomic count. The ABI and every golden of a program that does not import
`nish:rc` stay as they are.

**`Secret<T>`.** The wipe rule says a holder wipes its key before the key is
dropped, and a box with several owners has no owner that knows it is the
one dropping it. So the box does it: `release` of a box whose root type
reaches a `Secret` zeroes the box's chunks before it frees them, through the
same volatile store `wipe` uses. Whether it does is known at compile time
from `T`, so `release` lowers to one of two runtime entries, and a box with
no `Secret` pays nothing. A box with one pays a `memset` of the box, which
for a session is a few hundred bytes. A single owner may still wipe first.

**`nish:net` buffers.** A box and a slot's buffers meet as a region and the
buffers do (§3), with one thing the count adds. A slot may hold a box handle,
a number, and two slots may share one, as the relay's watcher does. HTTP/2
streams sharing a session are the same case. The slot's reset then releases
its handle, not the box. The buffers stay outside every box: a slot buffer is
reused across connections, with its bytes zeroed on give-back, and a box
holding one would be NL2610. Data moves between them by copying, as `serve`
copies a payload out.

### 2.4 Counting every value

**Semantics.** Each object, array and string carries a count in a header
word. A store of a pointer retains the new value and releases the old one,
and leaving a scope releases its locals. A value is freed when its count
reaches zero, and freeing it releases what it points at. There is no API,
and the arena no longer frees anything. The program is the one it is today
less its `using a = arena()` blocks: about sixty in `std/` (crypto, TLS,
JSON) and some forty in `src/`, and each becomes a plain block, whose locals' releases at its end free
what it allocated and nothing a count still holds. One left behind is NL2790.

```ts
class Cache {
  byId: Map<i64, Session>
  order: i64[]
  head: i32 = 0
  held: i32 = 0
  constructor(live: i32) {
    this.byId = new Map<i64, Session>()
    this.order = new Array<i64>(live)
  }
  get(id: i64, out: u8[]): i32 {
    const hit = this.byId.get(id) // the local retains the session
    if (hit !== undefined) {
      return copyOut(hit, out) // the local's release at return leaves the table's count
    }
    if (this.held === this.order.length) {
      // the table's release: the count reaches zero, the session is freed,
      // and its release of `payload` frees the payload
      this.byId.delete(this.order[this.head])
    } else {
      this.held = this.held + 1
    }
    const s = new Session(id, payloadSize(id)) // count 1, the local's
    this.byId.set(id, s) // count 2; the local's release at return makes it 1
    this.order[this.head] = id
    this.head = (this.head + 1) % this.order.length
    return copyOut(s, out)
  }
}

/** Copies the payload into the connection's buffer. */
function copyOut(s: Session, out: u8[]): i32 {
  s.hits = s.hits + 1
  for (let k: i32 = 0; k < s.payload.length && k < out.length; k++) {
    out[k] = s.payload[k]
  }
  return s.payload.length
}
```

The relay needs only a field whose old value the next store releases:

```ts
// new field, sized like the relay's other per-slot arrays
games: (Game | null)[]

// hello(), once the grant verifies; `gameFromGrant` still copies the host,
// not for memory now, but because the relay reuses the grant's buffer for
// the next hello
this.games[slot] = gameFromGrant(g) // retains the new game, releases null

// release(): the last reference goes, and the game with it
this.games[slot] = null
```

**Checker rules.** A store or a scope exit is no longer a question for the
checker: the counts make each one safe. What it refuses is what would free
memory past a count, or keep a pointer the counts do not see. As in §2.2 the
codes are proposals.

| Route | Code |
| --- | --- |
| `using a = arena()`, `Arena.mark` or `Arena.used`, and `nish:region`'s `region`, `regionWith`, `free` and their kin: each frees or measures memory by position, not by count, and a release would free objects whose counts are not zero | **NL2790** (proposed) |

What it does not refuse, and why:

- *Foreign calls.* A `string` or `u8[]` argument to a `declare function` is
  borrowed today, not copied: C reads the bytes until it returns and may not
  keep the address (`docs/LANGUAGE.md` → "A `string` parameter: borrowed for
  the length of the call", "A `u8[]` parameter"). A function that keeps one
  takes a `CPtr` C made instead. So the caller's reference holds the argument
  through the call, a temporary's release falls after the call returns as an
  arena scope's does today, and nothing needs a code.

- *Cycles.* A parent and child that point at each other keep each other
  alive, and are never freed. A rule on types (a field whose type reaches its
  own class) would refuse every linked list and every tree with a parent
  pointer, and the leak is in only the ones that close a loop. The way out is
  a weak reference or a cycle collector, a second memory model. Neither is
  proposed; the leak would be recorded as the option's.
- *Threads.* A value that crosses to another thread has its count changed by
  two threads. The checker already sees every crossing and the type that
  crosses (the rules behind NL2613 and NL2691). Every class those types reach
  gets atomic counts, decided over the whole program, and the rest keep plain
  ones. That needs no code, but it makes the count's width depend on code
  far from the class.

**The three shapes.** None needs a rule. `new` answers a value with a count of
1, owned by the expression. `this` leaving a constructor is a store like any
other and retains. `using` keeps `scope()` and `lock()`, and `arena()` in any
declarator is NL2790: `using s = scope(), a = arena()` and
`using a = arena(), s = scope()` each get a negative test.

**Runtime and ABI.** A header word on each allocation, which changes
`nish_alloc_struct`, every array and string layout, and the ABI of every
exported function that takes one. Every store of a pointer gains a retain
and a release, and every golden with one moves (§5). Counts shared across
threads are atomic, at 2.09–5.74x on a pointer walk (§4). Freeing is now
`malloc`'s `free` per object, or a size-class free list the runtime keeps.

**`Secret<T>`.** A key is freed when its count reaches zero, at whichever
store or scope exit drops the last reference, and that may be far from the
code that knows it held a key. So the free does the wipe: a `Secret`'s
release, at zero, zeroes its value before it frees it. The type says which
releases those are, so no other free pays. An `expose` body's intermediates
are counted too, and are freed, unwiped, when it returns unless the body
wipes them, which the rule already requires.

**`nish:net` buffers.** A slot buffer is counted like everything else, and
the pool's free list holds a reference, so a buffer is never freed and the
pool behaves as it does today. Each `take`, `give` and handling of the buffer
adds a retain and a release to the hot path, and a buffer lent to a pending
send has to be retained until the send completes, so the runtime's I/O
calls gain retains. `giveSecret`'s zeroing stays as it is.

### 2.5 The four side by side

| | Regions (§2.1) | Safe reset (§2.2) | Opt-in `Rc<T>` (§2.3) | Counting every value (§2.4) |
| --- | --- | --- | --- | --- |
| What frees | `free(r)`, the owner's call | `evacuate(h)`, once the heap has bumped twice the live bytes | the last `release(b)` | the last reference's store or scope exit |
| Memory held, 100,000 live (§4) | 33.2 MB (`rs`) | 75.0 MB (`s`) | 22.8 MB (`c`, a box that cannot own what it allocates) | 24.0 MB (`g`) |
| Time a request, 100,000 live, vs today | 0.97x (`rs`) | 0.93x (`s`) | 0.84x (`c`), 0.95x atomic (`ca`) | 0.89x (`g`) |
| Pause | none | 20.0 ms a flip at 100,000 live | none | none (a long chain of releases at once) |
| New API | `nish:region` | `nish:evacuate` | `nish:rc` | none |
| Rules (codes) | NL2609–NL2618, shipped; §7's stage 2 maps §2.1's NL2556–NL2561 to them | NL2780–NL2787, with NL2612, NL2615–NL2617 and NL2351's message widened | NL2788–NL2789, with NL2609–NL2612, NL2614–NL2617 and NL2351's message widened | NL2790 |
| Across threads | refused (NL2613) | refused (NL2786) | `AtomicRc` only (NL2788) | atomic counts for what crosses |
| Programs that do not use it | `.ll` unchanged | `.ll` unchanged | `.ll` unchanged | every golden with a pointer store moves |
| Runtime needs | a slot table, a chunk size | a slot table and type layouts at runtime | a slot table and a count | a header word on every allocation |
| Cycles | freed with the region | freed by the next flip | leak | leak |
| `Secret<T>` | wipe before `free`; zero on `free` later (§3) | the walk zeroes each copied `Secret` | `release` zeroes a box whose type holds one | the free zeroes a `Secret` |
| `nish:net` slot buffers | stay slots | stay slots: they must not move | stay slots; a slot may hold a shared handle | counted, held by the pool's free list |

## 3. Interactions

This section is the regions' own. The other options meet `Secret<T>` and
`nish:net` buffers in their own sections (§2.2–§2.4), and §2.5 sets the four
side by side.

**`Secret<T>` and `nish:secret`.** A holder dropped, or released with its
arena, without `wipe()` leaves its key in memory (LANGUAGE.md, "What the rule
leaves out"). `free` is a release, so the rule does not change: a session that
holds a key wipes it before its region is freed. `free` does not zero chunks,
just as `using a = arena()`'s release does not. A later stage could zero a
region's chunks on `free` when the region's root type holds a `Secret`. That
needs no new rule, and it costs a `memset` of the region.

**`nish:net` slot buffers.** QUIC-3, H3-1 and H3-3 closed by moving every
per-connection buffer into a slot made once and reused
([security/quic.md](security/quic.md), [security/http3.md](security/http3.md)).
TLS-3 closed the same way ([security/tls.md](security/tls.md)). Regions do not
replace that, and nothing in `std/net` moves to them: a slot costs no `malloc`
and no handle check, and its cap is the configuration's. The records that are
still open, H1-3 (58 bytes per WebSocket accept) and H2-1 (664 bytes per HPACK
block), could later close with a region per connection, freed when the slot is
reset. *2026-11-08:* H2-1 closed another way, with the decoder's fields in
storage it owns (#473). *2026-11-17:* H1-3 closed the same way, with the
accept key and the 101 written into storage the slot keeps.

**`scope()` and pass scopes.** A pass scope inside `f` marks and releases in
the region (§2.1). A `scope()` inside `f` is refused (NL2559): its tasks would
allocate from their own threads' arenas and answer into the region.

**Spawn and parallel bodies.** A region belongs to the thread that made it,
like the arena it swaps. A value whose type holds a handle is refused where it
would cross to another thread (NL2560). A handle smuggled through an integer
reaches a slot whose recorded thread is not the caller's, and `enter` panics.
A parallel body or a task's function may not call `region`, `regionWith`,
`enter`, `enterWith` or `free` (NL2351).

The five calls are panic sites: `enter`, `enterWith` and `free` for the checks
above, `region` and `regionWith` for a full slot table. A `malloc` that
refuses is the `oom` kind, as for any arena allocation: listed with
`"allowed": true`, it never makes a function one that may panic. Stage 2 adds them to `docs/LANGUAGE.md`'s panic-site table as a kind
of their own, `region`, so under `--deny-panics` a call to one in a module of
the scope is NL2457, and a call from the scope into a function outside it that
reaches one is NL2458, as for every other kind ("The no-panic scope"). Its
negative is `tests/cases/reject_deny_panics_region`.

**wasm32 and wasi.** The `--profile wasi` route links `runtime.c` and the
units `scripts/build.sh`'s `halves` pairs with it (build.sh:152), so
`runtime-region.c`, paired there in stage 1, reaches wasi with no change of
its own. `malloc` and `free` are wasi-libc's, so a freed region's chunks are
reused by the next one. Linear memory never shrinks, so the peak stays
resident. That is enough for N9's other half, the client core's per-match
state: one region a match, freed when the match ends, so each match reuses
the last one's memory rather than adding to it.

The freestanding `--profile wasm` route is another matter. It links
`runtime-wasm.c` rather than `runtime.c`, with `-nostdlib`: one arena grown
by `memory.grow`, no chunk list, no `malloc` and no `free`, so a region's
chunks have nowhere to come from and nowhere to go back to. Regions are
refused there. The wasm route already greps the user's IR for
`@nish_aes_hw(` to add `runtime-aes.c` (build.sh:~394); stage 1 adds a grep
for `@nish_region_` beside it that exits 2 with a message naming `--profile
wasi`, rather than leaving the link to fail on an undefined symbol. A wasm32
guard in the compiler would not see this route, because it links IR compiled
for the host (`.claude/selfhost.md`, "Changing the runtime", #598).

## 4. The options, measured

`bench/wp46-memory/options.c` holds the same cache as §1 in C, once per option,
linked against `runtime/runtime.c` so the arena variants use today's
`nish_alloc_struct`.

| Variant | What it is |
| --- | --- |
| `a` | today: sessions bumped from the arena, never freed |
| `a2` | `a` again, the same functions compiled a second time under other names and picked at run time, for the noise band |
| `r` | a region per session, 64 KiB chunks, freed on eviction |
| `rs` | `r` with the first chunk sized to the root alone (the payload grows a second chunk, twice that or its own size), and allocated without the swap |
| `s` | safe reset: evacuate the live sessions once the arena passes twice their bytes |
| `c` | opt-in `Rc`: a `malloc`'d box holding session and payload, a retain and a release per request |
| `ca` | `c` with atomic counts |
| `g` | counting everything: session and payload counted apart, the response `malloc`'d, a retain and a release per reference the request loads (the session from the table, the payload from the session) |

Only `r` and `rs` carry a region's arena (an `rsession` around the session),
so every other variant's session is the 40 bytes it needs. Neither `r` nor
`rs` models the handle table: the thread, generation and entered checks are a
few loads and compares per `enter` that the figures leave out. `g` is a lower
bound on counting everything, because a compiler that cannot prove a field
read safe counts it too.

`bench/wp46-memory/rc-tax.c` measures the tax that counting puts on code that
only reads: a random walk over `n` arena objects, plain, with an inline
count (`rc`; at `-O2` the optimiser folds the increment and decrement and
keeps only the zero test, so it is what is left when a compiler sees both ends
of the pair), with a call per retain and release (`call`, as a compiler that does
not inline its runtime would emit), and with atomic counts.

```sh
npm run build && node bench/wp46-memory/run.mjs --rounds 9
```

Each round runs every variant once, in a fresh process, in an order shuffled
afresh for the round (seeded, so a rerun repeats it), so no variant always
follows the same one. A figure is the median over nine rounds. The ids change on every
request (xorshift), and every variant prints the same checksum of what it
served, which the script checks. The noise band is the median over rounds of
the gap between `a` and `a2`. A shared VM is noisy, and the band says how
noisy. The memory rows are medians too: the anonymous resident set at exit
(statm's resident less shared), the peak resident set (status's `VmHWM`,
which also counts the binary's own pages, about 1.6 MB), and the minor page
faults (`getrusage`'s `ru_minflt`). Figures are from one such run.

**Churn, 1,000 live** (`options <v> 2000000 1000`; noise band 13.7%):

| | `a` | `r` | `rs` | `s` | `c` | `ca` | `g` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ns/request | 278.3 | 218.9 | 205.4 | 217.2 | 186.5 | 194.2 | 184.4 |
| vs `a` | 1.00 | 0.79 | 0.74 | 0.78 | 0.67 | 0.70 | 0.66 |
| anonymous resident at exit | 323.1 MB | 4.6 MB | 0.46 MB | 0.92 MB | 0.37 MB | 0.37 MB | 0.38 MB |
| peak resident | 324.7 MB | 6.2 MB | 2.1 MB | 2.5 MB | 2.0 MB | 2.0 MB | 2.0 MB |
| minor faults | 78,958 | 1,187 | 188 | 6,458 | 166 | 166 | 168 |

**Churn, 100,000 live** (`options <v> 2000000 100000`; noise band 7.0%):

| | `a` | `r` | `rs` | `s` | `c` | `ca` | `g` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ns/request | 482.4 | 898.9 | 469.9 | 450.9 | 406.5 | 457.0 | 430.7 |
| vs `a` | 1.00 | 1.86 | 0.97 | 0.93 | 0.84 | 0.95 | 0.89 |
| anonymous resident at exit | 326.7 MB | 447.5 MB | 33.2 MB | 75.0 MB | 22.8 MB | 22.8 MB | 24.0 MB |
| peak resident | 328.3 MB | 449.1 MB | 34.8 MB | 76.6 MB | 24.4 MB | 24.4 MB | 25.6 MB |
| minor faults | 80,336 | 109,834 | 8,699 | 32,028 | 6,145 | 6,145 | 6,451 |

**Mostly hits, 1,000 live** (`options <v> 4000000 1000 2`, ids from twice the
cache; noise band 4.3%):

| | `a` | `r` | `rs` | `s` | `c` | `ca` | `g` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ns/request | 174.7 | 139.0 | 142.6 | 146.1 | 137.4 | 147.0 | 130.5 |
| vs `a` | 1.00 | 0.80 | 0.82 | 0.84 | 0.79 | 0.84 | 0.75 |
| anonymous resident at exit | 359.0 MB | 4.6 MB | 0.46 MB | 0.88 MB | 0.37 MB | 0.37 MB | 0.38 MB |
| peak resident | 360.6 MB | 6.2 MB | 2.1 MB | 2.5 MB | 2.0 MB | 2.0 MB | 2.0 MB |
| minor faults | 87,715 | 1,187 | 187 | 7,043 | 165 | 165 | 167 |

In the run's last round, the evacuation's longest pause was 0.29 ms over 761
flips at 1,000 live, and 20.0 ms over 9 flips at 100,000 live.

**The counting tax** (`rc-tax <v> <n> <steps>`):

| objects | noise band | `plain` | `rc` | `call` | `atomic` |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1,024 | 1.3% | 2.38 ns | 1.13x | 1.42x | 5.74x |
| 1,048,576 | 10.1% | 22.06 ns | 1.21x | 1.87x | 2.09x |

What the figures say:

- **Speed does not decide it.** At 1,000 live every bounded option beats
  today by 16–34%, past the 13.7% and 4.3% bands. The likely cause, a
  hypothesis the fault counts support rather than prove: the leaking arena
  touches a new page every few requests, 78,958 minor faults against 166–188
  for `c` and `rs`, and the bounded ones reuse warm memory. The 0.15 s
  between `a` and `rs` over the run comes to 1.85 µs per extra fault, a
  plausible price for a fault that zeroes a fresh page. At
  100,000 live, where the band is 7.0%, the picture splits: `c` is 16% faster
  than today and `g` 11%, past the band, while `rs` (0.97x), `s` and `ca` are
  inside it, no different from today on this run. `rs` is 15.6% slower than
  `c` there (469.9 / 406.5 ns): it makes two `malloc`s a session where `c` makes one, and touches
  some 104 more bytes. The real region adds the handle checks `rs` leaves out.
- **Memory decides it.** `rs`, `c` and `g` hold the live set and little else:
  0.4–0.5 MB at 1,000 live, 23–33 MB at 100,000, where `rs` pays about 104
  bytes a region over `c`. The evacuation holds 1.9–2.3 times what `rs` holds
  (0.92 MB and 75.0 MB) and pauses for a time that grows with the live set. A
  region with 64 KiB chunks (`r`) is worse than today at 100,000 live,
  447.5 MB and 1.86x, which is why the region's first chunk is sized to its
  first allocation.
- **Counting everything taxes code that never frees.** A walk through
  counted pointers costs 1.42–1.87x when each retain and release is a call,
  and 2.09–5.74x when the counts are atomic, in every program, not only the
  servers that need it. The inline `rc` figure, 1.13x over 1,024 objects (band
  1.3%) and 1.21x over a million (band 10.1%), is the best case: the optimiser
  folded the pair to a zero test, which it can do only where it sees both ends
  of it in one function.

## 5. WP33: no golden moves for a program that does not use it

A module's `.ll` declares only the runtime functions it calls:
`tests/cases/add.ll` declares two functions, and `mem_using_arena.ll` ten.
The region's declarations (`nish_region_new`, `_enter`, `_leave`, `_free`)
therefore appear only in a program that imports `nish:region`, and the chunk
size change lives in `nish_arena_grow`'s body in `runtime/runtime.c`, which no
golden contains. Regions keep WP33's rule. The stage that builds them checks
it with a full `npm test` in which no `tests/cases/*.ll` is updated, and records
`bench/instructions.json` before and after, since the runtime's code size can
move it. The code size has a ratchet of its own: `tests/runtime-budgets.js`
holds `runtime/runtime.c`'s `.text` at `RUNTIME_TEXT_BUDGET` (3,684 B) and
`RUNTIME_THREADS_TEXT_BUDGET` (3,885 B), and both measure exactly at their
ceilings today, so stage 1 raises them by what the chunk-size read adds and
records the new figures beside them.

The safe reset keeps it as well, for the same reason. `Rc<T>` keeps it. Counting
every value does not: every store of a pointer gains a retain and a release, so
every golden with a pointer store moves, along with `nish_alloc_struct`'s
inlined path.

## 6. Decision

**Regions, as in §2.1.** They bound memory to the live set (33.2 MB for
100,000 sessions where today grows without bound, at 0.97x today's time per
request, inside that run's 7.0% band). The bound holds for regions the program
frees: a handle stored only inside a region that is then freed is lost with
it, and the region it names leaks, as a `malloc`'d pointer kept only in freed
memory does. A program that nests regions frees the inner ones first. They leave the `.ll` of a program that
does not use them unchanged and add no time to any of its paths, though the
runtime's `.text` grows by the region unit and the chunk-size read (stage 1's
budgets). They reuse the arena block's rule and its codes, and leave the
arena's ABI as it is.

Sizing `rs`'s first chunk to the root alone, as a real region must, rather
than to the whole session, does not change the recommendation. It costs
memory, 33.2 MB where the earlier prototype held 27.6 MB (and measured
1.07x today's time, in a run whose band was 1.0%), and moves `rs` further
from `c`, but it leaves `rs` bounded and no slower than today, while
the options it is weighed against lose on memory, on pauses or on every
program's time.

**Rejected:**

- **A safe arena reset.** Making it safe needs the region's rule anyway, and on
  top of that it holds 1.9–2.3 times what `rs` holds and pauses for a time
  proportional to it: 20 ms at 100,000 live sessions, more than a game tick.
  It also needs type layouts at runtime, which nothing else needs.
- **Counting every value.** It taxes every program for the servers that need
  it: 1.42–1.87x on a pointer walk with calls and up to 5.74x with atomic counts,
  every golden moves, the ABI of every exported function changes, and cycles
  leak without a second collector.
- **`Rc<T>` now.** Its prototype `c` measured 13.5% faster than `rs` at
  100,000 live and 10.4 MB smaller, but only because it packs the session and
  its payload into one `malloc` whose size the prototype knows. A real box
  has to own whatever its constructor allocates, which makes it a region with
  a count, with the region's arena, its second chunk and its allocation path.
  The count buys sharing a value between several owners, which the cache and
  the relay do not need. A single owner frees its region directly. `Rc<T>` stays
  possible on top of regions (§7, not in this work package).

## 7. Stages

| Stage | What | Files | Negative tests | `src/` may use it from |
| --- | --- | --- | --- | --- |
| 1 | The runtime. The region table, `nish_region_new`/`_enter`/`_leave`/`_free`, the thread, generation and entered checks, the region chunk size. A C test that frees a hundred thousand regions and reads RSS flat. | `runtime/runtime-region.c` (new; paired in `scripts/build.sh`'s `halves` and `src/driver/run-cache.ts`'s `runtimeUnits()` in one commit), `runtime/runtime.c` (`nish_arena_grow`), `scripts/build.sh --profile wasm`'s refusal of IR that names `@nish_region_`, `tests/runtime-budgets.js`: a ceiling row for the new unit, and `RUNTIME_TEXT_BUDGET` (3,684 B) and `RUNTIME_THREADS_TEXT_BUDGET` (3,885 B) raised by what the chunk-size read adds to `nish_arena_grow`, since both measure exactly at their ceilings today | a zero handle panics in `enter`, `enterWith` and `free`; a stale handle panics, `free` twice included; `free` of an entered region panics; `enter` and `enterWith` of a region already entered panic, directly and through a nested `enter`; a handle from another thread panics; `--profile wasm` of IR that calls `nish_region_new` exits 2 with its message | — (no construct) |
| 2 | The language. `nish:region` with its codes as shipped: NL2609 (§2.1's NL2556), NL2610 (NL2557), NL2611 (NL2558), NL2612 (NL2559), NL2613 (NL2560), NL2614 (NL2561), NL2615 (growth of outer storage, in place of NL2422 and its siblings), NL2616 (no facts, in place of NL2425), NL2617 (`Arena.mark` or `Arena.used` inside `f`, in place of NL2426; RT-45: `release` and `reset` are gone, NL2244), NL2618 (`new Region`), and NL4015 (`--emit-ts` refuses `nish:region`). NL2556–NL2561, the numbers §2.1 and §3 use, went to other rules before this stage landed and are stale here. NL2351's message, widened to name `region`, `regionWith`, `enter`, `enterWith` and `free`, its lowering, the guide page, `docs/LANGUAGE.md`'s section, and the cookbook entry. | `src/` (the builtin module, the checker rule beside `src/analysis/escape.ts`'s arena rule, `src/features/parallel/parallel.ts`'s `arenaMessage`, codegen), `src/codegen/runtime.ts` and the cookbook's runtime prelude (`docs/cookbook/regen.sh`), `runtime/nish.d.ts`, `runtime/nish.mjs`, `std/region.ts` if it carries source like `nish:secret`, `tests/cases/` with the differential goldens (`node tests/differential/goldens.js --update`), `tests/self/goldens/checked.txt` and `checked-self.txt` (`node tests/self/goldens.js --update`), `docs/LANGUAGE.md`, `docs/guide/` | one per code, plus the three shapes: a constructor reached by `new` that stores `this` into module state; `using` of `region()` as each declarator; `h.l = this` with `h` the `arg`; NL2561's `region(() => moduleValue)` and `regionWith(g, (a) => a)`; NL2560's handle in a field of a task's argument, in a task's answer, in a `Map` sent on a channel and in a parallel body's capture; NL2351's `enter` in a spawned function and through a callee of a parallel body; NL2422's growth of outer storage inside `f`: `out.push` inside `serve`, `Map.set` and `Set.add` on an outer collection, and each through a callee; NL2557's outer string as a constructor argument and inside a literal; `reject_deny_panics_region`; then a negative golden after `churn()` for each element type the rule leaves out (`.claude/selfhost.md`, "Soundness rules that review keeps missing", #520) | the first release cut after stage 2 merges (0.19.0 at the earliest, against today's 0.18.0 seed) |
| 3 | The proof. The §1 server rewritten with regions, as a `tests/link` soak that reads `Arena.mark()` and anonymous resident memory flat across 2,000,000 requests, and WP34 N9's game-server note closed. | `bench/wp46-memory/`, `tests/link/`, `docs/wp34-network-stack.md` | — | — |

The compiler itself has no long-lived state and does not need regions; the
column says only when the rolling freeze would allow it.

### 7.1 Stage 3, measured

`node bench/wp46-memory/run.mjs` runs `sessions.ts`, a byte-for-byte copy of
it, and `sessions-region.ts` in 9 interleaved rounds of 2,000,000 requests
each, a checkpoint every 250,000. Memory is the median over the rounds at each
checkpoint: anonymous resident bytes, and how far `Arena.mark()` has moved
since the first checkpoint. Time is wall time over requests, start-up
included; the noise band is the baseline against its own copy.

| | 1,000 live | 100,000 live |
| --- | ---: | ---: |
| ns/request, baseline | 452 | 549 |
| ns/request, regions | 438 (0.97x) | 613 (1.12x) |
| noise band | 3.2% | 4.6% |
| baseline anon, 250k → 2M requests | 42.5 MB → 337.7 MB | 57.6 MB → 361.8 MB |
| baseline mark moved by 2M | 295,202,656 B | 295,091,616 B |
| regions anon, 250k → 2M requests | 761,856 B at every checkpoint | 48.0 MB → 57.3 MB by 750k, then +12,288 B to 2M |
| regions mark moved by 2M | 0 | −10,498,048 B once by 500k, then 0 |

At 1,000 live the regions server is flat from the first checkpoint. At
100,000 it warms up first: the cache's `Map` leaves a dead entry per delete
until it rebuilds, so its table grows to about 2.7 times the live set before
it compacts in place and stops growing (the one move of the mark, downward),
and malloc's free lists settle under the regions' chunks over a few turnovers.
The soak counts its checkpoints from eight turnovers of the live set, rounded
up to a checkpoint. The checked-in test runs 1,000 live, where that is
100,000 requests; run by hand at 100,000 live
(`<soak binary> 2000000 100000`), it is 800,000 requests, and in that one run
the 1,200,000 after it moved anonymous memory 53,248 B, against the 512 KiB
bound. The table's +12,288 B is the bench's median from 750,000 on, so the
two differ by run and by starting point, both far inside the bound. The growth
is a bounded warm-up, not a leak: no checkpoint past it moves the mark.

Regions cost nothing measurable at 1,000 live and 12% at 100,000, outside the
noise band. The likely cause, not measured here: each session's region is a
chunk of its own, so 100,000 of them spread over more cache lines and pages
than the same sessions packed in one arena.

## Not in this work package

- `Rc<T>` on top of regions, for a value with several owners.
- Zeroing a region's chunks on `free` when its root holds a `Secret` (§3).
- Moving `std/net`'s slot pools to regions; they stay slots (§3).
- A region per connection for H1-3 or H2-1: both were fixed without one,
  H2-1 by #473 and H1-3 by writing the accept key into storage the slot keeps.
