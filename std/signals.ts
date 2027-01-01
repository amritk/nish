/**
 * `nish/signals` — reactive state for a native program: signals an app writes,
 * computeds derived from them, effects that run again when something they read
 * changed, lists that stamp what is written, and handlers an event calls.
 *
 *     import { Rt, signal, Signal, Store, TextBuf } from "nish/signals"
 *
 *     class App {
 *       count: Signal<i32>
 *       store: Store<App>
 *
 *       constructor(rt: Rt) {
 *         this.count = signal(rt, 0)
 *         this.store = new Store<App>(rt, rt.addStore(update))
 *       }
 *     }
 *
 *     const APP = new Array<App | null>(1)
 *
 *     const update = (_rt: Rt, node: i32): boolean => {
 *       const app = APP[0]
 *       return app !== null && app.store.update(node)
 *     }
 *
 *     const label = (app: App, out: TextBuf): void => {
 *       out.i32(app.count.get())
 *       out.str(" clicks")
 *     }
 *
 *     export const main = (): i32 => {
 *       const app = new App(new Rt())
 *       APP[0] = app
 *       const text = app.store.computedStr(app, label)
 *       console.log(text.get().toStr())  // 0 clicks
 *       app.count.set(3)
 *       console.log(text.get().toStr())  // 3 clicks
 *       return 0
 *     }
 *
 * **A derivation is a top-level function and its context**, because Nish has no
 * closure that captures. A `Store<C>` holds both for one context type `C`, and
 * the bridge an app registers with `addStore` is how the runtime, which knows
 * only node numbers, gets back to that store.
 *
 * **An unchanged value stops there.** A computed that comes out equal to its
 * last value re-runs nothing below it, and writing an equal value to a signal
 * is accepted and runs nothing.
 *
 * **Misuse answers `false` or `Err`, and never stops the program.** A handle
 * carries the generation of its node, so one kept past `dispose` is refused
 * even after the slot holds another node.
 *
 * Ported from alien-signals 3.2.1 (https://github.com/stackblitz/alien-signals).
 * Copyright (c) 2024-present Johnson Chu. Used under the MIT License; see std/LICENSE-alien-signals.
 *
 * `link`, `unlink`, `propagate`, `checkDirty`, `shallowPropagate`,
 * `isReadThisRun` (upstream's `isValidLink`) and the flags they read are ported
 * from its `createReactiveSystem`, over flat columns where upstream has objects.
 * `purge` (its `purgeDeps`), `notify`, `unwatched`, `runEffect` (its `run`),
 * `flush`, `begin` and `end` (its `startBatch` and `endBatch`), the signal
 * branch of `refresh` (its `updateSignal`) and `Store.update` (its
 * `updateComputed`) follow its `esm/index.mjs`. The free lists, owner tree,
 * scopes, handles and text buffers are written here.
 */

// A node's state, as upstream's `ReactiveFlags`. CHECK is set while the node
// runs, and RECURSED and PENDING tell a mark made by a walk from one made by
// the run itself.
const MUTABLE: i32 = 1
const WATCHING: i32 = 2
const CHECK: i32 = 4
const RECURSED: i32 = 8
const DIRTY: i32 = 16
const PENDING: i32 = 32
// On a scope only, which none of the flags above concern: it is entered.
const OPEN: i32 = 64

// What a node is. A freed node keeps its kind, because it is reused for the
// same kind only. Every kind from `COMPUTED_I32` up is a computed.
const SIGNAL: i32 = 0
const EFFECT: i32 = 1
const SCOPE: i32 = 2
const HANDLER: i32 = 3
const COMPUTED_I32: i32 = 4
const COMPUTED_F64: i32 = 5
const COMPUTED_BOOL: i32 = 6
const COMPUTED_TEXT: i32 = 7

// The largest count a column reaches, so that every sum below is proven.
const MAX: i32 = 1000000000

/**
 * The bridge an app writes for each store: a top-level function that finds the
 * store, calls its `update` with the node, and answers what that answered.
 */
export type Updater = (rt: Rt, n: i32) => boolean

// The nil node or link, typed so that it is an i32 under `--number-mode f64` too.
const NIL: i32 = 0

// Every read and write of a column goes through these two, so that no index
// is a panic site. Slot 0 of every column is the nil node or link.
const at = (a: i32[], i: i32): i32 => {
  if (i < 0 || i >= toI32(a.length)) {
    return 0
  }
  return a[i]
}

// Slot 0 is the null node, which takes no write.
const put = (a: i32[], i: i32, v: i32): void => {
  if (i > 0 && i < toI32(a.length)) {
    a[i] = v
  }
}

// Counters are bounded here, where the checker can see the operand's range.
const up = (n: i32): i32 => (n < MAX ? n + 1 : n)
const down = (n: i32): i32 => (n > 0 ? n - 1 : 0)

// Writes past the end append, so a list that empties keeps its capacity.
const setAt = <T>(a: T[], i: i32, v: T): void => {
  if (i >= 0 && i < toI32(a.length)) {
    a[i] = v
  } else {
    a.push(v)
  }
}

// A place in the queue: a node, and above it the generation it had.
const ticket = (n: i32, gen: i32): i64 => (toI64(gen) << 32) | toI64(n)

const reverse = (a: i64[], from: i32, to: i32): void => {
  let i = from
  let j = to
  while (i >= 0 && j >= 0 && i < j && i < toI32(a.length) && j < toI32(a.length)) {
    const swap = a[i]
    a[i] = a[j]
    a[j] = swap
    i = i + 1
    j = j - 1
  }
}

const never = (_rt: Rt, _n: i32): boolean => false

const startFlags = (kind: i32): i32 => {
  if (kind >= COMPUTED_I32) {
    return MUTABLE | DIRTY
  }
  if (kind === EFFECT) {
    return WATCHING
  }
  return kind === SIGNAL ? MUTABLE : 0
}

/**
 * One reactive graph. Everything made on it lives until its own `dispose`, its
 * owner's, or `close`.
 */
export class Rt {
  // Nodes, one column per field. Index 0 is no node, and owns what has no other owner.
  private flags: i32[] = []
  private kind: i32[] = []
  private gen: i32[] = []
  private deps: i32[] = []
  private depsTail: i32[] = []
  private subs: i32[] = []
  private subsTail: i32[] = []
  private store: i32[] = []
  private slot: i32[] = []
  private owner: i32[] = []
  private owned: i32[] = []
  private ownNext: i32[] = []
  private ownPrev: i32[] = []

  // Links, laid out alike. Each is in its reader's list of dependencies and in
  // its dependency's list of subscribers.
  private linkDep: i32[] = []
  private linkSub: i32[] = []
  private prevDep: i32[] = []
  private nextDep: i32[] = []
  private prevSub: i32[] = []
  private nextSub: i32[] = []
  private linkRun: u32[] = []
  // Free nodes, one list per store and kind, so a reused node keeps its store slot.
  private freeNode: i32[] = []
  private claimed: boolean[] = []
  private updaters: Updater[] = []

  // The effects due to run, from `queueHead` on, each a `ticket`: by its turn
  // the slot may be another's.
  private queue: i64[] = []
  // One stack for every walk. `walkTop` is where a walk started from inside
  // another one's derivation may begin.
  private walk: i32[] = []
  private dropped: i32[] = []
  // The owner each running effect goes back to, one entry per `runDepth`.
  private resume: i32[] = []
  // The entered scopes, and the owner each one goes back to. A scope disposed
  // while entered leaves a 0, so the entries above it keep their places.
  private openScope: i32[] = []
  private openFrom: i32[] = []

  // The counters come after every array, which keeps padding out of the object.
  private freeLink: i32 = 0
  private queueHead: i32 = 0
  private queueLength: i32 = 0
  private walkTop: i32 = 0
  private droppedLength: i32 = 0
  private active: i32 = 0
  private current: i32 = 0
  private batchDepth: i32 = 0
  private runDepth: i32 = 0
  private run: u32 = 0
  private openLength: i32 = 0
  // Where the running effect or handler began entering scopes: it can leave no
  // scope that was entered before it.
  private openBase: i32 = 0
  // Last and together, so the two share one padded word.
  private dropping: boolean = false
  private closed: boolean = false

  /** Makes an empty graph, with no store. */
  constructor() {
    this.addColumns(0, 0, 0)
    // Link 0 is the null link, as node 0 is the null node.
    this.takeLink()
    // Store 0 holds what no app function computes: signals and scopes.
    this.claim(this.addStore(never))
  }

  private addColumns(kind: i32, store: i32, slot: i32): void {
    this.flags.push(NIL)
    this.kind.push(kind)
    this.gen.push(toI32(1))
    this.deps.push(NIL)
    this.depsTail.push(NIL)
    this.subs.push(NIL)
    this.subsTail.push(NIL)
    this.store.push(store)
    this.slot.push(slot)
    this.owner.push(NIL)
    this.owned.push(NIL)
    this.ownNext.push(NIL)
    this.ownPrev.push(NIL)
  }

  /**
   * Registers the bridge of one store.
   *
   * @param update - the function that hands a node to that store's `update`.
   * @returns the number to make the `Store` with.
   */
  addStore(update: Updater): i32 {
    this.updaters.push(update)
    this.claimed.push(false)
    for (let k: i32 = 0; k < 8; k = k + 1) {
      this.freeNode.push(NIL)
    }
    return toI32(this.updaters.length) - 1
  }

