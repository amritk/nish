// What a store class of the entry looks like from JavaScript (WP97 S12): the
// object the generated loader returns for it, and its declaration.
//
// The module `store-class.ts` writes exports one function per thing the page
// may do, each taking a handle. Those exports are not part of the loader's
// object: a page that held them could pass any number as a handle and watch a
// signal without a listener. The loader keeps them in `bridge` and hands out a
// descriptor per class instead, whose `create` closes over the handle. It holds
// no pointer between calls, because a collection of the root moves every object
// a store owns.

import { FunctionSig } from "../checker/program"
import { T_BOOL, T_I64, T_STRING, T_U64, T_VOID } from "../checker/types"
import { pushAll } from "./abi"
import {
  storeMemberName,
  SIGNAL_ITEMS,
  SIGNAL_VALUE,
  StoreClass,
  StoreItemField,
  StorePlan,
  StoreSignal,
} from "./store-class"

/** A member's name as a key of an object literal, where a plain `__proto__` would set the prototype. */
const literalKey = (name: string): string => (name === "__proto__" ? `["__proto__"]` : name)

/** `call` as the page reads it: the module answers a boolean as 0 or 1. */
const readBack = (type: i32, call: string): string => (type === T_BOOL ? `${call} !== 0` : call)

/** `text` with every `from` written as `to`. */
const relabelled = (text: string, from: string, to: string): string => {
  const out: string[] = []
  let start: i32 = 0
  let at = text.indexOf(from)
  while (at >= 0) {
    out.push(text.slice(start, at))
    start = at + from.length
    at = text.indexOf(from, start)
  }
  out.push(text.slice(start))
  return out.join(to)
}

/** `text` without its type check of an argument that only the loader passes. */
const uncheckedCall = (text: string, name: string, at: i32, param: string, tag: string): string =>
  relabelled(text, `typedIn(${param}, "${tag}", "${name}: argument ${at} (${param})")`, param)

const relabelledMethod = (text: string, cls: string, name: string, sig: FunctionSig): string => {
  let out = uncheckedCall(text, name, 1, "h", "number")
  for (let a = 1; a < sig.paramNames.length; a++) {
    const param = sig.paramNames[a]
    out = relabelled(
      out,
      `${name}: argument ${a + 1} (a${a})`,
      `${cls}.${storeMemberName(sig)}: argument ${a} (${param})`
    )
  }
  return out
}

/** One export that reads an item by its index, whose only argument the page passes is that index. */
const relabelledItem = (text: string, cls: string, name: string, signal: string): string =>
  relabelled(
    uncheckedCall(text, name, 1, "h", "number"),
    `${name}: argument 2 (i)`,
    `${cls}.${signal}: argument 1 (i)`
  )

const relabelledSignal = (text: string, made: StoreClass, j: i32, signal: StoreSignal): string => {
  const q = made.prefix
  const cls = made.info.name
  if (signal.kind === SIGNAL_VALUE) {
    return uncheckedCall(text, `${q}g${j}`, 1, "h", "number")
  }
  let out = uncheckedCall(uncheckedCall(text, `${q}e${j}`, 1, "h", "number"), `${q}t${j}`, 1, "h", "number")
  if (signal.kind !== SIGNAL_ITEMS) {
    return relabelledItem(out, cls, `${q}i${j}`, signal.name)
  }
  for (let f = 0; f < signal.fields.length; f++) {
    out = relabelledItem(out, cls, `${q}i${j}_${f}`, signal.name)
  }
  return out
}

const relabelledClass = (text: string, made: StoreClass): string => {
  const q = made.prefix
  let out = uncheckedCall(text, `${q}free`, 1, "h", "number")
  out = uncheckedCall(out, `${q}watch`, 1, "h", "number")
  out = uncheckedCall(out, `${q}watch`, 2, "j", "number")
  out = uncheckedCall(out, `${q}watch`, 3, "on", "boolean")
  for (let i = 0; i < made.methods.length; i++) {
    out = relabelledMethod(out, made.info.name, `${q}m${i}`, made.methods[i])
  }
  for (let j = 0; j < made.signals.length; j++) {
    out = relabelledSignal(out, made, j, made.signals[j])
  }
  return out
}

