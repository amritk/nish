// The capabilities a program can reach (docs/wp35-capabilities.md): the
// set, and the audit that gives every builtin exactly one of them.
//
// A capability is one bit of an `i32`, so a function's set is a mask and the
// fixpoint step that carries a callee's set to its caller is an `|`
// (`propagateCapabilities` in `src/analysis/attributes.ts`). The bit's index is the
// capability's place in the fixed order every report prints, which is what
// keeps `--emit-capabilities` byte-stable: a list is read off a mask in index
// order, never in the order the analysis happened to find the bits.
//
// The audit is keyed by the checker-facing name (`readFileSync`,
// `process.exit`, `netRead`) rather than by the runtime symbol a call lowers
// to, because one runtime symbol can serve several builtins and a witness
// names the call the program wrote. A `nish:` export reaches this table under
// the builtin it renames (`BuiltinExport.canonical`), so `exit` from
// `nish:process` is `process.exit`'s row and cannot be labelled apart from it.
//
// **Unlabelled is a bug.** `builtinCapability` answers `CAP_UNLABELLED` for a
// name it has no row for, and the walk that meets one is an internal compiler
// error. `tests/capabilities.js` enumerates every name the checker accepts and
// fails the suite when one has no row here, before any program calls it.

import { isNetExport, isSimdExport, isTermExport, isUnsafeExport, netOption } from "../checker/nish-modules"
import { isAndroidTriple, WINDOWS_TRIPLE } from "../codegen/target"

/** A deliberate "none": the builtin has a row, and the row says it reaches nothing. */
export const CAP_NONE: i32 = -1
/** No row at all. Never a label; what the walk refuses with exit 70. */
export const CAP_UNLABELLED: i32 = -2

// A capability is named by its index, which is also its bit (`1 << index`) in
// a mask and its place in every per-capability array. The indices are in the
// order every report prints them, which is alphabetical so that a reader finds
// a name where they expect it.
const CAP_CLOCK: i32 = 0
const CAP_ENTROPY: i32 = 1
const CAP_ENV: i32 = 2
const CAP_EXIT: i32 = 3
/** A call to a `declare function`. Not a table row: it is the kind of callee, read off its signature. */
export const CAP_FFI: i32 = 4
const CAP_FS_READ: i32 = 5
export const CAP_FS_WRITE: i32 = 6
const CAP_NET: i32 = 7
const CAP_PROCESS_SPAWN: i32 = 8
const CAP_SIGNAL: i32 = 9
/**
 * A `nish:term` call: the terminal the program runs in. Reading stdin is an
 * input a deterministic program may have, but these read it against the
 * clock (`waitStdin`'s timeout, `readStdin`'s "nothing yet") and ask the
 * terminal itself, so the label is a nondeterministic one of its own rather
 * than none.
 */
const CAP_TTY: i32 = 10
/**
 * A call to a `nish:unsafe` export: not a capability of the world, but the
 * one way a program gives up a check, so a policy can deny it
 * (docs/wp36-capability-policy.md). The import is its opt-in, which is why an
 * allowlist never refuses it.
 */
const CAP_UNSAFE: i32 = 11

/** How many capabilities there are, and so how long a per-capability array is. */
export const CAPABILITY_COUNT: i32 = 12

/**
 * The capabilities a deterministic program reaches none of: the inputs that
 * are not argv or stdin, and the effects whose outcome depends on the world.
 * `exit`, `signal` and `unsafe` are not in it (docs/wp35-capabilities.md §1). A function
 * rather than a constant because a module constant is a literal.
 */
const nondeterministic = (): i32 =>
  (1 << CAP_CLOCK) |
  (1 << CAP_ENTROPY) |
  (1 << CAP_ENV) |
  (1 << CAP_FS_READ) |
  (1 << CAP_FS_WRITE) |
  (1 << CAP_NET) |
  (1 << CAP_PROCESS_SPAWN) |
  (1 << CAP_TTY) |
  (1 << CAP_FFI)

