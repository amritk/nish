/**
 * The host the core runs on (WP33 R3). Everything a program asks of the world
 * outside it — its output, its exit, its arguments, its files, its environment,
 * its children and its clocks — goes through one installed host object:
 *
 *   {
 *     writeOut(s), writeErr(s): write `s` to stdout or stderr, synchronously;
 *     exit(code): end the process with `code` and never return;
 *     argv(): the program then its arguments, as `process.argv` is under Nish;
 *     call(name, args): the host-bound builtin `name`, applied to `args`;
 *   }
 *
 * `runtime/node.mjs` installs Node's on import. Until a host is installed every
 * member throws a `NishNoHost` naming what was asked for, so a core loaded on
 * its own fails loudly rather than writing nowhere.
 *
 * The functions that have no synchronous reading under Node (`spawn`,
 * `waitPid`, `signalFd`, `readSignal`, the `nish:net` set), and `setNice` and
 * `setIdlePriority`, which have none at all, throw here without asking any
 * host.
 */
import { panicSlice, toIndex } from "./checks.mjs";
import { Err, Ok } from "./result.mjs";
import { Builder } from "./strings.mjs";

/** What every member of the default host throws: no adapter has been imported. */
export class NishNoHost extends Error {
  constructor(name) {
    super(`\`${name}\` needs a host, and none is installed: import runtime/node.mjs (or another adapter) first`);
    this.name = "NishNoHost";
    this.requested = name;
  }
}

const NO_HOST = {
  writeOut() {
    throw new NishNoHost("writeOut");
  },
  writeErr() {
    throw new NishNoHost("writeErr");
  },
  exit() {
    throw new NishNoHost("exit");
  },
  argv() {
    throw new NishNoHost("argv");
  },
  call(name) {
    throw new NishNoHost(name);
  },
};

let host = NO_HOST;

/**
 * What `exit(code)` throws: `code` is the 8-bit status a native exit would
 * leave. The browser host throws it, since a page cannot end itself; it is
 * exported here and from `nish/runtime/browser` so a caller tells it apart with `instanceof`, which a thrown
 * object that only carries the name does not pass.
 */
export class NishExit extends Error {
  constructor(code) {
    super(`the program exited with ${code}`);
    this.name = "NishExit";
    this.code = code & 0xff;
  }
}

/** Make `next` the host every later call goes through. */
export function installHost(next) {
  host = next;
  args = undefined;
}

/** `console.log(x)`: `String(x)` (no `n` suffix for i64) plus a newline, written synchronously. */
export function log(x) {
  host.writeOut(`${String(x)}\n`);
}

/** `console.error(x)`: the same, on stderr. */
export function error(x) {
  host.writeErr(`${String(x)}\n`);
}

/** `write(s)` / `writeError(s)`: the bytes as they are, no trailing newline. */
export function write(s) {
  host.writeOut(s);
}

export function writeError(s) {
  host.writeErr(s);
}

/**
 * `writeBytes(bytes, off, len)`: the range checked as the compiled call checks
 * it, `0 <= off <= off + len <= bytes.length`, through the slice panic, then
 * the host's write of those bytes to stdout.
 */
export function writeBytes(bytes, off, len) {
  const from = toIndex(off);
  const to = from + toIndex(len);
  if (!(from >= 0 && from <= to && to <= bytes.length)) panicSlice(from, to, bytes.length);
  return host.call("writeBytes", [bytes, from, to]);
}

/** `panic(message)`: the message on stderr, then exit 1. */
export function panic(message) {
  host.writeErr(`${message}\n`);
  host.exit(1);
}

/**
 * `process.exit(code)`: libc `exit` truncates to 8 bits exactly like Node does.
 * The code is converted as an index is (`sext` from i32, truncation from f64).
 */
export function exit(code) {
  host.exit(typeof code === "bigint" ? Number(code) : Math.trunc(code));
}

/** The one `process.argv` array, built on the first read. */
let args;

