// A sketch of WP92's reactive graph: the shape `std/signals.ts` (S2) builds,
// small enough to check the design note's rules against. It is not the module.
//
// Ported from alien-signals 3.2.1 (https://github.com/stackblitz/alien-signals),
// createReactiveSystem. Copyright (c) 2024-present Johnson Chu. Used under the
// MIT License; see docs/wp92-signals/lib/LICENSE-alien-signals.

const MUTABLE: i32 = 1
const WATCHING: i32 = 2
const CHECK: i32 = 4
const RECURSED: i32 = 8
const DIRTY: i32 = 16
const PENDING: i32 = 32

// What a node is. A freed node keeps its kind, because it is reused for the
// same kind only. Every kind from `COMPUTED_I32` up is a computed.
export const SIGNAL: i32 = 0
export const EFFECT: i32 = 1
export const SCOPE: i32 = 2
export const HANDLER: i32 = 3
export const COMPUTED_I32: i32 = 4
export const COMPUTED_F64: i32 = 5
export const COMPUTED_BOOL: i32 = 6
export const COMPUTED_TEXT: i32 = 7

// The largest count a column reaches, so that every sum below is proven.
const MAX: i32 = 1000000000

/** Runs node `n` of one store, and answers whether its value changed. An app writes one per store. */
export type Updater = (rt: Rt, n: i32) => boolean

// Every read and write of a column goes through these two, so that no index
// is a panic site. Slot 0 of every column is the nil node or link.
const at = (a: i32[], i: i32): i32 => {
  if (i < 0 || i >= a.length) {
    return 0
  }
  return a[i]
}

// Slot 0 is the null node, which takes no write.
const put = (a: i32[], i: i32, v: i32): void => {
  if (i > 0 && i < a.length) {
    a[i] = v
  }
}

// Counters are bounded here, where the checker can see the operand's range.
const up = (n: i32): i32 => (n < MAX ? n + 1 : n)
const down = (n: i32): i32 => (n > 0 ? n - 1 : 0)

// Writes past the end append, so a list that empties keeps its capacity.
export const setAt = <T>(a: T[], i: i32, v: T): void => {
  if (i >= 0 && i < a.length) {
    a[i] = v
  } else {
    a.push(v)
  }
}