  /**
   * Takes a store's number for one `Store`. A second store under it would
   * answer for the first one's nodes, so the second is refused, as is a number
   * `addStore` never gave.
   *
   * @internal
   */
  claim(id: i32): boolean {
    if (id < 0 || id >= toI32(this.claimed.length) || this.claimed[id]) {
      return false
    }
    this.claimed[id] = true
    return true
  }

  /** Where a store keeps its free nodes of this kind, or -1 for a store nobody registered. */
  private freeListOf(kind: i32, store: i32): i32 {
    if (store < 0 || store >= toI32(this.updaters.length) || store > 100000000 || kind < 0 || kind > 7) {
      return -1
    }
    return store * 8 + kind
  }

  /**
   * A node of this store and kind: a freed one, whose slot it keeps, else a new one bound to `slot`.
   * 0 when the graph may not change now, or has no such store.
   *
   * @internal
   */
  node(kind: i32, store: i32, slot: i32): i32 {
    const list = this.freeListOf(kind, store)
    if (list < 0 || !this.canChange()) {
      return 0
    }
    let n = at(this.freeNode, list)
    if (n !== 0) {
      if (list < toI32(this.freeNode.length)) {
        this.freeNode[list] = at(this.ownNext, n)
      }
    } else {
      n = toI32(this.flags.length)
      if (n >= MAX) {
        return 0
      }
      this.addColumns(kind, store, slot)
    }
    this.adopt(n)
    return n
  }

  /**
   * Where in its store node `n` keeps its context, function and value.
   *
   * @internal
   */
  slotOf(n: i32): i32 {
    return at(this.slot, n)
  }

  /** @internal */
  kindOf(n: i32): i32 {
    return at(this.kind, n)
  }

  /** @internal */
  storeOf(n: i32): i32 {
    return at(this.store, n)
  }

  /** @internal */
  genOf(n: i32): i32 {
    return at(this.gen, n)
  }

  private adopt(n: i32): void {
    const owner = this.current
    const first = at(this.owned, owner)
    put(this.flags, n, startFlags(at(this.kind, n)))
    put(this.owner, n, owner)
    put(this.ownPrev, n, 0)
    put(this.ownNext, n, first)
    put(this.ownPrev, first, n)
    setAt(this.owned, owner, n)
  }

  /**
   * Whether anything may be written, made or disposed now. A computed only
   * reads: one that did more would change the lists `checkDirty` is walking.
   *
   * @internal
   */
  canChange(): boolean {
    return !this.closed && !this.computing()
  }

  private computing(): boolean {
    return this.active !== 0 && at(this.kind, this.active) >= COMPUTED_I32
  }

  /**
   * Whether node `n` is still the one a handle of generation `gen` was made for.
   *
   * @internal
   */
  live(n: i32, gen: i32): boolean {
    return n > 0 && at(this.gen, n) === gen
  }

  // ---- links ----

  private link(dep: i32, sub: i32): void {
    const before = at(this.depsTail, sub)
    if (before !== 0 && at(this.linkDep, before) === dep) {
      return
    }
    const after = before !== 0 ? at(this.nextDep, before) : at(this.deps, sub)
    if (after !== 0 && at(this.linkDep, after) === dep) {
      this.stamp(after)
      put(this.depsTail, sub, after)
      return
    }
    const last = at(this.subsTail, dep)
    if (last !== 0 && at(this.linkSub, last) === sub && this.stamped(last)) {
      return
    }
    const l = this.takeLink()
    if (l === 0) {
      return
    }
    put(this.linkDep, l, dep)
    put(this.linkSub, l, sub)
    put(this.prevDep, l, before)
    put(this.nextDep, l, after)
    put(this.prevSub, l, last)
    put(this.nextSub, l, 0)
    this.stamp(l)
    put(this.depsTail, sub, l)
    put(this.subsTail, dep, l)
    put(this.prevDep, after, l)
    if (before !== 0) {
      put(this.nextDep, before, l)
    } else {
      put(this.deps, sub, l)
    }
    if (last !== 0) {
      put(this.nextSub, last, l)
    } else {
      put(this.subs, dep, l)
    }
  }

  private stamp(l: i32): void {
    if (l >= 0 && l < toI32(this.linkRun.length)) {
      this.linkRun[l] = this.run
    }
  }

  private stamped(l: i32): boolean {
    return l >= 0 && l < toI32(this.linkRun.length) && this.linkRun[l] === this.run
  }

  private takeLink(): i32 {
    const l = this.freeLink
    if (l !== 0) {
      this.freeLink = at(this.nextDep, l)
      return l
    }
    if (toI32(this.linkDep.length) >= MAX) {
      return 0
    }
    this.linkDep.push(NIL)
    this.linkSub.push(NIL)
    this.prevDep.push(NIL)
    this.nextDep.push(NIL)
    this.prevSub.push(NIL)
    this.nextSub.push(NIL)
    this.linkRun.push(toU32(0))
    return toI32(this.linkDep.length) - 1
  }

  /** Removes a link, frees it, and answers the subscriber's next one. */
  private unlink(l: i32): i32 {
    const dep = at(this.linkDep, l)
    const sub = at(this.linkSub, l)
    const before = at(this.prevDep, l)
    const after = at(this.nextDep, l)
    const older = at(this.prevSub, l)
    const newer = at(this.nextSub, l)
    put(this.prevDep, after, before)
    if (at(this.depsTail, sub) === l) {
      put(this.depsTail, sub, before)
    }
    if (before !== 0) {
      put(this.nextDep, before, after)
    } else {
      put(this.deps, sub, after)
    }
    if (newer !== 0) {
      put(this.prevSub, newer, older)
    } else {
      put(this.subsTail, dep, older)
    }
    if (older !== 0) {
      put(this.nextSub, older, newer)
    } else {
      put(this.subs, dep, newer)
      if (newer === 0) {
        this.unwatched(dep)
      }
    }
    put(this.nextDep, l, this.freeLink)
    this.freeLink = l
    return after
  }

  // A computed nobody reads any more lets its own deps go. The list keeps a
  // long chain of them from recursing once per node.
  private unwatched(n: i32): void {
    if (at(this.kind, n) < COMPUTED_I32 || at(this.deps, n) === 0) {
      return
    }
    put(this.flags, n, MUTABLE | DIRTY)
    put(this.depsTail, n, 0)
    setAt(this.dropped, this.droppedLength, n)
    this.droppedLength = up(this.droppedLength)
    if (this.dropping) {
      return
    }
    this.dropping = true
    while (this.droppedLength > 0) {
      this.droppedLength = down(this.droppedLength)
      this.purge(at(this.dropped, this.droppedLength))
    }
    this.dropping = false
  }

  /** Drops the deps the last run did not read. */
  private purge(n: i32): void {
    const tail = at(this.depsTail, n)
    let l = tail !== 0 ? at(this.nextDep, tail) : at(this.deps, n)
    while (l !== 0) {
      l = this.unlink(l)
    }
  }

  // ---- marking ----

  private propagate(first: i32, innerWrite: boolean): void {
    let l = first
    let next = at(this.nextSub, l)
    const base = this.walkTop
    let depth = base
    while (l !== 0) {
      const sub = at(this.linkSub, l)
      let flags = at(this.flags, sub)
      if ((flags & (CHECK | RECURSED | DIRTY | PENDING)) === 0) {
        put(this.flags, sub, flags | PENDING | (innerWrite ? RECURSED : 0))
      } else if ((flags & (CHECK | RECURSED)) === 0) {
        flags = 0
      } else if ((flags & CHECK) === 0) {
        put(this.flags, sub, (flags & ~RECURSED) | PENDING)
      } else if ((flags & (DIRTY | PENDING)) === 0 && this.isReadThisRun(l, sub)) {
        put(this.flags, sub, flags | RECURSED | PENDING)
        flags = flags & MUTABLE
      } else {
        flags = 0
      }
      if ((flags & WATCHING) !== 0) {
        this.notify(sub)
      }
      const below = (flags & MUTABLE) !== 0 ? at(this.subs, sub) : NIL
      if (below !== 0) {
        const sibling = at(this.nextSub, below)
        l = below
        if (sibling !== 0) {
          setAt(this.walk, depth, next)
          depth = up(depth)
          next = sibling
        }
      } else {
        l = next
        while (l === 0 && depth > base) {
          depth = down(depth)
          l = at(this.walk, depth)
        }
        next = at(this.nextSub, l)
      }
    }
  }

  private isReadThisRun(l: i32, sub: i32): boolean {
    let k = at(this.depsTail, sub)
    while (k !== 0) {
      if (k === l) {
        return true
      }
      k = at(this.prevDep, k)
    }
    return false
  }

  /** Marks the direct subscribers of a changed node dirty. */
  private shallowPropagate(first: i32): void {
    let l = first
    while (l !== 0) {
      const sub = at(this.linkSub, l)
      const flags = at(this.flags, sub)
      if ((flags & (PENDING | DIRTY)) === PENDING) {
        put(this.flags, sub, flags | DIRTY)
        if ((flags & (WATCHING | CHECK)) === WATCHING) {
          this.notify(sub)
        }
      }
      l = at(this.nextSub, l)
    }
  }

  // Queues an effect after the effects that own it, because re-running an
  // owner disposes it. An owner that is running is passed over: it is not
  // waiting for a turn, and a place in the queue would run it again.
  private notify(effect: i32): void {
    const first = this.queueLength
    let n = effect
    while (n !== 0 && (at(this.flags, n) & WATCHING) !== 0) {
      if ((at(this.flags, n) & CHECK) === 0) {
        put(this.flags, n, at(this.flags, n) & ~WATCHING)
        setAt(this.queue, this.queueLength, ticket(n, at(this.gen, n)))
        this.queueLength = up(this.queueLength)
      }
      n = at(this.owner, n)
    }
    reverse(this.queue, first, down(this.queueLength))
  }

