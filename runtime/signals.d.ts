// Written by scripts/gen-signals-dts.mjs from std/signals.ts. Do not edit.
/// <reference path="./nish.d.ts" />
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
/**
 * The bridge an app writes for each store: a top-level function that finds the
 * store, calls its `update` with the node, and answers what that answered.
 */
export type Updater = (rt: Rt, n: i32) => boolean;
/**
 * One reactive graph. Everything made on it lives until its own `dispose`, its
 * owner's, or `close`.
 */
export declare class Rt {
    private flags;
    private kind;
    private gen;
    private deps;
    private depsTail;
    private subs;
    private subsTail;
    private store;
    private slot;
    private owner;
    private owned;
    private ownNext;
    private ownPrev;
    private linkDep;
    private linkSub;
    private prevDep;
    private nextDep;
    private prevSub;
    private nextSub;
    private linkRun;
    private freeNode;
    private claimed;
    private updaters;
    private queue;
    private walk;
    private dropped;
    private resume;
    private openScope;
    private openFrom;
    private freeLink;
    private queueHead;
    private queueLength;
    private walkTop;
    private droppedLength;
    private active;
    private current;
    private batchDepth;
    private runDepth;
    private run;
    private openLength;
    private openBase;
    private dropping;
    private closed;
    /** Makes an empty graph, with no store. */
    constructor();
    private addColumns;
    /**
     * Registers the bridge of one store.
     *
     * @param update - the function that hands a node to that store's `update`.
     * @returns the number to make the `Store` with.
     */
    addStore(update: Updater): i32;
    /**
     * Takes a store's number for one `Store`. A second store under it would
     * answer for the first one's nodes, so the second is refused, as is a number
     * `addStore` never gave.
     *
     * @internal
     */
    claim(id: i32): boolean;
    /** Where a store keeps its free nodes of this kind, or -1 for a store nobody registered. */
    private freeListOf;
    /**
     * A node of this store and kind: a freed one, whose slot it keeps, else a new one bound to `slot`.
     * 0 when the graph may not change now, or has no such store.
     *
     * @internal
     */
    node(kind: i32, store: i32, slot: i32): i32;
    /**
     * Where in its store node `n` keeps its context, function and value.
     *
     * @internal
     */
    slotOf(n: i32): i32;
    /** @internal */
    kindOf(n: i32): i32;
    /** @internal */
    storeOf(n: i32): i32;
    /** @internal */
    genOf(n: i32): i32;
    private adopt;
    /**
     * Whether anything may be written, made or disposed now. A computed only
     * reads: one that did more would change the lists `checkDirty` is walking.
     *
     * @internal
     */
    canChange(): boolean;
    private computing;
    /**
     * Whether node `n` is still the one a handle of generation `gen` was made for.
     *
     * @internal
     */
    live(n: i32, gen: i32): boolean;
    private link;
    private stamp;
    private stamped;
    private takeLink;
    /** Removes a link, frees it, and answers the subscriber's next one. */
    private unlink;
    private unwatched;
    /** Drops the deps the last run did not read. */
    private purge;
    private propagate;
    private isReadThisRun;
    /** Marks the direct subscribers of a changed node dirty. */
    private shallowPropagate;
    private notify;
    /** Settles whether a pending node really changed, re-running what it must on the way. */
    private checkDirty;
    /** Calls a node's bridge, and answers whether its value changed. */
    private callStore;
    /**
     * Re-runs a computed. An unchanged value stops here: nothing below it is
     * marked. A signal's value is stored already, so it is only marked as read.
     */
    private refresh;
    /**
     * Runs an effect, whose owned nodes from the run before are disposed first.
     *
     * @internal
     */
    runEffect(n: i32): void;
    private settleDeps;
    /**
     * Runs a handler as one batch. Whatever is running does not record its reads.
     *
     * @internal
     */
    runHandler(n: i32): void;
    private runBody;
    private flush;
    /**
     * Opens a batch: a write runs no effect until the matching `end`. Batches
     * nest. Inside a computed this does nothing, and nor does `end`.
     */
    begin(): void;
    /** Closes a batch. The outermost one runs every effect that became due, each once. */
    end(): void;
    /**
     * Before a read: brings the node up to date and records who read it.
     *
     * @internal
     */
    track(n: i32, gen: i32): boolean;
    /**
     * Whether a handle is good and the graph may change now.
     *
     * @internal
     */
    writable(n: i32, gen: i32): boolean;
    /**
     * Brings a node up to date, and records nothing.
     *
     * @internal
     */
    settle(n: i32): void;
    /**
     * After a write that changed a signal's value.
     *
     * @internal
     */
    changed(n: i32): void;
    /**
     * Marks a computed dirty by hand, because it has a new context.
     *
     * @internal
     */
    invalidate(n: i32): void;
    /**
     * Enters a scope: what is made next belongs to it.
     *
     * @internal
     */
    enterScope(n: i32): boolean;
    /**
     * Leaves the scope entered last, and refuses any other.
     *
     * @internal
     */
    leaveScope(n: i32): boolean;
    private closeScopes;
    private dropClosed;
    private forgetOwner;
    /**
     * Frees a node and everything created inside it. A second call answers `false`.
     *
     * @internal
     */
    dispose(n: i32, gen: i32): boolean;
    private disposeOwned;
    private freeOne;
    /**
     * How many nodes and links there is room for: neither falls, and neither
     * grows while freed ones are reused.
     *
     * @internal
     */
    room(): i32;
    /**
     * Disposes every node. Each handle is stale after it, and what is made next is dead.
     *
     * @returns `false` when it is closed already, or while a computed runs.
     */
    close(): boolean;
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
export declare class TextBuf {
    private bytes;
    /** How many bytes the text has. */
    length: i32;
    private same;
    /** Makes an empty buffer. */
    constructor();
    /**
     * Empties the text and keeps its bytes' room.
     *
     * @internal
     */
    clear(): void;
    /**
     * Becomes a copy of `next`, and answers whether that differs from the text
     * before. Its room stays its own: trading buffers would have each text grow
     * to the longest one's size.
     *
     * @internal
     */
    take(next: TextBuf): boolean;
    /**
     * Whether the last `splice` or `take` changed anything.
     *
     * @internal
     */
    edited(): boolean;
    private ensure;
    private fits;
    /**
     * Writes one byte, and records whether it differs from the one there.
     *
     * @internal
     */
    poke(i: i32, c: u8): void;
    /**
     * Writes a string's UTF-8 bytes from `from` on, where there is room for them.
     *
     * @internal
     */
    write(from: i32, s: string): void;
    /**
     * Appends one raw byte. A character past ASCII is several, which `str` writes together.
     *
     * @param c - the byte.
     */
    put(c: u8): void;
    /**
     * Appends a string, all of it or, past the limit, none.
     *
     * @param s - the string.
     */
    str(s: string): void;
    /**
     * Appends a whole number in decimal.
     *
     * @param n - the number.
     */
    i32(n: i32): void;
    /**
     * Appends a number spelled as a template literal spells it, `NaN` and
     * `Infinity` included.
     *
     * @param v - the number.
     */
    f64(v: f64): void;
    /**
     * Appends another text.
     *
     * @param t - the text to copy.
     */
    text(t: TextBuf): void;
    /**
     * One raw byte of the text.
     *
     * @param i - its position.
     * @returns the byte, or 0 outside the text.
     */
    byte(i: i32): u8;
    private shift;
    private isEdge;
    /**
     * Replaces the bytes `from` up to `to` by `s`, in place. `false`, and
     * nothing changes, when the range is not inside the text or cuts a character.
     *
     * @internal
     */
    splice(from: i32, to: i32, s: string): boolean;
    /**
     * Replaces the bytes `from` up to `to` by those of another buffer from
     * `start` up to `end`, in place, so an edit that puts back what an earlier
     * one took makes no string. `false`, and nothing changes, when a range is not
     * inside its buffer or cuts a character, or when `t` is this buffer.
     *
     * @internal
     */
    spliceBytes(from: i32, to: i32, t: TextBuf, start: i32, end: i32): boolean;
    /**
     * The text as a new string. This is the one method here whose answer is
     * allocated, so a widget that redraws often reads `byte` instead.
     *
     * @returns the string.
     */
    toStr(): string;
    /**
     * Gives the bytes to a new buffer and leaves this one empty.
     *
     * @internal
     */
    moveOut(): TextBuf;
}
/** A computed's function: answers a number or a boolean from its context, and only reads. */
export type Derive<C, T> = (ctx: C) => T;
/** A text computed's function: appends the text to `out`, which starts empty, and otherwise only reads. */
export type Write<C> = (ctx: C, out: TextBuf) => void;
/** The body of an effect or a handler. */
export type Act<C> = (ctx: C) => void;
/** Why `Ref.read` has no value. */
export declare enum Stale {
    /** The node was disposed, or was never made. */
    Disposed = 1
}
/**
 * The read side of a signal or a computed. Pass a `Ref` to code that may read a
 * value and may not write it.
 */
export declare class Ref<T> {
    /** The graph it is on. */
    readonly rt: Rt;
    /** The node's number there: 0 for one that could not be made. */
    readonly node: i32;
    /**
     * Which node of that number it is.
     *
     * @internal
     */
    readonly gen: i32;
    /**
     * The last value, which may be out of date.
     *
     * @internal
     */
    value: T;
    /** @internal */
    constructor(rt: Rt, node: i32, value: T);
    /**
     * Whether the node is still there.
     *
     * @returns `false` after dispose, and for a node that could not be made.
     */
    live(): boolean;
    /**
     * The current value. The computed or effect that is running runs again when it changes.
     *
     * @returns the value: after dispose, the last one, and nothing is recorded. A
     *   disposed `computedStr` reads as empty once another is made in its place.
     */
    get(): T;
    /**
     * The current value, without following it.
     *
     * @returns the value: after dispose, the last one, as for `get`.
     */
    peek(): T;
    /**
     * As `get`, for code that must know when the node is gone.
     *
     * @returns the value, or `Stale.Disposed`.
     */
    read(): Result<T, Stale>;
    /**
     * Frees the node. Whatever read it keeps the value it saw.
     *
     * @returns `false` when it was disposed before, or while a computed runs.
     */
    dispose(): boolean;
}
/** A value an app writes. `signal` makes one. */
export declare class Signal<T> {
    /** The handle for code that only reads it. */
    readonly ref: Ref<T>;
    /** @internal */
    constructor(ref: Ref<T>);
    /**
     * The value. The computed or effect that is running runs again when it changes.
     *
     * @returns the value: after dispose, the last one, and nothing is recorded.
     */
    get(): T;
    /**
     * The value, without following it.
     *
     * @returns the value: after dispose, the last one.
     */
    peek(): T;
    /**
     * Writes the value, and runs the effects that depend on it unless a batch is
     * open. An equal value is accepted and runs nothing. `NaN` equals nothing, so
     * writing one always counts as a change.
     *
     * @param v - the new value.
     * @returns `false` when the signal is disposed or a computed is running, and nothing is written.
     */
    set(v: T): boolean;
    /**
     * Frees the signal.
     *
     * @returns `false` when it was disposed before, or while a computed runs.
     */
    dispose(): boolean;
}
/**
 * Makes a signal. It belongs to the effect that is running or to the scope that
 * is entered, else it lives until `rt.close()`.
 *
 * @param rt - the graph.
 * @param value - its first value.
 * @returns the signal, which is dead when `rt` is closed or a computed is running.
 */
export declare const signal: <T>(rt: Rt, value: T) => Signal<T>;
/**
 * A text an app edits. It is one buffer changed in place, so an edit costs the
 * bytes it moves and makes no string.
 */
export declare class Text {
    /** The handle for code that only reads it. */
    readonly ref: Ref<TextBuf>;
    /** @internal */
    edits: u32;
    /**
     * Makes a text, which belongs to what `signal` says.
     *
     * @param rt - the graph.
     * @param s - the first text.
     */
    constructor(rt: Rt, s: string);
    /**
     * Replaces the bytes from `from` up to `to` by `s`.
     *
     * @param from - the first byte to replace.
     * @param to - the byte after the last one.
     * @param s - what goes there.
     * @returns `false`, and nothing changes, when the range is not inside the
     *   text or cuts a character, after dispose, or while a computed runs.
     */
    splice(from: i32, to: i32, s: string): boolean;
    /**
     * Replaces the bytes from `from` up to `to` by those of `t` from `start` up to
     * `end`, as `splice` does with a string.
     *
     * @internal
     */
    spliceBytes(from: i32, to: i32, t: TextBuf, start: i32, end: i32): boolean;
    private wrote;
    /**
     * Replaces the whole text.
     *
     * @param s - the new text.
     * @returns `false`, and nothing changes, after dispose or while a computed runs.
     */
    set(s: string): boolean;
    /**
     * The text. The computed or effect that is running runs again when it changes.
     *
     * @returns the buffer itself, to read only: a later edit changes it.
     */
    get(): TextBuf;
    /**
     * Frees the text's node.
     *
     * @returns `false` when it was disposed before, or while a computed runs.
     */
    dispose(): boolean;
}
/** Says whether `ListSignal.retain` keeps an item. */
export type Keep<C, T> = (ctx: C, item: T) => boolean;
/**
 * A list an app edits, whose readers run again when it changes. Each item has a
 * stamp, so a reader can tell which items are new without comparing them.
 *
 * `T` is a type that can be `null`, such as a class or a string. To keep numbers,
 * wrap them in a class, because `at` answers `T | null`.
 */
export declare class ListSignal<T> {
    /** The number of items. It changes only when the length does, so code that needs only the length reads this. */
    readonly count: Ref<i32>;
    /**
     * A number that every change to the list raises, until `epoch` moves. The other
     * reads follow it. No stamp is above it, so an item whose stamp is above the
     * version a reader saw last is new to that reader, or was written since.
     */
    readonly version: Ref<i32>;
    private readonly items;
    private readonly stamps;
    private starts;
    private retaining;
    /**
     * Makes an empty list, which belongs to what `signal` says.
     *
     * @param rt - the graph.
     * @param used - how many stamps count as given already. Tests use it to reach
     *   the last one.
     */
    constructor(rt: Rt, used?: i32);
    /**
     * The number of items. The computed or effect that is running runs again when
     * the list changes in any way: `count.get()` follows the length alone.
     *
     * @returns the length: after dispose, the last one, and nothing is recorded.
     */
    length(): i32;
    /**
     * One item. The computed or effect that is running runs again when the list
     * changes.
     *
     * @param i - its index.
     * @returns the item, or `null` when `i` is out of range.
     */
    at(i: i32): T | null;
    /**
     * The stamp of one item: a number that no other item of this list has had
     * since `epoch` last moved. A write gives the item it writes a new one, and
     * the stamp stays with the item when the item moves. So an item whose stamp a
     * reader has seen is the same item, and nobody wrote it since.
     *
     * @param i - the item's index.
     * @returns the stamp, or 0 when `i` is out of range.
     */
    stamp(i: i32): i32;
    /**
     * How many times the stamps started again from 1, which they do after about
     * two thousand million changes. A reader that keeps stamps forgets them when this
     * moves.
     *
     * @returns 0 until the first time.
     */
    epoch(): i32;
    /**
     * Adds an item at the end. Nothing changes after dispose, while a computed
     * runs, or inside the function that `retain` calls. That is so for every
     * write of a list, and those with an answer say so.
     *
     * @param item - the item.
     */
    push(item: T): void;
    /**
     * Puts an item in the place of another. It counts as a change even when both
     * are the same object, so this is also how to say that an item's fields changed.
     *
     * @param i - the index to write.
     * @param item - the item to put there.
     * @returns `false`, and nothing changes, when `i` is out of range or the list
     *   takes no writes.
     */
    set(i: i32, item: T): boolean;
    /**
     * Adds an item before the one at `i`. It moves every item after it, so
     * building a list is `push`.
     *
     * @param i - the new item's index: the length adds it at the end.
     * @param item - the item.
     * @returns `false`, and nothing changes, when `i` is out of range or the list
     *   takes no writes.
     */
    insert(i: i32, item: T): boolean;
    /**
     * Takes one item out. It moves every item after it, so removing many is
     * `retain`, which goes over the list once.
     *
     * @param i - the item's index.
     * @returns `false`, and nothing changes, when `i` is out of range or the list
     *   takes no writes.
     */
    remove(i: i32): boolean;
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
    retain<C>(ctx: C, keep: Keep<C, T>): i32;
    /** Takes every item out. An empty list does not change. */
    clear(): void;
    /**
     * Frees the list's nodes. It keeps the items it has, and takes no more
     * writes. A `retain` whose function calls this still finishes its drop.
     *
     * @returns `false` when it was disposed before, or while a computed runs.
     */
    dispose(): boolean;
    private follow;
    private writable;
    private move;
    private cut;
    private nextStamp;
    private wrote;
}
/** An effect. It runs when it is made, and again after a value it read changes. `Store.effect` makes one. */
export declare class Effect {
    private readonly rt;
    private readonly node;
    private readonly gen;
    /** @internal */
    constructor(rt: Rt, node: i32);
    /**
     * Stops the effect and frees everything it made.
     *
     * @returns `false` when it was disposed before, or while a computed runs.
     */
    dispose(): boolean;
}
/** A function an event calls. It follows nothing, and its writes are one batch. `Store.handler` makes one. */
export declare class Handler {
    private readonly rt;
    private readonly node;
    private readonly gen;
    /** @internal */
    constructor(rt: Rt, node: i32);
    /**
     * Runs the handler, then the effects its writes made due.
     *
     * @returns `false`, and nothing runs, after dispose or while a computed runs.
     */
    fire(): boolean;
    /**
     * Frees the handler.
     *
     * @returns `false` when it was disposed before, or while a computed runs.
     */
    dispose(): boolean;
}
/**
 * Owns every node made between `enter` and `leave`, so that one `dispose` frees
 * a whole row or a whole screen.
 */
export declare class Scope {
    private readonly rt;
    private readonly node;
    private readonly gen;
    /**
     * Makes a scope, which itself belongs to what `signal` says.
     *
     * @param rt - the graph.
     */
    constructor(rt: Rt);
    /**
     * What is made from here on belongs to this scope. An effect or a handler
     * that ends without leaving a scope it entered leaves it as it ends.
     *
     * @returns `false` when it is entered already or disposed, or while a computed runs.
     */
    enter(): boolean;
    /**
     * Goes back to what owned new nodes before `enter`, or, when that was
     * disposed meanwhile, to what it would have gone back to itself. Scopes are
     * left in the reverse order of entering them.
     *
     * @returns `false`, and nothing changes, when this scope is not the one
     *   entered last, or was disposed, which has left it already.
     */
    leave(): boolean;
    /**
     * Frees the scope and everything in it, newest first.
     *
     * @returns `false` when it was disposed before, or while a computed runs.
     */
    dispose(): boolean;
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
export declare class Store<C> {
    private readonly rt;
    private readonly id;
    private i32s;
    private f64s;
    private bools;
    private textCtx;
    private textFns;
    private textRefs;
    private drafts;
    private writing;
    private actCtx;
    private actFns;
    /**
     * Makes the store. Under a number `addStore` did not give, or one another
     * store has, everything it makes is dead.
     *
     * @param rt - the graph.
     * @param id - what `rt.addStore` answered.
     */
    constructor(rt: Rt, id: i32);
    private node;
    /**
     * Makes a computed `i32`.
     *
     * @param c - the context passed to `f`.
     * @param f - computes the value.
     * @returns its handle, which is dead when the graph is closed or a computed is running.
     */
    computedI32(c: C, f: Derive<C, i32>): Ref<i32>;
    /**
     * Makes a computed `f64`.
     *
     * @param c - the context passed to `f`.
     * @param f - computes the value.
     * @returns its handle, dead as `computedI32` says.
     */
    computedF64(c: C, f: Derive<C, f64>): Ref<f64>;
    /**
     * Makes a computed `boolean`.
     *
     * @param c - the context passed to `f`.
     * @param f - computes the value.
     * @returns its handle, dead as `computedI32` says.
     */
    computedBool(c: C, f: Derive<C, boolean>): Ref<boolean>;
    /**
     * Makes a computed text. It is rewritten in one buffer, and counts as changed
     * only when a byte differs.
     *
     * @param c - the context passed to `f`.
     * @param f - appends the text to the buffer it is given.
     * @returns its handle, dead as `computedI32` says.
     */
    computedStr(c: C, f: Write<C>): Ref<TextBuf>;
    private spareText;
    private act;
    /**
     * Makes an effect and runs it at once. What it makes while it runs is freed
     * before it runs again. It does not follow its own writes.
     *
     * @param c - the context passed to `f`.
     * @param f - the body.
     * @returns the effect, dead as `computedI32` says, and then `f` has not run.
     */
    effect(c: C, f: Act<C>): Effect;
    /**
     * Makes a handler, which runs when `fire` is called.
     *
     * @param c - the context passed to `f`.
     * @param f - the body.
     * @returns the handler, dead as `computedI32` says.
     */
    handler(c: C, f: Act<C>): Handler;
    private mine;
    private repoint;
    /**
     * Points a computed `i32` at another context, as a list does when it reuses
     * a row. Its readers run again only if the value then differs.
     *
     * @param r - a computed of this store.
     * @param c - the new context.
     * @returns `false`, and nothing changes, for a handle that is disposed or not
     *   this store's, and while a computed runs.
     */
    setCtxI32(r: Ref<i32>, c: C): boolean;
    /**
     * As `setCtxI32`, for a computed `f64`.
     *
     * @param r - a computed of this store.
     * @param c - the new context.
     * @returns `false` as `setCtxI32` says.
     */
    setCtxF64(r: Ref<f64>, c: C): boolean;
    /**
     * As `setCtxI32`, for a computed `boolean`.
     *
     * @param r - a computed of this store.
     * @param c - the new context.
     * @returns `false` as `setCtxI32` says.
     */
    setCtxBool(r: Ref<boolean>, c: C): boolean;
    /**
     * As `setCtxI32`, for a computed text.
     *
     * @param r - a computed of this store.
     * @param c - the new context.
     * @returns `false` as `setCtxI32` says.
     */
    setCtxStr(r: Ref<TextBuf>, c: C): boolean;
    private updateText;
    /**
     * Runs one node of this store. Only the bridge given to `Rt.addStore` calls it.
     *
     * @param n - the node the bridge was given.
     * @returns whether its value changed, for the bridge to answer.
     */
    update(n: i32): boolean;
}