/**
 * `process.argv`: index 0 is the program (the script here, the executable natively), then the arguments.
 * Every read answers the same array, as natively, so what a program pushes to it is there on the next read.
 */
export function argv() {
  args ??= host.argv();
  return args;
}

// ---- The host-bound builtins ----------------------------------------------------
//
// Each is the installed host's answer, under the same name and with the same
// arguments; what each answers is written beside its Node body in
// `runtime/node.mjs`.

/**
 * `readFileSync(path)`: `Ok(text)`, or `Err(errno)` with the positive errno
 * of the host's failed read, the `Result` the native builtin answers.
 */
export function readFileSync(path) {
  const r = host.call("readFileSync", [path]);
  return typeof r === "number" ? Err(-r) : Ok(r);
}

/** `readBytesSync(path)`: `Ok(bytes)`, never decoded, or `Err(errno)`, as `readFileSync`. */
export function readBytesSync(path) {
  const r = host.call("readBytesSync", [path]);
  return typeof r === "number" ? Err(-r) : Ok(r);
}

/**
 * The window `fileReadAt(fd, buf, off, len, pos)` reads, checked as the
 * compiled call checks it, `0 <= off <= off + len <= buf.length`, through the
 * slice panic, then the host's positional read: a count or a negative errno.
 */
function readWindow(fd, buf, off, len, pos) {
  const from = toIndex(off);
  const to = from + toIndex(len);
  if (!(from >= 0 && from <= to && to <= buf.length)) panicSlice(from, to, buf.length);
  return host.call("fileReadAt", [fd, buf, from, to - from, BigInt(pos)]);
}

// The descriptor calls (#2889, #2981): each host call's negative errno made
// `Err` and anything else `Ok`.

/** `fileOpen(path)`: `Ok` with the descriptor, or `Err(errno)`. */
export function fileOpen(path) {
  const r = host.call("fileOpen", [path]);
  return r < 0 ? Err(-r) : Ok(r);
}

/** `fileOpenNoLinks(path)`: `Err(38)`, for Node has no open that refuses a link in every part of a path. */
export function fileOpenNoLinks(path) {
  return Err(38);
}

/** `fileReadAt(fd, buf, off, len, pos)`: `Ok` with the count, or `Err(errno)`; the window checked as `readWindow` checks it. */
export function fileReadAt(fd, buf, off, len, pos) {
  const r = readWindow(fd, buf, off, len, pos);
  return r < 0 ? Err(-r) : Ok(r);
}

/** `fileSize(fd)`: `Ok` with the size, or `Err(errno)`. */
export function fileSize(fd) {
  const r = host.call("fileSize", [fd]);
  return r < 0n ? Err(Number(-r)) : Ok(r);
}

/** `fileMtime(fd)`: `Ok` with the time in milliseconds, or `Err(errno)`. */
export function fileMtime(fd) {
  const r = host.call("fileMtime", [fd]);
  return typeof r === "bigint" ? Err(Number(-r)) : Ok(r);
}

/** `fileClose(fd)`: `Ok`, or `Err(errno)`. */
export function fileClose(fd) {
  return statusResult(host.call("fileClose", [fd]));
}

/** The `Result<void, i32>` a writer's 0 (or byte count) or negative errno stands for. */
function statusResult(status) {
  return status < 0 ? Err(-status) : Ok();
}

/** The text a writer was given: a `nish:string` builder's, or `data` as it is. */
function textGiven(data) {
  return data instanceof Builder ? data.toString() : data;
}

/**
 * `writeFileSync(path, data)`, `(path, builder)`, `(path, bytes)` or
 * `(path, data, mode)`: `Ok`,
 * or `Err(errno)`, as the native builtin answers. The bytes and mode forms
 * go through the host calls `writeFileBytesSync` and `writeFileSyncMode`
 * (`runtime/node.mjs`), whose byte count is `Ok`; those are host protocol
 * names, not builtins.
 */