/**
 * The capabilities a freestanding wasm32 build has no runtime for (WP21 S3):
 * `runtime/runtime-wasm.c` defines no file, clock, environment, process,
 * signal, terminal or entropy call, so a builtin labelled with one of these is
 * an undefined import at the link. `exit` traps, and `ffi` and `unsafe` are
 * the program's own, so those three are not in it. Nor is `net`: every
 * `nish:net` call is refused where it is written on wasm but `netMss`, which a
 * wasm build compiles to its `-1`. A function rather than a constant because a
 * module constant is a literal.
 */
export const hostlessOnFreestandingWasm = (): i32 =>
  (1 << CAP_CLOCK) |
  (1 << CAP_ENTROPY) |
  (1 << CAP_ENV) |
  (1 << CAP_FS_READ) |
  (1 << CAP_FS_WRITE) |
  (1 << CAP_PROCESS_SPAWN) |
  (1 << CAP_SIGNAL) |
  (1 << CAP_TTY)

/**
 * Whether the runtime symbol `name` is what a builtin lowers to that only its
 * capability refuses on a freestanding wasm32 build (`hostlessOnFreestandingWasm`),
 * no rule at the call. A library may then hold a call of it in a function the
 * program never reaches, and `runtime/runtime-wasm.c` defines none of them, so
 * `Emitter.emitRuntimePrelude` does.
 */
export const isHostlessSymbol = (name: string): boolean =>
  name === "nish_append_file" ||
  name === "nish_getenv" ||
  name === "nish_is_dir" ||
  name === "nish_mkdir_status" ||
  name === "nish_monotonic_nanos" ||
  name === "nish_random" ||
  name === "nish_read_bytes" ||
  name === "nish_read_file" ||
  name === "nish_readdir_list" ||
  name === "nish_realpath_into" ||
  name === "nish_spawn" ||
  name === "nish_spawn_to" ||
  name === "nish_wall_clock_nanos" ||
  name === "nish_write_file"

/** The name of the capability with index `index`, as every report spells it. */
export const capabilityName = (index: i32): string => {
  if (index === 0) {
    return "clock"
  }
  if (index === 1) {
    return "entropy"
  }
  if (index === 2) {
    return "env"
  }
  if (index === 3) {
    return "exit"
  }
  if (index === 4) {
    return "ffi"
  }
  if (index === 5) {
    return "fs.read"
  }
  if (index === 6) {
    return "fs.write"
  }
  if (index === 7) {
    return "net"
  }
  if (index === 8) {
    return "process.spawn"
  }
  if (index === 9) {
    return "signal"
  }
  if (index === 10) {
    return "tty"
  }
  return index === 11 ? "unsafe" : ""
}

/** Every capability at once: what a missing allowlist allows. */
export const allCapabilities = (): i32 => (1 << CAPABILITY_COUNT) - 1

/**
 * The capabilities whose import is their opt-in, so that an allowlist never
 * refuses them and none may be allowed: `unsafe` alone
 * (docs/wp36-capability-policy.md §1).
 */
export const optInCapabilities = (): i32 => 1 << CAP_UNSAFE

/** Every capability's name, comma-separated in the fixed order: what a refusal of an unknown name lists. */
export const everyCapabilityName = (): string => capabilityNames(allCapabilities()).join(", ")

/** The index of the capability spelled `name`, as every report spells it, or -1 for no capability. */
export const capabilityIndex = (name: string): i32 => {
  let i = 0
  while (i < CAPABILITY_COUNT) {
    if (capabilityName(i) === name) {
      return i
    }
    i = i + 1
  }
  return -1
}

/**
 * The capabilities a grant may carry an argument for (WP40 §2a): a directory
 * for `fs.read` and `fs.write`, a program for `process.spawn` and a numeric
 * host for `net`. Every other capability is granted whole or not at all.
 */
export const argumentCapabilities = (): i32 =>
  (1 << capabilityIndex("fs.read")) |
  (1 << capabilityIndex("fs.write")) |
  (1 << capabilityIndex("net")) |
  (1 << capabilityIndex("process.spawn"))

/**
 * The capabilities `--deterministic` refuses: every nondeterministic one
 * (docs/wp50-wasm-host.md §9). A host import is labelled `ffi` (§13 Q2), so
 * it is among them.
 */
export const deterministicRefusals = (): i32 => nondeterministic()