  /** Settles whether a pending node really changed, re-running what it must on the way. */
  private checkDirty(first: i32, start: i32): boolean {
    const base = this.walkTop
    let l = first
    let sub = start
    let depth = base
    let dirty = false
    while (l !== 0) {
      const dep = at(this.linkDep, l)
      const flags = at(this.flags, dep)
      let below = NIL
      if ((at(this.flags, sub) & DIRTY) !== 0) {
        dirty = true
      } else if ((flags & (MUTABLE | DIRTY)) === (MUTABLE | DIRTY)) {
        this.walkTop = depth
        dirty = this.refresh(dep)
      } else if ((flags & (MUTABLE | PENDING)) === (MUTABLE | PENDING)) {
        below = at(this.deps, dep)
      }
      if (below !== 0) {
        setAt(this.walk, depth, l)
        depth = up(depth)
        l = below
        sub = dep
      } else {
        l = dirty ? 0 : at(this.nextDep, l)
        while (l === 0 && depth > base) {
          depth = down(depth)
          const from = at(this.walk, depth)
          if (dirty) {
            this.walkTop = depth
            dirty = this.refresh(sub)
          } else {
            put(this.flags, sub, at(this.flags, sub) & ~PENDING)
          }
          sub = at(this.linkSub, from)
          if (!dirty) {
            l = at(this.nextDep, from)
          }
        }
      }
    }
    this.walkTop = base
    return dirty
  }

  // ---- running ----

  /** Calls a node's bridge, and answers whether its value changed. */
  private callStore(n: i32): boolean {
    const s = at(this.store, n)
    if (s < 0 || s >= toI32(this.updaters.length)) {
      return false
    }
    return this.updaters[s](this, n)
  }

  /**
   * Re-runs a computed. An unchanged value stops here: nothing below it is
   * marked. A signal's value is stored already, so it is only marked as read.
   */
  private refresh(n: i32): boolean {
    if (at(this.kind, n) === SIGNAL) {
      put(this.flags, n, MUTABLE)
      this.shallowPropagate(at(this.subs, n))
      return true
    }
    const outer = this.active
    put(this.depsTail, n, 0)
    put(this.flags, n, MUTABLE | CHECK)
    this.active = n
    this.run = this.run + 1
    const changed = this.callStore(n)
    // No check that `outer` is alive: a computed may not dispose anything.
    this.active = outer
    put(this.flags, n, at(this.flags, n) & ~CHECK)
    this.purge(n)
    if (changed) {
      this.shallowPropagate(at(this.subs, n))
    }
    return changed
  }

  /**
   * Runs an effect, whose owned nodes from the run before are disposed first.
   *
   * @internal
   */
  runEffect(n: i32): void {
    const gen = at(this.gen, n)
    const outer = this.active
    const outerGen = at(this.gen, outer)
    const depth = this.runDepth
    setAt(this.resume, depth, this.current)
    // Before the disposing: `forgetOwner` repairs `resume` only below `runDepth`,
    // and the interrupted owner may be one of the nodes that go.
    this.runDepth = up(depth)
    this.disposeOwned(n)
    put(this.depsTail, n, 0)
    put(this.flags, n, WATCHING | CHECK)
    this.active = n
    this.current = n
    this.run = this.run + 1
    this.runBody(n, outer, outerGen)
    this.runDepth = depth
    this.current = at(this.resume, depth)
    // An effect may dispose itself, and its slot may already hold another node.
    if (at(this.gen, n) === gen) {
      const marked = (at(this.flags, n) & PENDING) !== 0
      // A mark made during the run is this effect's own write, which it does
      // not follow.
      put(this.flags, n, WATCHING)
      this.purge(n)
      if (marked) {
        this.settleDeps(n)
      }
    }
  }

  // A computed left pending would stop the next walk before it reached the
  // effect, whose own mark is gone.
  private settleDeps(n: i32): void {
    let l = at(this.deps, n)
    while (l !== 0) {
      this.settle(at(this.linkDep, l))
      l = at(this.nextDep, l)
    }
  }

  /**
   * Runs a handler as one batch. Whatever is running does not record its reads.
   *
   * @internal
   */
  runHandler(n: i32): void {
    const outer = this.active
    const outerGen = at(this.gen, outer)
    this.active = 0
    this.begin()
    this.runBody(n, outer, outerGen)
    this.end()
  }

  // Calls the body, leaves the scopes it left open, and goes back to recording
  // for `outer`, or for nothing when the body disposed it.
  private runBody(n: i32, outer: i32, outerGen: i32): void {
    const { openBase, openLength } = this
    this.openBase = openLength
    this.callStore(n)
    this.closeScopes(openLength, openBase)
    this.active = at(this.gen, outer) === outerGen ? outer : 0
  }

  // Runs every effect that became due, unless a batch is open.
  private flush(): void {
    if (this.batchDepth !== 0) {
      return
    }
    while (this.queueHead < this.queueLength) {
      const { queue, queueHead } = this
      if (queueHead < 0 || queueHead >= toI32(queue.length)) {
        break
      }
      const waiting = queue[queueHead]
      const n = toI32((waiting << 32) >> 32)
      this.queueHead = up(queueHead)
      const flags = at(this.flags, n)
      if (ticket(n, at(this.gen, n)) !== waiting) {
        // The effect that waited here is gone. Another may have its slot, and
        // that one has a place of its own in the queue if it is due.
      } else if ((flags & DIRTY) !== 0 || ((flags & PENDING) !== 0 && this.checkDirty(at(this.deps, n), n))) {
        this.runEffect(n)
      } else {
        // Queued for an inner effect's sake.
        put(this.flags, n, WATCHING)
      }
    }
    this.queueHead = 0
    this.queueLength = 0
  }

  /**
   * Opens a batch: a write runs no effect until the matching `end`. Batches
   * nest. Inside a computed this does nothing, and nor does `end`.
   */
  begin(): void {
    if (!this.computing()) {
      this.batchDepth = up(this.batchDepth)
    }
  }

  /** Closes a batch. The outermost one runs every effect that became due, each once. */
  end(): void {
    if (this.computing()) {
      return
    }
    this.batchDepth = down(this.batchDepth)
    this.flush()
  }

  // ---- what a handle calls ----

  /**
   * Before a read: brings the node up to date and records who read it.
   *
   * @internal
   */
  track(n: i32, gen: i32): boolean {
    if (!this.live(n, gen)) {
      return false
    }
    this.settle(n)
    if (this.active !== 0 && (at(this.flags, n) & CHECK) === 0) {
      this.link(n, this.active)
    }
    return true
  }

  /**
   * Whether a handle is good and the graph may change now.
   *
   * @internal
   */
  writable(n: i32, gen: i32): boolean {
    return this.live(n, gen) && this.canChange()
  }

  /**
   * Brings a node up to date, and records nothing.
   *
   * @internal
   */
  settle(n: i32): void {
    const flags = at(this.flags, n)
    if ((flags & (DIRTY | PENDING)) === 0 || (flags & CHECK) !== 0) {
      return
    }
    if ((flags & DIRTY) !== 0 || this.checkDirty(at(this.deps, n), n)) {
      this.refresh(n)
    } else {
      put(this.flags, n, at(this.flags, n) & ~PENDING)
    }
  }

  /**
   * After a write that changed a signal's value.
   *
   * @internal
   */
  changed(n: i32): void {
    const subs = at(this.subs, n)
    if (subs !== 0) {
      // Dirty rather than its readers: the walk that asks finds it at the end of
      // its own way down. Marked here, each reader in a chain would be computed
      // from inside the one above it.
      put(this.flags, n, MUTABLE | DIRTY)
      this.propagate(subs, this.runDepth > 0)
      this.flush()
    }
  }

  /**
   * Marks a computed dirty by hand, because it has a new context.
   *
   * @internal
   */
  invalidate(n: i32): void {
    put(this.flags, n, at(this.flags, n) | DIRTY)
    // Subscribers are only pending: the new value may equal the old one.
    this.propagate(at(this.subs, n), this.runDepth > 0)
    this.flush()
  }

  // ---- ownership ----

  /**
   * Enters a scope: what is made next belongs to it.
   *
   * @internal
   */
  enterScope(n: i32): boolean {
    const flags = at(this.flags, n)
    if ((flags & OPEN) !== 0 || !this.canChange()) {
      return false
    }
    const i = this.openLength
    setAt(this.openScope, i, n)
    setAt(this.openFrom, i, this.current)
    this.openLength = up(i)
    put(this.flags, n, flags | OPEN)
    this.current = n
    return true
  }

  /**
   * Leaves the scope entered last, and refuses any other.
   *
   * @internal
   */
  leaveScope(n: i32): boolean {
    if (this.openLength <= this.openBase || this.current !== n || !this.canChange()) {
      return false
    }
    this.closeScopes(down(this.openLength), this.openBase)
    return true
  }

  // Leaves every scope entered since there were `length`, newest first.
  private closeScopes(length: i32, base: i32): void {
    while (this.openLength > length) {
      const i = down(this.openLength)
      this.openLength = i
      const n = at(this.openScope, i)
      if (n !== 0) {
        put(this.flags, n, at(this.flags, n) & ~OPEN)
        this.current = at(this.openFrom, i)
      }
    }
    this.openBase = base
    this.dropClosed()
  }

