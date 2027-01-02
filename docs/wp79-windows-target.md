# WP79: Windows as a target, through mingw-w64

**Status: S1, this note, is the design. S2 (the core runtime) and S3 (files,
the environment, the terminal and child processes) are built, and so is S3b
(threads and SQLite). S4 (the network, `nish:async` and the TLS roots) is built:
its builtins compile for the triple and its programs run under Wine and on
`windows-latest`. Where S3 and S3b differ from this design, §7 says so.** The anchors are at
`720fbd8f`. Tracking issue: #3054.

A Nish program builds for four native triples and two wasm32 ones
(`supportedTargets` in `src/codegen/target.ts`). None is Windows:
[INSTALL.md](INSTALL.md#windows) and the [FAQ](FAQ.md#can-i-use-this-on-windows)
send a Windows user to WSL, which runs the compiler and the program inside
Linux. This package makes a program built on Linux or macOS run on Windows as
a native `.exe`. The compiler itself stays where it is.

This note is the contract S2 to S4 build to: the owner's decisions (§1), what
each runtime file and each builtin becomes on Windows and which stage does it
(§2, §3), the semantics that differ (§4), and how CI tests it (§5).

## 1. Decisions

| Decision | Chosen | Why |
| --- | --- | --- |
| ABI and triple | `x86_64-w64-windows-gnu`, the mingw-w64 ABI | clang and lld support the triple as a cross target from Linux and macOS, and Debian and Ubuntu package its sysroot. The MSVC ABI (`x86_64-pc-windows-msvc`) is rejected: its headers, CRT and import libraries ship only with Visual Studio's SDK, whose licence does not let CI fetch them onto a Linux runner. |
| Sysroot | Ubuntu's `mingw-w64` packages, installed by apt as CI installs `wasi-libc`, found as `MINGW_SYSROOT=/usr/x86_64-w64-mingw32` the way `scripts/build.sh` finds `WASI_SYSROOT=/usr` | The owner's choice, as the plan records it. Ubuntu 24.04's `mingw-w64-x86-64-dev` (11.0.1-3build1) carries the import libraries (`libws2_32.a`, `libbcrypt.a`), winpthreads (`libwinpthread.a`) and the CRT; `gcc-mingw-w64-x86-64`'s `libgcc` supplies `__chkstk_ms` and the other builtins clang calls. The system's clang and `ld.lld` compile and link, as for every other triple. `libgcc` is not under `MINGW_SYSROOT`: the package installs it under `/usr/lib/gcc/x86_64-w64-mingw32/<version>-posix` (and a `-win32` twin), so the link adds that directory with `-L` and takes the `posix` flavour, the one built against winpthreads; S2's probe finds the version directory rather than naming one. Its default CRT is `msvcrt.dll` (its `libmsvcrt.a` is byte-identical to `libmsvcrt-os.a`, which imports `msvcrt.dll`). That serves the runtime, which reaches the operating system through the wide Win32 API and uses no CRT locale, wide `printf` or UTF-8 `fopen`; S2 checks every libc call `src/capabilities/c-symbols.ts` reserves against it. See the open decision below. |
| Architectures | x86_64 only | `aarch64-w64-windows-gnu` waits until S4 has landed and a Windows-on-ARM runner exists to test it on. |
| What runs on Windows | programs, not the compiler | `nish` stays a Linux and macOS executable (and runs under WSL for a Windows developer). `--target x86_64-w64-windows-gnu` cross-compiles and cross-links a `.exe`. Porting the compiler would need `scripts/build.sh` and the toolchain probes rewritten for a shell Windows does not have. |
| Threads | winpthreads, from the sysroot | `runtime-parallel.c` and `runtime-cross.c` keep their `pthread_*` calls; winpthreads implements them over Windows threads, so the parallel runtime needs no second copy. |
| Minimum Windows | Windows 10 version 2004 (build 19041), Windows Server 2022 | It is the oldest release that has every call S2 to S4 rely on: `AF_UNIX` stream sockets (1803), the UTF-8 console output code page, POSIX-semantics delete (`FileDispositionInfoEx`, 1709) and rename (`FileRenameInfoEx`, 1809), and a `WSAPoll` that reports a failed non-blocking `connect` (fixed in 2004). `windows-latest` on GitHub Actions is newer. |
| `process.platform` | `"win32"` | Node's answer on Windows, so code written for Node branches the same way. `process.arch` stays `"x64"`. |
| Sockets and the executor | `WSAPoll`, not IOCP (§4.8) | |
| A file mode (`0o600`, `0o700`) | an owner-only DACL (§4.2) | |

**Open for the owner: the CRT.** The packaged sysroot links `msvcrt.dll`,
the C runtime older Windows ships for compatibility. Its `libucrt.a` is in the
package too, but its start-up objects and `libmingwex.a` are built against
`msvcrt.dll`, and mixing the two CRTs in one program is not supported. The
alternative is a pinned [llvm-mingw](https://github.com/mstorsjo/llvm-mingw)
release's UCRT sysroot.

- **apt `mingw-w64` (this note's default, the plan's choice).** Costs nothing
  to install or pin, and the distribution patches it. It ties the CRT to
  `msvcrt.dll`: no C99 `printf` without mingw's own (`__USE_MINGW_ANSI_STDIO`),
  and no UTF-8 locale. Neither matters while the runtime keeps to the wide API.
- **llvm-mingw UCRT.** UCRT is the CRT every supported Windows ships. It costs
  a download in every `test` shard, a version and SHA-256 pin, and a new host
  in the CI network allowlist. The project, not the distribution, then tracks
  its security fixes.

S2 builds on the apt sysroot. It switches only if a runtime call needs UCRT,
and records that call as the reason.

Out of scope, as the plan sets it: the compiler on Windows, aarch64,
`--sandbox`, io_uring, shared memory, the HTTP/3 server, prefork, the
Credential Manager and code signing.

## 2. The runtime, file by file

The runtime is 20 C files in `runtime/` (18,117 lines) and
`runtime/sqlite/nish-sqlite.c` with the vendored SQLite. Each file lands in
one of three states:

- **unchanged**: no operating-system call; it compiles for the new triple as it is.
- **ported**: its POSIX calls get a `#ifdef _WIN32` branch beside the Linux
  and Darwin ones, in the same file, so its `.text*` budget in
  `tests/runtime-budgets.js` stays one row per file.
- **not linked**: `scripts/build.sh` leaves it out of a Windows link, and
  every builtin or `std/` module that reaches it is refused at compile time (§3.3).

| File | Lines | On Windows | Stage | What changes |
| --- | ---: | --- | --- | --- |
| `runtime.c` | 1,200 | ported | S2 | The compact-class arena's 15 GiB range is `VirtualAlloc(MEM_RESERVE)` at the same fixed address (`0x40000000`), committed with `MEM_COMMIT` as each chunk is cut from it: Windows has no `MAP_NORESERVE`, so a reservation that is never committed costs no commit charge. When that address is taken (a DLL or ASLR placed something in the range), the runtime does not panic. It reserves 15 GiB wherever `VirtualAlloc(NULL, ...)` puts them, the based shape every non-Linux build (`NISH_RANGE_FIXED` undefined) already takes. Only a failure of that second reservation is the refused-size panic, with its wording kept. The debug arena's `PROT_NONE` is `PAGE_NOACCESS`, and its `SIGSEGV`/`SIGBUS` handlers become one vectored exception handler (`AddVectoredExceptionHandler`) on `EXCEPTION_ACCESS_VIOLATION`, which prints the same report. `process.argv` comes from `GetCommandLineW` and `CommandLineToArgvW`, converted to UTF-8, never from mingw's ANSI `argv`. |
| `runtime-aes.c` | 575 | unchanged | S2 | AES-NI behind `cpuid`, which clang's `<cpuid.h>` has for the target. |
| `runtime-bytes.c` | 875 | unchanged | S2 | |
| `runtime-chacha20.c` | 366 | unchanged | S2 | |
| `runtime-checksum.c` | 462 | unchanged | S2 | |
| `runtime-region.c` | 426 | unchanged | S2 | |
| `runtime-sha256.c` | 423 | unchanged | S2 | |
| `runtime-simd.c` | 488 | unchanged | S2 | |
| `runtime-text.c` | 1,079 | unchanged | S2 | |
| `runtime-host.c` | 250 | ported | S2, S3 | S2: `Date.now()` from `GetSystemTimePreciseAsFileTime`, entropy from `BCryptGenRandom` with `BCRYPT_USE_SYSTEM_PREFERRED_RNG`. S3: `statMtimeSync` is defined in `runtime-os.c` beside the other file calls (§7). Refused: the signal descriptor (`signalFd`, `readSignal`, `nish_on_signal`), `lstatOwnerModeSync` and `geteuid` (§3.2). |
| `runtime-os.c` | 1,282 | ported | S2, S3 | S2: `nish_exit`, `nish_platform`, `nish_arch`, the clocks (`QueryPerformanceCounter` for the monotonic one), `availableParallelism` (`GetActiveProcessorCount(ALL_PROCESSOR_GROUPS)`), `totalMemory` (`GlobalMemoryStatusEx`), and `nish_put_all` to the standard handles. S3: every file call on `CreateFileW`, `ReadFile`, `WriteFile`, `SetFileInformationByHandle` (§4.4), `CreateDirectoryW`, `FindFirstFileW` and `GetFinalPathNameByHandleW`; `createFileExclusiveSync` with `CREATE_NEW`; the spawns on `CreateProcessW` (§4.6, §4.7); `getenv` through `GetEnvironmentVariableW`; the scheduling calls (§3.1); the terminal builtins, which `runtime-term.c` holds on POSIX (§7). Refused: `spawnWithFds`. |
| `runtime-term.c` | 504 | ported, in `runtime-os.c` (§7) | S3 | `GetConsoleMode`/`SetConsoleMode` in place of termios: raw mode clears `ENABLE_LINE_INPUT` and `ENABLE_ECHO_INPUT`, keeps `ENABLE_PROCESSED_INPUT` (§7), and sets `ENABLE_VIRTUAL_TERMINAL_INPUT`, so key sequences arrive as the same escape bytes `std/term-io.ts` parses. `terminalSize` from `GetConsoleScreenBufferInfo`; `waitStdin` from the console's pending key events or a pipe's `PeekNamedPipe` count (§7); the restore runs from `atexit` and a `SetConsoleCtrlHandler` routine in place of the signal handlers. |
| `runtime-parallel.c` | 1,063 | ported | S3b | Its pthreads build against winpthreads; its `mallopt`/`malloc_trim` calls are behind `__GLIBC__`, which mingw does not define, so they drop out as they do on Darwin. |
| `runtime-cross.c` | 402 | ported | S3b | Its `pthread_mutex_t` builds against winpthreads; nothing else changes. |
| `runtime-net.c` | 2,905 | ported | S4 | Winsock 2 (`WSAStartup` once, at the first socket). `poll*` builtins on `WSAPoll` (§4.8). Errors translated to Linux errno numbers, as the Darwin branch already does for its own. The batched UDP calls loop over `sendto`/`recvfrom`. Refused: descriptor passing and peer credentials (§3.2). |
| `runtime-async.c` | 788 | ported | S4 | The executor's epoll/kqueue wait becomes a `WSAPoll` over its sockets (§4.8); its record is `docs/security/async.md`. |
| `runtime-shm.c` | 632 | not linked | — | `shm_open` and futexes; `nish/sync/shm` and `nish/sync/ring` are refused. |
| `runtime-sandbox.c` | 971 | not linked | — | Landlock and seccomp are Linux's; `--sandbox` with `--target x86_64-w64-windows-gnu` is a CLI error. |
| `runtime-uring.c` | 2,434 | not linked | — | io_uring is Linux's. The ring flags of `tcpListenFlags` answer an error at run time (§3.2). |
| `runtime-wasm.c` | 992 | not linked | — | wasm32 only, as on every native target. |
| `sqlite/nish-sqlite.c` | 1,930 | ported | S3b | The vendored `sqlite3.c` has its own Windows layer (`SQLITE_OS_WIN`); S3b builds it with that and checks `nish-sqlite.c` for POSIX calls of its own. |

`runtime/gfx/`, the shim that `std/gpu` and `std/gfx` call, is outside these
20 files and links only when a program calls it. WP89 S10 ports it: its
surface takes a `_WIN32` branch for the window's `HWND`, and a Windows link
takes SDL3 and wgpu-native from `scripts/fetch-gfx.sh --target
x86_64-w64-windows-gnu` ([`wp89-gfx.md`](wp89-gfx.md#25-windows-s10)).

A file whose `.text*` grows from a Windows branch does not move its Linux
ceiling: `tests/runtime-budgets.js` measures the Linux object, and the
Windows branch is compiled out of it.

## 3. The builtins

Every builtin `runtime/nish.d.ts` declares globally, and the `nish:` modules
that re-export them, is in one of three lists. Pure builtins (the number
conversions, `Ok`/`Err`, `parseInt`, `ctEq`, `wrappingAdd`, `uncheckedGet`,
`readStruct`, `Math`, `panic`, the `nish:simd` lanes) touch no operating
system and work from S2 unchanged; they are not listed again.

### 3.1 Ported

| Builtins | Stage | Windows calls |
| --- | --- | --- |
| `write`, `writeError`, `writeBytes`, `console.*` | S2 | `WriteFile` to `GetStdHandle(STD_OUTPUT_HANDLE)` / `STD_ERROR_HANDLE`, the console's code page set to UTF-8 at start (§4.5) |
| `process.argv`, `process.exit`, `process.platform`, `process.arch` | S2 | §2 `runtime.c`; exit codes §4.7 |
| `monotonicNanos`, `wallClockNanos`, `Date.now` | S2 | `QueryPerformanceCounter`, `GetSystemTimePreciseAsFileTime` |
| `crypto.getRandomValues`, `Math.random`'s seed | S2 | `BCryptGenRandom` |
| `availableParallelism`, `totalMemory` | S2 | `GetActiveProcessorCount`, `GlobalMemoryStatusEx` |
| `readFileSync`, `readFileBytesSync`, `readBytesSync`, `fileOpen`, `fileReadAt`, `fileSize`, `fileClose` (each answers a `Result` since #2981) | S3 | `CreateFileW` (`FILE_SHARE_READ \| FILE_SHARE_WRITE \| FILE_SHARE_DELETE`), `ReadFile` with an `OVERLAPPED` offset for `fileReadAt`, `GetFileSizeEx` |
| `fileOpenNoLinks`, `fileMtime` | not ported | `fileOpenNoLinks` answers `Err(38)`, which a caller takes as "not checked"; `fileMtime` answers `GetFileInformationByHandle`'s time |
| `writeFileSync`, `appendFileSync`, `writeFileBytesSync`, `createFileSync` | S3 | `CreateFileW` with the reparse-point refusal of §4.3 |
| `createFileExclusiveSync` | S3 | `CreateFileW` with `CREATE_NEW` |
| `renameSync`, `unlinkSync` (each answers a `Result` since #2981) | S3 | `SetFileInformationByHandle` with `FileRenameInfoEx` and `FileDispositionInfoEx`, POSIX semantics; `MoveFileExW`/`DeleteFileW` only where the filesystem refuses those (§4.4) |
| `mkdirSync`, `isDirectorySync`, `readdirSync`, `realpathSync`, `statMtimeSync` (all but `isDirectorySync` answer a `Result` since #2981) | S3 | `CreateDirectoryW`, `GetFileAttributesW`, `FindFirstFileW`/`FindNextFileW` (sorted as today), `GetFinalPathNameByHandleW`, `GetFileInformationByHandle` (§7) |
| `spawnSync`, `spawnSyncTo`, `spawnPiped`, `spawnPipedWithin`, `spawn`, `waitPid`, `kill` | S3 | `CreateProcessW` with an explicit application name, the command line of §4.6, `STARTUPINFOEX` with a handle list, and pipes waited on as §4.8 says; a table of the children it spawned for `waitPid`, and `OpenProcess` for `kill` (§4.7) |
| `getenv` | S3 | `GetEnvironmentVariableW`, converted to UTF-8 |
| `setNice`, `setIdlePriority`, `setCpuAffinity` | S3 | `SetPriorityClass` (a nice value maps to the nearest class: 0 `NORMAL`, 1 to 9 `BELOW_NORMAL`, 10 to 19 `IDLE`; outside 0 to 19 is `EINVAL` (22), as on the other hosts, §7), `IDLE_PRIORITY_CLASS`, `SetThreadAffinityMask` (narrow-only, as on Linux, within the first processor group of 64) |
| `isTerminal`, `terminalSize`, `setRawMode`, `setTerminalRestore`, `readStdin`, `waitStdin` | S3 | §2 `runtime-term.c`, built in `runtime-os.c` |
| `isExecutableSync` | S3, different semantics | true for a regular file whose extension is in `PATHEXT` (`.exe`, `.bat`, ...), since Windows has no execute bit |
| `tcpListen`, `tcpListenFlags`, `tcpAccept`, `tcpConnect`, `connectResult`, `netRead`, `netWrite`, `netWrite2`, `netShutdown`, `netClose`, `netAddress`, `netLocalPort`, `netMss`, `netSetOption`, `udpBind`, `udpSendTo`, `udpRecvFrom` | S4 | Winsock 2 |
| `udpSendBatch`, `udpRecvBatch` | S4, different cost | a loop of `sendto`/`recvfrom`: the same results, without Linux's `sendmmsg` and GSO batching. A batch that asks for a segment size or an ECN mark is refused before anything is sent |
| `pollCreate`, `pollAdd`, `pollModify`, `pollRemove`, `pollWait`, `pollWaitBatch`, `pollWaitBatchUs` | S4 | a runtime-owned interest set waited on with `WSAPoll`; `pollWaitBatchUs` rounds its timeout up to whole milliseconds (§4.8) |
| `unixListen`, `unixConnect`, `unixAccept` | S4 | `AF_UNIX` stream sockets (Windows 10 1803 and later). Windows has no abstract namespace, so an `@name` path answers `EOPNOTSUPP` (95) |
| `unixSocketPair` | S4, different semantics | kind 1 (`NET_UNIX_STREAM`) is built from what Windows has: a listener on a fresh `AF_UNIX` path under `GetTempPathW`, named from `BCryptGenRandom`, a `connect`, an `accept`, then the listener closed and the path deleted. Both ends are made non-blocking with `ioctlsocket(FIONBIO)` and not inheritable (`WSA_FLAG_NO_HANDLE_INHERIT` on `WSASocketW`), as `nish.d.ts` promises. Before the pair is handed back, `SIO_AF_UNIX_GETPEERPID` on the accepted socket must name this process; any other peer closes both ends and the call fails, so a process that raced to the random path gets nothing. Both ends are the connected pair `socketpair` gives, and the pair is all `std/net/serve.ts`'s `serveOn` and `std/net/postgres-async.ts` use it for (a wake descriptor). Where Winsock has no `AF_UNIX` (`WSAEAFNOSUPPORT`: Windows before 1803, and Wine 9), the pair is made the same way over a `127.0.0.1` listener with `SO_EXCLUSIVEADDRUSE`, and the accepted peer's address and port must be the connecting end's own (RT-W8 in `docs/security/runtime.md`). Kind 2 (`NET_UNIX_SEQPACKET`) answers `EOPNOTSUPP` (95), as on Darwin. S4's check makes a pair and passes a byte each way. |
| `netRingState`, and `NET_LISTEN_RING`, `NET_LISTEN_RING_WIDE`, `NET_LISTEN_RING_SPREAD`, `NET_RING_RESERVE` | S4, as on Darwin | `netRingState` answers `EOPNOTSUPP` (95), and the ring flags of `tcpListenFlags` do nothing, as `runtime-net.c`'s non-Linux branch does today. `std/net/handler.ts`'s `listen` passes `NET_LISTEN_RING` on every platform, so refusing the constant would refuse `serve`. |
| `nish:async`'s tasks and timers | S4 | §4.8 |

### 3.2 Refused on Windows

Each of these reaches something Windows does not have. The refusal is at
compile time (§3.3), so a program meets it as a diagnostic, never as a
failure in production.

| Builtin or module | Why |
| --- | --- |
| `signalFd`, `readSignal` | POSIX signals; a console's Ctrl+C reaches a program through `SetConsoleCtrlHandler`, which is a different API WP79 does not add |
| `lstatOwnerModeSync` (a `Result` since #2981), `geteuid` | Windows files have an owner SID and a DACL, not a uid and mode bits; a check written against them (`std/crypto/pki-roots.ts`'s owner test of a roots file, `std/release.ts`'s) would pass on meaningless numbers |
| `spawnWithFds` | it maps chosen descriptors into the child; Windows passes only the three standard handles through `STARTUPINFO` |
| `sendFd`, `recvFd`, `peerCredentials`, `unixListenMode` | Windows `AF_UNIX` has no `SCM_RIGHTS`, no `SO_PEERCRED` and no mode on the socket file. No `std/` module a server or client is built from calls them: `std/net/prefork.ts`, refused below, is the only one |
| `nish/sync/shm`, `nish/sync/ring` | `runtime-shm.c` is not linked |
| `nish/net/prefork` | it re-executes `/proc/self/exe` per worker on `SO_REUSEPORT` and stops them with `SIGTERM` |
| `nish/net/http3-server` | its batched UDP path is GSO's, and the plan leaves the HTTP/3 server out |
| `--sandbox` | a CLI error, not a builtin: Landlock and seccomp are Linux's |

Flags and options that only a run-time value can name cannot be refused at
compile time. Windows answers each one so:

| Value | Windows | Darwin today |
| --- | --- | --- |
| `tcpListenFlags` flag 1 (`SO_REUSEPORT`) | `EOPNOTSUPP` (95): Winsock's `SO_REUSEADDR` lets a second socket steal the port, which is not what flag 1 asks for | accepted |
| `tcpListenFlags` flag 4 (CPU steering) | `EOPNOTSUPP` (95) | `EOPNOTSUPP` (95) |
| `tcpListenFlags` flags 8, 16, 32 (the io_uring ring) | do nothing | do nothing |
| `netSetOption` with `NET_TCP_QUICKACK` | `EOPNOTSUPP` (95) | `EOPNOTSUPP` (95) |
| `unixSocketPair` kind 2 (`SEQPACKET`) | `EOPNOTSUPP` (95) | `EOPNOTSUPP` (95) |
| `kill` with `SIGINT` (2) | `EOPNOTSUPP` (95): there is no per-process Ctrl+C | delivered |

A value no platform takes stays `EINVAL` (22), as on Linux. Each row gets a
`windows` section check in the stage that ports its builtin.

### 3.3 How a refusal is reported

Two new diagnostic codes, assigned by S2 as the next free numbers in the
`NL2xxx` band of `src/diagnostics/codes.ts`, each provoked by a `tests/link` negative
with an `expected.err`:

- **refused on Windows**: "`` `X` reaches <what>, which `x86_64-w64-windows-gnu`
  does not have ``", for every entry of §3.2.
- **not ported yet**: "`` `X` is not yet ported to `x86_64-w64-windows-gnu`
  (WP79 S<n> ports it) ``", for every entry of §3.1 whose stage has not
  landed. Each stage turns its entries off. S4 turned off the last ones (the
  network and `nish:async`), so no builtin answers it any more: the code
  stays in the registry, listed as retired in
  `tests/wordings/unreachable.txt`, for the next stage-by-stage port.

Both are reported the way a wasm32 build reports a builtin that reaches the
operating system today: `src/capabilities/capabilities.ts` gives each builtin a
capability, and `reportHostless` in `src/driver/compilation.ts` names the chain of
calls from the program's own code to the builtin, so a `std/` function that
reaches `sendFd` three calls down is refused with the chain, not with a line
inside `std/`. S2 adds one table, keyed by builtin name like
`builtinCapability`, that answers ported, refused or the stage; a module in
§3.2 is refused at its import with the same refused-on-Windows code.

A `std/` module whose native code reaches a refused builtin but has a Windows
answer gets a twin, as a wasm build compiles `<name>.wasm32.ts` in place of
`<name>.ts` today (`src/features/module-storage/twins.ts`, `src/checker/std-modules.ts`):
`<name>.windows.ts` is compiled in place of `<name>.ts` for the Windows triple.
S2 planned the mechanism and S4 added it, with its first two twins:
`std/crypto/pki-roots-host.windows.ts`, whose loader reads the system store
(§4.8) instead of asking `lstatOwnerModeSync` about files under `/etc/ssl`,
and `std/net/dns-host.windows.ts`, which reads the nameservers from
`GetNetworkParams` and the hosts file under `%SystemRoot%`. A twin keeps its module's
exports and signatures, so a caller never branches on the platform.

## 4. Semantics

### 4.1 Paths

- **The surface is UTF-8.** A path a builtin takes is converted with
  `MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS)` and every API called is
  the `W` one. A path that is not valid UTF-8 answers `EINVAL` (22), as a path
  holding a NUL already does. A name a directory listing or `realpathSync`
  hands back is converted with `WideCharToMultiByte(CP_UTF8)`; an unpaired
  surrogate in a name becomes U+FFFD.
- **Both separators are accepted; `/` is handed back.** `/` and `\` both
  separate components on the way in. A path handed back (`realpathSync`;
  `readdirSync`'s entries are bare names) uses `/` and never the `\\?\`
  prefix: `realpathSync` answers `C:/x/y`, or `//server/share/x` for a UNC
  path. `std/net/static.ts` depends on it: it confines a request by
  the root's `realpathSync(root).unwrapOr("")` with a `/` appended and refuses any resolved path that does not
  start with that prefix (`static.ts:649-650`, `:979-985`), which works
  unchanged only while the separator handed back is the `/` it appends.
- **Absolute** is a drive letter and a separator (`C:\x`, `C:/x`) or a UNC
  path (`\\server\share\x`). `C:x` (drive-relative) and `\x` (root of the
  current drive) are relative to the process's current directory, as Windows
  resolves them.
- **Names Windows treats specially are refused.** Each of these answers
  `EINVAL` (22) before any Win32 call, from every builtin that takes a path,
  so a name a server builds from a request cannot reach them:
  - a device name as any component, in any case and with any extension
    (`CON`, `PRN`, `AUX`, `NUL`, `CONIN$`, `CONOUT$`, `COM0` to `COM9`,
    `LPT0` to `LPT9`, and the superscript-digit `COM¹`, `COM²`, `COM³`,
    `LPT¹`, `LPT²`, `LPT³`, so `a/nul.txt` too), which Windows opens as the device wherever it appears;
  - a `:` anywhere after a leading drive prefix, which names an alternate
    data stream (`file::$DATA`, `file:stream`) that bypasses a check on the
    file's name;
  - a component that ends in `.` or a space, which Windows strips, so
    `x.txt.` would open `x.txt` while a check on the name saw `x.txt.`; a
    component that is exactly `.` or `..` is not refused, and resolves as
    it does on Linux;
  - a caller's own `\\?\` or `\\.\` prefix, which turns off that
    normalisation and reaches devices; only the runtime adds `\\?\` (below).
- **Short names resolve to long ones.** An 8.3 name (`PROGRA~1`) is not
  refused: `realpathSync` takes `GetFinalPathNameByHandleW`'s answer, which is
  the long name, so a confinement check on `realpathSync`'s answer, as
  `static.ts`'s is, sees the long form. A check on the unresolved string does
  not, and the guide page says so.
- **Long paths.** An absolute path of 248 UTF-16 units or more (§7), once it has
  passed the refusals above, is passed with the `\\?\` prefix (and `\\?\UNC\` for a UNC path), its separators made `\`
  first, so no `MAX_PATH` limit applies.
- **`std/`'s own paths.** Code that names a Linux file (`/etc/resolv.conf`
  in `std/net/dns-config.ts`, `/usr/share/zoneinfo` in
  `std/temporal-tzdata.ts`) gets a Windows answer in the stage that ports
  its builtins: `std/temporal-tzdata.ts` uses its embedded table on Windows
  (S3), and the DNS configuration reads the nameservers from
  `GetNetworkParams` (S4).

### 4.2 File and directory modes

`writeFileSyncMode`, `mkdirSyncMode` and `writeFileSync`'s mode overload take
a POSIX mode. **Chosen: an owner-only DACL.** When the mode grants nothing to
group or others (`mode & 0o077` is 0, as `0o600` and `0o700` are), the file or
directory is created with a protected DACL (no inherited entries) that
grants `GENERIC_ALL` to the creating user's SID alone, set through the
`SECURITY_ATTRIBUTES` of the `CreateFileW` or `CreateDirectoryW` that makes
it, so it is never readable by anyone else even for an instant. Any other
mode creates the file with the directory's inherited DACL, and the bits are
otherwise ignored; `mode & 0o200` clear sets `FILE_ATTRIBUTE_READONLY`.

`SECURITY_ATTRIBUTES` applies only to a file the call creates; `OPEN_ALWAYS`
(§4.3) ignores it for one that exists. So for an existing file the writer
opens the handle with `WRITE_DAC` and calls `SetSecurityInfo` on it with the
same protected owner-only DACL before it truncates or writes a byte, as
`runtime/nish.d.ts` promises for `writeFileSyncMode` ("a file that already
existed at 0644 is narrowed"). As on Linux, a handle another process opened
before the narrowing keeps the access it was granted.

Ignoring the mode outright was rejected: `0o600` is how `std/` and programs
ask for a file that holds a key or a token, and on Windows an inherited DACL
usually lets the machine's administrators and often `Users` read it. The
owner-only DACL is what OpenSSH for Windows checks a private key for.

### 4.3 A link as the last component

On Linux `writeFileSync` and its siblings open with `O_NOFOLLOW`, so a
symbolic link planted at the name is refused with `ELOOP` (40)
(`docs/security/runtime.md`, RT-4). Windows has symbolic links and junctions,
both reparse points. The port opens with `FILE_FLAG_OPEN_REPARSE_POINT`, reads
`GetFileInformationByHandleEx(FileAttributeTagInfo)` on the handle it opened,
and if its `ReparseTag` is `IO_REPARSE_TAG_SYMLINK` or
`IO_REPARSE_TAG_MOUNT_POINT` (a junction) closes it untouched and answers
`ELOOP` (40). Other reparse points are files, not links (a OneDrive
placeholder, a WOF-compressed or deduplicated file), and open as usual. The test is on the opened handle, so there is no window between
a check and the open. `CREATE_ALWAYS` would truncate before the test, so the
writer opens with `OPEN_ALWAYS`, tests, then truncates with
`SetEndOfFile`. As on Linux, a link among the directories on the way is
still followed.

### 4.4 Rename and delete

`renameSync` opens the source with `DELETE` access and calls
`SetFileInformationByHandle` with `FileRenameInfoEx` and the flags
`FILE_RENAME_FLAG_POSIX_SEMANTICS | FILE_RENAME_FLAG_REPLACE_IF_EXISTS`;
`unlinkSync` calls it with `FileDispositionInfoEx` and
`FILE_DISPOSITION_FLAG_DELETE | FILE_DISPOSITION_FLAG_POSIX_SEMANTICS`. With
those flags a target that is open elsewhere is still replaced, and a deleted
name is gone at once though its open handles go on reading, as `rename(2)`
and `unlink(2)` behave. Every file the runtime opens shares
`FILE_SHARE_DELETE`, so a file a Nish program holds open can be renamed over
or deleted too. A file another program holds open without that share answers
`EACCES` (13) where Linux would succeed.

A filesystem that refuses the POSIX flags (FAT and exFAT, and some network
shares, which answer `ERROR_INVALID_PARAMETER` or `ERROR_NOT_SUPPORTED`)
falls back to `MoveFileExW(MOVEFILE_REPLACE_EXISTING)` and `DeleteFileW`.
There an open target makes `renameSync` answer `EACCES` (13), and a deleted
name stays visible, and cannot be created again, until its last handle
closes. The guide page states both differences.

Windows error codes are translated to the Linux errno numbers the `Result`
forms already answer, as the Darwin branch does: `ERROR_FILE_NOT_FOUND` and
`ERROR_PATH_NOT_FOUND` to `ENOENT` (2), `ERROR_ACCESS_DENIED` to `EACCES`
(13), `ERROR_FILE_EXISTS` and `ERROR_ALREADY_EXISTS` to `EEXIST` (17),
`ERROR_DIR_NOT_EMPTY` to `ENOTEMPTY` (39), `ERROR_SHARING_VIOLATION` to
`EBUSY` (16), `ERROR_DIRECTORY` to `ENOTDIR` (20), and anything else to `EIO`
(5). S3 keeps the table in one function and checks each row.

### 4.5 The console

At start-up a Windows program calls `SetConsoleOutputCP(CP_UTF8)` and
`SetConsoleCP(CP_UTF8)` when its standard handles are a console, and restores
the earlier code pages at exit, so `console.log("é")` prints `é` and a raw-mode
read hands back UTF-8. Output to a pipe or a file is the program's bytes,
unconverted, as on Linux. `ENABLE_VIRTUAL_TERMINAL_PROCESSING` is set on a
console output handle, so the ANSI sequences `std/term.ts` writes are
interpreted.

### 4.6 Command lines

`CreateProcessW` takes one command line, not an argument vector, and the child
splits it. The spawns build it from `argv` by the MSVCRT rules
(`CommandLineToArgvW`'s): an argument with no space, tab, newline or `"` is
written as it is; any other is wrapped in `"`, each `"` inside becomes `\"`,
and a run of `\` is doubled when it precedes a `"` (including the closing
one). An empty argument is `""`. The program is never run through `cmd.exe`,
so `&`, `|`, `%` and `^` reach the child as literal bytes.

**Finding the program.** The runtime resolves `argv[0]` itself and always
passes the full path as `CreateProcessW`'s `lpApplicationName`, so Windows'
own search, which tries the application's directory and the current
directory before `PATH`, never runs. A name with a separator is used as
given. A bare name is looked up in each `PATH` directory in order, trying the
name as given when it already has an extension (as libuv does, so an
extensionless shell script such as npm's `npx` beside `npx.cmd` is never
picked) and then with each `PATHEXT` extension in order; the current
directory is searched only when `PATH` names it.

**Batch files are refused.** Windows runs a `.bat` or `.cmd` file through
`cmd.exe` whatever the command line says, and a batch file's arguments cannot
be quoted safely (the flaw known as BatBadBut). So a resolved path whose
extension is `.bat` or `.cmd`, in any case, is refused. The test is on the
name after Windows' own stripping of trailing dots and spaces, so `x.bat.`
and `x.bat ` are refused too, and it runs on the path the lookup resolved, so
a bare `x` that `PATHEXT` turns into `x.cmd` is refused. Each spawn answers
the refusal as it answers a child that cannot start (§4.7).

**Only the three streams are inherited.** The child is started with
`bInheritHandles` true and `EXTENDED_STARTUPINFO_PRESENT`, and a
`STARTUPINFOEXW` whose `PROC_THREAD_ATTRIBUTE_HANDLE_LIST` holds only its
standard input, output and error. Any other inheritable handle the process
has, a socket or a file another thread opened, does not reach the child, as
`O_CLOEXEC` keeps it from a Linux child. The list holds each handle once
(stdout and stderr may be one handle, as `2>&1` makes them), and each is
made inheritable for the call alone: `DuplicateHandle` with `bInheritHandle`
true gives the copy the list names, and the copies are closed once
`CreateProcessW` returns.

S3's check spawns a helper that prints its `argv` and compares it for
arguments holding spaces, quotes, trailing backslashes and a backslash before
a quote; and a check per batch spelling above that expects the refusal.

### 4.7 Exit codes and statuses

- **`process.exit(n)`** exits with `n` unchanged. Windows exit codes are 32
  bits, so `process.exit(256)` reads back 256 on Windows where Linux reads 0;
  a program that wants the same answer on both keeps to 0 to 255.
- **A child's status** (`spawnSync`, `waitPid`) is its full exit code as an
  `i32`. An exception that kills a child exits with its NTSTATUS
  (`0xC0000005` for an access violation), which reads as a negative number.
  The spawns already answer `-1`, `-2` and `-3` for their own failures
  (`runtime/nish.d.ts`: cannot start, a stream past 16 MiB, the deadline), so
  an exit code that would read as one of them (`0xFFFFFFFD` to `0xFFFFFFFF`)
  is answered as its low byte, 253 to 255, which is what Linux reports for a
  child that called `exit(-3)` to `exit(-1)`. No other exit code is changed.
- **A refused or missing program.** `spawnSync`, `spawnSyncTo`, `spawnPiped`
  and `spawnPipedWithin` answer `-1` for a batch file (§4.6) and for a program
  the lookup does not find, their sentinel for a child that cannot be
  started. `spawn`, whose answer is a pid or a negative errno, answers `-22`
  (`EINVAL`) for a batch file and `-2` (`ENOENT`) for a program not found.
- **`kill(pid, sig)`** takes any pid, as on Linux, not only a child. A pid
  of 0 or below, or a signal other than 0, 2, 9 or 15, answers `EINVAL` (22)
  before any Win32 call, as `nish.d.ts` states. A child in the runtime's
  table (below) is reached through the table's handle, which also keeps
  Windows from reusing its pid; any other pid is opened with
  `OpenProcess(PROCESS_TERMINATE | SYNCHRONIZE |
  PROCESS_QUERY_LIMITED_INFORMATION)`. A pid with no process
  (`ERROR_INVALID_PARAMETER`) answers `ESRCH` (3), a reaped child included;
  a process the user may not open (`ERROR_ACCESS_DENIED`) answers `EPERM`
  (1). Signal 0 probes: 0 while the process runs. A child in the table that
  has exited but not been reaped answers 0, as a Linux zombie does, and
  `kill` with 9 or 15 on it answers 0 and leaves its status as it exited. A
  process outside the table that has exited answers `ESRCH` (3).
- **`kill(pid, 15)` and `kill(pid, 9)`** call `TerminateProcess(h, 128 + sig)`,
  so the child's status reads 143 or 137, the 128-plus-signal number Linux's
  `spawnSync` answers for a child killed by that signal. A program that tests
  for 128 + n keeps working. Nothing else turns a Windows exit into 128 + n.
- **`spawnPipedWithin`'s deadline** kills with `TerminateProcess(h, 137)`,
  the status Linux reports for its `SIGKILL`.
- **A runtime panic** exits with the status it has on Linux.
- **`waitPid`** waits only on children this process spawned, as on Linux.
  The runtime keeps a table of each spawned child's pid and process handle.
  `waitPid(pid, 0)` waits on that child's handle; `waitPid(-1, 0)` waits on
  every handle in the table with `WaitForMultipleObjects`. With 64 children
  or fewer (`MAXIMUM_WAIT_OBJECTS`) that is one blocking wait; with more, the
  wait goes round the groups of 64, 10 ms on each, until one answers. A pid
  that is neither `-1` nor positive (`0`, `-5`), or a flag bit other than 1,
  answers `[-22, 0]` (`EINVAL`) before the table is read, as on Linux. Flag 1
  (`WNOHANG`) makes the wait a zero timeout and answers `[0, 0]` when no
  child has exited. A positive pid the table does not hold, or `-1` with an
  empty table, answers `[-10, 0]` (`ECHILD`). Reaping a child takes its entry
  out of the table and closes its handle.

### 4.8 Sockets: `WSAPoll`, not IOCP

**Chosen: `WSAPoll`.** The `poll*` builtins and `runtime-async.c` are a
readiness model: register interest in a socket, wait, then read or write
without blocking. `WSAPoll` is that model, so the port keeps every caller in
`std/net`, the executor's shape and its record. IOCP is a completion model
(the operation is handed to the kernel with its buffer and reported done), and
putting it under a readiness API needs either an undocumented AFD poll (what
wepoll and libuv do) or a rewrite of every caller around buffers the kernel
owns until completion; both were rejected for this package.

The costs, stated in the guide page: `WSAPoll` scans every socket in its set
on each call, so a server's cost per wait grows with its open connections
(where epoll's does not), and its timeout is whole milliseconds, so
`pollWaitBatchUs` rounds up. A server that needs tens of thousands of
connections on Windows is a later package on IOCP; nothing in WP79's API
blocks it, because the `poll*` builtins hide the mechanism. The
minimum Windows of §1 is set so that `WSAPoll` reports a failed `connect`
(earlier releases left it waiting until the timeout).

Pipes are not sockets, and `WSAPoll` cannot wait on them. A spawn's pipes are
named pipes the runtime creates (`CreateNamedPipeW` with a name drawn from
`BCryptGenRandom`, `FILE_FLAG_OVERLAPPED` on the parent's end,
`FILE_FLAG_FIRST_PIPE_INSTANCE`, `PIPE_REJECT_REMOTE_CLIENTS` and one
instance). The pipe takes the default DACL of the process token, which
grants the creator, `SYSTEM` and Administrators, and the parent opens the
child's end at once and checks `GetNamedPipeClientProcessId` against its own
pid before the spawn, so no other process holds the other end. They are read and
written with overlapped I/O, and waited on with `WaitForMultipleObjects`
together with the child's process handle, which is how `spawnPiped` drains
both streams and how `spawnPipedWithin` meets its deadline (S3).
`waitStdin` waits on a console's input handle for a key event, and polls a
pipe with `PeekNamedPipe` (§7).

TLS roots: `std/net`'s `pkiLoadSystemRoots` reads the `ROOT` store through
`CertOpenSystemStoreW` and `CertEnumCertificatesInStore` when `SSL_CERT_FILE`
and `SSL_CERT_DIR` are unset (S4).

## 5. CI

### 5.1 Under Wine, on the ubuntu shards

S2 adds a `windows` section to `tests/run.js`. It builds each of its
programs with `--target x86_64-w64-windows-gnu` and runs it under `wine64`,
checking the exit status the program gives from its own assertions (never
Wine's messages, which change between versions, per the rule on checks that
spawn a process). The `test` shards install `wine64` and the `mingw-w64` packages
with apt, as they install `wasi-libc` (§1); the section skips with a
reason, counted like any skip, where either is missing locally.

The section also writes every `.exe` that passed under Wine, with a manifest
listing each one's arguments (every entry is expected to exit 0, §7), to
`build/windows-exe/`. A shard
that ran the section uploads that directory as an artifact.

### 5.2 Natively, on `windows-latest`

S3 adds one job on `windows-latest`. It builds nothing: it downloads the
shards' `.exe` artifacts and runs each manifest entry, checking its exit
status, with a short Node script (`node` is on the runner). Because the
manifest comes from the section, S4's programs run natively as soon as the
section builds them, with no change to `ci.yml`.

Wine is the fast, every-push check; the native job is the one that catches
what Wine does differently (its console, `AF_UNIX`, the DACL of §4.2). A
check that Wine cannot run (S3 and S4 name each one) skips under Wine with a
reason and runs natively.

The job is a lane of `scripts/ci-scope.mjs`: it needs the shards, and skips
when the `windows` section did not run. Its read set is traced through every
step it runs, and S3 lands its per-command test in
`node tests/run.js ci-scope`, as `docs/wp10-ci.md` ("Scoped lanes")
requires.

## 6. Stages

| Stage | Delivers | Gate |
| --- | --- | --- |
| S1 | this note | `node docs/check-links.mjs`, `npm run lint` |
| S2 | the triple in `src/codegen/target.ts`, the apt sysroot, `scripts/build.sh`'s link, the §2 S2 rows, both refusal codes with their `tests/link` negatives, the `windows` section under Wine | hello world, the clocks and entropy pass under Wine; every §3.2 builtin and every not-yet-ported one refuses |
| S3 | files, processes, the terminal, the `windows-latest` job | the §4.6 quoting and batch checks, the §4.3 reparse-point refusal and the §4.2 DACL pass natively |
| S3b | threads (`runtime-parallel.c`, `runtime-cross.c` on winpthreads) and SQLite (`SQLITE_OS_WIN`) | a data-parallel program and a SQLite round trip pass natively |
| S4 | sockets, `poll*`, `unixSocketPair`, `nish:async`, TLS roots | an HTTP/1.1 server built with `std/net/serve.ts`'s `serve`, a `std/net/postgres-async.ts` pool's wake pair and a TLS client round trip pass natively |

S3b is a change to the plan, for the owner to accept: plan stage S3 (#2096)
lists files, spawn, the terminal, `getenv` and the `windows-latest` job, not
threads or SQLite, and §2 shows both need a port of their own. Before S3b,
`--threads` was refused before anything compiled and a program that called
SQLite was refused at the link; both now build and run (§7).

Each stage updates `docs/guide/` (a Windows page with a route in
`scalar.config.json`), [INSTALL.md](INSTALL.md#windows) and the
[FAQ](FAQ.md#can-i-use-this-on-windows), which today send Windows users to
WSL, and the `docs/security/` records of the runtime files it ports
(`runtime.md`, `async.md`, the `std/net` records), in the same PR.

## 7. How S3 differs from this note

S3 built §3.1's S3 rows with these differences from the design above. Each is
recorded here so the note states what the code does.

- **The terminal lives in `runtime-os.c`.** §2 put the console port in
  `runtime-term.c`. A Windows link pairs `runtime.c` with `runtime-os.c`, and
  the terminal builtins need only that unit's handles, so the console code is
  in `runtime-os.c`'s Windows block and `scripts/build.sh` leaves
  `runtime-term.c` out of a Windows link. `statMtimeSync` is in the same block,
  beside the other file calls, not in `runtime-host.c`. It reads the time with
  `GetFileInformationByHandle` on a handle opened with links followed.
- **Raw mode keeps `ENABLE_PROCESSED_INPUT`.** §2 cleared it. Kept, Ctrl-C
  still ends a program in raw mode, as `ISIG` does on POSIX, and the console
  control handler restores the mode first.
- **`waitStdin` does not wait on the handle.** A console's input handle is
  signalled by any event (a key release, focus, a resize, the mouse). Waiting
  on it would report ready when `ReadFile` would still block, so the wait reads
  off and drops events that carry no character. A pipe handle cannot be waited
  on, so a wait on one asks `PeekNamedPipe` again after a nap of one to ten
  milliseconds. A file or the null device is always ready.
- **Long paths take the prefix from 248 units, not 260.** `CreateDirectoryW`'s
  limit is `MAX_PATH` less 12 (room for an 8.3 name), so a directory path of
  248 to 259 units already fails without the `\\?\` prefix.
- **`setNice` keeps POSIX's range.** §3.1 mapped a negative value to
  `ABOVE_NORMAL`. `setNice` answers `EINVAL` (22) outside 0 to 19, as it does on
  Linux and Darwin, and `EACCES` (13) for a class more favoured than the one
  the process has, as an unprivileged `nice(2)` does.
- **The manifest expects exit 0.** §5.1 had each entry carry an expected exit
  status. The section writes only programs that passed under Wine, each as
  `{exe, argv}`, with the count it expected to write, and
  `tests/windows/run-manifest.mjs` expects each to exit 0 within 120 seconds.
  It exits 2, failing the job, on a manifest shorter than that count or
  without the spawn harness, so a case that stops passing under Wine cannot
  drop out of the native run unseen. The job is `windows-native` in `ci.yml`.
- **The native job checks nothing out.** Git for Windows (`core.protectNTFS`)
  refuses to check out a tree holding a reserved device name, and
  `tests/link/ffi_nul_guarded/nul.ts` is one; a sparse checkout reads the
  whole tree into its index first, so narrowing the cone does not avoid it.
  The `test` shard that runs the windows section uploads `tests/cases` and the
  `std_` programs' fixture directories in the `windows-exe` artifact, and the
  job runs `run-manifest.mjs` from the artifact's root, where those paths
  resolve as they do from the repository's. A check in `tests/run.js` fails
  if the job gains a checkout step.
- **The native job unpacks its artifact with Windows' `tar`.** The artifact has
  over 12,000 entries. `actions/download-artifact` opens a file for each
  without waiting for earlier ones to close, and Node on Windows can hold
  8,192 open, so the job failed whenever the download outran the disk, saying
  only "failed after 5 retries" (#4389). The action still downloads the
  archive and checks its digest; `tar` writes one file at a time and names the
  entry it stops on. A check in `tests/run.js` holds both halves.
- **`std/` reaches Windows through seven `tests/link` programs.** Besides the
  `tests/cases` programs and the spawn harness, the section links
  `std_json_conformance`, `std_json_equal`, `std_json_format`,
  `std_json_tokenizer`, `std_json_typed`, `std_json_value` and
  `std_yaml_conformance` for Windows, runs each under Wine against its
  `expected.out` and `expected.code`, and puts it in the manifest; the
  artifact carries their fixture directories. They read files and
  directories through `std/`'s own modules. `std_compress_gzip_files` is left
  out: it spawns the POSIX `gzip`. No `std_` program spawns a child, which
  `tests/nish/windows-spawn.ts` covers, and the owner and mode checks `std/`'s credential
  files use are refused for Windows, as the negative
  `windows_owner_mode_refused` pins.
- **Stateful cases start clean.** A case that keeps state under `build/test/`
  clears it with `rm -rf`, which a Windows runner has no program for. The
  section and `run-manifest.mjs` delete the case's `build/test/<name>.*` before
  each run. `file_size_large`, whose fixture `tests/run.js` makes, keeps it
  and is left out of the manifest, since the artifact does not carry it.
  `file_open_errors`, whose fixtures are a FIFO and a Unix socket, is not
  linked for Windows at all.
- **The DACL and reparse-point checks run only natively.** Wine keeps no access
  list on a Unix drive and makes no symbolic link, so `tests/nish/windows-spawn.ts`
  runs those checks only when given `--native`, which the manifest passes. Under
  Wine they are skipped.
- **The command line ends in a NUL.** The harness found that the command line
  built for `CreateProcessW` lacked its terminator, so a child could read past
  the arguments. It is built with one, and the quoting checks pass under Wine.

S3b built the §2 S3b rows with these differences from the design above.

- **A sized stack sets no guard page.** winpthreads has neither `sysconf`
  nor `pthread_attr_setguardsize`, so `nish_jobs_run_sized` rounds the
  requested stack to 4096-byte pages and asks for it plus one page with
  `pthread_attr_setstacksize` alone, so an overflow is not the fault it is
  on Linux: under Wine it ends that thread alone, and `join()` answers `Ok`
  with the task's output never written (RT-W11 in
  [docs/security/runtime.md](security/runtime.md)). What windows-latest
  does is not known.
- **A second panicking thread sleeps.** `nish_panic_claim` parks every thread
  after the first to panic in `Sleep(INFINITE)`, where POSIX calls `pause()`,
  which mingw lacks.
- **SQLite keeps one VFS name.** `os_win.c` registers `win32` and its variants,
  none of them POSIX's `unix-*` locking flavours. `openDatabase` on Windows
  takes `"unix"` (and no name), both meaning SQLite's default VFS, and answers
  `SQLITE_MISUSE` for `unix-excl`, `unix-dotfile` and `unix-none` with a
  message that says so (`docs/security/sqlite.md`, SQL-W1). The `nish-wal`
  wrapper stays Linux-only, as it is on Darwin. `SQLITE_THREADSAFE` is 2 under
  `--threads` and 0 without, as on every other target.
- **A poll wait owns its buffers.** `--threads` lets two threads wait on one
  `WSAPoll` loop. The S4 loop kept one `WSAPOLLFD` array that a wait filled
  under the lock and read with it released, so a second wait could reallocate
  it under the first. Each wait now copies the loop into buffers it owns
  (`docs/security/runtime.md`, RT-W10).
- **Seven more programs run under Wine and natively.** The windows section
  links `std_sqlite`, `sqlite_link_threads`,
  `std_sqlite_with_record_threads`, `par_reduce` (with `--threads`),
  `thread_stack_deep` and `thread_stack_minimum`, and the harness
  `tests/nish/windows-sqlite.ts`, and puts each in the manifest.
  `std_sqlite` deletes its database file with `unlinkSync`, not a spawned
  `rm`. `--debug-arena` and `--sandbox` stay refused before anything
  compiles.