/**
 * Why `--deterministic` refuses capability `c`, in words. The six reserved
 * codes cover nine capabilities and a string's parse, so related capabilities
 * share one sentence, and each sentence is the literal run its code is matched
 * on (src/diagnostics/codes.ts).
 */
export const deterministicReason = (c: i32): string => {
  if (c === CAP_CLOCK || c === CAP_ENTROPY) {
    return "the clock and the random source answer differently on every run"
  }
  if (c === CAP_ENV || c === CAP_TTY) {
    return "the environment and the terminal answer differently on every host"
  }
  if (c === CAP_FS_READ || c === CAP_FS_WRITE) {
    return "the file system answers differently on every host"
  }
  if (c === CAP_NET || c === CAP_PROCESS_SPAWN) {
    return "another machine or another program answers from outside this one"
  }
  return "C code or a host import runs where this compiler cannot pin its bits"
}

/** Whether a set reaches none of the nondeterministic capabilities. */
export const isDeterministic = (mask: i32): boolean => (mask & nondeterministic()) === 0

/** The names of a set, in the fixed order. */
export const capabilityNames = (mask: i32): string[] => {
  const out: string[] = []
  let i = 0
  while (i < CAPABILITY_COUNT) {
    if ((mask & (1 << i)) !== 0) {
      out.push(capabilityName(i))
    }
    i = i + 1
  }
  return out
}

/**
 * The one label of a builtin, by the name the checker knows it by: a
 * capability's index, `CAP_NONE`, or `CAP_UNLABELLED` when the table has no
 * row for it.
 *
 * Every row is a builtin of `src/checker/builtins.ts` (a plain callee, a dotted
 * callee or a namespace property), a `Result` constructor, or a `nish:`
 * export's canonical name. docs/wp35-capabilities.md §2 is this table with a
 * reason beside the rows that need one.
 */