const reverse = (a: i32[], from: i32, to: i32): void => {
  let i = from
  let j = to
  while (i >= 0 && j >= 0 && i < j && i < a.length && j < a.length) {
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
  return kind === EFFECT ? WATCHING : kind === SIGNAL ? MUTABLE : 0
}

/** The graph: nodes and links in flat columns, one owner for all of them. */
export class Rt {
  flags: i32[] = []
  kind: i32[] = []
  gen: i32[] = []
  deps: i32[] = []
  depsTail: i32[] = []
  subs: i32[] = []
  subsTail: i32[] = []
  store: i32[] = []
  slot: i32[] = []
  owner: i32[] = []
  owned: i32[] = []
  ownNext: i32[] = []
  ownPrev: i32[] = []

  linkDep: i32[] = []
  linkSub: i32[] = []
  prevDep: i32[] = []
  nextDep: i32[] = []
  prevSub: i32[] = []
  nextSub: i32[] = []
  linkRun: u32[] = []
  freeLink: i32 = 0

  // Free nodes, one list per store and kind, so a reused node keeps its store slot.
  freeNode: i32[] = []
  updaters: Updater[] = []

  queue: i32[] = []
  queueHead: i32 = 0
  queueLength: i32 = 0
  // One stack for every walk. `walkTop` is where a walk started from inside
  // another one's derivation may begin.
  walk: i32[] = []
  walkTop: i32 = 0
  dropped: i32[] = []
  droppedLength: i32 = 0

  active: i32 = 0
  current: i32 = 0
  batchDepth: i32 = 0
  runDepth: i32 = 0
  run: u32 = 0
  // Together, so the two share one padded word.
  dropping: boolean = false
  closed: boolean = false
  // The owner each running effect goes back to, one entry per `runDepth`.
  resume: i32[] = []

  constructor() {
    this.addColumns(0, 0, 0)
    // Link 0 is the null link, as node 0 is the null node.
    this.takeLink()
    this.addStore(never)
  }

  addColumns(kind: i32, store: i32, slot: i32): void {
    this.flags.push(0)
    this.kind.push(kind)
    this.gen.push(1)
    this.deps.push(0)
    this.depsTail.push(0)
    this.subs.push(0)
    this.subsTail.push(0)
    this.store.push(store)
    this.slot.push(slot)
    this.owner.push(0)
    this.owned.push(0)
    this.ownNext.push(0)
    this.ownPrev.push(0)
  }

  /** Registers one store's bridge and answers the store's number. */
  addStore(update: Updater): i32 {
    this.updaters.push(update)
    for (let k = 0; k < 8; k = k + 1) {
      this.freeNode.push(0)
    }
    return this.updaters.length - 1
  }

  /** Where a store keeps its free nodes of this kind, or -1 for a store nobody registered. */
  freeListOf(kind: i32, store: i32): i32 {
    if (store < 0 || store >= this.updaters.length || store > 100000000 || kind < 0 || kind > 7) {
      return -1
    }
    return store * 8 + kind
  }

  /** A freed node of this store and kind, or 0. The caller re-points its store slot. */
  reuse(kind: i32, store: i32): i32 {
    if (!this.canChange()) {
      return 0
    }
    const list = this.freeListOf(kind, store)
    const n = list < this.freeNode.length && list >= 0 ? this.freeNode[list] : 0
    if (n !== 0) {
      if (list >= 0 && list < this.freeNode.length) {
        this.freeNode[list] = at(this.ownNext, n)
      }
      this.adopt(n)
    }
    return n
  }

  /** A new node bound to `slot` of `store`. 0 when the graph may not change now, or has no such store. */
  add(kind: i32, store: i32, slot: i32): i32 {
    if (!this.canChange() || this.flags.length >= MAX || this.freeListOf(kind, store) < 0) {
      return 0
    }
    const n = this.flags.length
    this.addColumns(kind, store, slot)
    this.adopt(n)
    return n
  }

  /** A node of this store and kind: a freed one, whose slot it keeps, else a new one bound to `slot`. */
  node(kind: i32, store: i32, slot: i32): i32 {
    const n = this.reuse(kind, store)
    return n !== 0 ? n : this.add(kind, store, slot)
  }

  /** Where in its store node `n` keeps its context, function and value. */
  slotOf(n: i32): i32 {
    return at(this.slot, n)
  }

  kindOf(n: i32): i32 {
    return at(this.kind, n)
  }

  storeOf(n: i32): i32 {
    return at(this.store, n)
  }

  genOf(n: i32): i32 {
    return at(this.gen, n)
  }

  adopt(n: i32): void {
    const owner = this.current
    const first = at(this.owned, owner)
    put(this.flags, n, startFlags(at(this.kind, n)))
    put(this.owner, n, owner)
    put(this.ownPrev, n, 0)
    put(this.ownNext, n, first)
    put(this.ownPrev, first, n)
    setAt(this.owned, owner, n)
  }

  // A derivation reads. One that wrote, created or disposed would change the
  // lists `checkDirty` is walking.
  canChange(): boolean {
    return !this.closed && (this.active === 0 || at(this.kind, this.active) < COMPUTED_I32)
  }

  /** Whether node `n` is still the one a handle of generation `gen` was made for. */
  live(n: i32, gen: i32): boolean {
    return n > 0 && at(this.gen, n) === gen
  }

  // ---- links ----

  link(dep: i32, sub: i32): void {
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

  stamp(l: i32): void {
    if (l >= 0 && l < this.linkRun.length) {
      this.linkRun[l] = this.run
    }
  }

  stamped(l: i32): boolean {
    return l >= 0 && l < this.linkRun.length && this.linkRun[l] === this.run
  }

  takeLink(): i32 {
    const l = this.freeLink
    if (l !== 0) {
      this.freeLink = at(this.nextDep, l)
      return l
    }
    if (this.linkDep.length >= MAX) {
      return 0
    }
    this.linkDep.push(0)
    this.linkSub.push(0)
    this.prevDep.push(0)
    this.nextDep.push(0)
    this.prevSub.push(0)
    this.nextSub.push(0)
    this.linkRun.push(toU32(0))
    return this.linkDep.length - 1
  }

  /** Removes a link, frees it, and answers the subscriber's next one. */
  unlink(l: i32): i32 {
    const dep = at(this.linkDep, l)
    const sub = at(this.linkSub, l)
    const before = at(this.prevDep, l)
    const after = at(this.nextDep, l)
    const older = at(this.prevSub, l)
    const newer = at(this.nextSub, l)
    put(this.prevDep, after, before)
    if (at(this.depsTail, sub) === l || after === 0) {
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
  unwatched(n: i32): void {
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
  purge(n: i32): void {
    const tail = at(this.depsTail, n)
    let l = tail !== 0 ? at(this.nextDep, tail) : at(this.deps, n)
    while (l !== 0) {
      l = this.unlink(l)
    }
  }

  // ---- marking ----

  propagate(first: i32, innerWrite: boolean): void {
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
      const below = (flags & MUTABLE) !== 0 ? at(this.subs, sub) : 0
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

  isReadThisRun(l: i32, sub: i32): boolean {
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
  shallowPropagate(first: i32): void {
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
  notify(effect: i32): void {
    const first = this.queueLength
    let n = effect
    while (n !== 0 && (at(this.flags, n) & WATCHING) !== 0) {
      if ((at(this.flags, n) & CHECK) === 0) {
        put(this.flags, n, at(this.flags, n) & ~WATCHING)
        setAt(this.queue, this.queueLength, n)
        this.queueLength = up(this.queueLength)
      }
      n = at(this.owner, n)
    }
    reverse(this.queue, first, down(this.queueLength))
  }

  /** Settles whether a pending node really changed, re-running what it must on the way. */
  checkDirty(first: i32, start: i32): boolean {
    const base = this.walkTop
    let l = first
    let sub = start
    let depth = base
    let dirty = false
    while (l !== 0) {
      const dep = at(this.linkDep, l)
      const flags = at(this.flags, dep)
      let below = 0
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
    return dirty && at(this.flags, sub) !== 0
  }

  // ---- running ----

  /** Calls a node's bridge, and answers whether its value changed. */
  callStore(n: i32): boolean {
    const s = at(this.store, n)
    if (s < 0 || s >= this.updaters.length) {
      return false
    }
    return this.updaters[s](this, n)
  }

  /** Re-runs a computed. An unchanged value stops here: nothing below it is marked. */
  refresh(n: i32): boolean {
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

  /** Runs an effect, whose owned nodes from the run before are disposed first. */
  runEffect(n: i32): void {
    const gen = at(this.gen, n)
    const outer = this.active
    const outerGen = at(this.gen, outer)
    const depth = this.runDepth
    setAt(this.resume, depth, this.current)
    this.disposeOwned(n)
    put(this.depsTail, n, 0)
    put(this.flags, n, WATCHING | CHECK)
    this.active = n
    this.current = n
    this.run = this.run + 1
    this.runDepth = up(depth)
    this.callStore(n)
    this.runDepth = depth
    this.resumeReader(outer, outerGen)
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
  settleDeps(n: i32): void {
    let l = at(this.deps, n)
    while (l !== 0) {
      this.settle(at(this.linkDep, l))
      l = at(this.nextDep, l)
    }
  }

  /** Runs a handler as one batch. Whatever is running does not record its reads. */
  runHandler(n: i32): void {
    const outer = this.active
    const outerGen = at(this.gen, outer)
    this.active = 0
    this.begin()
    this.callStore(n)
    this.resumeReader(outer, outerGen)
    this.end()
  }

  /** Goes back to recording for `outer`, or for nothing when what just ran disposed it. */
  resumeReader(outer: i32, gen: i32): void {
    this.active = at(this.gen, outer) === gen ? outer : 0
  }

  flush(): void {
    while (this.queueHead >= 0 && this.queueHead < this.queueLength) {
      const n = at(this.queue, this.queueHead)
      this.queueHead = up(this.queueHead)
      const flags = at(this.flags, n)
      if ((flags & WATCHING) !== 0) {
        // The effect that waited here is gone, and another has its slot.
      } else if ((flags & DIRTY) !== 0 || ((flags & PENDING) !== 0 && this.checkDirty(at(this.deps, n), n))) {
        this.runEffect(n)
      } else {
        // Queued for an inner effect's sake, or freed since: only an effect
        // reuses an effect's slot, so watching again is right for both.
        put(this.flags, n, WATCHING)
      }
    }
    this.queueHead = 0
    this.queueLength = 0
  }

  /** Holds every effect back until the matching `end`. */
  begin(): void {
    this.batchDepth = up(this.batchDepth)
  }

  end(): void {
    this.batchDepth = down(this.batchDepth)
    if (this.batchDepth === 0) {
      this.flush()
    }
  }

  // ---- what a handle calls ----

  /** Before a read: brings the node up to date and records who read it. */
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

  /** After a write that changed a signal's value. */
  changed(n: i32): void {
    const subs = at(this.subs, n)
    if (subs !== 0) {
      this.propagate(subs, this.runDepth > 0)
      this.shallowPropagate(subs)
      if (this.batchDepth === 0) {
        this.flush()
      }
    }
  }

  /** Marks a computed dirty by hand, as `Store.setCtxStr` does. */
  invalidate(n: i32): void {
    put(this.flags, n, at(this.flags, n) | DIRTY)
    if (at(this.subs, n) !== 0) {
      // Subscribers are only pending: the new value may equal the old one.
      this.propagate(at(this.subs, n), this.runDepth > 0)
    }
    if (this.batchDepth === 0) {
      this.flush()
    }
  }

  // ---- ownership ----

  /** Frees a node and everything created inside it. A second call answers `false`. */
  dispose(n: i32, gen: i32): boolean {
    if (!this.live(n, gen) || !this.canChange()) {
      return false
    }
    this.disposeOwned(n)
    this.freeOne(n)
    return true
  }

  // Newest first, and without recursing down the ownership tree.
  disposeOwned(root: i32): void {
    let n = at(this.owned, root)
    while (n !== 0) {
      const child = at(this.owned, n)
      if (child !== 0) {
        n = child
      } else {
        const up = at(this.owner, n)
        this.freeOne(n)
        n = up === root ? at(this.owned, root) : up
      }
    }
  }

  freeOne(n: i32): void {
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
    put(this.flags, n, 0)
    if (this.active === n) {
      this.active = 0
    }
    // What is made next, here or once an outer effect goes on, goes to the
    // owner, which disposing it would free too.
    const owner = at(this.owner, n)
    if (this.current === n) {
      this.current = owner
    }
    for (let d = 0; d < this.runDepth && d < this.resume.length; d = d + 1) {
      if (this.resume[d] === n) {
        this.resume[d] = owner
      }
    }
    const gen = at(this.gen, n)
    if (gen < 2147483647) {
      put(this.gen, n, gen + 1)
    }
    // A slot whose generation is spent is never reused, so no old handle can match it.
    if (gen < 2147483646) {
      const list = this.freeListOf(at(this.kind, n), at(this.store, n))
      if (list < this.freeNode.length && list >= 0) {
        put(this.ownNext, n, this.freeNode[list])
        this.freeNode[list] = n
      }
    }
  }

  /** Disposes every node. Each handle is stale after it, and nothing new can be made. */
  close(): boolean {
    if (this.closed || !this.canChange()) {
      return false
    }
    this.disposeOwned(0)
    this.closed = true
    return true
  }
}