export function writeFileSync(path, data, mode) {
  if (mode !== undefined) {
    return statusResult(host.call("writeFileSyncMode", [path, data, mode]));
  }
  const text = textGiven(data);
  if (typeof text !== "string") {
    return statusResult(host.call("writeFileBytesSync", [path, text]));
  }
  return statusResult(host.call("writeFileSync", [path, text]));
}

/** `createFileSync(path, data, mode)`: `Ok`, or `Err(errno)`, `Err(17)` when the path exists. */
export function createFileSync(path, data, mode) {
  return statusResult(host.call("createFileExclusiveSync", [path, data, mode]));
}

/** `appendFileSync(path, data)` or `(path, builder)`: `Ok`, or `Err(errno)`, as `writeFileSync`. */
export function appendFileSync(path, data) {
  return statusResult(host.call("appendFileSync", [path, textGiven(data)]));
}

/** What `fileCreate` hands the constructor; not exported, so nothing else can make a `FileWriter`. */
const OPENED = Symbol("fileCreate");

/**
 * What `fileCreate` answers: the descriptor it opened, closed by the `using`
 * that holds it. The compiler refuses a use after that and a handle nothing
 * closes, so neither is checked here. Node 22's flagged `using` never calls
 * `[Symbol.dispose]`, so there the descriptor stays open until the process
 * exits, and a loop that opens one file a pass ends in `Err(24)` (EMFILE). On
 * every version of Node, the descriptor of a `FileWriter` held in a field of
 * another class stays open that long too: `using` calls that class's own
 * dispose, which is empty.
 */
export class FileWriter {
  #fd;

  constructor(opened, fd) {
    if (opened !== OPENED) throw new TypeError("a FileWriter is made by fileCreate(path)");
    this.#fd = fd;
  }