  // Forgets the newest entries while their scopes are gone.
  private dropClosed(): void {
    let i = this.openLength
    while (i > 0 && i > this.openBase && i <= toI32(this.openScope.length) && this.openScope[i - 1] === 0) {
      i = i - 1
    }
    this.openLength = i
  }

  // Whoever would come back to the freed node `n` comes back to `next` instead.
  private forgetOwner(n: i32): void {
    let next = at(this.owner, n)
    for (
      let i: i32 = 0;
      i < this.openLength && i < toI32(this.openScope.length) && i < toI32(this.openFrom.length);
      i = i + 1
    ) {
      if (this.openScope[i] === n) {
        this.openScope[i] = 0
        // A scope an effect goes back to can be entered from itself, and then
        // its owner is still where to go.
        if (this.openFrom[i] !== n) {
          next = this.openFrom[i]
        }
      } else if (this.openFrom[i] === n) {
        // Entered after `n`, so `next` is already what `n` itself goes back to.
        this.openFrom[i] = next
      }
    }
    if (this.current === n) {
      this.current = next
    }
    for (let d: i32 = 0; d < this.runDepth && d < toI32(this.resume.length); d = d + 1) {
      if (this.resume[d] === n) {
        this.resume[d] = next
      }
    }
    this.dropClosed()
  }

  /**
   * Frees a node and everything created inside it. A second call answers `false`.
   *
   * @internal
   */
  dispose(n: i32, gen: i32): boolean {
    if (!this.writable(n, gen)) {
      return false
    }
    this.disposeOwned(n)
    this.freeOne(n)
    return true
  }

  // Newest first, and without recursing down the ownership tree.
  private disposeOwned(root: i32): void {
    let n = at(this.owned, root)
    while (n !== 0) {
      const child = at(this.owned, n)
      if (child !== 0) {
        n = child
      } else {
        const parent = at(this.owner, n)
        this.freeOne(n)
        n = parent === root ? at(this.owned, root) : parent
      }
    }
  }

  private freeOne(n: i32): void {
    const older = at(this.ownNext, n)
    const newer = at(this.ownPrev, n)
    put(this.ownPrev, older, newer)
    if (newer !== 0) {
      put(this.ownNext, newer, older)
    } else {
      setAt(this.owned, at(this.owner, n), older)
    }
    put(this.depsTail, n, 0)
    this.purge(n)
    let l = at(this.subs, n)
    while (l !== 0) {
      this.unlink(l)
      l = at(this.subs, n)
    }
    if (this.active === n) {
      this.active = 0
    }
    // What is made next, here or once an outer effect goes on, goes to where a
    // scope was entered from, or to the owner, which disposing would free too.
    const kind = at(this.kind, n)
    if (kind === EFFECT || kind === SCOPE) {
      this.forgetOwner(n)
    }
    const gen = at(this.gen, n)
    if (gen < 2147483647) {
      put(this.gen, n, gen + 1)
    }
    // A slot whose generation is spent is never reused, so no old handle can match it.
    if (gen < 2147483646) {
      const list = this.freeListOf(kind, at(this.store, n))
      if (list < toI32(this.freeNode.length) && list >= 0) {
        put(this.ownNext, n, this.freeNode[list])
        this.freeNode[list] = n
      }
    }
  }

  /**
   * How many nodes and links there is room for: neither falls, and neither
   * grows while freed ones are reused.
   *
   * @internal
   */
  room(): i32 {
    return plus(toI32(this.flags.length), toI32(this.linkDep.length))
  }

  /**
   * Disposes every node. Each handle is stale after it, and what is made next is dead.
   *
   * @returns `false` when it is closed already, or while a computed runs.
   */
  close(): boolean {
    if (!this.canChange()) {
      return false
    }
    this.disposeOwned(0)
    this.closed = true
    return true
  }
}

// ---- text ----

// The longest text, in bytes, so that every sum of two positions is proven.
const LIMIT: i32 = 1000000000

/** `a + b` of two sizes. Neither is ever negative or past `LIMIT`, and the check is what proves the sum. */
const plus = (a: i32, b: i32): i32 => (a < 0 || a > LIMIT || b < 0 || b > LIMIT ? a : a + b)

/** Whether a string's units are UTF-8 bytes, as they are natively, or UTF-16, as they are under Node. */
const unitsAreBytes = (): boolean => toI32("\u00e9".length) === 2

/** The code point at unit `i` of a UTF-16 string. A surrogate with no partner is its own code point. */
const codePointOf = (s: string, i: i32): i32 => {
  const n: i32 = toI32(s.length)
  const c: i32 = i >= 0 && i < n ? toI32(s.charCodeAt(i)) : 0
  if (c < 55296 || c > 56319 || i < 0 || i >= n - 1) {
    return c
  }
  const low: i32 = toI32(s.charCodeAt(i + 1))
  // Each half carries ten bits; the mask is also what bounds the sum.
  const bits: i32 = (((c & 1023) << 10) | (low & 1023)) & 1048575
  return low < 56320 || low > 57343 ? c : 65536 + bits
}

// What the second and later bytes of a UTF-8 character start with.
const CONTINUATION: i32 = 128

/** One such byte: the marker and the last six bits of `bits`. */
const tailByte = (bits: i32): u8 => toU8(CONTINUATION | (bits & 63))

/** How many bytes a code point takes in UTF-8. */
const widthOf = (cp: i32): i32 => {
  if (cp < 128) {
    return 1
  }
  if (cp < 2048) {
    return 2
  }
  return cp < 65536 ? 3 : 4
}

/** How many more bytes follow a character's first byte. */
const tailOf = (lead: i32): i32 => {
  if (lead < 192) {
    return 0
  }
  if (lead < 224) {
    return 1
  }
  return lead < 240 ? 2 : 3
}

/** How many bytes `s` takes in UTF-8, or a number past `LIMIT` when it is longer than a text can be. */
const bytesIn = (s: string): i32 => {
  const n: i32 = toI32(s.length)
  if (n > LIMIT || unitsAreBytes()) {
    return n
  }
  let sum: i32 = 0
  let i: i32 = 0
  while (i < n && sum <= LIMIT) {
    const cp: i32 = codePointOf(s, i)
    sum = sum + widthOf(cp)
    i = i + (cp >= 65536 ? 2 : 1)
  }
  return sum
}

/** The string of `bytes[0, n)`, which hold UTF-8. */
const stringOf = (bytes: u8[], n: i32): string => {
  if (unitsAreBytes() && n >= 0 && n <= toI32(bytes.length)) {
    return String.fromBytes(bytes, 0, n)
  }
  // Under Node each code point becomes its UTF-16 units.
  const pieces: string[] = []
  let i: i32 = 0
  while (i >= 0 && i < n && i < toI32(bytes.length)) {
    const lead: i32 = toI32(bytes[i])
    let left: i32 = tailOf(lead)
    let cp: i32 = left === 0 ? lead : lead & (63 >> left)
    i = i + 1
    while (left > 0 && i >= 0 && i < n && i < toI32(bytes.length)) {
      cp = (cp << 6) | (toI32(bytes[i]) & 63)
      i = i + 1
      left = left - 1
    }
    if (cp >= 65536) {
      const v: i32 = cp - 65536
      pieces.push(String.fromCharCode((v >> 10) + 55296) + String.fromCharCode((v & 1023) + 56320))
    } else {
      pieces.push(String.fromCharCode(cp))
    }
  }
  return pieces.join("")
}

/**
 * Writes a number's digits into `out` and answers how many there are. The
 * digits are a string, which this function's own arena scope gives back as it
 * returns, so a text rewritten for ever does not grow the heap. They are
 * copied here and not by `TextBuf.write`: the compiler takes that call to keep
 * the string, and a function that may keep one gets no scope.
 */
const putDigits = (out: TextBuf, v: f64): i32 => {
  const digits: string = `${v}`
  const n: i32 = toI32(digits.length)
  // Digits, a sign, a point and the letters of `NaN`, `Infinity` and `e` are one byte each.
  for (let i: i32 = 0; i < n && i < LIMIT; i = i + 1) {
    out.poke(plus(out.length, i), toU8(digits.charCodeAt(i)))
  }
  return n
}

/**
 * A text as UTF-8 bytes that is rewritten in place, so changing it makes no
 * string. A `Write<C>` appends to one, and a widget reads one.
 *
 * Every position and length here counts bytes, not characters. One that came
 * from `Text.get` or from a computed's `get` is for reading only: writing to it
 * goes past the graph, and no reader is told.
 *
 * Appending allocates only when the text outgrows its buffer, which then
 * doubles, except in `f64`, whose digits are a string given back before it
 * returns. An append that would pass 1,000,000,000 bytes adds nothing.
 *
 * The runtime makes one for each computed text and each `Text`, and one more in
 * a store for each computed text that is being written at the same time.
 */
export class TextBuf {
  private bytes: u8[]
  /** How many bytes the text has. */
  length: i32 = 0
  private same: boolean = true

  /** Makes an empty buffer. */
  constructor() {
    this.bytes = new Array<u8>(16)
  }

  /**
   * Empties the text and keeps its bytes' room.
   *
   * @internal
   */
  clear(): void {
    this.length = 0
  }