export const builtinCapability = (name: string): i32 => {
  // The rows a program calls most come first; the rows are disjoint, so the
  // order changes the time a lookup takes and never its answer.
  if (
    name === "toI32" ||
    name === "toI64" ||
    name === "toI8" ||
    name === "toI16" ||
    name === "toU8" ||
    name === "toU16" ||
    name === "toU32" ||
    name === "toU64" ||
    name === "toF32" ||
    name === "toF64" ||
    name === "f64ToBits" ||
    name === "bitsToF64" ||
    name === "bitsToF32" ||
    name === "f32ToBits" ||
    name === "ctSelect" ||
    name === "ctEq" ||
    name === "mulHigh" ||
    name === "mulHighIsNative" ||
    name === "enumOrdinal" ||
    name === "enumCount" ||
    name === "secureZero" ||
    name === "parseInt" ||
    name === "parseFloat" ||
    name === "Number" ||
    name === "Ok" ||
    name === "Err" ||
    name === "write" ||
    name === "writeError" ||
    name === "writeBytes" ||
    name === "panic" ||
    name === "misuse" ||
    name === "console.log" ||
    name === "console.error" ||
    name === "String.fromCharCode" ||
    name === "String.fromBytes" ||
    name === "Math.sqrt" ||
    name === "Math.floor" ||
    name === "Math.ceil" ||
    name === "Math.trunc" ||
    name === "Math.round" ||
    name === "Math.sin" ||
    name === "Math.cos" ||
    name === "Math.tan" ||
    name === "Math.exp" ||
    name === "Math.log" ||
    name === "Math.pow" ||
    name === "Math.atan2" ||
    name === "Date.UTC" ||
    name === "Math.hypot" ||
    name === "Math.abs" ||
    name === "Math.sign" ||
    name === "Math.min" ||
    name === "Math.max" ||
    name === "Math.clz32" ||
    name === "Math.ctz32" ||
    name === "Math.popcount32" ||
    name === "Math.clz64" ||
    name === "Math.ctz64" ||
    name === "Math.popcount64" ||
    name === "Math.imul" ||
    name === "Arena.mark" ||
    name === "Arena.used" ||
    name === "arena" ||
    name === "Math.PI" ||
    name === "Math.E" ||
    name === "process.argv" ||
    name === "process.platform" ||
    name === "process.arch"
  ) {
    return CAP_NONE
  }
  // WP34 N12: how many cores and how many bytes of memory the machine has are
  // facts about the host, as its platform and architecture are, and a program
  // reads them to size itself rather than to reach anything. So they take
  // what `process.platform` and `process.arch` take.
  if (name === "availableParallelism" || name === "totalMemory") {
    return CAP_NONE
  }
  // The `nish:net` option ids fold to the runtime's own numbers (`netOption`)
  // and reach nothing, as `process.platform` reaches nothing.
  if (netOption(name) > 0) {
    return CAP_NONE
  }
  // `nish:simd` is arithmetic on sixteen bytes, and its loads and stores are
  // bounds-checked as an element access is, so it reaches nothing.
  if (isSimdExport(name)) {
    return CAP_NONE
  }
  // `nish:unsafe` reaches none of the world's capabilities: an unchecked
  // element access and a wrapping operation are memory and arithmetic. They
  // carry `unsafe` of their own, so that a policy can deny giving up a check.
  if (isUnsafeExport(name)) {
    return CAP_UNSAFE
  }
  if (
    name === "readFileSync" ||
    name === "readBytesSync" ||
    name === "readdirSync" ||
    name === "realpathSync" ||
    name === "isDirectorySync" ||
    name === "lstatOwnerModeSync" ||
    name === "isExecutableSync" ||
    // WP44 Q8: `fileSize` and `fileClose` too, so a program denied `fs.read`
    // holds no descriptor and closes none.
    name === "fileOpen" ||
    name === "fileOpenNoLinks" ||
    name === "fileReadAt" ||
    name === "fileSize" ||
    name === "fileClose"
  ) {
    return CAP_FS_READ
  }
  // `unlinkSync` and `renameSync` change the file system as a write does, the
  // second at two paths; neither reads a file's bytes.
  if (
    name === "writeFileSync" ||
    name === "appendFileSync" ||
    name === "mkdirSync" ||
    name === "renameSync" ||
    name === "unlinkSync" ||
    name === "createFileSync" ||
    name === "mkdirSyncMode"
  ) {
    return CAP_FS_WRITE
  }
  // The child can write anything, so `spawnSyncTo` writing its streams to
  // files needs no `fs.write` beside this.
  if (name === "spawnSync" || name === "spawnSyncTo") {
    return CAP_PROCESS_SPAWN
  }
  // WP34 N12: `kill` signals any process this user owns, as kill(1) does,
  // and `waitPid` reaps a child; both reach other processes the way starting
  // one does, so they share `spawn`'s capability rather than taking their own.
  if (name === "spawn" || name === "kill" || name === "waitPid") {
    return CAP_PROCESS_SPAWN
  }
  // The child of `spawnPiped` runs anything too; its streams come back into
  // the program's own arrays rather than reaching a file or the network.
  // `spawnPipedWithin` is the same run with a deadline, and takes no more.
  // `spawnWithFds` hands the child descriptors the program already holds, so
  // it reaches nothing the program could not already reach.
  if (name === "spawnPiped" || name === "spawnPipedWithin" || name === "spawnWithFds") {
    return CAP_PROCESS_SPAWN
  }
  // Lowering this process's own priority, or narrowing its CPU mask, reaches
  // no other process, but it is the scheduling `spawn`'s children inherit and
  // a change the program cannot always undo, so it is gated with the process
  // calls rather than free.
  if (name === "setNice" || name === "setIdlePriority" || name === "setCpuAffinity") {
    return CAP_PROCESS_SPAWN
  }
  if (isNetExport(name)) {
    return CAP_NET
  }
  if (name === "getenv") {
    return CAP_ENV
  }
  // `geteuid` reads no file: the user the process runs as is part of the
  // environment it was started in, as its variables are.
  if (name === "geteuid") {
    return CAP_ENV
  }
  // `statMtimeSync` and `fileMtime` read the file system, but what they answer
  // is a time.
  if (
    name === "Date.now" ||
    name === "monotonicNanos" ||
    name === "wallClockNanos" ||
    name === "statMtimeSync" ||
    name === "fileMtime"
  ) {
    return CAP_CLOCK
  }
  // runtime.c's `nish_random` seeds itself from `time(0)` and `getpid()`.
  if (name === "crypto.getRandomValues" || name === "Math.random") {
    return CAP_ENTROPY
  }
  if (name === "signalFd" || name === "readSignal") {
    return CAP_SIGNAL
  }
  // `setRawMode` changes the terminal's state for every process sharing it,
  // `setTerminalRestore` writes to it on the way out, and the four reads ask
  // it; one label for the module, as `net` is.
  if (isTermExport(name)) {
    return CAP_TTY
  }
  if (name === "process.exit") {
    return CAP_EXIT
  }
  return CAP_UNLABELLED
}