  write(text) {
    return statusResult(host.call("fileWrite", [this.#fd, text.toString()]));
  }

  writeBytes(bytes, start, end) {
    const from = toIndex(start);
    const to = toIndex(end);
    if (!(from >= 0 && from <= to && to <= bytes.length)) panicSlice(from, to, bytes.length);
    return statusResult(host.call("fileWrite", [this.#fd, Uint8Array.from(bytes.slice(from, to))]));
  }

  /** An error that only the close reports is lost, as it is natively. */
  [Symbol.dispose]() {
    host.call("fileClose", [this.#fd]);
  }
}

/** `fileCreate(path)`: `Ok` with the writer, or `Err(errno)`, as `writeFileSync`. */
export function fileCreate(path) {
  const fd = host.call("fileCreate", [path]);
  return fd < 0 ? Err(-fd) : Ok(new FileWriter(OPENED, fd));
}

export function isDirectorySync(path) {
  return host.call("isDirectorySync", [path]);
}

// The path calls (#2888, #2981): each host call's answer made the `Result`
// the native builtin gives. The listing and the path come back as they are or
// as a negative errno, as `readBytesSync`'s bytes do.

/** `renameSync(from, to)`: `Ok`, or `Err(errno)`. */
export function renameSync(from, to) {
  return statusResult(host.call("renameSync", [from, to]));
}

/** `unlinkSync(path)`: `Ok`, or `Err(errno)`. */
export function unlinkSync(path) {
  return statusResult(host.call("unlinkSync", [path]));
}

/** `mkdirSync(path)`: `Ok` when a directory is there afterwards, or `Err(errno)`. */
export function mkdirSync(path) {
  return statusResult(host.call("mkdirSync", [path]));
}

/** `mkdirSyncMode(path, mode)`: `Ok`, or `Err(errno)`. */
export function mkdirSyncMode(path, mode) {
  return statusResult(host.call("mkdirSyncMode", [path, mode]));
}

/** `readdirSync(path)`: `Ok` with the sorted listing, or `Err(errno)`. */
export function readdirSync(path) {
  const r = host.call("readdirSync", [path]);
  return typeof r === "number" ? Err(-r) : Ok(r);
}

/** `realpathSync(path)`: `Ok` with the resolved path, or `Err(errno)`. */
export function realpathSync(path) {
  const r = host.call("realpathSync", [path]);
  return typeof r === "number" ? Err(-r) : Ok(r);
}

export function platform() {
  return host.call("platform", []);
}

export function arch() {
  return host.call("arch", []);
}

export function getenv(name) {
  return host.call("getenv", [name]);
}

export function spawnSync(argv) {
  return host.call("spawnSync", [argv]);
}

export function spawnSyncTo(argv, out, err) {
  return host.call("spawnSyncTo", [argv, out, err]);
}

/**
 * `spawnPiped(argv, stdin, stdout, stderr)`: the host runs the child and hands
 * back its status and both streams' bytes, and they are appended here, as the
 * runtime appends them to the caller's arrays.
 */
export function spawnPiped(argv, input, out, err) {
  const [status, outBytes, errBytes] = host.call("spawnPiped", [argv, input]);
  for (const b of outBytes) out.push(b);
  for (const b of errBytes) err.push(b);
  return status;
}

/**
 * `spawnPipedWithin(argv, stdin, stdout, stderr, timeoutMs)`: `spawnPiped`
 * with a deadline the host enforces, and -3 when it passed.
 */
export function spawnPipedWithin(argv, input, out, err, timeoutMs) {
  const [status, outBytes, errBytes] = host.call("spawnPipedWithin", [argv, input, timeoutMs]);
  for (const b of outBytes) out.push(b);
  for (const b of errBytes) err.push(b);
  return status;
}

export function kill(pid, sig) {
  return host.call("kill", [pid, sig]);
}

export function availableParallelism() {
  return host.call("availableParallelism", []);
}

export function totalMemory() {
  return host.call("totalMemory", []);
}

export function monotonicNanos() {
  return host.call("monotonicNanos", []);
}

export function wallClockNanos() {
  return host.call("wallClockNanos", []);
}

/** `statMtimeSync(path)` (#2889): `Ok` with `mtimeMs`, or `Err(errno)`; the host answers the errno as a negative bigint. */
export function statMtimeSync(path) {
  const r = host.call("statMtimeSync", [path]);
  return typeof r === "bigint" ? Err(Number(-r)) : Ok(r);
}

/** `lstatOwnerModeSync(path)` (#2889): `Ok` with the owner-and-mode word, or `Err(errno)`. */
export function lstatOwnerModeSync(path) {
  const r = host.call("lstatOwnerModeSync", [path]);
  return typeof r === "number" ? Err(-r) : Ok(r);
}

export function geteuid() {
  return host.call("geteuid", []);
}

export function isExecutableSync(path) {
  return host.call("isExecutableSync", [path]);
}

export function isTerminal(fd) {
  return host.call("isTerminal", [fd]);
}

export function terminalSize() {
  return host.call("terminalSize", []);
}

// ---- Randomness ----------------------------------------------------------------

/**
 * The host's own fill, taken from the web `crypto` global before
 * `runtime/nish.mjs` puts the one below in its place on the same object.
 */
const webRandom = globalThis.crypto.getRandomValues.bind(globalThis.crypto);

/**
 * `crypto.getRandomValues(bytes)` for the plain array a `u8[]` is here: the
 * `Result` the native builtin answers, `Ok(bytes)` filled in place, or
 * `Err(22)` (`EINVAL`) past 65,536 bytes, where the web's would throw a
 * `QuotaExceededError`. The web's own takes only a typed array, so the bytes
 * are drawn into one and copied across. A typed array goes straight through,
 * as the web's answers it, for the host's own callers.
 */
export function getRandomValues(bytes) {
  if (!Array.isArray(bytes)) {
    return webRandom(bytes);
  }
  if (bytes.length > 65536) {
    return Err(22);
  }
  const drawn = webRandom(new Uint8Array(bytes.length));
  for (let i = 0; i < drawn.length; i++) {
    bytes[i] = drawn[i];
  }
  return Ok(bytes);
}

// ---- No synchronous reading ------------------------------------------------------

/**
 * `spawn(argv)` and `waitPid(pid, flags)` (WP34 N12) have no faithful reading
 * under Node, for `signalFd`'s reason: Node reaps its children itself, on the
 * event loop, and hands their status to an `exit` listener, so no synchronous
 * function here can wait for one, and a child Node started is never there for
 * a wait-less poll to find. Each throws, naming itself.
 */
function noProcessReading(name) {
  throw new Error(
    `\`${name}\` has no synchronous reading under Node: a child is reaped by the event loop, which a synchronous wait never returns to (docs/wp33-round-trip.md)`
  );
}

export function spawn() {
  return noProcessReading("spawn");
}

export function spawnWithFds() {
  return noProcessReading("spawnWithFds");
}

export function waitPid() {
  return noProcessReading("waitPid");
}

/**
 * `setNice(n)` and `setIdlePriority()` have no reading under Node: Node has one
 * of the nice value (`os.setPriority`) but none of `SCHED_IDLE`, and a reading
 * of one without the other would differ from the native build on the same host.
 * Each throws, naming itself, as `runtime/nish.mjs` does.
 */
function noSchedulingReading(name) {
  throw new Error(`\`${name}\` has no reading under Node: it changes how the kernel schedules the native program`);
}

export function setNice() {
  return noSchedulingReading("setNice");
}

export function setIdlePriority() {
  return noSchedulingReading("setIdlePriority");
}

/**
 * `setCpuAffinity(cpu)` answers -95, the native build's answer on a host with
 * no affinity call: unlike the two above it has a defined "not supported"
 * value, so a program that pins where it can runs unpinned here.
 */
export function setCpuAffinity() {
  return -95;
}

/**
 * `signalFd()` and `readSignal(fd)` have no faithful reading under Node, and
 * these say so rather than answer something else. Node delivers a signal to
 * its event loop (`process.on("SIGTERM")`), and a blocking read keeps the loop
 * from ever running, so no synchronous function here can learn that one
 * arrived. docs/wp33-round-trip.md §3.5 has the row and the translation.
 */
export function signalFd() {
  throw new Error(
    "signalFd has no synchronous reading under Node: a signal reaches the event loop, which a blocking readSignal never returns to (docs/wp33-round-trip.md)"
  );
}

export function readSignal() {
  return signalFd();
}

/**
 * The `nish:net` functions (WP34 N5) have no faithful reading under Node
 * either, for `signalFd`'s reason: Node's sockets are asynchronous only, and a
 * socket becomes readable, writable or connected only to the event loop, which
 * a program that owns its loop and spins or blocks in it never returns to. So
 * each throws, naming itself, rather than answer -11 forever; `nish.mjs`
 * installs one per name.
 * docs/wp33-round-trip.md is the note that asks for one stated answer.
 */
export function noNetReading(name) {
  throw new Error(
    `\`${name}\` has no synchronous reading under Node: a socket is ready only to the event loop, which a program that owns its loop never returns to (docs/wp33-round-trip.md)`
  );
}

/**
 * `readStdin`, `waitStdin` and `setRawMode` (`nish:term`) throw too, naming
 * themselves, for `noNetReading`'s reason: Node reads stdin only to its event
 * loop, and its own raw mode turns Ctrl-C into a byte, which is not the native
 * answer. `setTerminalRestore` throws as well: its bytes go out from the
 * native runtime's exit and signal paths, which Node does not run. The core
 * exports one per name, for `--emit-ts` output to import, and
 * `nish.mjs` installs one per name as a global.
 */
export function noTermReading(name) {
  throw new Error(
    `\`${name}\` has no synchronous reading under Node: stdin is read only by the event loop, which a program that owns its loop never returns to (docs/RUN_UNDER_NODE.md)`
  );
}

export function readStdin() {
  return noTermReading("readStdin");
}

export function waitStdin() {
  return noTermReading("waitStdin");
}

export function setRawMode() {
  return noTermReading("setRawMode");
}

export function setTerminalRestore() {
  throw new Error(
    "`setTerminalRestore` has no reading under Node: its bytes go out from the native runtime's exit, panic and signal paths, which Node does not run (docs/RUN_UNDER_NODE.md)"
  );
}