  /**
   * Becomes a copy of `next`, and answers whether that differs from the text
   * before. Its room stays its own: trading buffers would have each text grow
   * to the longest one's size.
   *
   * @internal
   */
  take(next: TextBuf): boolean {
    const { length: n, bytes: from } = next
    this.ensure(n)
    const mine = this.bytes
    let i: i32 = 0
    while (i >= 0 && i < n && i < toI32(from.length) && i < toI32(mine.length) && mine[i] === from[i]) {
      i = i + 1
    }
    this.same = i === n && n === this.length
    while (i >= 0 && i < n && i < toI32(from.length) && i < toI32(mine.length)) {
      mine[i] = from[i]
      i = i + 1
    }
    this.length = n
    return this.edited()
  }

  /**
   * Whether the last `splice` or `take` changed anything.
   *
   * @internal
   */
  edited(): boolean {
    return !this.same
  }

  // Doubles the buffer until `n` bytes fit. It is 16 bytes times a power of
  // two, so a text within `LIMIT` always gets there.
  private ensure(n: i32): void {
    const old = this.bytes
    let size: i32 = toI32(old.length)
    if (n <= size || n > LIMIT) {
      return
    }
    while (size < n && size > 0 && size <= LIMIT) {
      size = size * 2
    }
    if (size >= 0) {
      const next = new Array<u8>(size)
      for (let i: i32 = 0; i < toI32(old.length) && i < toI32(next.length); i = i + 1) {
        next[i] = old[i]
      }
      this.bytes = next
    }
  }

  // Makes room for `n` more bytes. `false` when they would pass the limit.
  private fits(n: i32): boolean {
    const i = this.length
    if (i < 0 || i > LIMIT || n < 0 || n > LIMIT || i + n > LIMIT) {
      return false
    }
    this.ensure(i + n)
    return true
  }

  /**
   * Writes one byte, and records whether it differs from the one there.
   *
   * @internal
   */
  poke(i: i32, c: u8): void {
    if (i >= 0 && i < toI32(this.bytes.length) && this.bytes[i] !== c) {
      this.bytes[i] = c
      this.same = false
    }
  }

  /**
   * Writes a string's UTF-8 bytes from `from` on, where there is room for them.
   *
   * @internal
   */
  write(from: i32, s: string): void {
    if (from < 0 || from > LIMIT) {
      return
    }
    const n: i32 = toI32(s.length)
    if (unitsAreBytes()) {
      for (let k: i32 = 0; k < n && k < LIMIT; k = k + 1) {
        this.poke(from + k, toU8(s.charCodeAt(k)))
      }
      return
    }
    let i: i32 = 0
    let p: i32 = from
    while (i >= 0 && i < n && p >= 0 && p < LIMIT) {
      const cp: i32 = codePointOf(s, i)
      const width: i32 = widthOf(cp)
      if (width === 1) {
        this.poke(p, toU8(cp & 127))
      } else if (width === 2) {
        this.poke(p, toU8(((cp >> 6) & 31) | 192))
        this.poke(p + 1, tailByte(cp))
      } else if (width === 3) {
        this.poke(p, toU8(((cp >> 12) & 15) | 224))
        this.poke(p + 1, tailByte(cp >> 6))
        this.poke(p + 2, tailByte(cp))
      } else {
        this.poke(p, toU8(((cp >> 18) & 7) | 240))
        this.poke(p + 1, tailByte(cp >> 12))
        this.poke(p + 2, tailByte(cp >> 6))
        this.poke(p + 3, tailByte(cp))
      }
      p = plus(p, width)
      i = plus(i, cp >= 65536 ? 2 : 1)
    }
  }

  /**
   * Appends one raw byte. A character past ASCII is several, which `str` writes together.
   *
   * @param c - the byte.
   */
  put(c: u8): void {
    if (this.fits(1)) {
      this.poke(this.length, c)
      this.length = up(this.length)
    }
  }

  /**
   * Appends a string, all of it or, past the limit, none.
   *
   * @param s - the string.
   */
  str(s: string): void {
    const n = bytesIn(s)
    if (this.fits(n)) {
      this.write(this.length, s)
      this.length = plus(this.length, n)
    }
  }

  /**
   * Appends a whole number in decimal.
   *
   * @param n - the number.
   */
  i32(n: i32): void {
    // The longest is 11 bytes: a sign and 10 digits.
    if (!this.fits(11)) {
      return
    }
    if (n < 0) {
      this.put(45)
    }
    const wide: i64 = toI64(n)
    const v: i64 = wide < 0 ? -wide : wide
    let p: i64 = 1000000000
    while (p > 1 && v < p) {
      p = p / 10
    }
    while (p > 0) {
      this.put(toU8(toI64(48) + ((v / p) % 10)))
      p = p / 10
    }
  }

  /**
   * Appends a number spelled as a template literal spells it, `NaN` and
   * `Infinity` included.
   *
   * @param v - the number.
   */
  f64(v: f64): void {
    // The longest is 25 bytes, as `-0.0000012345678901234567` is.
    if (this.fits(32)) {
      this.length = plus(this.length, putDigits(this, v))
    }
  }

  /**
   * Appends another text.
   *
   * @param t - the text to copy.
   */
  text(t: TextBuf): void {
    const n = t.length
    if (this.fits(n)) {
      const from = this.length
      for (let i: i32 = 0; i < n && i < LIMIT; i = i + 1) {
        this.poke(plus(from, i), t.byte(i))
      }
      this.length = plus(from, n)
    }
  }

  /**
   * One raw byte of the text.
   *
   * @param i - its position.
   * @returns the byte, or 0 outside the text.
   */
  byte(i: i32): u8 {
    return i >= 0 && i < this.length && i < toI32(this.bytes.length) ? this.bytes[i] : 0
  }

  // Moves `n` bytes, last first when they move up, so no byte is read after it is written over.
  private shift(from: i32, to: i32, n: i32): void {
    if (from < 0 || from > LIMIT || to < 0 || to > LIMIT || n < 0 || n > LIMIT) {
      return
    }
    for (let k: i32 = 0; k < n && k < LIMIT; k = k + 1) {
      const i = to > from ? n - 1 - k : k
      if (i >= 0 && i < LIMIT) {
        this.poke(to + i, this.byte(from + i))
      }
    }
  }

  // Whether an edit may start or end here: not between two bytes of one character.
  private isEdge(i: i32): boolean {
    return (toI32(this.byte(i)) & 192) !== CONTINUATION
  }

  /**
   * Replaces the bytes `from` up to `to` by `s`, in place. `false`, and
   * nothing changes, when the range is not inside the text or cuts a character.
   *
   * @internal
   */
  splice(from: i32, to: i32, s: string): boolean {
    const n = this.length
    const added = bytesIn(s)
    if (from < 0 || to < from || n < to || from > LIMIT || to < 0 || to > LIMIT || n < 0 || n > LIMIT) {
      return false
    }
    if (added < 0 || added > LIMIT || !this.isEdge(from) || !this.isEdge(to)) {
      return false
    }
    const tail = from + added
    const rest = n - to
    if (tail < 0 || tail > LIMIT || rest < 0 || rest > LIMIT) {
      return false
    }
    const length = tail + rest
    if (length > LIMIT) {
      return false
    }
    this.ensure(length)
    this.same = length === n
    if (tail !== to) {
      this.shift(to, tail, rest)
    }
    this.write(from, s)
    this.length = length
    return true
  }

  /**
   * Replaces the bytes `from` up to `to` by those of another buffer from
   * `start` up to `end`, in place, so an edit that puts back what an earlier
   * one took makes no string. `false`, and nothing changes, when a range is not
   * inside its buffer or cuts a character, or when `t` is this buffer.
   *
   * @internal
   */
  spliceBytes(from: i32, to: i32, t: TextBuf, start: i32, end: i32): boolean {
    const n = this.length
    if (from < 0 || to < from || n < to || from > LIMIT || to < 0 || to > LIMIT || n < 0 || n > LIMIT) {
      return false
    }
    if (t === this || start < 0 || end < start || t.length < end || end < 0 || end > LIMIT || start > LIMIT) {
      return false
    }
    if (!this.isEdge(from) || !this.isEdge(to) || !t.isEdge(start) || !t.isEdge(end)) {
      return false
    }
    const added = end - start
    const tail = from + added
    const rest = n - to
    if (tail < 0 || tail > LIMIT || rest < 0 || rest > LIMIT) {
      return false
    }
    const length = tail + rest
    if (length > LIMIT) {
      return false
    }
    this.ensure(length)
    this.same = length === n
    if (tail !== to) {
      this.shift(to, tail, rest)
    }
    for (let i: i32 = 0; i < added && i < LIMIT; i = i + 1) {
      this.poke(plus(from, i), t.byte(plus(start, i)))
    }
    this.length = length
    return true
  }

  /**
   * The text as a new string. This is the one method here whose answer is
   * allocated, so a widget that redraws often reads `byte` instead.
   *
   * @returns the string.
   */
  toStr(): string {
    return stringOf(this.bytes, this.length)
  }

  /**
   * Gives the bytes to a new buffer and leaves this one empty.
   *
   * @internal
   */
  moveOut(): TextBuf {
    const next = new TextBuf()
    const mine = this.bytes
    this.bytes = next.bytes
    next.bytes = mine
    this.length = 0
    return next
  }
}

// ---- handles ----

/** A computed's function: answers a number or a boolean from its context, and only reads. */
export type Derive<C, T> = (ctx: C) => T

/** A text computed's function: appends the text to `out`, which starts empty, and otherwise only reads. */
export type Write<C> = (ctx: C, out: TextBuf) => void