/** The two helpers every store class shares, once per instance of the module. */
const STORE_HELPERS: string = `  // A signal of one store is the number handle * 65536 + signal: a handle is a
  // positive i32, so the two together stay an exact integer.
  const listeners = new Map();
  const waiting = new Set();
  let draining = false;
  let era = 0;
  /** An arena reset empties the table every store is in, and the handles start again: a store made before it is disposed. */
  const forget = (reset) => () => {
    reset();
    era++;
    for (const cells of listeners.values()) cells.clear();
    listeners.clear();
    waiting.clear();
  };
  /** Run the listeners of every signal the call changed. A listener may call an action: what that changes joins this round. */
  const settle = () => {
    if (listeners.size === 0) return;
    const pairs = bridge.@dirty();
    for (let k = 0; k < pairs.length; k += 2) waiting.add(pairs[k] * 65536 + pairs[k + 1]);
    if (draining) return;
    draining = true;
    const errors = [];
    for (const key of waiting) {
      waiting.delete(key);
      const cells = listeners.get(key);
      if (cells === undefined) continue;
      for (const cell of [...cells]) {
        if (!cells.has(cell)) continue;
        try {
          cell.run();
        } catch (e) {
          errors.push(e);
        }
      }
    }
    draining = false;
    if (errors.length > 0) throw errors[0];
  };
  /** One store: its handle, closed to every call once it is disposed. */
  const storeOf = (name, h, free, watch) => {
    if (h < 0) throw new RangeError(name + ": too many stores are alive");
    const born = era;
    let disposed = false;
    const open = () => !disposed && born === era;
    const live = () => {
      if (!open()) throw new Error(name + ": this store was disposed");
      return h;
    };
    const act = (result) => {
      settle();
      return result;
    };
    const watcher = (j, id) => (run) => {
      live();
      const key = h * 65536 + id;
      const cell = { run };
      let cells = listeners.get(key);
      if (cells === undefined) {
        watch(h, j, true);
        cells = new Set();
        listeners.set(key, cells);
      }
      cells.add(cell);
      return () => {
        if (!cells.delete(cell) || cells.size > 0 || !open()) return;
        listeners.delete(key);
        if (state.dead === null) watch(h, j, false);
      };
    };
    const dispose = () => {
      if (!open()) return;
      free(h);
      disposed = true;
      for (const [key, cells] of [...listeners]) {
        if (Math.floor(key / 65536) !== h) continue;
        cells.clear();
        listeners.delete(key);
      }
    };
    return { live, act, watcher, dispose };
  };
  const listOf = (live, watch, epoch, stamps, item) => ({
    read: () => Array.from(stamps(live()), (_, i) => item(live(), i)),
    watch,
    epoch: () => epoch(live()),
    stamps: () => stamps(live()),
    item: (i) => item(live(), i),
  });`

/** What the loader holds for the store classes, before the object it returns. */
export const storeLoaderHelpers = (plan: StorePlan, wrappers: string[]): string[] => {
  let text = wrappers.join("\n")
  for (const made of plan.classes) {
    text = relabelledClass(text, made)
  }
  const lines: string[] = []
  lines.push("  /** What the store classes below are made of; no page sees a handle. */")
  lines.push("  const bridge = {")
  lines.push(relabelled(`    ${text}`, "\n", "\n    "))
  lines.push("  };")
  lines.push(relabelled(STORE_HELPERS, "@", plan.prefix))
  return lines
}

const itemMember = (name: string, f: i32, field: StoreItemField): string =>
  `${literalKey(field.name)}: ${readBack(field.type, `bridge.${name}_${f}(h, i)`)}`

const itemLiteral = (name: string, fields: StoreItemField[]): string => {
  const parts: string[] = []
  for (let f = 0; f < fields.length; f++) {
    const field = fields[f]
    parts.push(itemMember(name, f, field))
  }
  return `({ ${parts.join(", ")} })`
}

const signalLine = (made: StoreClass, j: i32, signal: StoreSignal): string => {
  const q = made.prefix
  const key = literalKey(signal.name)
  const watch = `s.watcher(${j}, ${signal.id})`
  if (signal.kind === SIGNAL_VALUE) {
    return `          ${key}: { read: () => ${readBack(signal.type, `bridge.${q}g${j}(s.live())`)}, watch: ${watch} },`
  }
  const name = `${q}i${j}`
  const item = signal.kind === SIGNAL_ITEMS ? itemLiteral(name, signal.fields) : `bridge.${name}(h, i)`
  return `          ${key}: listOf(s.live, ${watch}, bridge.${q}e${j}, bridge.${q}t${j}, (h, i) => ${item}),`
}

const actionLine = (made: StoreClass, i: i32, sig: FunctionSig): string => {
  const params: string[] = []
  for (let a = 1; a < sig.paramNames.length; a++) {
    params.push(`a${a}`)
  }
  const list = params.join(", ")
  const args = list === "" ? "s.live()" : `s.live(), ${list}`
  const call = readBack(sig.returnType, `bridge.${made.prefix}m${i}(${args})`)
  return `          ${literalKey(storeMemberName(sig))}: (${list}) => s.act(${call}),`
}

