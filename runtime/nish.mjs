/**
 * Run an Nish program under Node, unmodified.
 *
 * ```
 * node --experimental-strip-types --import ./runtime/nish.mjs prog.ts
 * ```
 *
 * This is a *different* claim from the one WP13 tests, and a much smaller one.
 * The differential harness rewrites a program from the checker's own type table
 * before Node sees it (docs/wp13-differential.md), which is what lets it
 * reproduce wrapping arithmetic, byte-length strings and bounds checks exactly.
 * Nothing is rewritten here: the source runs as the TypeScript it is, with the
 * type annotations stripped. All this module can do is supply the globals
 * Nish has and Node does not, and fix `console.log`'s formatting.
 *
 * That is enough for a real and useful subset — **f64 mode**, where JavaScript's
 * `+ - * / %` on doubles *are* `fadd/fsub/fmul/fdiv/frem` and `Math.*` are the
 * same IEEE operations, so the arithmetic needs no help. It is not enough for
 * i32 mode, and it never will be: `number` is a 32-bit integer there, whose
 * signed overflow panics, and every operator would have to change.
 *
 * `docs/RUN_UNDER_NODE.md` states the overlap and the whole list of what stays
 * divergent. The short version, because it belongs next to the code too:
 *
 *   - **i32 mode is out.** The overflow panic, truncating `/`, and the
 *     divide-by-zero panic are all operator-level and cannot be reached from here.
 *   - **`s.length` is UTF-16 units under Node** and UTF-8 bytes natively, and
 *     so is every string offset. ASCII agrees; nothing else does.
 *   - **`a[i]` is unchecked**: out of range is `undefined` here and an exit-1
 *     panic natively. Only a program that indexes out of range can tell.
 *   - **A record put into an array is shared here** and copied natively, and
 *     `slice`, `new Array<T>(n)` and the typed-array names each differ too;
 *     the document lists them.
 *   - **`orReturn()` does not propagate.** It throws a marker the rewriter's
 *     `try`/`catch` turns into an early `return`; unmodified there is no
 *     `catch`, so it escapes. `Ok`/`Err`/`isOk`/`isErr`/`value`/`error`/
 *     `unwrapOr`/`expect` all work.
 *   - **`Number(s)` keeps JavaScript's parsing.** `Number` is a constructor
 *     carrying statics (`Number.isNaN` among them) that this module and Node
 *     both need, so it is left alone; `parseInt` and `parseFloat` are plain
 *     functions and do get Nish's semantics.
 *   - **`Arena.*` reports zero.** There is no arena, and a program that prints
 *     `Arena.used()` is measuring the native allocator by definition.
 *   - **`i64` and `u64` are out**, for the same reason i32 mode is. The shim
 *     represents them as BigInt, because that is the only JavaScript type that
 *     holds 64 bits and wraps where the native ones wrap. Unrewritten source
 *     says `n + 1`, and JavaScript refuses to mix a BigInt with a number, so
 *     `toI64`/`toU64`/`f64ToBits` throw at the first arithmetic instead of
 *     answering something that is quietly wrong. That is the intended failure:
 *     a `TypeError` naming the line beats a number that silently stopped
 *     wrapping at 2^53.
 *
 * Everything here delegates to `runtime/shim.mjs`, the module the differential
 * harness already uses, so the two cannot drift apart: a semantic fixed there
 * is fixed here in the same commit. The shim is itself two layers: the
 * host-agnostic core (`runtime/core.mjs`) and the Node host
 * (`runtime/node.mjs`) it installs, so this module adds only what is Node's to
 * add — the globals, the module hooks and `process.argv`.
 */