/** The body of an effect or a handler. */
export type Act<C> = (ctx: C) => void

/** Why `Ref.read` has no value. */
export enum Stale {
  /** The node was disposed, or was never made. */
  Disposed = 1,
}

/**
 * The read side of a signal or a computed. Pass a `Ref` to code that may read a
 * value and may not write it.
 */
export class Ref<T> {
  /** The graph it is on. */
  readonly rt: Rt
  /** The node's number there: 0 for one that could not be made. */
  readonly node: i32
  /**
   * Which node of that number it is.
   *
   * @internal
   */
  readonly gen: i32
  /**
   * The last value, which may be out of date.
   *
   * @internal
   */
  value: T

  /** @internal */
  constructor(rt: Rt, node: i32, value: T) {
    this.rt = rt
    this.node = node
    this.gen = rt.genOf(node)
    this.value = value
  }

  /**
   * Whether the node is still there.
   *
   * @returns `false` after dispose, and for a node that could not be made.
   */
  live(): boolean {
    return this.rt.live(this.node, this.gen)
  }

  /**
   * The current value. The computed or effect that is running runs again when it changes.
   *
   * @returns the value: after dispose, the last one, and nothing is recorded. A
   *   disposed `computedStr` reads as empty once another is made in its place.
   */
  get(): T {
    this.rt.track(this.node, this.gen)
    return this.value
  }

  /**
   * The current value, without following it.
   *
   * @returns the value: after dispose, the last one, as for `get`.
   */
  peek(): T {
    if (this.live()) {
      this.rt.settle(this.node)
    }
    return this.value
  }

  /**
   * As `get`, for code that must know when the node is gone.
   *
   * @returns the value, or `Stale.Disposed`.
   */
  read(): Result<T, Stale> {
    if (!this.rt.track(this.node, this.gen)) {
      return Err(Stale.Disposed)
    }
    return Ok(this.value)
  }

  /**
   * Frees the node. Whatever read it keeps the value it saw.
   *
   * @returns `false` when it was disposed before, or while a computed runs.
   */
  dispose(): boolean {
    return this.rt.dispose(this.node, this.gen)
  }
}

/** A value an app writes. `signal` makes one. */
export class Signal<T> {
  /** The handle for code that only reads it. */
  readonly ref: Ref<T>

  /** @internal */
  constructor(ref: Ref<T>) {
    this.ref = ref
  }

  /**
   * The value. The computed or effect that is running runs again when it changes.
   *
   * @returns the value: after dispose, the last one, and nothing is recorded.
   */
  get(): T {
    return this.ref.get()
  }

  /**
   * The value, without following it.
   *
   * @returns the value: after dispose, the last one.
   */
  peek(): T {
    return this.ref.value
  }

  /**
   * Writes the value, and runs the effects that depend on it unless a batch is
   * open. An equal value is accepted and runs nothing. `NaN` equals nothing, so
   * writing one always counts as a change.
   *
   * @param v - the new value.
   * @returns `false` when the signal is disposed or a computed is running, and nothing is written.
   */
  set(v: T): boolean {
    const r = this.ref
    if (!r.rt.writable(r.node, r.gen)) {
      return false
    }
    if (r.value !== v) {
      r.value = v
      r.rt.changed(r.node)
    }
    return true
  }

  /**
   * Frees the signal.
   *
   * @returns `false` when it was disposed before, or while a computed runs.
   */
  dispose(): boolean {
    return this.ref.dispose()
  }
}

/**
 * Makes a signal. It belongs to the effect that is running or to the scope that
 * is entered, else it lives until `rt.close()`.
 *
 * @param rt - the graph.
 * @param value - its first value.
 * @returns the signal, which is dead when `rt` is closed or a computed is running.
 */
export const signal = <T>(rt: Rt, value: T): Signal<T> =>
  new Signal<T>(new Ref<T>(rt, rt.node(SIGNAL, 0, 0), value))

/**
 * A text an app edits. It is one buffer changed in place, so an edit costs the
 * bytes it moves and makes no string.
 */
export class Text {
  /** The handle for code that only reads it. */
  readonly ref: Ref<TextBuf>
  // How many edits changed the text, which tells a text field that someone else
  // wrote to it. It starts again after 2^32 of them.
  /** @internal */
  edits: u32 = 0

  /**
   * Makes a text, which belongs to what `signal` says.
   *
   * @param rt - the graph.
   * @param s - the first text.
   */
  constructor(rt: Rt, s: string) {
    const buf = new TextBuf()
    buf.splice(0, 0, s)
    this.ref = signal(rt, buf).ref
  }

  /**
   * Replaces the bytes from `from` up to `to` by `s`.
   *
   * @param from - the first byte to replace.
   * @param to - the byte after the last one.
   * @param s - what goes there.
   * @returns `false`, and nothing changes, when the range is not inside the
   *   text or cuts a character, after dispose, or while a computed runs.
   */
  splice(from: i32, to: i32, s: string): boolean {
    const r = this.ref
    if (!r.rt.writable(r.node, r.gen) || !r.value.splice(from, to, s)) {
      return false
    }
    this.wrote()
    return true
  }

  /**
   * Replaces the bytes from `from` up to `to` by those of `t` from `start` up to
   * `end`, as `splice` does with a string.
   *
   * @internal
   */
  spliceBytes(from: i32, to: i32, t: TextBuf, start: i32, end: i32): boolean {
    const r = this.ref
    if (!r.rt.writable(r.node, r.gen) || !r.value.spliceBytes(from, to, t, start, end)) {
      return false
    }
    this.wrote()
    return true
  }

  // Runs the readers again when the last edit changed a byte.
  private wrote(): void {
    const r = this.ref
    if (r.value.edited()) {
      this.edits = this.edits + 1
      r.rt.changed(r.node)
    }
  }

  /**
   * Replaces the whole text.
   *
   * @param s - the new text.
   * @returns `false`, and nothing changes, after dispose or while a computed runs.
   */
  set(s: string): boolean {
    return this.splice(0, this.ref.value.length, s)
  }

  /**
   * The text. The computed or effect that is running runs again when it changes.
   *
   * @returns the buffer itself, to read only: a later edit changes it.
   */
  get(): TextBuf {
    return this.ref.get()
  }

  /**
   * Frees the text's node.
   *
   * @returns `false` when it was disposed before, or while a computed runs.
   */
  dispose(): boolean {
    return this.ref.dispose()
  }
}

// The last number a stamp can be.
const LAST_STAMP: i32 = 2147483647

/** Says whether `ListSignal.retain` keeps an item. */
export type Keep<C, T> = (ctx: C, item: T) => boolean

/**
 * A list an app edits, whose readers run again when it changes. Each item has a
 * stamp, so a reader can tell which items are new without comparing them.
 *
 * `T` is a type that can be `null`, such as a class or a string. To keep numbers,
 * wrap them in a class, because `at` answers `T | null`.
 */
export class ListSignal<T> {
  /** The number of items. It changes only when the length does, so code that needs only the length reads this. */
  readonly count: Ref<i32>
  /**
   * A number that every change to the list raises, until `epoch` moves. The other
   * reads follow it. No stamp is above it, so an item whose stamp is above the
   * version a reader saw last is new to that reader, or was written since.
   */
  readonly version: Ref<i32>
  private readonly items: T[] = []
  // The stamp of each item, with its bits turned over while `retain` is about to drop it.
  private readonly stamps: i32[] = []
  private starts: i32 = 0
  private retaining: boolean = false

  /**
   * Makes an empty list, which belongs to what `signal` says.
   *
   * @param rt - the graph.
   * @param used - how many stamps count as given already. Tests use it to reach
   *   the last one.
   */
  constructor(rt: Rt, used: i32 = 0) {
    const none: i32 = 0
    this.count = signal(rt, none).ref
    this.version = signal(rt, used > none ? used : none).ref
  }

  /**
   * The number of items. The computed or effect that is running runs again when
   * the list changes in any way: `count.get()` follows the length alone.
   *
   * @returns the length: after dispose, the last one, and nothing is recorded.
   */
  length(): i32 {
    this.follow()
    return toI32(this.items.length)
  }

  /**
   * One item. The computed or effect that is running runs again when the list
   * changes.
   *
   * @param i - its index.
   * @returns the item, or `null` when `i` is out of range.
   */
  at(i: i32): T | null {
    this.follow()
    const { items } = this
    if (i < 0 || i >= toI32(items.length)) {
      return null
    }
    return items[i]
  }

  /**
   * The stamp of one item: a number that no other item of this list has had
   * since `epoch` last moved. A write gives the item it writes a new one, and
   * the stamp stays with the item when the item moves. So an item whose stamp a
   * reader has seen is the same item, and nobody wrote it since.
   *
   * @param i - the item's index.
   * @returns the stamp, or 0 when `i` is out of range.
   */
  stamp(i: i32): i32 {
    this.follow()
    const s = at(this.stamps, i)
    return s < 0 ? ~s : s
  }

  /**
   * How many times the stamps started again from 1, which they do after about
   * two thousand million changes. A reader that keeps stamps forgets them when this
   * moves.
   *
   * @returns 0 until the first time.
   */
  epoch(): i32 {
    this.follow()
    return this.starts
  }

  /**
   * Adds an item at the end. Nothing changes after dispose, while a computed
   * runs, or inside the function that `retain` calls. That is so for every
   * write of a list, and those with an answer say so.
   *
   * @param item - the item.
   */
  push(item: T): void {
    this.insert(toI32(this.items.length), item)
  }