/** The member of the loader's object that describes one store class. */
const classMember = (made: StoreClass): string[] => {
  const q = made.prefix
  const name = made.info.name
  const lines: string[] = []
  lines.push(`    /** The store class ${name}. */`)
  lines.push(`    ${name}: {`)
  lines.push("      create: () => {")
  const watch = made.signals.length > 0 ? `bridge.${q}watch` : "null"
  lines.push(`        const s = storeOf("${name}", bridge.${q}new(), bridge.${q}free, ${watch});`)
  lines.push("        return { signals: {")
  for (let j = 0; j < made.signals.length; j++) {
    const signal = made.signals[j]
    lines.push(signalLine(made, j, signal))
  }
  lines.push("        }, actions: {")
  for (let i = 0; i < made.methods.length; i++) {
    const method = made.methods[i]
    lines.push(actionLine(made, i, method))
  }
  lines.push("        }, dispose: s.dispose };")
  lines.push("      },")
  lines.push("    },")
  return lines
}

/** The members the loader's object gains: one descriptor per store class. */
export const storeLoaderMembers = (plan: StorePlan): string[] => {
  const lines: string[] = []
  for (const made of plan.classes) {
    pushAll(lines, classMember(made))
  }
  return lines
}

/** A type that crosses, as the page writes it. */
const pageType = (type: i32): string => {
  if (type === T_VOID) {
    return "void"
  }
  if (type === T_BOOL) {
    return "boolean"
  }
  if (type === T_STRING) {
    return "string"
  }
  return type === T_I64 || type === T_U64 ? "bigint" : "number"
}

/** The declarations `Exports` needs when the entry has a store class. */
export const STORE_TYPES: string = `/** One signal of a store. The module writes it; a page reads and watches it. */
export interface NishSignal<T> {
  read(): T;
  /** Call \`run\` after each action that changed the signal. The result ends the watch. */
  watch(run: () => void): () => void;
}
/** A list signal. \`read\` builds every item; \`stamps\` says which ones changed. */
export interface NishList<T> extends NishSignal<readonly T[]> {
  /** Changes only when the stamps are numbered anew: forget what was kept by stamp. */
  epoch(): number;
  /** One number per item. The same stamp under the same epoch is the same item, unchanged. */
  stamps(): Int32Array;
  /** The item at \`i\`, which is below \`stamps().length\`. */
  item(i: number): T;
}
/**
 * One store. Every call after \`dispose\` throws, and a second \`dispose\` does nothing.
 * \`nish_reset_arena\` and \`nish_free_arena\` dispose every store there is.
 */
export interface NishStore<Signals, Actions> {
  readonly signals: Signals;
  readonly actions: Actions;
  dispose(): void;
}
export interface NishStoreClass<Signals, Actions> {
  create(): NishStore<Signals, Actions>;
}
`

const itemType = (fields: StoreItemField[]): string => {
  const parts = fields.map((field) => `readonly ${field.name}: ${pageType(field.type)}`)
  return parts.length === 0 ? "{}" : `{ ${parts.join("; ")} }`
}

const signalType = (signal: StoreSignal): string => {
  const head = `    readonly ${signal.name}: `
  if (signal.kind === SIGNAL_VALUE) {
    return `${head}NishSignal<${pageType(signal.type)}>;`
  }
  const item = signal.kind === SIGNAL_ITEMS ? itemType(signal.fields) : "string"
  return `${head}NishList<${item}>;`
}

const actionType = (sig: FunctionSig): string => {
  const params: string[] = []
  for (let a = 1; a < sig.paramNames.length; a++) {
    const param = sig.paramNames[a]
    params.push(`${param}: ${pageType(sig.paramTypes[a])}`)
  }
  return `    ${storeMemberName(sig)}(${params.join(", ")}): ${pageType(sig.returnType)};`
}

/** The member of `Exports` for each store class, with its public members only. */
export const storeMembers = (plan: StorePlan): string[] => {
  const lines: string[] = []
  for (const made of plan.classes) {
    lines.push(`  /** The store class ${made.info.name}. */`)
    lines.push(`  readonly ${made.info.name}: NishStoreClass<{`)
    pushAll(lines, made.signals.map(signalType))
    lines.push("  }, {")
    pushAll(lines, made.methods.map(actionType))
    lines.push("  }>;")
  }
  return lines
}