import { existsSync, realpathSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as shim from "./shim.mjs";

/** Install `value` as a global unless the program declared its own. */
const provide = (name, value) => {
  if (!(name in globalThis)) {
    globalThis[name] = value;
  }
};

// `console.log(x)` is `String(x)` plus a newline on a synchronous write, which
// is not what Node's console does: it inspects, so `-0` prints `-0` where
// `String(-0)` is `0`, and a BigInt prints with an `n`. Overwritten rather than
// `provide`d, because Node always has one.
globalThis.console = {
  ...globalThis.console,
  log: shim.log,
  error: shim.error,
};

// Streams and files. These are globals in Nish rather than imports from
// `node:fs`, which is why they have to be installed at all. `readdirSync` is
// the one whose answer is not simply Node's: the language sorts the listing by
// UTF-8 bytes, so the shim sorts on the encoded bytes rather than leaving
// `Array#sort`'s UTF-16 order — the two agree on ASCII names only.
provide("write", shim.write);
provide("writeError", shim.writeError);
provide("writeBytes", shim.writeBytes);
provide("panic", shim.panic);
provide("readFileSync", shim.readFileSync);
provide("readBytesSync", shim.readBytesSync);
// WP44: a regular file read a window at a time. Each answers a `Result`
// whose `Err` is Linux's errno on every platform, as `runtime-os.c` answers
// it (#2981).
provide("fileOpen", shim.fileOpen);
provide("fileReadAt", shim.fileReadAt);
provide("fileSize", shim.fileSize);
provide("fileMtime", shim.fileMtime);
provide("fileOpenNoLinks", shim.fileOpenNoLinks);
provide("fileClose", shim.fileClose);
provide("writeFileSync", shim.writeFileSync);
provide("appendFileSync", shim.appendFileSync);
provide("renameSync", shim.renameSync);
provide("unlinkSync", shim.unlinkSync);
provide("createFileSync", shim.createFileSync);
provide("mkdirSyncMode", shim.mkdirSyncMode);
provide("mkdirSync", shim.mkdirSync);
provide("isDirectorySync", shim.isDirectorySync);
provide("readdirSync", shim.readdirSync);
provide("realpathSync", shim.realpathSync);
provide("spawnSync", shim.spawnSync);
provide("spawnSyncTo", shim.spawnSyncTo);
provide("spawnPiped", shim.spawnPiped);
provide("spawnPipedWithin", shim.spawnPipedWithin);
// WP34 N12. `spawn`, `spawnWithFds` and `waitPid` throw, naming themselves: a
// child is reaped by Node's event loop. `kill`, `availableParallelism` and
// `totalMemory` answer.
provide("spawn", shim.spawn);
provide("spawnWithFds", shim.spawnWithFds);
provide("kill", shim.kill);
provide("waitPid", shim.waitPid);
provide("availableParallelism", shim.availableParallelism);
provide("totalMemory", shim.totalMemory);
// `setNice` and `setIdlePriority` throw, naming themselves: Node has a reading
// of the nice value (`os.setPriority`) but none of `SCHED_IDLE`, and a reading
// of one without the other would differ from the native build on the same host.
for (const name of ["setNice", "setIdlePriority"]) {
  provide(name, () => {
    throw new Error(`\`${name}\` has no reading under Node: it changes how the kernel schedules the native program`);
  });
}
// `setCpuAffinity` answers -95, as on Darwin: Node has no affinity call, and
// "not supported" is a value a caller already branches on.
provide("setCpuAffinity", shim.setCpuAffinity);
provide("getenv", shim.getenv);
provide("statMtimeSync", shim.statMtimeSync);
provide("signalFd", shim.signalFd);
provide("readSignal", shim.readSignal);

// `nish:net` (WP34 N5). Each throws, naming itself: a socket is ready only to
// Node's event loop, which a program that owns its loop never returns to.
for (const name of [
  "netAddress",
  "netLocalPort",
  "tcpListen",
  "tcpListenFlags",
  "tcpAccept",
  "netRead",
  "netWrite",
  "netWrite2",
  "netShutdown",
  "netClose",
  "tcpConnect",
  "connectResult",
  "udpBind",
  "udpSendTo",
  "udpRecvFrom",
  "udpSendBatch",
  "udpRecvBatch",
  "pollCreate",
  "pollAdd",
  "pollModify",
  "pollRemove",
  "pollWait",
  "pollWaitBatch",
  "pollWaitBatchUs",
  "netSetOption",
  "netMss",
  "unixListen",
  "unixListenMode",
  "unixConnect",
  "unixAccept",
  "unixSocketPair",
  "sendFd",
  "recvFd",
  "peerCredentials",
  "netRingState",
]) {
  provide(name, () => shim.noNetReading(name));
}
// `netSetOption`'s option ids and the `NET_UNIX_` flag and kinds are plain
// numbers, so they read the same here as natively: only a call throws.
provide("NET_TCP_NODELAY", 1);
provide("NET_TCP_QUICKACK", 2);
provide("NET_SO_KEEPALIVE", 3);
provide("NET_SO_SNDBUF", 4);
provide("NET_SO_RCVBUF", 5);
provide("NET_RING_RESERVE", 6);
provide("NET_UNIX_UNLINK_STALE", 1);
provide("NET_UNIX_STREAM", 1);
provide("NET_UNIX_SEQPACKET", 2);
provide("NET_LISTEN_RING", 8);
provide("NET_LISTEN_RING_WIDE", 16);
provide("NET_LISTEN_RING_SPREAD", 32);

// `nish:term`. Whether a descriptor is a terminal and how big stdout's is have
// Node's answers; reading stdin, waiting for it and raw mode throw, each naming
// itself, for the net functions' reason, and restore bytes throw for their own
// (core/host.mjs).
provide("isTerminal", shim.isTerminal);
provide("terminalSize", shim.terminalSize);
for (const name of ["readStdin", "waitStdin", "setRawMode"]) {
  provide(name, () => shim.noTermReading(name));
}
provide("setTerminalRestore", shim.setTerminalRestore);

// `crypto.getRandomValues(bytes)` (WP34 N3). Node has the global, but it
// takes only a typed array and a `u8[]` is a plain `Array` here, so the one
// method is replaced on Node's own `crypto` object by one that fills a plain
// array too, answering the `Result` the native builtin answers (and hands a
// typed array to the original, which answers it as the web's does).
Object.defineProperty(globalThis.crypto, "getRandomValues", {
  value: shim.getRandomValues,
  writable: true,
  configurable: true,
});

// `dst.set(src, offset)` (WP34 N2). A `u8[]` is a plain `Array` here, which
// has `fill` with the typed array's meaning already but no `set`, so the one
// method is added to `Array.prototype` — non-enumerable, as a builtin method is,
// so no `for...in` sees it — unless something got there first. It copies the
// source before writing, as the native `memmove` does, and fails a range past
// the end with the native panic.
if (!("set" in Array.prototype)) {
  Object.defineProperty(Array.prototype, "set", {
    value: function set(source, offset) {
      shim.arraySet(this, source, offset);
    },
    writable: true,
    configurable: true,
  });
}

// The clock. `monotonicNanos()` answers an `i64`, so the value is a BigInt here
// as it is in the rewritten runner — and unusually for the i64 surface that is
// enough on its own: `t1 - t0` on two BigInts is the `sub i64` the native build
// performs, and an elapsed time is nowhere near the width where BigInt's
// arbitrary precision and the native wrap would part. It is only mixing a
// reading with a plain `number` that throws, which is the failure the header
// describes. A printed reading can never match a native run: the two origins are
// both arbitrary, and only the difference between two reads means anything.
provide("monotonicNanos", shim.monotonicNanos);
provide("wallClockNanos", shim.wallClockNanos);

// Conversions. In f64 mode `toF64` is the identity and `toI32` is the one that
// matters (it saturates, where a JavaScript cast would not).
provide("toI32", shim.toI32);
provide("toI64", shim.toI64);
provide("toF64", shim.toF64);
provide("toF32", (x) => Math.fround(x));
// The shim's `convert` has no `i8` or `i16`. An `i64` or `u64` is a BigInt here and narrows by
// `trunc`; an `f64` narrows by `fptosi.sat`, a clamp and then a truncation with NaN as 0.
const narrowSigned = (bits, x) => {
  if (typeof x === "bigint") return Number(BigInt.asIntN(bits, x));
  const top = 2 ** (bits - 1);
  return Math.max(-top, Math.min(top - 1, x)) | 0;
};
provide("toI8", (x) => narrowSigned(8, x));
provide("toI16", (x) => narrowSigned(16, x));
provide("toU8", (x) => shim.convert(x, "f64", "u8"));
provide("toU16", (x) => shim.convert(x, "f64", "u16"));
provide("toU32", (x) => shim.convert(x, "f64", "u32"));
provide("toU64", (x) => shim.convert(x, "f64", "u64"));
provide("f64ToBits", shim.f64ToBits);
provide("bitsToF64", shim.bitsToF64);
provide("f32ToBits", shim.f32ToBits);
provide("bitsToF32", shim.bitsToF32);

// Constant time (WP34 N6). Pure functions of their operands, so the answers
// agree with a native run; the timing does not, and is not claimed here.
provide("ctSelect", shim.ctSelect);
provide("ctEq", shim.ctEq);
// `mulHigh` (WP41): exact on BigInts. `mulHighIsNative` is `false`, so std
// takes its narrow-limb path here.
provide("mulHigh", shim.mulHigh);
provide("mulHighIsNative", shim.mulHighIsNative);
// WP100. An ordinal and a count belong to the enum's type, which a value under
// Node does not carry. `--emit-ts` writes both out from the type instead.
for (const name of ["enumOrdinal", "enumCount"]) {
  provide(name, () => {
    throw new Error(`\`${name}\` has no reading under Node: a value does not say which enum it belongs to`);
  });
}
// `secureZero` (#385): the bytes are zero afterwards here too, though what a
// collector may have copied before is out of reach.
provide("secureZero", shim.secureZero);
// The RT-9 owner checks (#386): one `lstat`, the effective uid and
// `access(X_OK)`, answered as `runtime-host.c` answers them.
provide("lstatOwnerModeSync", shim.lstatOwnerModeSync);
provide("geteuid", shim.geteuid);
provide("isExecutableSync", shim.isExecutableSync);

// `nish:unsafe`. The element access is JavaScript's own, which never checks
// anything; the wraps are the two's-complement ones the native instructions
// perform: `| 0` and `Math.imul` at `i32`, and `BigInt.asIntN(64, ...)` on
// the BigInt an `i64` is here. Pure functions of their operands, so a program
// that stays in range agrees with a native run.
const wrapAt = (a, b, wide, narrow) => (typeof a === "bigint" ? BigInt.asIntN(64, wide(a, b)) : narrow(a, b));
provide("uncheckedGet", (xs, i) => xs[i]);
provide("uncheckedSet", (xs, i, v) => {
  xs[i] = v;
});
provide("wrappingAdd", (a, b) =>
  wrapAt(
    a,
    b,
    (x, y) => x + y,
    (x, y) => (x + y) | 0
  )
);
provide("wrappingSub", (a, b) =>
  wrapAt(
    a,
    b,
    (x, y) => x - y,
    (x, y) => (x - y) | 0
  )
);
provide("wrappingMul", (a, b) =>
  wrapAt(
    a,
    b,
    (x, y) => x * y,
    (x, y) => Math.imul(x, y)
  )
);

// `Result`. Everything works but `orReturn`, which needs the caller's control
// flow and therefore the rewriter; see the header.
provide("Ok", shim.Ok);
provide("Err", shim.Err);

// `String.fromBytes` is Nish's own static on `String`, so it is added to
// Node's `String` rather than installed as a global. Each byte is one UTF-16
// unit, as `String.fromCharCode` makes it: ASCII agrees with a native run,
// and a byte above 127 is the same divergence `fromCharCode`'s is.
if (!("fromBytes" in String)) {
  String.fromBytes = shim.fromBytes;
}

// The string parsers, whose deviations from JavaScript are documented rules
// (base-10 `parseInt` that saturates, `parseFloat` that reads a `0x` prefix).
globalThis.parseInt = shim.parseInt;
globalThis.parseFloat = shim.parseFloat;

// `process.argv[0]` is the program on both sides: the executable natively, this
// script under Node, which is one index later than Node's own `argv`.
process.argv = shim.argv();

// There is no arena. `mark()` answers zero rather than failing so that a
// program which reads it still runs; `used()` answers zero too, which is the honest number for a host that is not bump-allocating.
// Delegated like everything else here rather than written inline, so that the
// answers cannot drift from the ones the rewritten runner gives.
provide("Arena", {
  mark: shim.arenaMark,
  used: shim.arenaUsed,
});
// `using a = arena()` releases nothing here either: what the block allocated
// is the garbage collector's, and the disposal is a no-op.
provide("arena", shim.arena);

// The standard library. A program imports it as `nish/<module>`, which the
// compiler resolves to `std/<module>.ts` beside itself; this does the same for
// Node, relative to this file rather than to the program, so the same
// specifier works from any directory. Only the `nish/` package and a `../` import
// made by a file in `std/` are answered here, and every other specifier goes to
// Node as it was written.
//
// `nish:secret` is answered here as well, because the standard library imports
// it (`std/crypto/p256.ts` and its neighbours): its names are
// `runtime/shim.mjs`'s, where a `Secret` is a plain wrapper and `wipe`
// zero-fills it. `nish:unsafe` and `nish:term` are each answered by a module
// that hands back the globals installed above: its functions are globals of this module either
// way, and the import is what the compiler requires a program to write.
// `nish:region` is answered by a module of its own, below.
// `nish:string` is `runtime/core.mjs`, whose builder is a list of parts and one
// `join`: the garbage collector frees it, where native code frees it at the
// exit of the scope that made it.
// `nish:fs` is `runtime/core.mjs`, whose file calls are the globals installed
// above and whose `fileCreate` no global answers.
// `nish:simd` is `runtime/core.mjs`, whose vectors are typed arrays made once
// and never written after, so `--emit-ts` output and a program run as it was
// written share one implementation.
// `nish:compact` is `runtime/core.mjs` too: its two marker interfaces pick a
// native layout and are empty values under Node.
const UNSAFE_EXPORTS = ["uncheckedGet", "uncheckedSet", "wrappingAdd", "wrappingSub", "wrappingMul"];
const unsafeSource = UNSAFE_EXPORTS.map((name) => `export const ${name} = globalThis.${name};`).join("\n");
// `nish:region` has no allocator to swap under Node: a region is an entry in a
// table, keyed by its handle (a BigInt, as every `i64` is here), `enter` runs
// its function on the root, and `free` drops the entry. The handle checks the
// native runtime makes are made here too, so a freed handle or a second
// `enter` throws where the native program stops. A child (`child`,
// `childWith`) records the region entered last as its parent, as
// `runtime/runtime-region.c` does; `free` of a parent drops its children,
// deepest first, and throws before dropping anything if any is entered.
const regionSource = `
const roots = new Map();
const entered = new Set();
const parents = new Map();
const children = new Map();
const stack = [];
let next = 0n;
const rootOf = (r) => {
  if (!roots.has(r)) throw new Error("nish:region: the region is freed or was never made");
  if (entered.has(r)) throw new Error("nish:region: the region is entered already");
  return roots.get(r);
};
const inside = (r, g) => {
  entered.add(r);
  stack.push(r);
  try { return g(); } finally { stack.pop(); entered.delete(r); }
};
const run = (r, f, arg, withArg) => {
  const root = rootOf(r);
  return inside(r, () => (withArg ? f(root, arg) : f(root)));
};
const make = (parent, build) => {
  next += 1n;
  const r = next;
  roots.set(r, null);
  children.set(r, new Set());
  if (parent !== 0n) {
    parents.set(r, parent);
    children.get(parent).add(r);
  }
  try {
    roots.set(r, inside(r, build));
  } catch (e) {
    roots.delete(r);
    children.delete(r);
    parents.delete(r);
    if (parent !== 0n) children.get(parent).delete(r);
    throw e;
  }
  return r;
};
const parentNow = () => {
  if (stack.length === 0) throw new Error("nish:region: a child region made with no region entered");
  return stack[stack.length - 1];
};
// The regions under r and r, each after every region under it: deepest first.
const subtree = (r) => {
  const out = [];
  const todo = [r];
  while (todo.length > 0) {
    const x = todo.pop();
    out.push(x);
    for (const c of children.get(x)) todo.push(c);
  }
  return out.reverse();
};
export class Region {}
export const region = (f) => make(0n, () => f());
export const regionWith = (arg, f) => make(0n, () => f(arg));
export const child = (f) => make(parentNow(), () => f());
export const childWith = (arg, f) => make(parentNow(), () => f(arg));
export const enter = (r, f) => run(r, f, undefined, false);
export const enterWith = (r, arg, f) => run(r, f, arg, true);
export const free = (r) => {
  if (entered.has(r)) throw new Error("nish:region: the region is freed while it is entered");
  if (!roots.has(r)) throw new Error("nish:region: the region is freed or was never made");
  const doomed = subtree(r);
  if (doomed.some((d) => entered.has(d))) throw new Error("nish:region: the region is freed while it is entered");
  const parent = parents.get(r);
  if (parent !== undefined) children.get(parent).delete(r);
  for (const d of doomed) {
    roots.delete(d);
    children.delete(d);
    parents.delete(d);
  }
};
`;
const TERM_EXPORTS = ["readStdin", "waitStdin", "isTerminal", "terminalSize", "setRawMode", "setTerminalRestore"];
const termSource = TERM_EXPORTS.map((name) => `export const ${name} = globalThis.${name};`).join("\n");
// The library's directory as it is named from here, and as Node names a file in
// it once links are followed: they differ when `std/` itself is a link.
const STD_URL = new URL("../std/", import.meta.url);
const STD_URLS = [STD_URL.href];
if (existsSync(STD_URL)) STD_URLS.push(`${pathToFileURL(realpathSync(fileURLToPath(STD_URL))).href}/`);
registerHooks({
  resolve: (specifier, context, next) => {
    if (specifier === "nish:secret") {
      return next(new URL("./shim.mjs", import.meta.url).href, context);
    }
    if (specifier === "nish:unsafe") {
      return { url: `data:text/javascript,${encodeURIComponent(unsafeSource)}`, shortCircuit: true };
    }
    if (["nish:simd", "nish:compact", "nish:string", "nish:fs"].includes(specifier)) {
      return next(new URL("./core.mjs", import.meta.url).href, context);
    }
    if (specifier === "nish:async") {
      return next(new URL("./async.mjs", import.meta.url).href, context);
    }
    if (specifier === "nish:region") {
      return { url: `data:text/javascript,${encodeURIComponent(regionSource)}`, shortCircuit: true };
    }
    if (specifier === "nish:term") {
      return { url: `data:text/javascript,${encodeURIComponent(termSource)}`, shortCircuit: true };
    }
    // An atom or a molecule names a module of the library relatively and without
    // the extension, as the compiler resolves it.
    if (
      specifier.startsWith("../") &&
      !specifier.endsWith(".ts") &&
      STD_URLS.some((std) => context.parentURL?.startsWith(std))
    ) {
      return next(new URL(`${specifier}.ts`, context.parentURL).href, context);
    }
    return specifier.startsWith("nish/")
      ? next(new URL(`../std/${specifier.slice("nish/".length)}.ts`, import.meta.url).href, context)
      : next(specifier, context);
  },
});