  /**
   * Puts an item in the place of another. It counts as a change even when both
   * are the same object, so this is also how to say that an item's fields changed.
   *
   * @param i - the index to write.
   * @param item - the item to put there.
   * @returns `false`, and nothing changes, when `i` is out of range or the list
   *   takes no writes.
   */
  set(i: i32, item: T): boolean {
    const { items } = this
    if (!this.writable() || i < 0 || i >= toI32(items.length)) {
      return false
    }
    const s = this.nextStamp()
    setAt(items, i, item)
    setAt(this.stamps, i, s)
    this.wrote()
    return true
  }

  /**
   * Adds an item before the one at `i`. It moves every item after it, so
   * building a list is `push`.
   *
   * @param i - the new item's index: the length adds it at the end.
   * @param item - the item.
   * @returns `false`, and nothing changes, when `i` is out of range or the list
   *   takes no writes.
   */
  insert(i: i32, item: T): boolean {
    const { items, stamps } = this
    const n = toI32(items.length)
    if (!this.writable() || i < 0 || i > n) {
      return false
    }
    const s = this.nextStamp()
    items.push(item)
    stamps.push(s)
    for (let j = n; j > i && j > 0; j = j - 1) {
      this.move(j - 1, j)
    }
    setAt(items, i, item)
    setAt(stamps, i, s)
    this.wrote()
    return true
  }

  /**
   * Takes one item out. It moves every item after it, so removing many is
   * `retain`, which goes over the list once.
   *
   * @param i - the item's index.
   * @returns `false`, and nothing changes, when `i` is out of range or the list
   *   takes no writes.
   */
  remove(i: i32): boolean {
    const n = toI32(this.items.length)
    if (!this.writable() || i < 0 || i >= n) {
      return false
    }
    for (let j = i + 1; j < n; j = j + 1) {
      this.move(j, j - 1)
    }
    this.cut(n - 1)
    return true
  }

  /**
   * Keeps the items that `keep` answers `true` for, in their order, and drops
   * the others. While it runs, `keep` can read the list, which still holds every
   * item, and cannot write it. The call is one batch: an effect that a write in
   * `keep` makes due runs after the drop, and can write the list. An effect that
   * `keep` makes runs at once, and cannot.
   *
   * @param ctx - what `keep` is given beside the item.
   * @param keep - called once for each item, from the first to the last.
   * @returns how many items were dropped: 0 when the list takes no writes.
   */
  retain<C>(ctx: C, keep: Keep<C, T>): i32 {
    if (!this.writable()) {
      return 0
    }
    const { items, stamps } = this
    const n = toI32(items.length)
    // Marked first and moved after, so that `keep` never reads a half-moved list.
    // The batch holds back the effects of what `keep` writes: a write that one
    // made to this list would be refused, and the effect would not run again.
    const { rt } = this.version
    rt.begin()
    this.retaining = true
    for (let i: i32 = 0; i < n && i < toI32(items.length); i = i + 1) {
      if (!keep(ctx, items[i])) {
        setAt(stamps, i, ~at(stamps, i))
      }
    }
    this.retaining = false
    let kept: i32 = 0
    for (let i: i32 = 0; i < n; i = i + 1) {
      if (at(stamps, i) > 0) {
        this.move(i, kept)
        kept = kept + 1
      }
    }
    if (kept < n) {
      this.cut(kept)
    }
    rt.end()
    return n - kept
  }

  /** Takes every item out. An empty list does not change. */
  clear(): void {
    if (this.writable() && this.items.length > 0) {
      this.cut(0)
    }
  }

  /**
   * Frees the list's nodes. It keeps the items it has, and takes no more
   * writes. A `retain` whose function calls this still finishes its drop.
   *
   * @returns `false` when it was disposed before, or while a computed runs.
   */
  dispose(): boolean {
    this.count.dispose()
    return this.version.dispose()
  }

  private follow(): void {
    this.version.get()
  }

  private writable(): boolean {
    const { version } = this
    return !this.retaining && version.rt.writable(version.node, version.gen)
  }

  private move(from: i32, to: i32): void {
    const { items } = this
    if (from >= 0 && from < toI32(items.length)) {
      setAt(items, to, items[from])
      setAt(this.stamps, to, at(this.stamps, from))
    }
  }

  // Drops the items from `n` on.
  private cut(n: i32): void {
    const { items, stamps } = this
    while (items.length > 0 && toI32(items.length) > n) {
      items.pop()
    }
    while (stamps.length > 0 && toI32(stamps.length) > n) {
      stamps.pop()
    }
    this.nextStamp()
    this.wrote()
  }

  // The version is the last stamp given, so one number runs out and not two. A
  // write that gives no item a stamp uses one up.
  private nextStamp(): i32 {
    const { version, stamps } = this
    const last = version.value
    if (last < LAST_STAMP) {
      version.value = last + 1
      return last + 1
    }
    const n = toI32(stamps.length)
    for (let i: i32 = 0; i < n; i = i + 1) {
      setAt(stamps, i, i + 1)
    }
    this.starts = up(this.starts)
    version.value = plus(n, 1)
    return version.value
  }

  // One batch, so that an effect that reads both runs once. Each node is asked
  // for, because the function that `retain` calls can dispose the list.
  private wrote(): void {
    const { count, version } = this
    const { rt } = version
    const n = toI32(this.items.length)
    rt.begin()
    if (count.value !== n && rt.writable(count.node, count.gen)) {
      count.value = n
      rt.changed(count.node)
    }
    if (rt.writable(version.node, version.gen)) {
      rt.changed(version.node)
    }
    rt.end()
  }
}

/** An effect. It runs when it is made, and again after a value it read changes. `Store.effect` makes one. */
export class Effect {
  private readonly rt: Rt
  private readonly node: i32
  private readonly gen: i32

  /** @internal */
  constructor(rt: Rt, node: i32) {
    this.rt = rt
    this.node = node
    this.gen = rt.genOf(node)
  }

  /**
   * Stops the effect and frees everything it made.
   *
   * @returns `false` when it was disposed before, or while a computed runs.
   */
  dispose(): boolean {
    return this.rt.dispose(this.node, this.gen)
  }
}

/** A function an event calls. It follows nothing, and its writes are one batch. `Store.handler` makes one. */
export class Handler {
  private readonly rt: Rt
  private readonly node: i32
  private readonly gen: i32

  /** @internal */
  constructor(rt: Rt, node: i32) {
    this.rt = rt
    this.node = node
    this.gen = rt.genOf(node)
  }

  /**
   * Runs the handler, then the effects its writes made due.
   *
   * @returns `false`, and nothing runs, after dispose or while a computed runs.
   */
  fire(): boolean {
    const rt = this.rt
    if (!rt.writable(this.node, this.gen)) {
      return false
    }
    rt.runHandler(this.node)
    return true
  }

  /**
   * Frees the handler.
   *
   * @returns `false` when it was disposed before, or while a computed runs.
   */
  dispose(): boolean {
    return this.rt.dispose(this.node, this.gen)
  }
}

/**
 * Owns every node made between `enter` and `leave`, so that one `dispose` frees
 * a whole row or a whole screen.
 */
export class Scope {
  private readonly rt: Rt
  private readonly node: i32
  private readonly gen: i32

  /**
   * Makes a scope, which itself belongs to what `signal` says.
   *
   * @param rt - the graph.
   */
  constructor(rt: Rt) {
    const n = rt.node(SCOPE, 0, 0)
    this.rt = rt
    this.node = n
    this.gen = rt.genOf(n)
  }

  /**
   * What is made from here on belongs to this scope. An effect or a handler
   * that ends without leaving a scope it entered leaves it as it ends.
   *
   * @returns `false` when it is entered already or disposed, or while a computed runs.
   */
  enter(): boolean {
    return this.rt.live(this.node, this.gen) && this.rt.enterScope(this.node)
  }

  /**
   * Goes back to what owned new nodes before `enter`, or, when that was
   * disposed meanwhile, to what it would have gone back to itself. Scopes are
   * left in the reverse order of entering them.
   *
   * @returns `false`, and nothing changes, when this scope is not the one
   *   entered last, or was disposed, which has left it already.
   */
  leave(): boolean {
    return this.rt.live(this.node, this.gen) && this.rt.leaveScope(this.node)
  }

  /**
   * Frees the scope and everything in it, newest first.
   *
   * @returns `false` when it was disposed before, or while a computed runs.
   */
  dispose(): boolean {
    return this.rt.dispose(this.node, this.gen)
  }
}

// ---- stores ----

/** The contexts, functions and values of one kind of computed. */
class Cells<C, T> {
  ctx: C[] = []
  private fns: Derive<C, T>[] = []
  private refs: Ref<T>[] = []
  // Whether the value is one the function gave. The first always counts as a
  // change: `-0` equals the 0 a handle starts with, and is not the same number.
  private ran: boolean[] = []

  make(rt: Rt, store: i32, kind: i32, c: C, f: Derive<C, T>, zero: T): Ref<T> {
    const n = rt.node(kind, store, toI32(this.ctx.length))
    const r = new Ref<T>(rt, n, zero)
    if (n !== 0) {
      const i = rt.slotOf(n)
      setAt(this.ctx, i, c)
      setAt(this.fns, i, f)
      setAt(this.refs, i, r)
      setAt(this.ran, i, false)
    }
    return r
  }

