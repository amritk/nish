/**
 * The host the core runs on, and every builtin that asks it. Import
 * `nish/runtime/node` or `nish/runtime/browser` to install one; until then each
 * of these throws a `NishNoHost`.
 */
import type { f64, i32, i64, u8 } from "./numbers.js";
import type { Result } from "./result.js";

/** What an adapter installs: `exit` never returns, and `call` answers the builtin `name`. */
export interface Host {
  writeOut(s: string): void;
  writeErr(s: string): void;
  exit(code: number): never;
  argv(): string[];
  call(name: string, args: unknown[]): unknown;
}

/** What every member of the default host throws: no adapter has been imported. */
export declare class NishNoHost extends Error {
  constructor(name: string);
  readonly requested: string;
}

/**
 * What the browser host's `exit(code)`, and every panic there, throws: a page
 * cannot end itself. Tell it apart with `instanceof`, not by its `name`.
 */
export declare class NishExit extends Error {
  /** The 8-bit status a native exit would leave: `code & 0xff`. */
  readonly code: number;
  constructor(code: number);
}

export declare function installHost(next: Host): void;
export declare function log(x: unknown): void;
export declare function error(x: unknown): void;
export declare function write(s: string): void;
export declare function writeError(s: string): void;
export declare function writeBytes(bytes: readonly u8[], off: i32, len: i32): i32;
export declare function panic(message: string): never;
export declare function exit(code: i32): never;
export declare function argv(): string[];
/** `readFileSync(path)`: `Ok(text)`, or `Err(errno)`. */
export declare function readFileSync(path: string): Result<string, i32>;
/** `readBytesSync(path)`: `Ok(bytes)`, or `Err(errno)`. */
export declare function readBytesSync(path: string): Result<u8[], i32>;
/** `fileOpen(path)`: `Ok` with the descriptor, or `Err(errno)`. */
export declare function fileOpen(path: string): Result<i32, i32>;
/** `fileReadAt(fd, buf, off, len, pos)`: `Ok` with the count, or `Err(errno)`. */
export declare function fileReadAt(fd: i32, buf: u8[], off: i32, len: i32, pos: i64): Result<i32, i32>;
/** `fileSize(fd)`: `Ok` with the size in bytes, or `Err(errno)`. */
export declare function fileSize(fd: i32): Result<i64, i32>;
/** `fileClose(fd)`: `Ok`, or `Err(errno)`. */
export declare function fileClose(fd: i32): Result<void, i32>;
/** `fileOpenResult(path)`: `Ok` with the descriptor, or `Err(errno)`. */
export declare function fileOpenResult(path: string): Result<i32, i32>;
/** `fileReadAtResult(fd, buf, off, len, pos)`: `Ok` with the count, or `Err(errno)`. */
export declare function fileReadAtResult(fd: i32, buf: u8[], off: i32, len: i32, pos: i64): Result<i32, i32>;
/** `fileSizeResult(fd)`: `Ok` with the size in bytes, or `Err(errno)`. */
export declare function fileSizeResult(fd: i32): Result<i64, i32>;
/** `fileCloseResult(fd)`: `Ok`, or `Err(errno)`. */
export declare function fileCloseResult(fd: i32): Result<void, i32>;
/** `writeFileSync(path, data)`: `Ok`, or `Err(errno)`. */
export declare function writeFileSync(path: string, data: string): Result<void, i32>;
/** `writeFileSync(path, bytes)`: the bytes as they are, `Ok`, or `Err(errno)`. */
export declare function writeFileSync(path: string, bytes: readonly u8[]): Result<void, i32>;
/** `writeFileSync(path, data, mode)`: the mode set before the first byte, `Ok`, or `Err(errno)`. */
export declare function writeFileSync(path: string, data: string, mode: i32): Result<void, i32>;
/** `createFileSync(path, data, mode)`: `Ok`, or `Err(errno)`, `Err(17)` when the path exists. */
export declare function createFileSync(path: string, data: string, mode: i32): Result<void, i32>;
/** `appendFileSync(path, data)`: `Ok`, or `Err(errno)`. */
export declare function appendFileSync(path: string, data: string): Result<void, i32>;
/** `renameSync(from, to)`: `Ok`, or `Err(errno)`. */
export declare function renameSync(from: string, to: string): Result<void, i32>;
/** `unlinkSync(path)`: `Ok`, or `Err(errno)`. */
export declare function unlinkSync(path: string): Result<void, i32>;
/** `mkdirSyncMode(path, mode)`: `Ok`, or `Err(errno)`, `Err(17)` when the path exists. */
export declare function mkdirSyncMode(path: string, mode: i32): Result<void, i32>;
/** `mkdirSync(path)`: `Ok` when a directory is there afterwards, or `Err(errno)`. */
export declare function mkdirSync(path: string): Result<void, i32>;
export declare function isDirectorySync(path: string): boolean;
/** `readdirSync(path)`: `Ok` with the sorted listing, or `Err(errno)`. */
export declare function readdirSync(path: string): Result<string[], i32>;
/** `realpathSync(path)`: `Ok` with the resolved path, or `Err(errno)`. */
export declare function realpathSync(path: string): Result<string, i32>;
/** `renameSyncResult(from, to)`: `Ok`, or `Err(errno)`. */
export declare function renameSyncResult(from: string, to: string): Result<void, i32>;
/** `unlinkSyncResult(path)`: `Ok`, or `Err(errno)`. */
export declare function unlinkSyncResult(path: string): Result<void, i32>;
/** `mkdirSyncResult(path)`: `Ok` when a directory is there afterwards, or `Err(errno)`. */
export declare function mkdirSyncResult(path: string): Result<void, i32>;
/** `mkdirSyncModeResult(path, mode)`: `Ok`, or `Err(errno)`. */
export declare function mkdirSyncModeResult(path: string, mode: i32): Result<void, i32>;
/** `readdirSyncResult(path)`: `Ok` with the sorted listing, or `Err(errno)`. */
export declare function readdirSyncResult(path: string): Result<string[], i32>;
/** `realpathSyncResult(path)`: `Ok` with the resolved path, or `Err(errno)`. */
export declare function realpathSyncResult(path: string): Result<string, i32>;
export declare function platform(): string;
export declare function arch(): string;
export declare function getenv(name: string): string | null;
export declare function spawnSync(argv: string[]): number;
export declare function spawnSyncTo(argv: string[], stdoutPath: string, stderrPath: string): number;
export declare function spawnPiped(argv: string[], stdin: readonly u8[], stdout: u8[], stderr: u8[]): i32;
export declare function spawnPipedWithin(
  argv: string[],
  stdin: readonly u8[],
  stdout: u8[],
  stderr: u8[],
  timeoutMs: i32
): i32;
export declare function kill(pid: i32, sig: i32): i32;
export declare function availableParallelism(): i32;
export declare function totalMemory(): i64;
export declare function monotonicNanos(): i64;
export declare function wallClockNanos(): i64;
/** `statMtimeSync(path)`: `Ok` with the mtime in milliseconds, or `Err(errno)`. */
export declare function statMtimeSync(path: string): Result<f64, i32>;
/** `lstatOwnerModeSync(path)`: `Ok` with the owner-and-mode word, or `Err(errno)`. */
export declare function lstatOwnerModeSync(path: string): Result<i64, i32>;
/** `statMtimeSyncResult(path)`: `Ok` with the mtime in milliseconds, or `Err(errno)`. */
export declare function statMtimeSyncResult(path: string): Result<f64, i32>;
/** `lstatOwnerModeSyncResult(path)`: `Ok` with the owner-and-mode word, or `Err(errno)`. */
export declare function lstatOwnerModeSyncResult(path: string): Result<i64, i32>;
export declare function geteuid(): i64;
export declare function isExecutableSync(path: string): boolean;
export declare function isTerminal(fd: i32): boolean;
export declare function terminalSize(): i32[];
/** `crypto.getRandomValues(bytes)` for a `u8[]`: `Ok(bytes)`, or `Err(22)` past 65,536 bytes. A typed array goes straight through. */
export declare function getRandomValues(bytes: u8[]): Result<u8[], i32>;
export declare function getRandomValues(bytes: Uint8Array): Uint8Array;
/** These five have no synchronous reading: each throws, naming itself, and is typed as `runtime/nish.d.ts` types it. */
export declare function spawn(argv: string[]): i32;
export declare function spawnWithFds(argv: string[], fds: readonly i32[]): i32;
export declare function waitPid(pid: i32, flags: i32): i32[];
export declare function signalFd(): i32;
export declare function readSignal(fd: i32): i32;
/** These two have no reading under Node: each throws, naming itself. */
export declare function setNice(n: i32): i32;
export declare function setIdlePriority(): i32;
/** -95: there is no affinity call under Node. */
export declare function setCpuAffinity(cpu: i32): i32;
/** What each `nish:net` function is under the core: a throw naming `name`. */
export declare function noNetReading(name: string): never;
/** What `readStdin`, `waitStdin`, `setRawMode` and `setTerminalRestore` are under the core: a throw naming `name`. */
export declare function noTermReading(name: string): never;
/** `nish:term`'s four that have no reading under Node: each throws, naming itself. */
export declare function readStdin(buf: u8[], off: i32, len: i32): i32;
export declare function waitStdin(timeoutMs: i32): boolean;
export declare function setRawMode(on: boolean): i32;
export declare function setTerminalRestore(bytes: string): i32;