/**
 * Whether `target` lacks any builtin at all. `targetRefusal` and the walk that
 * asks it (`Compilation.refuseTargetBuiltins`) both start here, so a target
 * given a refusal there is one the walk reaches.
 */
export const targetRefusesBuiltins = (target: string): boolean => target === WINDOWS_TRIPLE

/**
 * What the builtin `name` reaches that `target` does not have, or `""` when
 * the target has it. Windows is the one target with an answer
 * (`docs/wp79-windows-target.md` §3.2); Android has every builtin, and refuses
 * only modules. Each of these is refused for good, not waiting on a later
 * stage: the compile says so at the call (`Compilation.refuseTargetBuiltins`)
 * rather than leaving the link to fail on a runtime symbol the target's runtime
 * never defines.
 */
export const targetRefusal = (target: string, name: string): string => {
  if (!targetRefusesBuiltins(target)) {
    return ""
  }
  if (name === "signalFd" || name === "readSignal") {
    return "POSIX signals"
  }
  if (name === "lstatOwnerModeSync" || name === "geteuid") {
    return "POSIX user ids and mode bits"
  }
  if (name === "spawnWithFds") {
    return "handing a child the descriptors the program holds"
  }
  if (name === "sendFd" || name === "recvFd" || name === "peerCredentials" || name === "unixListenMode") {
    return "passing descriptors and peer credentials over a Unix socket"
  }
  return ""
}

/**
 * What a `std/` module reaches that `target` does not have, by its name under
 * `std/`, or `""`. An import of one is refused at the import
 * (`Compilation.refuseTargetBuiltins`). On Windows and Android the two `sync`
 * modules are built on `runtime-shm.c`, which neither link takes, and prefork
 * re-executes itself per worker on `SO_REUSEPORT`, which a Windows process and
 * an Android app cannot. The HTTP/3 server's batched UDP path is GSO's, which
 * only Windows leaves out.
 */
export const targetRefusedModule = (target: string, name: string): string => {
  const windows = target === WINDOWS_TRIPLE
  if (!windows && !isAndroidTriple(target)) {
    return ""
  }
  if (name === "std/sync/shm.ts" || name === "std/sync/ring.ts") {
    return "POSIX shared memory"
  }
  if (name === "std/net/prefork.ts") {
    return "a worker process per core sharing one port"
  }
  if (windows && name === "std/net/http3-server.ts") {
    return "batched UDP sends"
  }
  return ""
}

/**
 * What the export `imported` of the `std/` module `name` reaches that no
 * freestanding wasm32 link has, or `""`. Its import is refused
 * (`Compilation.refuseTargetlessModules`) because its runtime symbols would be
 * undefined at the link. Shared memory and SQLite are layers over C functions a
 * page does not link, whatever is imported of them. A `Mutex` and a `Channel`
 * wait, which a page's main thread may not, so `runtime-parallel.c` leaves both
 * out of the threaded page as well (docs/wp89-gfx.md §21, "Left out").
 */
export const freestandingWasmRefusal = (name: string, imported: string): string => {
  if (name === "std/threads.ts" && imported === "Mutex") {
    return "a `Mutex`'s wait"
  }
  if (name === "std/threads.ts" && imported === "Channel") {
    return "a `Channel`'s wait"
  }
  if (name === "std/sync/shm.ts" || name === "std/sync/ring.ts") {
    return "POSIX shared memory"
  }
  if (name === "std/sqlite.ts") {
    return "SQLite's C library (which `--profile wasi` links)"
  }
  return ""
}