  update(i: i32): boolean {
    if (i < 0 || i >= toI32(this.ctx.length) || i >= toI32(this.fns.length) || i >= toI32(this.refs.length)) {
      return false
    }
    const r = this.refs[i]
    const v = this.fns[i](this.ctx[i])
    if (r.value === v && i < toI32(this.ran.length) && this.ran[i]) {
      return false
    }
    setAt(this.ran, i, true)
    r.value = v
    return true
  }
}

/**
 * The computeds, effects and handlers of one context type `C`. An app makes one
 * store for each context type, under the number `Rt.addStore` gave.
 *
 * A computed only reads: inside one, writing, making and disposing are refused.
 * Each is computed when first read, and again when read after something it read
 * changed. The first read of a chain of computeds runs one inside the other,
 * each through the code of the one that reads it, so its depth is bounded by the
 * native stack: a chain of 10,000 is tested, and needs a stack of 2 MiB, or 4
 * under `nish run`. So does the first read after the chain lost its last reader.
 * A later write, or the read after it, may run them one inside the other again,
 * whichever signal is written: allow for the stack of a first read every time.
 */
export class Store<C> {
  private readonly rt: Rt
  private readonly id: i32
  private i32s: Cells<C, i32>
  private f64s: Cells<C, f64>
  private bools: Cells<C, boolean>
  private textCtx: C[] = []
  private textFns: Write<C>[] = []
  private textRefs: Ref<TextBuf>[] = []
  // Where a computed text is written before its own buffer takes it, so one
  // that reads itself reads its last value. One for each text being written: a
  // first read inside a writer runs another.
  private drafts: TextBuf[] = []
  private writing: i32 = 0
  private actCtx: C[] = []
  private actFns: Act<C>[] = []

  /**
   * Makes the store. Under a number `addStore` did not give, or one another
   * store has, everything it makes is dead.
   *
   * @param rt - the graph.
   * @param id - what `rt.addStore` answered.
   */
  constructor(rt: Rt, id: i32) {
    this.rt = rt
    this.id = rt.claim(id) ? id : -1
    this.i32s = new Cells<C, i32>()
    this.f64s = new Cells<C, f64>()
    this.bools = new Cells<C, boolean>()
  }

  private node(kind: i32, slot: i32): i32 {
    return this.rt.node(kind, this.id, slot)
  }

  /**
   * Makes a computed `i32`.
   *
   * @param c - the context passed to `f`.
   * @param f - computes the value.
   * @returns its handle, which is dead when the graph is closed or a computed is running.
   */
  computedI32(c: C, f: Derive<C, i32>): Ref<i32> {
    return this.i32s.make(this.rt, this.id, COMPUTED_I32, c, f, 0)
  }

  /**
   * Makes a computed `f64`.
   *
   * @param c - the context passed to `f`.
   * @param f - computes the value.
   * @returns its handle, dead as `computedI32` says.
   */
  computedF64(c: C, f: Derive<C, f64>): Ref<f64> {
    return this.f64s.make(this.rt, this.id, COMPUTED_F64, c, f, 0.0)
  }

  /**
   * Makes a computed `boolean`.
   *
   * @param c - the context passed to `f`.
   * @param f - computes the value.
   * @returns its handle, dead as `computedI32` says.
   */
  computedBool(c: C, f: Derive<C, boolean>): Ref<boolean> {
    return this.bools.make(this.rt, this.id, COMPUTED_BOOL, c, f, false)
  }

  /**
   * Makes a computed text. It is rewritten in one buffer, and counts as changed
   * only when a byte differs.
   *
   * @param c - the context passed to `f`.
   * @param f - appends the text to the buffer it is given.
   * @returns its handle, dead as `computedI32` says.
   */
  computedStr(c: C, f: Write<C>): Ref<TextBuf> {
    const n = this.node(COMPUTED_TEXT, toI32(this.textCtx.length))
    const i = this.rt.slotOf(n)
    const r = new Ref<TextBuf>(this.rt, n, this.spareText(n, i))
    if (n !== 0) {
      setAt(this.textCtx, i, c)
      setAt(this.textFns, i, f)
      setAt(this.textRefs, i, r)
    }
    return r
  }

  // A freed node's bytes move on to the next one, so the old handle reads as
  // empty, never as the new node's text.
  private spareText(n: i32, i: i32): TextBuf {
    if (n !== 0 && i >= 0 && i < toI32(this.textRefs.length)) {
      return this.textRefs[i].value.moveOut()
    }
    return new TextBuf()
  }

  private act(kind: i32, c: C, f: Act<C>): i32 {
    const n = this.node(kind, toI32(this.actCtx.length))
    const i = this.rt.slotOf(n)
    if (n !== 0) {
      setAt(this.actCtx, i, c)
      setAt(this.actFns, i, f)
    }
    return n
  }

  /**
   * Makes an effect and runs it at once. What it makes while it runs is freed
   * before it runs again. It does not follow its own writes.
   *
   * @param c - the context passed to `f`.
   * @param f - the body.
   * @returns the effect, dead as `computedI32` says, and then `f` has not run.
   */
  effect(c: C, f: Act<C>): Effect {
    const n = this.act(EFFECT, c, f)
    const e = new Effect(this.rt, n)
    if (n !== 0) {
      this.rt.runEffect(n)
    }
    return e
  }

  /**
   * Makes a handler, which runs when `fire` is called.
   *
   * @param c - the context passed to `f`.
   * @param f - the body.
   * @returns the handler, dead as `computedI32` says.
   */
  handler(c: C, f: Act<C>): Handler {
    return new Handler(this.rt, this.act(HANDLER, c, f))
  }

  // Whether a handle is a computed of this kind and this store that may change
  // now. One of another store, another graph or a freed node is not.
  private mine(rt: Rt, n: i32, gen: i32, kind: i32): boolean {
    return rt === this.rt && rt.writable(n, gen) && rt.storeOf(n) === this.id && rt.kindOf(n) === kind
  }

  // Points a node of one kind at another context, and marks it to run again.
  private repoint(ctx: C[], n: i32, c: C): boolean {
    const i = this.rt.slotOf(n)
    if (i < 0 || i >= toI32(ctx.length)) {
      return false
    }
    ctx[i] = c
    this.rt.invalidate(n)
    return true
  }

  /**
   * Points a computed `i32` at another context, as a list does when it reuses
   * a row. Its readers run again only if the value then differs.
   *
   * @param r - a computed of this store.
   * @param c - the new context.
   * @returns `false`, and nothing changes, for a handle that is disposed or not
   *   this store's, and while a computed runs.
   */
  setCtxI32(r: Ref<i32>, c: C): boolean {
    return this.mine(r.rt, r.node, r.gen, COMPUTED_I32) && this.repoint(this.i32s.ctx, r.node, c)
  }

  /**
   * As `setCtxI32`, for a computed `f64`.
   *
   * @param r - a computed of this store.
   * @param c - the new context.
   * @returns `false` as `setCtxI32` says.
   */
  setCtxF64(r: Ref<f64>, c: C): boolean {
    return this.mine(r.rt, r.node, r.gen, COMPUTED_F64) && this.repoint(this.f64s.ctx, r.node, c)
  }

  /**
   * As `setCtxI32`, for a computed `boolean`.
   *
   * @param r - a computed of this store.
   * @param c - the new context.
   * @returns `false` as `setCtxI32` says.
   */
  setCtxBool(r: Ref<boolean>, c: C): boolean {
    return this.mine(r.rt, r.node, r.gen, COMPUTED_BOOL) && this.repoint(this.bools.ctx, r.node, c)
  }

  /**
   * As `setCtxI32`, for a computed text.
   *
   * @param r - a computed of this store.
   * @param c - the new context.
   * @returns `false` as `setCtxI32` says.
   */
  setCtxStr(r: Ref<TextBuf>, c: C): boolean {
    return this.mine(r.rt, r.node, r.gen, COMPUTED_TEXT) && this.repoint(this.textCtx, r.node, c)
  }

  private updateText(i: i32): boolean {
    if (
      i < 0 ||
      i >= toI32(this.textRefs.length) ||
      i >= toI32(this.textCtx.length) ||
      i >= toI32(this.textFns.length)
    ) {
      return false
    }
    const r = this.textRefs[i]
    const c = this.textCtx[i]
    const write = this.textFns[i]
    const depth = this.writing
    if (depth >= toI32(this.drafts.length)) {
      this.drafts.push(new TextBuf())
    }
    if (depth < 0 || depth >= toI32(this.drafts.length)) {
      return false
    }
    const out = this.drafts[depth]
    out.clear()
    this.writing = up(depth)
    write(c, out)
    this.writing = depth
    return r.value.take(out)
  }

  /**
   * Runs one node of this store. Only the bridge given to `Rt.addStore` calls it.
   *
   * @param n - the node the bridge was given.
   * @returns whether its value changed, for the bridge to answer.
   */
  update(n: i32): boolean {
    if (this.rt.storeOf(n) !== this.id) {
      return false
    }
    const i = this.rt.slotOf(n)
    const kind = this.rt.kindOf(n)
    if (kind === COMPUTED_I32) {
      return this.i32s.update(i)
    }
    if (kind === COMPUTED_F64) {
      return this.f64s.update(i)
    }
    if (kind === COMPUTED_BOOL) {
      return this.bools.update(i)
    }
    if (kind === COMPUTED_TEXT) {
      return this.updateText(i)
    }
    if (i >= 0 && i < toI32(this.actCtx.length) && i < toI32(this.actFns.length)) {
      this.actFns[i](this.actCtx[i])
    }
    return false
  }
}
