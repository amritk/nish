# WP7: Runtime and intrinsics

**Status: complete** (0.1.0). It added the `Math.*` intrinsics, the `i64` type
and explicit conversions, `process.exit`, synchronous file I/O, JavaScript
number formatting, `process.argv`, `parseInt` / `parseFloat` / `Number` on
strings, and the `wasi` build profile. Later work superseded several parts:

- signed overflow, `i64` included, is a checked panic by default (#426);
- the shortest-digits search was replaced by a port of Ryu, and Ryu later by
  a port of Zmij;
- the runtime grew from one translation unit to fourteen, each with its own
  measured budget (below).

The living reference for every builtin is [LANGUAGE.md](LANGUAGE.md) ("Math",
"Numeric conversions", "Files", the `nish:process` module). This note keeps the
decisions behind them and the runtime size budget, which `tests/run.js`
enforces.

Each builtin is declared once in `src/checker/builtins.ts` and `src/codegen/runtime.ts`, with
its signature, its lowering, the attributes on its callee, and the
`MemoryEffect` it contributes to the purity fixpoint in `src/analysis/attributes.ts`.
Identifier builtins (`toI32`, `readFileSync`) are consulted only when no user
function of that name is in scope, so a user's function shadows the builtin. A
module declares only the runtime symbols and intrinsics it uses.

## Builtins

**Math.** `sqrt`, `floor`, `ceil`, `trunc`, `sin`, `cos`, `exp`, `log` and
`pow` are `llvm.*.f64` intrinsics, declared `nounwind willreturn readnone`, a
subset of what LLVM itself attaches. A function made of arithmetic and these
intrinsics stays `readnone`. They take `f64`, so `Math.sqrt(n)` on an i32
`number` is rejected (`` `Math.sqrt` requires an f64 argument, got i32 (use
--number-mode f64 or toF64(x)) ``). A literal argument is typed `f64` by
context. `sin`, `cos`, `exp`, `log` and `pow` become libm calls, so every
native profile links `-lm`.

- **`Math.round`** is `floor`, then `x - floor(x) >= 0.5`, then `select`. This
  matches JavaScript's round-half-up, which `llvm.round` (half away from zero)
  does not, and is exact where `floor(x + 0.5)` is not:
  `0.49999999999999994` rounds to `0`. A `llvm.copysign.f64` then gives the
  result the operand's sign, so `Math.round(-0.3)` is `-0`, as in JavaScript.
- **`Math.abs` / `min` / `max`** accept any numeric type. Integers lower to
  `llvm.abs` (with `i1 false`, so the minimum value wraps to itself rather
  than becoming poison) and `smin` / `smax`. Floats lower to `fabs`, and
  `min` / `max` answer as JavaScript's do: a NaN operand gives NaN and `-0`
  orders below `+0`. Natively that is a NaN test, a compare and select, and a
  sign-bit pick on equal operands; wasm32 keeps `llvm.minimum` /
  `llvm.maximum`, its `f64.min` / `f64.max` (`tests/cases/math_minmax_float`,
  and `f64_minmax_nan` and `f64_round_negzero` in the differential corpus).
- **`Math.random`** is xorshift64\* over one state word, seeded lazily from
  the time and the pid (the monotonic clock under WASI, which has no
  `getpid`). Its effect is `write`, so two calls are never merged.

**Conversions.** `toI32`, `toI64` and `toF64` emit nothing when the type is
already right. Integer narrowing wraps (`toI32(5000000000)` is `705032704`).
The f64-to-integer direction uses `llvm.fptosi.sat`, so NaN becomes `0` and
out-of-range values clamp (`toI32(5e10)` is `2147483647`), as Rust's `as`
does. JavaScript's modulo-2³² `ToInt32` is not followed, and a plain `fptosi`
would be poison for the same inputs.

**`process.exit(code)`** calls `nish_exit`, which is `noreturn` and calls libc
`exit`, and is followed by `unreachable`. The checker treats it as a
terminator for definite-return analysis. `FunctionFacts.callsNoReturn`
propagates over the call graph and removes `willreturn` from every function
that can reach it. A fatal runtime error (out of memory, an I/O failure) is
the exception: it also exits, but callers keep `willreturn`. That convention
dates from WP3, and only an *intended* non-return clears the attribute.

**Files.** `readFileSync`, `writeFileSync` and `appendFileSync` are globals,
not `fs` imports. Their string parameters are `nocapture readonly`, so passing
a parameter to one of them does not make it escape. A failure printed
`nish: cannot read <path>` and exited 1 until #2591, which made each answer a
`Result` carrying the errno. All three now live in
`runtime-os.c`, and the security audit later added NUL refusal and
`O_NOFOLLOW` ([security/runtime.md](security/runtime.md)).

**`process.argv`** is a load of `@nish_argv`, which `nish_argv_init` fills from
`@main`'s `argc` / `argv` before any user code runs. It is a `string[]`, so
every array operation applies. It is built with `malloc` rather than in the
arena, so `Arena.reset()` cannot invalidate it. Index 0 is the program path.
The checker enforces three rules:

- it needs an entry `main` (`reject_argv_no_main`);
- it is read-only (`reject_argv_assign`, `reject_argv_push`), although a store
  through an alias is not caught;
- reading it is a memory read, so a reader is at most `readonly`.

### String to number

`parseFloat`, `Number(s)` and `parseInt` are one runtime symbol,
`nish_parse_number(s, mode)`, because every extra function costs an unwind
entry against the budget. Its effect is `write`, because `strtod` and `strtoll`
set `errno`. The string parameter stays `readonly nocapture`. `Number` on a
number or a `boolean` is a plain conversion with no callee.

- Whitespace is ASCII only (`strspn`), not JavaScript's Unicode set.
- **`parseFloat`** reads the longest decimal literal or `Infinity`, using
  `strtod` once spellings JavaScript rejects (`inf`, `nan`) are ruled out.
  `strtod` still reads `0x1A` as `26` where JavaScript gives `0`. Guarding
  that would have cost about 25 bytes, so it is a documented deviation.
- **`Number`** requires the literal to be the whole string, apart from
  surrounding whitespace. A blank string is `0`. Hex agrees with JavaScript,
  but `0b` / `0o` give `NaN`.
- **`parseInt`** is `strtoll(s, 0, 10)`, saturated into `i32` by
  `llvm.fptosi.sat`. No digits gives `0`, since an `i32` has no `NaN`, and the
  automatic hex prefix is not reproduced.

`runtime/shim.mjs` implements the runtime's grammar rather than JavaScript's,
so the differential harness agrees with the native build (`parse_numbers`,
`parse_strings`; `parse_argv_sum` agreed too until #426, and is now a known
failure because its sum overflows `i32`, which panics natively).

## The `i64` type

`i64` is a first-class integer (`alloca i64, align 8`, `noundef`), never the
lowering of `number`. Its arithmetic follows the same overflow rule as `i32`:
a checked panic unless the compiler proves the result fits (#426). Wrapping is
available through `wrapping*` from `nish:unsafe`, or under the deprecated
`--wrapping` flag. There is no implicit widening, so write `x + toI64(n)`.
`console.log` and template holes accept it through `nish_str_from_i64`.

**Numeric literals are typed by context.** A literal takes the type its
immediate context demands:

- an annotated initializer;
- a `return`;
- a user-call argument;
- the other operand of a binary operator, or of `Math.min` / `max`;
- `f64` for the f64-only `Math` functions and `toF64`;
- `i32` for `process.exit`.

Anywhere else it takes the mode's default type. In an `i64` context the
literal must satisfy |n| ≤ 2⁵³, because a larger one has already been rounded
to a double by the parser.

## JavaScript number formatting

`nish_str_from_f64` prints exactly what `Number.prototype.toString` prints:

- `NaN`, `0` for both zeros, `±Infinity`;
- otherwise the shortest round-trip digits, laid out by ECMA-262's
  `Number::toString` (plain digits up to 10²¹, `0.000ddd` down to 10⁻⁶,
  otherwise `d.ddde±X`).

WP7 found the digits by trying `snprintf("%.*e")` and `strtod` at each
precision from 1 to 17. A port of Ryu replaced that, and a port of Zmij's
scalar shortest-digits path (`runtime/LICENSE-zmij`, `THIRD_PARTY_NOTICES.md`)
replaced Ryu, 1.87x faster ([wp15-performance.md](wp15-performance.md) §7a has
the figures). The search was slow, and it was also *wrong* for values like
`7.120236347223045e-307`, where the correctly rounded k-digit string is not
the shortest one that round-trips. Zmij's power-of-ten table, generated by
`scripts/gen-pow10-table.py`, is 9,872 bytes of `.rodata`, which only a binary
that formats a double links. `nish_f64_format` writes the digits and the
exponent two at a time into a 32-byte buffer (`NISH_F64_MAX`), of which 25
bytes are the most any double needs. `tests/runtime-test.c` checks the
formatter against `node -p "String(x)"` row by row, and `tests/run.js`
(`f64_format_oracle`) against Node's `String(x)` over every edge class and
two million seeded random doubles.

## Runtime additions and budget

**The metric** is the sum of every `.text*` section of `clang -Oz -c <file>`,
as `size -A` reports it, with clang 18.1.3 on linux-x64. It covers every
`.text*` section and not just `.text`, because cold code goes into
`.text.unlikely.` and a linked binary pays for that too. Source bytes and the
`text` column of plain `size` are not limits: they count comments, `.eh_frame`
and the Zmij table. **The gate is `tests/run.js`** (`node tests/run.js
budget`). Each failure names its file, the measurement, the budget and the
constant to raise. The constants live in `tests/runtime-budgets.js`, which
`scripts/size-report.sh` reads too, so the report CI attaches prints one row
per line of the table below with the same ceiling, and the gate fails if it
does not. The gate is a counted skip off linux-x64 or without `size`,
because a byte-exact ceiling is a fact about one target and one compiler.

**The rule.** Each ceiling is set at the next 256-byte boundary above a fresh
measurement. A raise lands in the commit that needs it, with its measurement
recorded here. A new surface gets its own translation unit and its own ceiling
rather than borrowing room from an existing one. `-ffunction-sections
-Wl,--gc-sections` drops every function a program does not call, so each
file's cost is paid only by programs that use it: `examples/hello.ts` at the
`size` profile was 4,680 bytes, byte-identical, before and after each split.

| File | Subject | Budget (constant) | Measured 2026-10-05 |
| --- | --- | ---: | ---: |
| `runtime/runtime.c` | the core: arena, arrays, `argv`, `Math.random`, panics, the host's panic hook and `expect`'s cause chain, `nish_init`, `nish_wipe` | 3,007 (`RUNTIME_TEXT_BUDGET`) | 3,007 (2027-01-01) |
| `runtime.c -DNISH_THREADS=1` | the same with a `_Thread_local` arena and seed (`--threads`), and the claim that lets only the first panic print | 3,212 (`RUNTIME_THREADS_TEXT_BUDGET`) | 3,212 (2027-01-01) |
| `runtime.c -DNISH_ARENA_RANGE=1` | the compact-class runtime ([wp48](wp48-ref32-classes.md) stage 1): chunks of 2 MiB or less carved from a 15 GiB range reserved before main, in power-of-two classes with a free list each, the exhaustion panic and the 8-byte realigns; `scripts/build.sh --arena-range` links it only for a program with a compact class | 3,608 (`RUNTIME_RANGE_TEXT_BUDGET`) | 3,608 (2027-01-01) |
| `runtime.c -DNISH_ARENA_RANGE=1 -DNISH_THREADS=1` | the same, with a thread-local arena | 3,829 (`RUNTIME_RANGE_THREADS_TEXT_BUDGET`) | 3,829 (2027-01-01) |
| `runtime-region.c -DNISH_ARENA_RANGE=1` | a region's chunks under the compact-class runtime, with the 8-byte realign of the caller's offset before adopt carves its chunk (RT-55); under the default region ceiling | 1,792 (`RUNTIME_REGION_TEXT_BUDGET`) | 1,732 (2026-12-22) |
| `runtime-region.c -DNISH_ARENA_RANGE=1 -DNISH_THREADS=1` | the same, threaded; under the default threaded region ceiling | 2,048 (`RUNTIME_REGION_THREADS_TEXT_BUDGET`) | 1,998 (2026-12-22) |
| `runtime/runtime-text.c` | strings and number formatting (`nish_str_*`, `nish_f64_format`, Zmij), freestanding for wasm32 ([wp50](wp50-wasm-host.md) stage 4), and off wasm the `nish:string` builder ([wp56](wp56-flat-memory-generators.md) S2) | 2,304 (`RUNTIME_TEXT_UNIT_BUDGET`) | 2,276 (2026-12-22) |
| `runtime-text.c -DNISH_THREADS=1` | the same with a `_Thread_local` builder stack | 2,304 (`RUNTIME_TEXT_UNIT_THREADS_BUDGET`) | 2,285 (2026-12-22) |
| `runtime/runtime-os.c` | syscall wrappers: files (and `renameSync`, `unlinkSync`, `writeFileSync`'s byte and mode forms, `writeBytes`, `createFileSync`, and `fileOpen`, `fileReadAt`, `fileSize`, `fileClose`), directories (and `mkdirSyncMode`), subprocesses (`spawnSync`, `spawnPiped`, `spawnPipedWithin`, and `spawn`, `kill`, `waitPid`), scheduling (`setNice`, `setIdlePriority`, `setCpuAffinity`), `getenv`, the two clocks, `realpath`, platform, the CPU count and physical memory | 6,144 (`RUNTIME_OS_TEXT_BUDGET`) | 6,112 (2026-12-20) |
| `runtime/runtime-parallel.c` | the sequential fallback (and WASI) | 768 (`RUNTIME_PARALLEL_TEXT_BUDGET`) | 591 (2026-12-22) |
| `runtime-parallel.c -DNISH_THREADS=1` | the partitioner, a scope's tasks, a lock's contended path, channels and the worker pool | 3,148 (`RUNTIME_PARALLEL_THREADS_TEXT_BUDGET`) | 3,118 (2026-12-22) |
| `runtime/runtime-host.c` | wall clock, entropy (`crypto.getRandomValues`, which answers 0 or an errno for its `Result`), mtime (`statMtimeSync`, and `fileMtime` of an open file), `fileOpenNoLinks`, signals, RT-9 ownership | 1,280 (`RUNTIME_HOST_TEXT_BUDGET`) | 1,142 (2027-01-01) |
| `runtime/runtime-net.c` | `nish:net` sockets, `SO_REUSEPORT` listeners and their CPU steering, UDP, the readiness loop, Unix-domain sockets and descriptor passing | 17,920 (`NET_TEXT_BUDGET`) | 17,536 (2026-12-23) |
| `runtime/runtime-uring.c` | the io_uring ring set under `nish:net` ([wp63](wp63-iouring-net.md) S1): the probe, rings with registered files and provided buffers, the bounded accept, multishot recv, the completion drain with its DEFER_TASKRUN re-entry and overflow catch-up, the send queue, the close, `nish_uring_sleep_ms`, the bound on every sleep (NURING-8), the accept back-off after a memory-short accept (NURING-28), and the restricted rings `--sandbox` premakes for a program granted `net` without `process.spawn` (S3), and the rings a listener reserves at startup (NURING-62), and the keep and give of a received buffer `runtime-net.c` reads in place (NURING-63), and the retry after the bound of a TASKRUN an enter found stale (NURING-65), and the poll that services the rings without reading their eventfds and the read before a sleep on `nish_uring_fd` (NURING-54), and the per-ring arena pages that hold a small write's send record (NURING-70), and the 128-byte slot records whose user area holds `runtime-net.c`'s connection state (NURING-71) | 14,848 (`RUNTIME_URING_TEXT_BUDGET`) | 14,694 (2026-12-21) |
| `runtime/runtime-simd.c` | byte searches a vector at a time: `nish_str_index_of_any`'s and `nish_regex_scan`'s scalar, base and AVX2 paths and their resolvers ([wp38](wp38-simd.md) S1) | 2,560 (`RUNTIME_SIMD_TEXT_BUDGET`) | 2,337 (2026-10-23) |
| `runtime/runtime-aes.c` | AES-GCM on AES-NI and PCLMULQDQ: the key schedule with H's powers, one block, GCTR, GHASH and `nish_aes_hw` ([wp38](wp38-simd.md) S5) | 2,816 (`RUNTIME_AES_TEXT_BUDGET`) | 2,704 (2027-01-02) |
| `runtime/runtime-sha256.c` | The SHA-256 block on SHA-NI, on AVX2 and BMI2 where x86-64 has no SHA-NI, or on the ARMv8 SHA-256 instructions: `nish_sha256_compress` and `nish_sha256_hw` | 4864 (`RUNTIME_SHA256_TEXT_BUDGET`) | 4666 (2027-01-01; 495 before the AVX2 block) |
| `runtime/runtime-chacha20.c` | ChaCha20's keystream, eight blocks at once on AVX2 or four on NEON: `nish_chacha20_xor` and `nish_chacha20_hw`; and `nish_dit_enter` and `nish_dit_leave`, the PSTATE.DIT pair around `std/crypto` | 4,096 (`RUNTIME_CHACHA20_TEXT_BUDGET`) | 4,063 (2027-01-02) |
| `runtime/runtime-bytes.c` | the byte-class runs of `nish/bytes`: JSON's blanks, the digits and a JSON string's plain bytes, their scalar, SSE2 and AVX2 paths, the UTF-8 step and their resolver ([wp38](wp38-simd.md) S6a) | 5,504 (`RUNTIME_BYTES_TEXT_BUDGET`) | 5,442 (2026-12-15) |
| `runtime/runtime-checksum.c` | CRC-32 on PCLMULQDQ folding (x86-64) or the CRC32 instructions (AArch64), the nibble-table tail and `nish_crc32_hw` ([wp38](wp38-simd.md) CRC); Adler-32 on SSSE3 or NEON and `nish_adler32_hw` (wp38 S8) | 1,280 (`RUNTIME_CHECKSUM_TEXT_BUDGET`) | 1,153 (2026-11-11) |
| `runtime/runtime-cross.c` | the copies at a join: a task's or a chunk's `string` or scalar array out of its arena and into the taker's, every string a `Channel<string>` sends, a map element kept as its chunk rewinds, and the copies a `Mutex` owns | 1,536 (`RUNTIME_CROSS_TEXT_BUDGET`) | 1,427 (2026-10-17) |
| `runtime-cross.c -DNISH_THREADS=1` | the same, with the lock over the set of a `Mutex`'s copies | 1,536 (`RUNTIME_CROSS_THREADS_TEXT_BUDGET`) | 1,508 (2026-10-17) |
| `runtime-cross.c -DNISH_ARENA_RANGE=1` | the copies, with the 8-byte realign of the compact-class runtime; one row each with and without `-DNISH_THREADS=1`, under the default rows' ceilings | 1,664 (`RUNTIME_CROSS_TEXT_BUDGET`, `RUNTIME_CROSS_THREADS_TEXT_BUDGET`) | 1,571 and 1,648 (2026-11-17) |
| `runtime-wasm.c`, wasm32, `-DNISH_WASM_HOST -DNISH_WASM_THREADS` | the threaded wasm-host runtime a `--threads` page links ([wp89](wp89-gfx.md) §21): the locked size-class heap, runtime.c's chunk list, a worker's recorded panic and its replay on the main thread, `nish_thread_block`; the `CODE` section, by `llvm-size` | 3,464 (`WASM_THREADS_CODE_BUDGETS`) | 3,464 (2026-12-05; 1,802 without threads) |
| `runtime-parallel.c`, wasm32, the same flags | the spinlocked queue, a worker's `wait32` sleep, `nish_worker_run` with its stack canary, `nish_worker_pieces` (in this build only), the partitioner and a scope's tasks on the page's Web Workers; no lock wait and no channel ([wp89](wp89-gfx.md) §21, "Left out") | 1,828 (`WASM_THREADS_CODE_BUDGETS`) | 1,828 (2026-12-19) |
| `runtime-cross.c`, wasm32, the same flags | the threaded copies at a join, for wasm32 | 1,936 (`WASM_THREADS_CODE_BUDGETS`) | 1,936 (2026-12-05) |
| `runtime/page-libc.c`, wasm32 | what a page that links C sources stands on ([security/package-link.md](security/package-link.md) PL-14), in no other build: `_initialize`, the heap below the arena, the WASI calls a page answers itself, one-thread pthreads and semaphores; the `CODE` section at `-Oz`, before `--gc-sections` drops what a page does not call | 3,386 (`PAGE_LIBC_CODE_BUDGET`) | 3,386 (2026-12-29); 39 of them are `close` |
| `runtime/runtime-term.c` | `nish:term`: stdin's non-blocking read and wait, `isatty`, the window size, raw mode and its restore, and the restore bytes | 2,048 (`RUNTIME_TERM_TEXT_BUDGET`) | 1,825 (2026-10-24) |
| `runtime/runtime-sandbox.c` | `--sandbox`: the capability drop, the Landlock ruleset and the seccomp filter `nish_sandbox` applies from `.preinit_array`, and `nish_sandbox_check`, with the `fs.read=<dir>` / `fs.write=<dir>` scope rules ([wp37](wp37-os-sandbox.md) stages 1 and 2, [security/sandbox.md](security/sandbox.md)), the spawn-target check that keeps a granted program's interpreter out of reach, and the one exec a spawn under an exec allowlist is held to (SBX-1), which a program granted `process.spawn=exec:<program>` is spared | 5,376 (`RUNTIME_SANDBOX_TEXT_BUDGET`) | 5,238 (2026-12-24) |
| `runtime/runtime-shm.c` | `nish/sync/shm` and `nish/sync/ring`: the region handle table, a named region's create, open, unlink and close, the 32- and 64-bit slot atomics with their bounds, alignment and ordering checks, the byte copies and the futex wait and wake ([wp47](wp47-shared-memory.md), [security/shm.md](security/shm.md)) | 2,816 (`RUNTIME_SHM_TEXT_BUDGET`) | 2,539, 2,576 threaded (2026-10-30) |
| `runtime/runtime-async.c` | the executor of [wp49](wp49-async-server.md): the task slabs, the epoll (kqueue) set, the timer heap, a spawned `string`'s copy, and part 7's cancellation: the cancel flag, a task's pending waits, the bounded waits' and `cancelAfter`'s timers, stage 6's recycling of a finished task's region, and stage 6's start in place (`nish_async_start` and `nish_async_settle`: a spawned task runs inline and is linked only at its first suspend) | 4,608 (`RUNTIME_ASYNC_TEXT_BUDGET`) | 4,580 (2026-12-29) |
| `runtime-async.c -DNISH_THREADS=1` | the same, threaded: each thread's own executor state, and `nish_async_end`, which releases it when a thread ends | 6,144 (`RUNTIME_ASYNC_THREADS_TEXT_BUDGET`) | 5,923 (2027-01-01) |
| `runtime/runtime-keychain.c` | macOS only: what the Keychain's system, admin and user trust settings say about each certificate, for `nish/crypto/pki-roots` ([security/crypto-pki.md](security/crypto-pki.md), PKI-R7). `scripts/build.sh` links it, with Apple's Security and CoreFoundation frameworks, only into a program that declares `nishpki_trust_read`; on every other target the unit is empty | 0 (`RUNTIME_KEYCHAIN_TEXT_BUDGET`) | 0 (2026-12-26) |

**How the ceilings moved.**

| Date | Change | Ceiling |
| --- | --- | --- |
| WP7 | one file, `.text` alone; 2,583 bytes after argv and parsing | 4,096 |
| 2026-09-12 | `.text*` sum; the tree had drifted to 4,154 unmeasured, plus `readdir`, `spawnSyncTo`, `monotonicNanos` = 4,670 | 4,864 |
| 2026-09-12 | split by subject: core 3,480, os 1,190 (sum unchanged) | 3,584 + 1,280 |
| 2026-09-12 | the threads build measured separately (3,605, above the core's ceiling) | 3,840 |
| 2026-09-18 | `runtime-parallel.c` (49 / 482) | 256 / 512 |
| 2026-09-20 | `nish_realpath` (157 bytes) | os 1,536 |
| 2026-09-27 | wp29 P2's scope tasks (286 / 901) | 320 / 1,024 |
| 2026-09-29 | `runtime-host.c` (571); `runtime-net.c` (853) | 768; 1,024 |
| 2026-09-30 | UDP (1,782), then the readiness loop (2,071) | net 2,048, then 2,304 |
| 2026-10-11 | wp29 P3's channels (597 / 1,403; 304 / 954 with the lock alone) | 768 / 1,536 |
| 2026-10-02 | security audit (length limits, `nish_cpath`, `O_NOFOLLOW`, RT-9, one cold `nish_oom`) | none moved |
| 2026-10-03 | `nish_wipe` (#385): 3,583 → 3,604 | core 3,605 |
| after 0.16.0 | `nish_panic_overflow` (#426): 3,606 | core 3,606 |
| 2026-10-09 | `runtime-simd.c` (675), wp38 S1 | simd 768 |
| 2026-10-11 | `runtime-aes.c` (2,532), wp38 S5 | aes 2,560 |
| 2026-10-11 | the worker pool (#586): `nish_pool_disable` in the fallback (610), the pool, the core count and `NISH_NUM_THREADS` in the threads build (2,660) | parallel threads 2,816 |
| 2026-10-12 | `nish_panic` (#611): one call for `panic`'s message and exit, 3,606 → 3,622; its claim, threads build only | core 3,622 |
| 2026-10-16 | `nish_write` retries `EINTR` (#611), so a panic's message is not cut short by a handler without `SA_RESTART`: core 3,622 → 3,656, threads 3,840 → 3,860 | core 3,656, threads 3,860 |
| 2026-10-16 | the newline too, and `nish_die` through the same loop rather than `fputs` (#611): core 3,656 → 3,684, threads 3,860 → 3,885 | core 3,684, threads 3,885 |
| 2026-10-16 | `runtime-cross.c` (1,170 / 1,235), threads-complete's copy-at-join; folded into `runtime-parallel.c` it measured 1,786 / 3,889 | cross 1,280 / 1,280 |
| 2026-10-17 | threads-complete's adoption (#686): 1,196 / 1,277 → 1,427 / 1,508. The join's copy-back below 64 KB, so a small map in a loop stops growing the caller's chunk list, is 205 of the 231 bytes (`nish_cross_adopt` 51 → 256); `nish_cross_end` recording a block's use and `nish_cross_keep`'s doubling sizes are the rest. Nothing shrank first: the file already sat at 1,277 of 1,280 threaded, and its next largest function, the guard's kept set (`nish_kept_put`, 225), is the `Mutex` stage's, unchanged here. `runtime-parallel.c`'s thresholds and idle trim (30 and 110 bytes; 2,805 threaded) fit its ceiling | cross 1,536 / 1,536 |
| 2026-10-17 | the idle trim reaches the workers' arenas (#686): `runtime-parallel.c` threaded 2,805 → 2,900. `malloc_trim(0)` cuts back only the main arena's top, so a parked worker lowers the trim threshold, frees a 16 MB block through its own arena and then trims, and the next region restores it (`nish_pool_drain` 381 → 441, `nish_jobs_run` 572 → 607). Four maps of 1.2 million strings on four threads idled at 82 MB before and 2.3 MB after (`tests/link/par_map_idle`). Dropping the 64 MB threshold instead took those maps from 440–466 ms to 586–700 ms | parallel threads 2,944 |
| 2026-10-20 | `tcpListenFlags` (`SO_REUSEPORT`): `runtime-net.c` 2,303 → 2,335 | net 2,560 |
| 2026-10-20 | a divided region's pieces claimed dynamically (threads-followups): `runtime-parallel.c` threaded 2,900 → 3,097. Up to eight pieces a thread off an atomic counter, the arena rewound between them (`nish_par_run` 21 → 102, `nish_par_piece` 49 and `nish_par_run_lead` 21 new, `nish_parallel_range` 245 → 280); bench/par-heavy.ts at four threads 846 → 792 ms | parallel threads 3,328 |
| 2026-10-20 | a map element's rewind keeps the chunk its body grew (threads-followups): `runtime-cross.c` 1,444 / 1,513 → 1,552 / 1,631, all of it `nish_cross_keep` (262 → 370) with `nish_rewind` inlined. A mark at the end of a full chunk had every element's body `malloc` a 64 KB chunk and the release `free` it; the newest 64 KB chunk is now kept, emptied, in front of the mark's. 1M short strings at one thread 72.8 → 54.9 ms, inside the loop's band; the file's other functions are the join's and the guard's, unchanged | cross 1,664 / 1,664 |
| 2026-10-20 | WP34 N12's `spawn`, `kill`, `waitPid`, `availableParallelism` and `totalMemory`: `runtime-os.c` 1,530 → 2,383. The four process and memory builtins are 276 bytes (`nish_spawn_start` split from `spawnSync` +31, `nish_spawn_child` 9, `nish_kill` 53, `nish_wait_pid` 134, `nish_total_memory` 49); the other 577 is the CPU count's reading (sysconf, affinity, cgroup, `NISH_NUM_THREADS`), moved from `runtime-parallel.c` so that `availableParallelism` works without `--threads`. `runtime-parallel.c` threaded 3,097 → 2,522; the two files together grew by 278 | os 2,560, parallel threads 2,560 |
| 2026-10-23 | `nish_fatal_exit`: the panics' `_exit(1)` behind one noreturn call that runs `nish_fatal_hook` first, so raw mode is restored after a failed check: core 3,684 → 3,698, threads 3,885 → 3,899. Calling the hook from `nish_panic_claim` instead measured 3,752 / 3,900, because every call site kept more registers live across it. It stays in the core rather than a unit of its own because `runtime.c` links alone and its panics call it; defined in `runtime-term.c` the core measured 3,675, but a lone `runtime.c` no longer linked | core 3,698, threads 3,899 |
| 2026-10-23 | `runtime-term.c` (1,319), `nish:term` | term 1,536 |
| 2026-10-23 | `waitStdin` after a caught Ctrl-Z asks again for what is left of a deadline on the monotonic clock, rather than for what `select` left in its timeout, which no system promises after an error: `runtime-term.c` 1,319 → 1,419, all of it `nish_stdin_ready` (161 → 261). The clock is read only for a positive timeout, once before the first `select` and again only after a stop, so `readStdin`'s zero-timeout question and a wait for ever never ask it. A program that waits also links `runtime-os.c`'s `nish_monotonic_nanos` (36 bytes), which this file's ceiling does not count | term 1,536 |
| 2026-10-23 | `runtime-bytes.c` (1,303), wp38 S6a; folded into `runtime-simd.c` the two measured 1,960 | bytes 1,536 |
| 2026-10-23 | `nish/regex`'s match-start scan, `nish_regex_scan`: `runtime-simd.c` 675 → 2,337. The scan is the 1,631: the AVX2 path 1,323 (one copy each for a window of 1, 2 and 3 positions, so the tables stay in registers; a width of 4 shares the third), the scalar path 202, its resolver 97 and the entry point 9. `indexOfAny`'s resolver now calls `nish_simd_choose` (158) rather than inlining it (203 → 76), so the two share one CPU question. Out of line, the candidate check would save 76 bytes (2,261) but took `/example/` over the bench prose from 0.195 to 0.215 ms, against 0.199 for Rust's `regex` crate, so it stays inlined | simd 2,560 |
| 2026-10-24 | `setTerminalRestore`, bytes written to stdout on the way out: `runtime-term.c` 1,419 → 1,825. `nish_set_terminal_restore` 238 and `nish_term_finish` 94 (the `write` loop, inlined), the handlers' setup split out of `setRawMode` as `nish_term_arm` (+16 net), the restore keeping the panic hook while bytes wait (+10), and every signal blocked while the bytes go out (+48). Raised in place, not split off, because the bytes go out from this file's static handlers under its lock | term 2,048 |
| 2026-10-24 | the writer's plain bytes, `nish_bytes_skip_json_plain` (wp38 S6a follow-up): `runtime-bytes.c` 1,303 → 1,525. Its own scalar path 49 and SSE2 path 110, its entry point 21 and the resolver's second pointer 45 (204 → 249), less 3 from the UTF-8 resume (29 → 26, layout). No AVX2 path: putting the class in the shared paths changed the three classes' loops and slowed `bench/json-tokenizer`, so those stay instruction for instruction as they were | bytes 1,536 |
| 2026-10-24 | `runtime-sandbox.c` (2,264), wp37 stage 1; its own unit so a program built without `--sandbox` links none of it | sandbox 2,304 |
| 2026-10-24 | `nish_cpu_prime`, which `--sandbox` calls to read the CPU count before Landlock closes `/sys`, and the ceiling `nish_cpu_count` clamps to: `runtime-parallel.c` threaded 2,522 → 2,558, 2 bytes under its ceiling | parallel threads 2,560 |
| 2026-10-29 | `renameSync`, `unlinkSync`, `writeFileBytesSync` and `writeBytes`: `runtime-os.c` 2,380 → 2,745. `nish_rename` 85, `nish_unlink` 53, `nish_write_file_bytes` 139, `nish_write_bytes` 34, and `nish_put_all` 106, the write loop both share with `writeFileSync`, which took `nish_put_file` 142 → 93. `writeBytes` is here, not beside `write` in the closed `runtime.c`, whose loop answers nothing; sharing it grew that file 21 bytes past its ceiling | os 2,816 |
| 2026-10-29 | the same four builtins met `setNice` and `setIdlePriority` from `main`: `runtime-os.c` 2,745 → 2,822, `nish_set_nice` 31 and `nish_set_idle_priority` 46, which each side's budget held alone and 2,816 did not hold together | os 3,072 |
| 2026-10-29 | `wallClockNanos`: `runtime-os.c` 2,822 → 2,828 (2,380 → 2,386 alone), the two clocks sharing `nish_clock_nanos` | os 3,072 |
| 2026-10-29 | `writeFileSyncMode`, `createFileExclusiveSync` and `mkdirSyncMode` (#992): `runtime-os.c` 2,828 → 3,174, `nish_put_file_mode` 253, its two callers 12 each, `nish_mkdir_mode` 72 | os 3,328 |
| 2026-10-29 | `spawnPiped`: `runtime-os.c` 3,174 → 4,450. `nish_spawn_piped` 1,082 (the poll loop that writes stdin while it drains both outputs, the 16 MiB cap and its kill, SIGPIPE blocked on the calling thread), `nish_pipe` 109 (`pipe2` with `O_CLOEXEC`, both ends moved off 0–2), and `nish_spawn_start` 284 → 365 for the three `dup2` actions and the check that each was recorded; the rest is the shared helpers' growth | os 4,608 |
| 2026-10-30 | `runtime-shm.c` (2,539; 2,576 with `-DNISH_THREADS=1`, where the handle table is thread-local), wp47; its own unit so a program that imports neither `nish/sync/shm` nor `nish/sync/ring` links none of it | shm 2,816 |
| 2026-10-30 | `runtime-checksum.c` (718), wp38 CRC: the PCLMULQDQ folding kernel 514, its byte tail 58, the resolver 121 and the entry point 25 | checksum 768 |
| 2026-10-30 | the `fs.read=<dir>` / `fs.write=<dir>` scopes, wp37 stage 2: `runtime-sandbox.c` 2,264 → 2,545. One Landlock rule per scope directory (`nish_sb_rule`, `nish_sb_scope`), the strict refusal and the best-effort line for a directory gone since the build, and the root rule granting only what is granted whole. Raised to the next 256-byte boundary above the measurement: the rules are built inside the ruleset this file already makes | sandbox 2,560 |
| 2026-10-31 | `scopeWithStack`, a stack size for a scope's tasks (#1098): `runtime-parallel.c` threaded 2,558 → 2,881. Each task of a scope with a stack runs on a thread of its own made with it, rounded to the page with a guard page below (`nish_jobs_run_sized` 256), and `nish_stack_fail` 51 ends the program when one cannot be started. Both are out of line and cold, so `nish_scope_join` grows 117 → 133 (the load of the stack and a predicted branch; inlined, the sized path made it 328). Reusing the unpooled path's `nish_job_thread` rather than a queue shared by a CPU-count of sized threads saved 285 | parallel threads 2,896 |
| 2026-12-05 | a sized scope's thread start answered through `s.join()` (#2592): `runtime-parallel.c` threaded 2,881 → 3,132, wasm32 with threads 1,791 → 1,805. `nish_stack_fail` (51) goes; each sized thread waits at a gate (`nish_sized_thread` 80) until every one is created, so a failed start runs no task, and `nish_jobs_run_sized` 256 → 431 (cold) allocates the starts, opens or calls off the gate and returns the errno. `nish_scope_try_join` 175 against `nish_scope_join`'s 133, which becomes a 5-byte call to it | parallel threads 3,148, wasm parallel 1,805 |
| 2026-11-02 | `tcpListenFlags` flag 4, a prefork listener's steering by incoming CPU (#1141): `runtime-net.c` 4,581 → 4,619 and `runtime-os.c` 4,726 → 4,858 with `setCpuAffinity`. The classic BPF program is static data attached inside `nish_net_bound`, which closes the socket on any failure already; as a function of its own the file measured 4,684. `nish_set_cpu_affinity` reads and writes the mask as words, so no 128-byte `CPU_ZERO` is inlined, and fits the os ceiling | net 4,864 |
| 2026-11-06 | a two-buffer `netWrite` (#1214): `runtime-net.c` 4,619 → 4,731, recorded here as #1214 added no row | net 4,864 |
| 2026-11-08 | strings and number formatting out of `runtime.c` into `runtime-text.c`, which compiles freestanding so a wasm module links it (wp50 stage 4): core 3,495 → 1,723, threads 3,710 → 1,938, text 1,787. The halves sum to 3,510, 15 more than the one file: calls inlined within one file are calls across two | core 1,723, threads 1,938, text 1,787 |
| 2026-11-09 | ASYNC-15, an `awaitAll` lane's adopt carves the caller's chunk tail (WP49 stage 5): core 1,723 → 1,819, threads 1,938 → 2,025, `runtime-region.c` 766 → 850, threads 994 → 1,099. The carve is `nish_region_adopt`'s; the core pays for a cap read through a mask in each chunk walker, the frees passing a carved chunk by, `nish_reset_arena` keeping the first chunk not carved and `nish_arena_keep`'s guard | core 1,819, threads 2,025, region 1,024, region threads 1,280 |
| 2026-11-09 | cancellation (WP49 stage 5, part 7): `runtime-async.c` 2,627 → 3,797 for a task's cancel flag and its list of pending waits, the bounded waits' and `cancelAfter`'s timers, and ASYNC-18's unlink of a task that finishes queued | async 3,840 |
| 2026-11-11 | `spawnPipedWithin`, a captured run with a deadline (#1387): `runtime-os.c` 4,858 → 5,225. The capture loop moved into `nish_spawn_piped_within` (1,444 under `-ffunction-sections`, 1,089 as `nish_spawn_piped`) with the monotonic deadline, the bounded `poll` waits, and the `WNOHANG` reap that keeps the final wait inside the deadline (docs/security/runtime.md RT-49); `nish_spawn_piped` is a 9-byte call with no deadline | os 5,376 |
| 2026-11-11 | WP44's streaming reads, `fileOpen`, `fileReadAt`, `fileSize`, `fileClose` (docs/wp44-streaming-files.md): `runtime-os.c` 5,225 → 5,705. Under `-ffunction-sections`, `nish_file_open` 169 (the empty-or-NUL path refusal and the `fstat` regular-file test), `nish_file_read_at` 115 (the `pos` refusal and the `EINTR` retry), `nish_file_size` 50, `nish_file_close` 27, each refusing a negative descriptor before the call, and `nish_fs_err` 96, the errno table that gives Darwin and WASI Linux's numbers (docs/security/runtime.md RT-50) | os 5,888 |
| 2026-11-11 | the Adler-32 kernels, wp38 S8: `runtime-checksum.c` 718 → 1,153. The SSSE3 kernel with its tail inlined 297, `nish_adler32_hw` and its resolver 113, the entry point 22; the other 3 bytes are CRC-32's folding kernel, 514 → 517 in this build. The AArch64 build is 752, not gated (the shards run on x86-64). Raised in place rather than split out: the same seam reads the same `nish_array` window, and section GC keeps only the half a program reaches | checksum 1,280 |
| 2026-11-12 | SBX-1 (wp37, [security/sandbox.md](security/sandbox.md)): `runtime-sandbox.c` 2,558 → 3,143 on 2026-11-11 for the identities of the marked interpreters and the spawn-target check (ceiling 3,328), then 3,143 → 4,067 for the one exec a spawn is held to: `nish_sb_spawn_once`, its supervisor and spawner threads, the seccomp filter with a user-notification listener, the loop that answers it, and `nish_sb_lift` with the source check that keep its descriptors off the numbers the child's file actions name. `runtime-os.c` 5,705 → 5,791 on 2026-11-11 for the first part's `nish_spawn_sandboxed` hook (86 bytes this table did not record then), and 5,791 → 5,761 here, its spawn handed over whole. Then 4,067 → 4,199 for the spawn whose exec cannot be answered "continue": the supervisor fails the child's exec, or kills and reaps the child, and the spawn answers its refusal. Then 4,199 → 4,409: both threads of a spawn run with every signal blocked, the child is given the calling thread's mask through spawn attributes, and a thread that cannot be started prints the refusal line. Only a `--sandbox` build with an exec allowlist reaches any of it | sandbox 4,608 |
| 2026-11-12 | `udpBind` flag 4, QUIC steering by connection ID across a prefork group (WP39 G6, docs/h3-multicore.md): `runtime-net.c` 4,731 → 4,879. A seven-instruction classic BPF program (a DCID byte 0 from offset 1 or 6 by the header form, modulo the group count) copied from static data with the count patched in, attached in `nish_net_bound` beside flag 4 of `tcpListenFlags`, and the flag word's checks in `nish_udp_bind`; built on the stack the program measured 4,893 | net 5,120 |
| 2026-11-13 | `process.spawn=exec:<program>` ([wp40](wp40-dependency-capabilities.md) §2a, [security/sandbox.md](security/sandbox.md)): `runtime-sandbox.c` 4,409 → 4,507. Each marked identity records whether it is a kept interpreter or a program granted `exec:`, and a spawn of the latter is started by the supervisor without the one-exec filter, through `nish_sb_start`, the `posix_spawn` call the spawner now shares. Under the ceiling, which stands | sandbox 4,608 |
| 2026-11-13 | AEAD-4 ([crypto-aead.md](security/crypto-aead.md)): `runtime-aes.c` 2,532 → 2,709. `nish_aes_clear`, which zeroes the vector registers and the caller-saved general ones as each kernel leaves, is one out-of-line function of 95 bytes the four kernels tail-call (4 or 5 bytes each); GHASH 1,082 → 1,155 is that jump and its middle operands packed two to a register, which ended a spill at `x86-64-v3`. Inlined into each kernel, the clear measured 2,977 | aes 2,816 |
| 2026-11-14 | a JSON string's text checked as UTF-8 sixteen bytes at a time (#1584): `runtime-bytes.c` 1,525 → 1,891. The SSE2 path 265 → 735 (the block check `nish_run_bad_sse2`, the cut-sequence back-off `nish_run_cut` and the resume, all inlined), the AVX2 path 368 → 290 (past a high byte it hands the run to the SSE2 path, and a 62-byte out-of-line hand-off takes it back once a block is ASCII again, by tail calls both ways). The text kernel on twitter.json goes from 116 to 67 Ir a run, the document's tokenize from 12.33M to 11.33M Ir (−8.1%); citm −1.1%, the held-out 4%-non-ASCII API payload −1.9%, a 242-byte body −0.8%, canada unchanged. Without the hand-back, a long ASCII string with one early accent ran 19% slower than before; with it, 1.9%. Shared 16- and 32-byte code measured 2,729 bytes and slowed citm 3.8%, so the ASCII loops stay as they were | bytes 2,048 |
| 2026-11-16 | WP63 S2, `nish:net` connections on io_uring slots ([wp63](wp63-iouring-net.md), [security/net-uring.md](security/net-uring.md)): `runtime-net.c` 4,879 → 10,869 and `runtime-uring.c` 6,299 → 6,852. In net, the slot handle's encoding and decoding, the listener's ring set with its open and its fallback to epoll on the errors that mean no ring (NURING-20), the completion dispatch that turns ring events into reads, sends and closes on a slot, the receive queue a held slot stops (NURING-9), the send area bounded by the unsent bytes (NURING-2), and the readiness loop's merge of ring completions with epoll events, which leaves room for epoll's events when ring slots fill the batch (NURING-18) and falls back to epoll whenever a set's open fails (NURING-20, NURING-22). It stays in the net unit, a raised ceiling rather than a new unit, because every socket call branches on the handle kind there: any `nish:net` program links the slot layer whichever file holds it, and the speed build's LTO crosses units, so a split would shrink no program and speed none. In uring, the calls net's dispatch asks: `nish_uring_hold`, `_queued` and `_full` | net 11,008; uring 6,912 |
| 2026-11-16 | WP63 S2, an accept that finds memory short ([security/net-uring.md](security/net-uring.md), NURING-28): `runtime-uring.c` 6,852 → 7,277. `-ENOMEM` and `-ENOBUFS` pause accepting with a back-off of 10 ms doubling to 640 ms, report the error once, and resume, rather than stopping the listener for good; the clock, the event and the sleep bound that wakes the caller when the back-off ends | uring 7,424 |
| 2026-11-16 | WP63 S3, restricted rings under `--sandbox` ([wp63](wp63-iouring-net.md), [security/net-uring.md](security/net-uring.md), [security/sandbox.md](security/sandbox.md)): `runtime-uring.c` 7,277 → 8,023 and `runtime-sandbox.c` 4,507 → 4,789. In uring, `nish_uring_premake`, which runs the kernel probe and then sets each ring up `IORING_SETUP_R_DISABLED`, registers its opcode and flag restrictions, its file table, buffer ring and eventfd, and enables it (NURING-33); the pool those rings wait in, which the first ring listener takes from and which answers a spent pool without counting (NURING-34); and `nish_uring_pooled`, which makes a pooled refusal final. In sandbox, the premake call before the filter loads, and the filter's table of the premade rings' descriptors, which lets `io_uring_enter` through only on their numbers and kills it on every other (NURING-35). Raised to the next 256-byte boundary above each measurement. Only a `--sandbox` build of a program that may listen with `NET_LISTEN_RING` makes a ring this way | uring 8,192; sandbox 4,864 |
| 2026-11-17 | an array grown where it is (`nish_array_grow_here`), by a bump when its block is the arena's last or a `realloc` of the exact chunk a block over 64 KB fills, and `NISH_REUSE_CAP`, a chunk reused from its start past 64 KB kept a word short so a mark at that start is never under a reallocated chunk (a smaller one, never reallocated, kept whole so a recycled task region fits it again): core 1,805 → 2,098, threads 2,010 → 2,300. The core's, as both cases read the arena and its chunk list. The walk relinks the head by assigning the whole arena: through a pointer to `nish_arena.chunks` it was 12 bytes smaller and took the arena's address, which cost Queens 0.35% instructions under LTO. Peak resident size on the large Goose benchmarks 392 → 179 MB (records), 358 → 162 (strlist), 804 → 411 (words) | core 2,098, threads 2,300 |
| 2026-11-17 | the compact-class runtime ([wp48](wp48-ref32-classes.md) stage 1) takes in `nish_array_grow_here` (#1697, the row above) and its range guard ([security/runtime.md](security/runtime.md), RT-58): a chunk the range owns is copied out of, never passed to `realloc`, which may only touch a malloc'd chunk. `-DNISH_ARENA_RANGE=1` 2,353 → 2,695, with `-DNISH_THREADS=1` 2,571 → 2,917: 289 and 290 for the growth, as the default rows, and 53 and 56 for the guard and its address check. The default rows stay main's, byte-identical objects | range 2,695, range threads 2,917 |
| 2026-11-19 | the cursor shape cache and the read transaction's kept statements (`docs/sqlite-cursor.md`, "Kept shapes"): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 7,564 → 8,213. Eight checked shapes a connection keeps with their schema cookie, the lookup and the store in `cursor_build`, `shapes_clear` under the connection's mutex, and `internal_run`, which prepares `beginRead`'s and `endRead`'s `BEGIN`, schema read and `COMMIT` once and resets them. One read transaction per call: a point lookup 72.0 → 6.2 µs, a feed read 84.5 → 16.1 µs. Only a program that calls SQLite links it | sqlite 8,448 |
| 2026-11-24 | a ring slot's sends coalesced from a per-ring buffer pool ([security/net-uring.md](security/net-uring.md), NURING-40 to NURING-43): `runtime-uring.c` 8,446 → 9,412. `nish_uring_send` 202 → 802: a write appends to the slot's last record while the kernel does not hold it, moving its unsent bytes to the front for room, replaces an overflowed pool buffer with one exact record, and takes its buffer from the ring's pool (`ur_record`, inlined); the deferred submit, `ur_mark` 49 and `ur_send_marked` 86, which writes each marked slot's SEND once a pass; `ur_release` 65, the free list capped at `UR_SENDPOOL_MAX`; `ur_make_ring` +78 and `ur_free_ring` +36 for the marked-slot list and the pool; `nish_uring_close` +35, which submits an unsubmitted head before it closes. Sends per head+body response 2.00 → 1.00. First measured 9,530; one record-fill path for the append and the fresh record, and an `ST_MARKED` state bit for a byte array, took it to 9,412. Raised to the next 256-byte boundary | uring 9,472 |
| 2026-11-24 | a repeated ring shutdown queues nothing ([security/net-uring.md](security/net-uring.md), NURING-43): `runtime-uring.c` 9,412 → 9,477. `nish_uring_shutdown` 123 → 188: a shutdown of a side the slot has already queued answers 0 without a record, which two `ST_SHUT` state bits record, so writes between repeated shutdowns cannot each hold a pool buffer. Raised to the next 256-byte boundary | uring 9,728 |
| 2026-11-24 | `pollWaitBatch` and the direct ring wait ([wp63](wp63-iouring-net.md), [security/net-uring.md](security/net-uring.md), NURING-45 to NURING-48): `runtime-net.c` 11,190 → 12,593 and `runtime-uring.c` 8,446 → 8,880 alone, 9,936 merged with the send pool above. In net, `nish_poll_wait_batch` and its batch loop, the check that sends a loop of ring slots and at most the signal descriptor to its ring, the batch's check for a ring source and the note of a closed signal descriptor. In uring, `nish_uring_wait_direct`, the `IORING_ENTER_EXT_ARG` enter and its probe, the `POLL_ADD` on the signal descriptor, and the write of the marked slots' sends before the enter (+20 on the merge). Recorded here as the merge added no row; raised to the next 256-byte boundary | net 12,800; uring 10,240 |
| 2026-11-24 | ring sends chained across pool buffers and a ring stats dump ([security/net-uring.md](security/net-uring.md), NURING-12, NURING-44, NURING-51): `runtime-uring.c` 9,936 → 9,772 and `runtime-net.c` 12,593 → 13,003. In uring, a write over one buffer's room fills pool buffers in turn, each its own SEND, rather than taking an exact record from `malloc`, and a shutdown takes a pool buffer: `nish_uring_send` 802 → 541 with the fill out of line as `ur_record` 84. In net, `NISH_URING_STATS` installs a `SIGUSR1` handler when the first ring listener opens, and the loop prints a `uring-stats` line per ring listener once it fires and a `close` line when one closes: `nr_stats_print` 106, `nr_stats_signal` 11, `nr_pump_all` +75, `nish_tcp_listen_flags` +194, `nish_net_close` +24. Each ceiling is the 256-byte boundary above its measurement, the uring one lowered | net 13,056; uring 9,984 |
| 2026-11-24 | the index cursor's kept seek key and `Cursor.countRange` (`docs/sqlite-cursor.md`): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 8,230 → 9,307 (8,213 at the row above; #2255's single handle lookup per cursor call added 17). An integer seek sets the `UnpackedRecord` made at open in place instead of building one, and `countRange` counts an index's entries per first-key value in one seek and one walk into a kept buffer, read back by `nishsqlite_cursor_count_at`. The feed's 20 like counts in one call: `feed-cursor-count` 10,567 ns at the median against `feed-cursor-walk`'s 13,311 (−2,744 ns, `docs/BENCHMARKS.md`, "Like counts in one call"). Only a program that calls SQLite links it | sqlite 9,472 |
| 2026-11-25 | a ring set's receive queues kept for reuse and a drained slot unlisted at once, with a ring slot's state, send queue and count in one record ([security/net-uring.md](security/net-uring.md), NURING-53): `runtime-net.c` 13,014 → 13,290 (`nr_rbuf_give` 114, `nr_pump` +66, `nish_net_close` +53, `nish_net_read` +44); `runtime-uring.c` 9,854 → 9,907 under its ceiling (`ur_service` +102 for the task-work re-entry bounded by the completions it reaps, `ur_register_pbuf` 61 for Ubuntu 6.8's reserved-word check (NURING-52), `nish_uring_open` +40 for `taskrun_worth`, `ur_make_ring` −152 and `ur_free_ring` −36 with the slot's four arrays as one) | net 13,312 |
| 2026-11-25 | a cursor's record read in place, `Cursor.record` (`docs/sqlite-cursor.md`): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 9,462 → 10,631. `field_value` 236 and `row_of` 149 → 379, the header walk and the in-place decode that replace `sqlite3VdbeRecordUnpack` and a Mem a field; `nishsqlite_cursor_rowid` 104 → 340, an index entry's rowid off the record's end; `nishsqlite_cursor_record` 175; `nishsqlite_cursor_read_row` 200 → 333; less `column_value` 299 → 174 and `cursor_free` −29 | sqlite 10,752 |
| 2026-11-26 | wide rings for a listener that asks, `NET_LISTEN_RING_WIDE`, with a set's handles split by its rings' width ([security/net-uring.md](security/net-uring.md), NURING-54), and a busy set of several rings asleep in its first ring (NURING-55): `runtime-net.c` 13,290 → 13,435 (`nish_tcp_listen_flags` +107, `nr_slots` +19, `nr_decode` +18, `nish_net_ring_premake` +2); `runtime-uring.c` 9,907 → 10,010 (`nish_uring_wait_direct` +98, `nish_uring_wait` +5) | net 13,568, uring 10,240 |
| 2026-12-01 | a ring listener that accepts from eight `SO_REUSEPORT` listeners of its port, `NET_LISTEN_RING_SPREAD` ([security/net-uring.md](security/net-uring.md), NURING-57): `runtime-net.c` 13,435 → 13,588 (`nish_tcp_listen_flags` +122, `nish_net_close` +31); `runtime-uring.c` 10,124 → 10,517 (`ur_top_up` +185, `ur_service` +145, `nish_uring_add_listener` 45, `nish_uring_open` +18) | net 13,824, uring 10,752 |
| 2026-12-02 | ring handles decoded by shift and mask, and a wait that services only a ring with work ([security/net-uring.md](security/net-uring.md), NURING-54): `runtime-net.c` 13,588 → 13,638 (`nish_tcp_listen_flags` +71, `nr_decode` -23, `nish_tcp_accept` +2); `runtime-uring.c` 10,517 → 10,569 (`nish_uring_wait` +52) | none moved |
| 2026-12-02 | send records kept on a per-ring free list sized by live connections, the SQ array filled once at setup, and `nr_decode`'s unreachable ring-index test dropped ([security/net-uring.md](security/net-uring.md), NURING-41, NURING-54): `runtime-net.c` 13,638 → 13,632 (`nr_decode` -6); `runtime-uring.c` 10,569 → 10,732 (`nish_uring_close` +96, `ur_make_ring` +43, `ur_release` +34, `ur_sqe` -10) | none moved |
| 2026-12-02 | the send-record free list's cap cached in a per-ring field that an accept and a close set, so a release reads one field ([security/net-uring.md](security/net-uring.md), NURING-41): `runtime-uring.c` 10,732 → 10,757 (`ur_service` +42, `ur_make_ring` +10, `nish_uring_close` +4, `ur_release` -31). Raised to the next 256-byte boundary | uring 10,752 → 11,008 |
| 2026-12-04 | a recv out of provided buffers parked on its ring's FIFO, each wait waking at most as many of the oldest as the ring has buffers free with one single-shot recv each, and the parked queue in the ring stats ([security/net-uring.md](security/net-uring.md), NURING-61): `runtime-uring.c` 10,757 → 11,164 (`nish_uring_wait` +295, `ur_park` +95, `nish_uring_stats` +53, `ur_make_ring` +7, `ur_arm` -31, `ur_service` -12); `runtime-net.c` 13,624 → 13,669 under its ceiling (`nr_stats_print` +45, the four new fields). Raised to the next 256-byte boundary | uring 11,008 → 11,264 |
| 2026-12-04 | a ring listener that reserves its rings at startup, `NET_RING_RESERVE` ([security/net-uring.md](security/net-uring.md), NURING-62): `runtime-net.c` 13,669 → 13,891 (`nish_net_set_option` +222, `nr_reserve` inlined); `runtime-uring.c` 11,164 → 11,516 (`nish_uring_reserve` 221, `ur_prefault` 110, `ur_top_up` +13, `nish_uring_open` +8). Raised to the next 256-byte boundary | net 13,824 → 14,080, uring 11,264 → 11,520 |
| 2026-11-26 | SQLite's page cache with its largest key kept at the database's end (`runtime/sqlite/README.md`, "The page cache"): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 10,631 → 10,873. `nishsqlite_pcache_fetch`, `_rekey`, `_truncate` and `_destroy` around pcache1's own, and the constructor that installs them through `SQLITE_CONFIG_PCACHE2`. A B-tree split that swaps page numbers parks a page at the lock-byte page's key, which left pcache1's `iMaxKey` there, so every later commit's truncate scanned the whole hash table: 1.5% of a write-heavy server's CPU at a 64 MiB cache. Only a program that calls SQLite links it | sqlite 11,008 |
| 2026-11-30 | SQLite's page cache through public methods only (`runtime/sqlite/README.md`, "The page cache"): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 10,873 → 11,144. The default cache, as `SQLITE_CONFIG_GETPCACHE2` hands it out, behind a handle of the adapter's own that keeps its own bound on the cache's keys, so a truncate with nothing to drop is not passed on; the adapter no longer writes pcache1's `iMaxKey`, a private field a later SQLite may rename or use otherwise. The nine pass-through methods and the handle's create and destroy. Only a program that calls SQLite links it | sqlite 11,264 |
| 2026-11-25 | `nish/json`'s `jsonPutString`, its kernel `nish_json_put_string` ([security/runtime.md](security/runtime.md)): `runtime-bytes.c` 1,891 → 2,961. The kernel 964, its SSE2 find of the next byte to escape (scalar elsewhere) and its 4- to 16-byte overlapping copies inlined into the one entry point; `nish_plain_base` 110 → 216, its last partial block one overlapping load rather than a byte loop | bytes 3,072 |
| 2026-12-02 | the page cache's key bound kept off the fetch hit path (`runtime/sqlite/README.md`, "The page cache"): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 11,144 → 11,157. A second number, `below`, bounds every page but the parked one, so a fetch at or under it runs one compare and no call; the bookkeeping above it moves out of line, `nishsqlite_pcache_raise` 34, `_fetch` +6, `_rekey` +15 and `_truncate` +3, less `nishsqlite_pcache_holds` 45. The wrapper's fetch runs 16 instructions a call, from 24 (callgrind, `bench/sqlite/main.ts`). Under the ceiling, which stays. Only a program that calls SQLite links it | sqlite 11,264 |
| 2026-12-02 | `Cursor.nextRowid` and `previousRowid`, a step and its row's rowid in one call (`docs/sqlite-cursor.md`, "Reading consecutive rows"): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 11,157 → 11,299, and 11,119 → 11,261 over `main` with the cursor's one-step-back seek. `nishsqlite_cursor_next_rowid` and `_previous_rowid` 25 each, `step_rowid` 47 (the step's status kept in the cursor) and `nishsqlite_cursor_step_status` 24; the step and the rowid read, now each called from two exports, stay out of line at -Oz (`nishsqlite_cursor_next` and `_previous` 73 → 12 + 68 each, `nishsqlite_cursor_rowid` 340 → 12 + 335, +21 in all). A speed build keeps `rowid`'s read inline, as before. Raised to the next 256-byte boundary. Only a program that calls SQLite links it | sqlite 11,520 |
| 2026-12-02 | `nish_json_put_string` scans and copies in one pass, with a 32-byte AVX2 walk behind the cached CPU check and `NISH_SIMD` ([#2653](https://github.com/amritk/nish/issues/2653)): `runtime-bytes.c` 2,961 → 5,062. The entry point 964 → 57; out of line, a string under 4 bytes a byte at a time 134, 4 to 32 bytes copied whole with no loop 524, the 16-byte walk 656, the AVX2 walk 824 and its first resolve 97, the shared escape 131, the 16-byte find 172, the scalar find 321, the overlapping copy 113; `nish_run_level` 158 (`nish_run_resolve` 249 → 136). An 8,192-byte plain string goes from 13,004 Ir to 4,038 on AVX2 and 7,636 on the base walk. The ceiling leaves 58 bytes, a thin margin on purpose: the next addition to the file measures and raises it rather than fitting under slack | bytes 5,120 |
| 2026-12-15 | the JSON writer's plain paths down from six saved registers to three (#3191, `bench/json-fields`): `runtime-bytes.c` 5,062 → 5,442. The AVX2 walk split in two: a 239-byte entry copies 32-byte blocks with no stop and ends on one block that overlaps the last, and hands a stop to the old walk, now `nish_json_put_avx2_walk` (824); the 4- to 32-byte path 524 → 445, with its escape out of line in `nish_json_put_escaped` (241); the 16-byte find folded into `nish_json_plain_end` (172 + 321 → 472). A field-mix object, a long body and two short strings, built for x86-64-v3 goes from 1,398 Ir to 1,370 ([BENCHMARKS.md](BENCHMARKS.md)) | bytes 5,504 |
| 2026-12-02 | a cursor's record lent in place, `Cursor.withRecord` ([sqlite-cursor.md](sqlite-cursor.md#the-surface)): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 11,157 → 11,476, and 11,261 → 11,580 over `main` with `Cursor.nextRowid` and `previousRowid`. `nishsqlite_cursor_lend` 198, which takes the lend mutex, checks the row and hides the three handle tables so every other call on the thread answers MISUSE; `nishsqlite_cursor_give_back` 88, which empties the window and restores them; `nishsqlite_lend_code` 7; `nishsqlite_open` +26, its refusal while a record is lent. Raised to the next 256-byte boundary. Only a program that calls SQLite links it | sqlite 11,776 |
| 2026-12-02 | a cursor call's handle checked with one compare, and an index cursor's rowid read in place ([sqlite-cursor.md](sqlite-cursor.md#the-hot-path)): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 11,580 → 11,840 over `Cursor.withRecord`'s lend. Each thread keeps the last handle a cursor call found and its cursor, so a call on it compares and loads; the slot lookup moves out of line, `cursor_lookup` 44, `cursor_of` −9, and the pair is cleared where a slot is given back, `nishsqlite_cursor_close` +15 and `cursors_invalidate` +19, and `nishsqlite_cursor_lend` +18, which clears it as it hides the tables. `unlocked_cursor_rowid` +173 (out of line at -Oz, called by `nishsqlite_cursor_rowid` and by `nextRowid`'s and `previousRowid`'s `step_rowid`) reads a 1- to 8-byte integer rowid from the record's last bytes with no varint walk of its header. Past the 11,776 ceiling, so raised to the next 256-byte boundary, with 192 bytes left. Only a program that calls SQLite links it | sqlite 12,032 |
| 2026-12-03 | `nish_panic_chain` ([wp67](wp67-error-causes.md) S4): `expect` on an `Err` prints `message: ` and the error, then one `caused by: ` line per cause, written in pieces from the stack with control bytes and DEL as `\xHH`, the walk ended by a link seen before or after 64 with `(cause chain truncated)`: core 2,094 → 2,587, threads 2,300 → 2,804, range 2,695 → 3,188, range threads 2,917 → 3,421 (`nish_panic_chain` 334, `nish_write_escaped` 159). Re-walking the chain for the visited test instead of a 64-slot stack array measured 11 more, one render for both link kinds 23 more. The core's because it is a panic: it claims the first panic and exits as `nish_panic` does, and `runtime.c` links alone | core 2,587, threads 2,804, range 3,188, range threads 3,421 |
| 2026-12-04 | `openDatabase`'s `vfs` argument, SQLite's own `unix`, `unix-excl`, `unix-dotfile` or `unix-none` ([sqlite-vfs.md](sqlite-vfs.md#the-routes)): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 11,840 → 11,936. `nishsqlite_open` 318 → 414, the allowlist walk with `strcmp` and the refusal's message; the names' table is in `.rodata`. Inside the 12,032 ceiling, with 96 bytes left. Only a program that calls SQLite links it | sqlite 12,032 |
| 2026-12-04 | a batch window's step as one ring enter that waits for the missing pairs (`min_complete`, capped by the CQ), and `pollWaitBatchUs`, the window in microseconds ([wp63](wp63-iouring-net.md) §5.5, [security/net-uring.md](security/net-uring.md), NURING-64): `runtime-net.c` +273 (the batch loop +173 with its ring step before the poll(2) fallback, `nr_now_us` 49, the two entry points 15 and 8, `nr_poll_wait` +31) and `runtime-uring.c` +84 (`nish_uring_wait_direct`, the bound in microseconds and `min_complete`), measured 15,704 and 11,854 with `main`'s read in place (NURING-63) merged in. Both pass the ceilings `main` set, so the net ceiling is raised 15,616 → 15,872 and the uring ceiling 11,776 → 12,032, each the 256-byte boundary above its measurement | net 15,872, uring 12,032 |
| 2026-12-04 | the SHA-256 block on AVX2 and BMI2 for x86-64 without SHA-NI ([security/crypto-sha256-hw.md](security/crypto-sha256-hw.md)): `runtime-sha256.c` 495 → 4,544. `nish_sha256_block_avx2` 3,869, its 64 rounds unrolled (a 16-round loop measured 2,497 bytes and 135.5 ns a block against 128), the guard and SHA-NI block 341 → 372, the resolver 154 → 211 with the `avx2` pin (36 in `nish_sha256_hw`, 175 in the cold first-call `nish_sha256_resolve`), and its CPU question 92 | sha256 4,608 |
| 2026-12-04 | a large ring receive read in place ([security/net-uring.md](security/net-uring.md), NURING-63): a receive of at least 1,024 bytes into an empty queue stays in the ring's provided buffer as a view, and `netRead` copies it once into the caller's array rather than through the connection's receive buffer. `runtime-net.c` 13,891 → 15,431: `nr_view_receive` 350, `nr_read_views` 267, `nr_views_spill` 212, `nr_view_drop` 139, `nr_views_drop` 38; `nr_pump` +183 (the DATA dispatch's view branch), `nr_poll_wait` +116 (the spill before a wait), `nish_net_read` +66, `nish_poll_ctl` +62, `nish_net_close` +57, `nish_net_shutdown` +44 (mostly `nr_touch` inlined, its own copy -41), `nr_rbuf_take` +40 and `nr_bits` +7. `runtime-uring.c` 11,516 → 11,770: `nish_uring_keep` 97, `nish_uring_give` 53, `nish_uring_wait` +95 (a kept buffer skipped when the lent ring is recycled, and counted taken in `ur_free_bufs`, inlined in it, +6 of those), `ur_service` +9. Each raised to the next 256-byte boundary | net 14,080 → 15,616, uring 11,520 → 11,776 |
| 2026-12-04 | a TASKRUN flag an enter found stale held off for the NURING-8 bound rather than entered on every wait ([security/net-uring.md](security/net-uring.md), NURING-65): `runtime-uring.c` 11,854 → 12,177 (`nish_uring_sleep_ms` +147, `ur_service` +106, `ur_due` 63, `ur_flagged` 17 out of line, `nish_uring_wait` -10); `runtime-net.c` 15,704 → 15,716 (`nr_stats_print` +12 for `taskrun_stale`), inside its budget. Raised to the next 256-byte boundary | uring 12,032 → 12,288 |
| 2026-12-07 | `udpSendBatch` and `udpRecvBatch` in `nish:net` ([#2904](https://github.com/amritk/nish/issues/2904), [security/runtime.md](security/runtime.md)): `runtime-net.c` 15,716 → 17,079 (`nish_udp_send_batch` 750, `nish_udp_recv_batch` 613, nothing else moved). Each call checks every range before its first system call and builds the kernel's records for up to 64 messages on the stack, with one `sendmmsg` or `recvmmsg` per 64 on Linux and one `sendmsg` or `recvmsg` per message on Darwin. Raised to the next 256-byte boundary | net 15,872 → 17,152 |
| 2026-12-12 | `nish-wal`, the default VFS on Linux ([sqlite-vfs.md](sqlite-vfs.md#the-routes)): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 11,936 → 13,460. It wraps SQLite's `unix` VFS, gives WAL and main-database files its own methods, and coalesces sequential WAL frame writes into a per-thread 124 KiB buffer, flushed at `xShmBarrier`, a lock release, `xSync`, `xRead`, `xTruncate`, `xFileSize`, `xClose` and a commit frame's page, so a failed commit write fails the commit (`sqlite_wal_full` in `tests/run.js`). Past the 12,032 ceiling, so raised to the next 256-byte boundary, with 108 bytes left. Only a program that calls SQLite links it | sqlite 13,568 |
| 2026-12-15 | an integer range count's keys compared in place ([sqlite-cursor.md](sqlite-cursor.md#what-a-seek-costs-and-what-was-tried)): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 13,460 → 13,680. `nishsqlite_cursor_count_range` 653 → 873: `first_int`, which checks the entry's header length and first serial type and reads that integer from the record, and the signed compare, both inlined into the walk, which calls `sqlite3VdbeRecordCompare` only for a key that is not an integer. `feed-cursor-count` 8,580 → 7,926 ns at the median (`docs/BENCHMARKS.md`, "The cursor hot path, item by item"). Past the 13,568 ceiling, so raised to the next 256-byte boundary, with 144 bytes left. Only a program that calls SQLite links it | sqlite 13,824 |
| 2026-12-15 | `countRange` seeks from the leaf its cursor is on ([sqlite-cursor.md](sqlite-cursor.md#seeking-from-the-cursors-own-leaf)): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 13,680 → 14,430. `nishsqlite_cursor_count_range` 873 → 1,254 with `leaf_seek` inlined into it, `cell_order` 254 and `count_next` 82: a seek whose key the cursor's leaf brackets binary-searches that leaf, and the walk steps within a leaf and stops on the index's last entry without leaving the cursor at the root. `count-near` 3,565 → 1,961 ns and `feed-cursor-count` 4,830 → 4,636 ns at the median (`docs/BENCHMARKS.md`, "countRange from the cursor's own leaf"). Past the 13,824 ceiling, so raised to the next 256-byte boundary, with 162 bytes left. Only a program that calls SQLite links it | sqlite 14,592 |
| 2026-12-15 | a closed cursor's block kept for its shape's next open ([sqlite-cursor.md](sqlite-cursor.md#kept-shapes)): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 14,430 → 14,941 (CI's clang 18). Under a local clang 23, +326 (15,315 → 15,641), function by function: `cursor_free` 96 → 248, the spare's keep and its buffer caps; `shape_empty` 77 and `cursor_block_free` 43; `nishsqlite_cursor_open` 2,665 → 2,769, the spare taken and the cached pair filled; less `nishsqlite_close` −46 and `main_in_read` −4, `main`'s B-tree read from `aDb[0]` with no name lookup. An open + close pair 999 → 637 instructions (`bench/sqlite`, `open-close`). Raised to the next 256-byte boundary. Only a program that calls SQLite links it | sqlite 15,104 |
| 2026-12-16 | `nextRowid`'s and `previousRowid`'s table step and `seekRowid`'s seek to the row it is on, each with no call ([sqlite-cursor.md](sqlite-cursor.md#what-a-seek-costs-and-what-was-tried)): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 14,941 → 15,023 (clang 18.1.3, as CI's; +82 under a local clang 23 too, 15,641 → 15,723). `step_rowid` 47, now inlined into `nishsqlite_cursor_next_rowid` and `_previous_rowid` 25 → 89 each, with its index read out of line, `stepped_index_rowid` 5; `nishsqlite_cursor_seek_rowid` 232 → 228, its row check folded into one subtraction (the sizes are clang 23's). `feed-cursor-record` 73,143 → 71,763 instructions a call (`docs/BENCHMARKS.md`, "A row read after a step or a seek"). Inside the 15,104 ceiling, with 81 bytes left. Only a program that calls SQLite links it | sqlite 15,104 |
| 2026-12-16 | `countRange`'s walk read in place and its counts read back in one call ([sqlite-cursor.md](sqlite-cursor.md#the-range-counts-walk-entry-by-entry)): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 15,023 → 15,723 (clang 18.1.3, as CI's; +700, the same as on the row above's base, 14,941 → 15,641). Under a local clang 23 on that base, +689 (15,641 → 16,330), function by function: `nishsqlite_cursor_count_range` 1,310 → 1,707, the leaf loop with its tally and write-back; `first_int` 134 and `cell_local` 104, now out of line at -Oz and shared with `cell_order` 270 → 250; `nishsqlite_cursor_counts_into` 74. `count-near` 1,937 → 1,573 ns a call, `feed-cursor-count` 4,603 → 4,123 (`docs/BENCHMARKS.md`, "countRange's walk read in place"). Past the 15,104 ceiling, so raised to the next 256-byte boundary, with 149 bytes left. Only a program that calls SQLite links it | sqlite 15,872 |
| 2026-12-19 | a grain-capped region's piece count rounded down to a multiple of its threads (fastest-benchmarks S5, #3442): `runtime-parallel.c` threaded 3,132 → 3,147, wasm32 with threads 1,805 → 1,828, all of it `nish_parallel_range` (280 → 295 natively): the `chunks % n` and the subtraction. bench/par-nbody's 13 pieces on four threads become 12, so no thread runs a fourth piece while the others wait at the join | wasm parallel 1,828 |
| 2026-12-22 | a `console.log` line of at most 4,096 bytes, newline included, sent in one `write` ([#1904](https://github.com/amritk/nish/issues/1904), RT-11 in [security/runtime.md](security/runtime.md)): `runtime.c` 2,587 → 2,660, and 73 more in each of the other three builds, all of it `nish_write` and its helper `nish_write_line`, which copies the text and its newline to a 4,096-byte buffer on the stack. The newline had been a second `write`, and two server workers sharing a pipe mixed their lines there | core 2,660, threaded 2,877, range 3,261, range threaded 3,494 |
| 2026-12-25 | `nish_set_panic_hook` and `nish_init`, for a C host that links a Nish library ([wp99](wp99-native-interop.md) S14): core 2,660 → 2,980, threads 2,877 → 3,185, range 3,261 → 3,581, range threads 3,494 → 3,802. The index and slice panics format into a stack buffer the hook is handed, and `nish_panic_chain` keeps its first 1,024 bytes for it; 29 of the threads bytes are the flag that lets the claiming thread claim again, so a hook that panics ends the process instead of parking itself; out of memory in `runtime-parallel.c` and `runtime-cross.c` now goes through `nish_oom`, so those units shrank (`runtime-parallel.c` threaded 3,147 → 3,118) | core 2,980, threads 3,185, range 3,581 / 3,802 |
| 2027-01-01 | `nish_wipe` stores 16 bytes at a time, then the tail a byte at a time: core 2,980 → 3,007, threads 3,185 → 3,212, range 3,581 → 3,608, range threads 3,802 → 3,829 | core 3,007, threads 3,212, range 3,608, range threads 3,829 |

**Why the split by subject.** The criterion is whether a function wraps a
system call, whether the operating system is its subject, because that same
question decides whether a builtin has to be C at all. It is also the surface
that grows as the language reaches further. The core is a closed set: its
ceiling should come down and never go up, and its last two raises were each
the exact measured size of what was added. Three placements could have gone
the other way:

- `nish_random` stayed in the core, because its time-and-pid seed is used
  once;
- `nish_argv_init` stayed in the core, because it makes no system call;
- `nish_platform` / `nish_arch` moved, because their subject is the host.

The threads build is a separate ceiling rather than a raised shared one, so
that the default build is not handed room it has no use for. The default
build of `runtime-parallel.c` is gated too, so that nothing but a fallback is
linked by a program that never spawns.
| 2026-12-05 | wasm threads in the browser gallery ([wp89](wp89-gfx.md) §21): new wasm32 rows for the units `scripts/build.sh --profile wasm-host --threads` links, measured on the object's `CODE` section with build.sh's flags. `runtime-wasm.c` 1,802 → 3,464 under `-DNISH_WASM_THREADS`, for the locked heap with its 16-byte header, the per-thread chunk list, the worker-panic record and replay and the pool's exports; `runtime-parallel.c` 1,791 and `runtime-cross.c` 1,936 in that build. `runtime-parallel.c`'s includes `nish_worker_pieces`, which only this build defines, and 66 bytes for the worker's stack canary, written once and read after every piece; it leaves out a lock's contended path and the channels, which would wait on the page's main thread (2,406 with them). No native row moves | wasm-threads 3,464 / 1,791 / 1,936 |
| 2026-12-05 | ASYNC-21 ([security/async.md](security/async.md)), a descriptor wait answers `false` when the poller cannot be made or its wait fails: `runtime-async.c` 3,910 → 3,983. `nish_async_fail_fd_waits` walks the wait table and fires each pending descriptor wait with 0, called from the `epoll_wait` (`kevent`) failure; the two exit messages it replaces go | async 4,096 |
| 2026-12-07 | the path bridges `mkdirSyncResult`, `readdirSyncResult` and `realpathSyncResult` (#2888, [security/runtime.md](security/runtime.md) RT-61): `runtime-os.c` 5,840 → 5,999 (5,840 is the merge-base's: #2903 grew it past 5,782 without a row). Under `-ffunction-sections`, `nish_mkdir_status` 63, `nish_readdir_list` 413 and `nish_realpath_into` 85 return the errno, and `nish_mkdir` (39 → 13), `nish_readdir` (388 → 27) and `nish_realpath` (39 → 27) become calls to them that keep their answers, +162 across the six against the file's +159. `src/` still calls the old entries under the rolling freeze | os 6,144 |
| 2026-12-07 | the stat bridges `statMtimeSyncResult` and `lstatOwnerModeSyncResult` (#2889, [security/runtime.md](security/runtime.md) RT-62): `runtime-host.c` 772 → 866. Under `-ffunction-sections`, `nish_stat_mtime_into` 97 and `nish_lstat_owner_mode_into` 67 return the errno, and `nish_stat_mtime` (87 → 30) and `nish_lstat_owner_mode` (50 → 37) become calls to them that keep their answers, +94 across the four. The four descriptor bridges call `runtime-os.c`'s `nish_file_*` as they are, so that file does not move. `src/` still calls the old entries under the rolling freeze | host 1,024 |
| 2026-12-09 | idle waits of 0 after a direct wait leave the rings' eventfds unread, and a pollWait about to sleep in epoll arms them first (#2957, [security/net-uring.md](security/net-uring.md)): `runtime-uring.c` 12,177 → 12,317, `runtime-net.c` 17,079 → 17,221. Under `-ffunction-sections`, `nish_uring_wait` 1,143 → 1,233, which returns from a wait of 0 that finds nothing without reading the eventfds when no ring is flagged after a direct wait; `nish_uring_wait_direct` 609 → 636, which marks the set; `nish_uring_fd_arm` 23, new, which answers whether the caller must wait with 0 once more before it sleeps on `nish_uring_fd`; and `nr_poll_wait` 939 → 1,081, which returns events found after a direct wait without another pump and calls the arm before an epoll sleep. Raised to the next 256-byte boundary | uring 12,544, net 17,408 |
| 2026-12-10 | both early returns of #2957 reverted, the 8 KiB send buffer kept (#2961, [security/net-uring.md](security/net-uring.md)): every wait of 0 that finds nothing reads the rings' eventfds again, and `nr_poll_wait` pumps again after a direct wait. `runtime-uring.c` 12,261 → 12,177, `runtime-net.c` 17,221 → 17,079. Under `-ffunction-sections`, `nish_uring_wait` 1,177 → 1,143, `nish_uring_wait_direct` 636 → 609, `nish_uring_fd_arm` gone (23), `nr_poll_wait` 1,081 → 939. Lowered back to the ceilings before #2957 | uring 12,288, net 17,152 |
| 2026-12-11 | a slot's first receive queue 256 bytes, with a cache of up to 1,024 second-size (512-byte) queues, and a pump that polls the rings without reading their eventfds, which a pollWait reads before it sleeps in epoll ([#3015](https://github.com/amritk/nish/pull/3015), [security/net-uring.md](security/net-uring.md), NURING-38, NURING-53 and NURING-54): `runtime-uring.c` 12,177 → 12,416, `runtime-net.c` 17,079 → 17,417. `nish_uring_poll` 825, new, the first pass of `nish_uring_wait` (1,143 → 423) out of line; `nish_uring_drain_efd` 119, new; `nr_rbuf_take_sz` 100 in place of `nr_rbuf_take` 40; `nr_rbuf_give` 114 → 192; `nish_net_close` 897 → 952; `nr_pump` 1,738 → 1,736; `nr_poll_wait` 939 → 1,088. Raised to the next 256-byte boundary | uring 12,544, net 17,664 |
| 2026-12-16 | the ring's receive buffers, its per-slot block and the connection tables on 2 MiB transparent huge pages ([wp63-iouring-net.md](wp63-iouring-net.md#59-huge-pages-for-the-per-connection-tables), [security/net-uring.md](security/net-uring.md)): `runtime-uring.c` 12,507 → 12,680, `runtime-net.c` 17,491 → 17,500. Under `-ffunction-sections`, `nish_huge_alloc` 233 and `nish_huge_free` 14, new; `ur_make_ring` 1,048 → 986, one block for `sl`, `parked` and `mlist`; `ur_free_ring` 265 → 253. Raised to the next 256-byte boundary | uring 12,800, net 17,664 |
| 2026-12-16 | a large page cache's pages on 2 MiB transparent huge pages ([runtime/sqlite/README.md](../runtime/sqlite/README.md#the-page-caches-memory), [security/sqlite.md](security/sqlite.md) SQL-8): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 15,723 → 17,068 (clang 18.1.3, as CI's). Under `-ffunction-sections`, `nsh_malloc` 316, `nsh_free` 195, `nsh_realloc` 118, `nsh_size` 49, `nsh_unlist` 38, `nsh_list` 36, and `nsh_roundup`, `nsh_init` and `nsh_shutdown` 6 each, new: the allocator hook that serves a large cache's page allocations from 2 MiB slabs; `nishsqlite_pcache_cachesize` 12 → 373, which engages a class (`nishsqlite_huge_want`, inlined, with its `RLIMIT_AS` bound on the range); `nishsqlite_pcache_install` 167 → 338, the hook's install; `nishsqlite_pcache_create` 88 → 94. `lookup-cached` 7,020 → 6,668 cycles a call under THP `madvise` (`docs/BENCHMARKS.md`, "Huge pages for the ring's tables and a large page cache"). Past the 15,872 ceiling, so raised to the next 256-byte boundary, with 84 bytes left. Only a program that calls SQLite links it | sqlite 17,152 |
| 2026-12-17 | the cursor entries' hit paths with no frame and no stack canary ([sqlite-cursor.md](sqlite-cursor.md#the-hot-path)): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 17,068 → 18,531 (clang 18.1.3, as CI's). Under `-ffunction-sections`, new: a cold `<entry>_miss` per cursor entry (28 bytes each, 616 for the 22; `close` keeps the `cursor_of` lookup) that tail-calls the entry again after `cursor_refresh` 106 (`preserve_most`), `cursor_unrefresh` 29, and out of line `index_rowid_walk` 266, `field_value_mem` 88, `seek_rowid_back` 77, `seek_rowid_descend` 66 and `parse_cell` 33; falls: `unlocked_cursor_rowid` 508 → 278, `nishsqlite_cursor_seek_rowid` 190 → 99, `field_value` 236 → 155, `column_value` 174 → 0 (inlined); rises: `nishsqlite_cursor_column_into` 108 → 246, `_type` 42 → 137 and `_i64` 51 → 137, their bodies inlined, `read_row` 333 → 381, `nishsqlite_cursor_lend` 216 → 242 and `nishsqlite_cursor_give_back` 88 → 114, which keep and put back the lent cursor's cached pair, and the other entries +11 to +28 each. A cached `seekRowid` 62 → 44 instructions a call, `rowid` on an index 86 → 68 (`docs/BENCHMARKS.md`, "SQLite cursor hit paths with no frame"). Past the 17,152 ceiling, so raised to the next 256-byte boundary, with 157 bytes left. Only a program that calls SQLite links it | sqlite 18,688 |
| 2026-12-16 | the ring's tables and the page cache's chunks committed whole before they are advised `MADV_HUGEPAGE`, so no page fault in an advised range comes while a server serves; `now` tables and `NISH_HUGE_PAGES=eager` advise first, `NISH_HUGE_PAGES=0` advises nothing ([wp63-iouring-net.md](wp63-iouring-net.md#59-huge-pages-for-the-per-connection-tables), [security/net-uring.md](security/net-uring.md) NURING-69, [security/sqlite.md](security/sqlite.md) SQL-8): `runtime-uring.c` 12,680 → 12,898, `runtime-net.c` 17,500 → 17,505, `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 17,068 → 17,222 alone, and 18,531 → 18,685 on top of the cursor hit paths above (clang 18.1.3, as CI's). Under `-ffunction-sections`, `nish_huge_alloc` 233 → 399; `ur_make_ring` 986 → 1,019 and the other callers that pass `now` +2 to +10; `nsh_malloc` 316 → 347, `nsh_free` 195 → 220, `nishsqlite_pcache_cachesize` 373 → 471. The uring unit passes its ceiling, so it is raised to the next 256-byte boundary; the sqlite unit stays inside the 18,688 the row above set, with 3 bytes left | uring 13,056, net 17,664, sqlite 18,688 |
| 2026-12-17 | a cursor entry's handle miss checked inline ([sqlite-cursor.md](sqlite-cursor.md#the-miss-inline)): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 18,685 → 17,611 (clang 18.1.3, as CI's). Gone: the 22 cold `<entry>_miss` (28 bytes each, 616), `cursor_refresh` 106, `cursor_unrefresh` 29 and `cursor_lookup` 44; `cursor_of` 20 → 82, which takes the slot check (`cursor_slot`) and which `-Oz` leaves out of line; the entries shrink with it (`next`, `previous`, `rowid` and `key_reset` 22 → 12, `read_row` 381 → 333, `record` 200 → 173, `seek` 312 → 287, `column_into` 246 → 211), `count_range` 1,693 → 1,701 and `seek_rowid` 99 → 100. Lowered to the next 256-byte boundary, with 53 bytes left. Only a program that calls SQLite links it | sqlite 17,664 |
| 2026-12-17 | `countRange`'s leaf walks read each cell from the leaf's fields copied once, and a count can be made back from where the cursor stands ([sqlite-cursor.md](sqlite-cursor.md#counting-back-from-where-the-cursor-stands)): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 17,611 → 18,526 (clang 18.1.3, as CI's). Under `-ffunction-sections`, new: `leaf_int` 229, `leaf_count` 221 and `leaf_count_back` 161, kept out of line in a size build (`COUNT_INLINE`); `nishsqlite_cursor_count_range` 1,701 → 2,180, which inlines `count_back`; `cell_order` 198 → 258, which inlines `cell_local` (104), and `first_int` (131) is inlined into its one caller. Past the 17,664 ceiling, so raised to the next 256-byte boundary, with 162 bytes left. Only a program that calls SQLite links it | sqlite 18,688 |
| 2026-12-18 | a small ring write's send record bump-allocated in its ring's current 64 KiB arena page, the page recycled when its last record is released, with at most 8 retired or spare pages per ring ([wp63-iouring-net.md](wp63-iouring-net.md), [security/net-uring.md](security/net-uring.md), NURING-70): `runtime-uring.c` 12,898 → 14,423, `runtime-net.c` 17,505 unchanged (clang 18.1.3, as CI's). Under `-ffunction-sections`, `nish_uring_send` 547 → 915 with the pool chain out of line as `ur_chain` 400; `ur_arena_take` 293, `ur_evacuate` 217 and `ur_arena_release` 109, new; `ur_free_ring` 253 → 324; `ur_service` +31, `ur_unlink_all` +18, `ur_enqueue` +10, `ur_record` +5. Raised to the next 256-byte boundary | uring 14,592 |
| 2026-12-18 | the ring layer asks the cache for each connection's state ahead of reading it: `ur_reap` 8 completions ahead, `nr_pump` 8 events ahead, `ur_send_marked` 16 and 8 marked slots ahead, the send pool's next head, and a drained read's slot entry ([wp63-iouring-net.md](wp63-iouring-net.md#57-the-per-completion-and-send-paths-3189) row H, [BENCHMARKS.md](BENCHMARKS.md#prefetch-all-on-a-1-vcpu-xeon-platinum-8260-at-300000-virtual-users)): `runtime-uring.c` 14,349 → 14,586, `runtime-net.c` 17,505 → 17,704 (clang 18.1.3, as CI's). Under `-ffunction-sections`, `ur_send_marked` 90 → 188; `ur_service` 2,217 → 2,258 with `ur_reap` inlined; `ur_prefetch` 49, `nish_uring_prefetch` 46 and `nr_prefetch` 45, new; `ur_record` 89 → 92; `nr_pump` 1,728 → 1,870; `nish_net_read` 474 → 486. The net unit passes its ceiling, so it is raised to the next 256-byte boundary; the uring unit stays inside 14,592, with 6 bytes left | net 17,920 |
| 2026-12-19 | ASYNC-16, an `awaitAll` member's region made only once it first waits (WP49 S7, [security/async.md](security/async.md)): `runtime-region.c` 1,486 → 1,695, threads 1,733 → 1,959, and under `-DNISH_ARENA_RANGE=1` 1,501 → 1,710 and 1,748 → 1,974, all of it `nish_region_lane`, which finds the chunk the member started in and carves what it bumped there into the new region. Both region units pass their ceilings, so they are raised to the next 256-byte boundary | region 1,792, region threads 2,048 |
| 2026-12-20 | RT-64 ([security/runtime.md](security/runtime.md)), a cgroup path that leaves `/sys/fs/cgroup` refused: `runtime-os.c` 5,972 → 6,112, all of it `nish_cpu_online` (509 → 649 under `-ffunction-sections`), into which `nish_cgroup_cpus` inlines: the `.`, `..` and leading-`/` scan, the `O_PATH` descriptor of `/sys/fs/cgroup` and the walk up relative to it. `runtime-sandbox.c` 5,195 → 5,201 for the PATH search's open spelled `openat(AT_FDCWD, …)` (clang 18.1.3, linux-x64) | none moved |
| 2026-12-21 | a ring connection's state kept in its slot's 128-byte record, one table where there were two ([wp63-iouring-net.md](wp63-iouring-net.md#59-huge-pages-for-the-per-connection-tables), [security/net-uring.md](security/net-uring.md), NURING-71): `runtime-uring.c` 14,586 → 14,694 and `runtime-net.c` 17,704 → 17,393 (clang 18.1.3, as CI's). Under `-ffunction-sections`, in uring `ur_make_ring` 1,019 → 1,101 with `ur_records` inlined, which aligns a calloc'd table to 128 bytes by hand, `nish_uring_users` 40 new and `nish_uring_prefetch` 46 gone, `ur_free_ring` +7, `ur_service` +24; in net `nr_pump` 1,870 → 1,724 and `nish_net_set_option` 352 → 188, `nr_reserve` no longer making a table. Uring raised to the next 256-byte boundary, leaving 154 | uring 14,592 → 14,848 |
| 2026-12-22 | the PSTATE.DIT pair around `std/crypto` ([security/ct-verification.md](security/ct-verification.md#the-bit-around-stdcrypto)): `runtime-chacha20.c` 3,771 → 3,797 (clang 18.1.3, linux-x64), where both functions are the empty halves that answer 0 and return | none moved |
| 2026-12-22 | `nish:string`'s `builder()` ([wp56](wp56-flat-memory-generators.md) S2, [security/runtime.md](security/runtime.md), RT-65): `runtime-text.c` 1,787 → 2,276, threads 1,787 → 2,285, all of it off wasm: the block's growth, the appends (a template's number parts among them), the copy out and the stack of cells a scope's exit frees. `runtime-region.c` 1,684 → 1,717, threads 1,948 → 1,983, under `-DNISH_ARENA_RANGE=1` 1,732 and 1,998: the builder stack a region swaps in with its arena (clang 18.1.3) | text 1,787 → 2,304; text threads 2,304 (new); region unchanged |
| 2026-12-23 | an ECN mark a message in `udpSendBatch` ([wp111](wp111-realtime-3d-pages.md) S16, [security/runtime.md](security/runtime.md)): `runtime-net.c` 17,393 → 17,536 (clang 18.1.3, as CI's). Under `-ffunction-sections`, `nish_udp_send_batch` 750 → 893, the check of every mark before the first send and the second control message; nothing else moved. Inside the ceiling, leaving 384 | none moved |
| 2026-12-24 | SBX-3's second part ([security/sandbox.md](security/sandbox.md)), io_uring held to the file metadata rule: `runtime-sandbox.c` 5,201 → 5,238 for the filter's `EPERM` rows on `io_uring_setup` and `io_uring_register`, and the premade rings' condition, which now reads `fs.write` too (clang 18.1.3, linux-x64) | none moved |
| 2026-12-25 | `readRow` copies a TEXT or BLOB column to the end of `text` at most, so it forms no pointer past the buffer once the row needs more than it holds ([security/sqlite.md](security/sqlite.md)): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 18,526 → 18,576 (clang 18.1.3, as CI's). 112 bytes are left, so the ceiling does not move | sqlite 18,688 |
| 2026-12-26 | ASYNC-26 ([security/async.md](security/async.md)), a wait records why it ended and `nish_async_poll_outcome` answers it: `runtime-async.c` 4,372 → 4,420 (clang 18.1.3 on linux-x64). The cancelled guard splits from the argument guard in `nish_async_wait_fd` and `nish_async_sleep`, and `nish_async_poll` folds the four codes into its old `0` and `1`. 188 bytes are left, so the ceiling does not move | async 4,608 |
| 2026-12-27 | SQL functions written in Nish ([security/sqlite.md](security/sqlite.md)): `runtime/sqlite/nish-sqlite.c` less `sqlite3.c` 18,576 → 19,670 (clang 18.1.3, as CI's). The trampoline is 120, registering 180, the lending step 29, the argument reads 382, the results 332 and the call's number 30. The code that hides the thread's tables is 176 and is shared with a cursor's lend, whose two entries give back 155. 42 bytes are left | sqlite 18,688 → 19,712 |
| 2026-12-27 | the ring slots a full wait drops go back to the head of the ready list ([security/net-uring.md](security/net-uring.md), NURING-72): `runtime-net.c` 17,536 → 17,591 (clang 18.1.3, as CI's), all of it in `nr_poll_wait`. Inside the ceiling, leaving 329 | none moved |
| 2026-12-28 | a string argument of a wasm export (WP97 S10, [wp50](wp50-wasm-host.md) §7): `runtime-wasm.c` gains `nish_string_from`, which copies the bytes the page encoded into an arena string. It is compiled only for two memories and exported only where the IR's `; nish.crossing` line names it. A module of three small exports links to 2,942 bytes with it and 2,789 without (gzip 1,579 and 1,524; clang 18.1.3, `--profile wasm-host`, no wasm-opt): 153 bytes raw | none moved: the one budget on this file is its threaded build's, which has one memory |
| 2026-12-29 | WP103 S4 ([wp103](wp103-async-outcomes.md), [security/async.md](security/async.md), ASYNC-28), the lanes of an `awaitAll` of `Result`s: `runtime-async.c` 4,420 → 4,580 (clang 18.1.3 on linux-x64), 4,591 with threads. A wait records its lane, the three `nish_async_lane_*` entries are new, the task's cancel and a lane's share one scan, and `nish_async_cancelled` walks the lanes outward. 28 bytes are left, so the ceiling does not move | async 4,608 |
| 2026-12-29 | a `Result<string, E>` a wasm export answers ([wp50](wp50-wasm-host.md) §7): `runtime-wasm.c` gains `nish_lend_arms` and `nish_arms_out`, which hand the page the arm that is live and zeros for the other. They are compiled only for two memories and exported only where the IR's `; nish.crossing` line names them. The object's `CODE` section 4,458 → 4,756 at `-Oz` (clang 18.1.3), and a module of one such export links to 2,708 bytes with them and 2,384 without (gzip 1,463 and 1,319; `--profile wasm-host`, no wasm-opt). A module whose one export answers a `string` links to the bytes it did | none moved: the one budget on this file is its threaded build's, which has one memory |
| 2026-12-30 | a page call copies only what it touches of four of the arrays `std/gfx` records a pass in (WP114 S7, [wp59](wp59-wasm-arena-memory.md) §4.1): `runtime-wasm.c` gains `nish_touch`, and `nish_mirror` syncs the hull of such an array instead of the whole. Both are compiled only for two memories and only where `scripts/build.sh` finds a hull in the IR (`NISH_WASM_HULLS`), which takes the object's `CODE` section from 4,756 to 4,998 at `-Oz` (clang 18.1.3); without a hull it stays 4,756. A module of one export that reads `GFX_PASS_SHADER_BYTES` links with `--profile wasm-host` and no wasm-opt to 3,072 bytes, 2,715 before (gzip 1,555 and 1,383). A program with none of these arrays links to the bytes it did, one over a 256 KiB storage of its own included | none moved: the one budget on this file is its threaded build's, which has one memory |
| 2027-01-01 | an open that follows no symbolic link, and the time of an open file (`fileOpenNoLinks`, `fileMtime`; [security/runtime.md](security/runtime.md) RT-67): `runtime-host.c` 866 → 1,142 (clang 18.1.3 on linux-x64). Under `-ffunction-sections`, `nish_file_open_no_links` 187 (the empty-or-NUL path refusal, the `openat2` system call and the `fstat` regular-file test) and `nish_file_mtime` 89. The call goes through `syscall`, which `c-symbols.ts` already reserves, since glibc has no wrapper for it | host 1,024 → 1,280 |
| 2027-01-01 | an exported `async` function runs to its end in a Node addon (WP97 S15, [security/async.md](security/async.md), ASYNC-30): with threads, `runtime-async.c` keeps its state per thread and gains `nish_async_end`, 4,591 → 5,923 (clang 18.1.3 on linux-x64). Without threads the object is the one it was, 4,580 | async with threads 6,144 (new) |
| 2027-01-01 | AEAD-4's second fix ([crypto-aead.md](security/crypto-aead.md)): `runtime-aes.c` 2,709 → 2,650. GCTR holds its four blocks in four named vectors, 658 → 692, and GHASH takes its group of four one product at a time, 1,155 → 1,062, so that neither leaves keystream or a power of H on the stack at `-Oz` | aes 2,816 |
| 2027-01-01 | the SHA-256 block leaves nothing derived from its input on the stack (SHA256HW-2, [security/crypto-sha256-hw.md](security/crypto-sha256-hw.md)): the SHA-NI and ARMv8 bodies keep the message in four vectors that turn, `nish_sha256_burn` overwrites the AVX2 body's frame, and `nish_sha256_forget` zeroes the registers before each return: `runtime-sha256.c` 4,478 → 4,666 (clang 18.1.3 on linux-x64, `-Oz`), past the old ceiling: 4608 → 4864 |
| 2027-01-01 | the ChaCha20 kernel leaves nothing of the key or keystream on the stack or in registers (CHACHAHW-2, [security/crypto-chacha20-hw.md](security/crypto-chacha20-hw.md)): `nish_chacha20_burn` zeroes the 4,096 bytes its loops ran in and `nish_chacha20_forget` clears the registers: `runtime-chacha20.c` 3,797 → 4,017 (clang 18.1.3 on linux-x64, `-Oz`) | chacha20 3,840 → 4,096 |
| 2027-01-02 | the ChaCha20 kernel takes buffers under 256 bytes as well, so the Poly1305 key and short messages leave no key words behind (CHACHAHW-4, [security/crypto-chacha20-hw.md](security/crypto-chacha20-hw.md)): the one-block loop gets a frame and a 512-byte burn of its own: `runtime-chacha20.c` 4,017 → 4,063 (clang 18.1.3 on linux-x64, `-Oz`), 33 bytes under the budget | does not move |
| 2027-01-02 | `nish_aes_ctr` starts on a 64-byte line, so that the loop over its rounds stays in one place in the line whatever is linked before it ([crypto-aead.md](security/crypto-aead.md)): no instruction is added, and the padding takes `runtime-aes.c` 2,650 → 2,704 (clang 18.1.3 on linux-x64, `-Oz`). The loop's place, the time it costs and the padding were measured on x86-64 only | aes does not move, 2,816 |

**What the split costs a program.** `nish_readdir` now calls the arena across a
translation-unit boundary. With `-flto`, which both the `speed` and `size`
profiles use, the binaries are byte-identical. Without LTO, at `-O2`,
`io_readdir`'s `.text*` *fell* from 9,373 to 8,584 bytes. 4,000
`readdirSync` calls took 41 ms either way. `scripts/build.sh` pairs the other
files with any `runtime.c` it is handed, and `runtime.c` never calls into
them, so a link line that names only `runtime.c` still builds a program that
uses none of them. The freestanding `runtime/runtime-wasm.c` is a separate
file; only its threaded wasm32 build has a budget (the rows above, measured on
the `CODE` section of the wasm object).

### The vector unit

`runtime/runtime-simd.c` (wp38 S1, [wp38-simd.md](wp38-simd.md) §3.1) holds
the byte searches that read sixteen or thirty-two bytes at a time. Each one
has a scalar path, a base path on the vectors every machine of the target has
(SSE2 on x86-64, NEON on AArch64, simd128 on wasm only under `-msimd128`), and
on x86-64 an AVX2 path compiled with `target("avx2")`. A kernel is called
through a pointer that starts at its resolver, which picks a path on the first
call; `NISH_SIMD=scalar|base|avx2` pins the pick, and `bench/run.mjs` sets
`base` so that an instruction count does not depend on the host. A freestanding
wasm32 build has no environment and no CPU to ask, so there each search calls
its base path directly, and `scripts/build.sh` links each as an archive member
of its own, into a module that calls it and no other. Its 675
bytes are the scalar path 105, SSE2 189, AVX2 169, the resolver 203 and the
entry point 9.

The resolver asks `cpuid` itself rather than calling
`__builtin_cpu_supports`. That builtin reads libgcc's `__cpu_model`, and the
object that defines it runs a constructor at start-up in every program whose
link names it, kernel called or not: `examples/hello.ts` at `--profile speed`
went from 4,712 bytes to 10,000 and ran 374 more instructions with it. With
`cpuid.h`, which is inline assembly, hello measured byte-identical with and
without the unit on 2026-10-09. What `tests/run.js` pins on every run
(`node tests/run.js simd`) is the part of that which can regress: at the speed
and size profiles, the link map of hello names no symbol of the unit and no
libgcc CPU probe, while a program that calls the kernel keeps every path.

### The AES unit

`runtime/runtime-aes.c` (wp38 S5, [wp38-simd.md](wp38-simd.md) §3.1) holds
AES-128 and AES-256 in counter mode and GHASH on AES-NI and PCLMULQDQ, or on
the ARMv8 AES and PMULL instructions: four kernels the compiler calls in
place of four private functions of `std/crypto/aes.ts`, behind `nish_aes_hw`.
It has no portable path of its own; a machine without the instructions, and
`NISH_AES=soft`, run the bitsliced Nish code. Its 2,704 bytes are the key
schedule with H and its powers 598, one block 88, GCTR 692, GHASH 1,062,
`nish_aes_clear` 95, `nish_aes_hw` 118 and 51 of padding, which is GCTR
starting on a 64-byte line.

It is a seventh unit rather than more of `runtime-simd.c`, because the rule
above decides it: folded in, the two measured 3,207 bytes against
`runtime-simd.c`'s ceiling of 768, which would have to be raised, and a new
unit with its own measured ceiling is the rule's answer. Apart, a program that
searches text links no AES and one that speaks TLS no byte search.
`nish_aes_hw` asks `cpuid` itself for the reason the vector unit does, and
`node tests/run.js simd` holds hello, linked at the speed and size profiles
with and without the unit, to the same bytes.

`scripts/build.sh` pairs it with `runtime.c`, as it does the other six. Its
`--runtime-from` link needs an object for every unit it pairs, and `nish run`'s
runtime cache holds only the units `src/driver/run-cache.ts` lists, so the pairing and
that list changed in one commit, the one in which the compiler first called the
unit (WP38 S5's lowering). A program that never reaches a seam of
`std/crypto/aes.ts` keeps none of it, by section GC.

WP109 S10 allowed the unit up to 4,224 bytes for VAES and VPCLMULQDQ kernels.
They were not written, so the ceiling stays at 2,816: AES-GCM was too small a
share of `static-h2` and `json-tls` for a cipher twice as fast to pass their
bands ([the measurement](BENCHMARKS.md#wp109-s10-how-much-of-a-tls-response-is-aes-gcm)).

`runtime/sqlite/` is not one of these units and has no ceiling here: it is
SQLite's amalgamation, vendored unedited, and `scripts/build.sh` compiles it
only for a link whose IR declares an `sqlite3_*` or `nishsqlite_*` function.
The runtime cache keeps its objects in an entry of their own, keyed by the
SQLite options as well as the recipe, so a program that never calls SQLite
neither compiles nor hashes it (`runtime/sqlite/README.md`).

### The copy-at-join unit

`runtime/runtime-cross.c` (threads-complete's copy-at-join) holds the copies
that let a `string` or a scalar array cross from one arena to another: out of a
task's arena when it returns, or a parallel chunk's when it finishes, and into
the arena of the thread that takes the answer; every string a
`Channel<string>` sends; and the copies a `Mutex` owns of the strings stored
through its guards. A map's chunk packs each element it answers into a
transfer block of its own, 4 KB doubling to 64 KB (`nish_cross_keep`), and
rewinds its arena to the element's mark, and after the join the caller links
the blocks into its arena as chunks when they hold 64 KB or more, or copies
the elements in and frees them when they hold less (`nish_cross_adopt`):
copying a large region's answers in costs one link per block, and a single answer of 64 KB or more is linked rather than copied by
`nish_cross_in`. An adopted block is freed by the release that would have freed
the copy. Adoption measured 1,196 bytes of `.text` (1,277 in the threads build,
where the transfer state is thread-local), and retired the sorted span table
and the `_range` pair a copy-out per slot needed; the copy-back for a small
join and the doubling block sizes took it to 1,427 (1,508).

Under glibc, `nish_pool_ready` raises `M_MMAP_THRESHOLD` to 32 MB and
`M_TRIM_THRESHOLD` to 64 MB, so a 1 MB temporary a task or an element builds,
freed at its release, is not returned to the kernel and faulted back in by the
next one: 200 such tasks took 314 ms at one thread and take 48 ms. These are
the values glibc's sliding thresholds reach by themselves once a chunk of 32 MB
is unmapped on a 64-bit target, so they move when memory is kept rather than
how much: the 0.18.0 release, which never set them, idled at 118–135 MB after
ten rounds of 8 tasks that each build a 16 MB temporary on 4 CPUs, and this
runtime idles at 68 MB before its trim. A worker that frees an arena larger
than one chunk waits for its next job with a one-second timeout, and on the
timeout calls `malloc_trim(0)` once before it parks for good: the same burst
then idles at 52 MB, and a 1 MB burst at 5.0 MB rather than 6.0, with no
change to the burst's own time (36–45 ms against 39–43). A region below its
grain runs as the loop it would have been, and keeps that loop's cost. The
thresholds cost 30 bytes of the threads build's `runtime-parallel.c` and the
trim 110 more. A pool with no worker, at one CPU or `NISH_NUM_THREADS=1`,
has no thread that parks, so nothing trims: what a join freed stays with the
process up to the 64 MB at which glibc trims the heap top itself. Trimming at
the end of each join instead took that idle 18 MB to 2 MB, but took ten joins of
eight 16 MB tasks from 93 ms to 121–138 ms, since each join faulted its
temporaries in again, and it did not fit the threads build's ceiling.

It is an eighth unit rather than more of `runtime-parallel.c`: folded in, the
copies took that file from 610 bytes to 1,786 against its ceiling of 768, and
2,665 to 3,889 in the threads build against 2,816. Both configurations define
them, because a task's arena is rewound once it returns whether it ran on a
thread of its own or on the calling thread at the join. `runtime.c` does not
include `nish.h`, so the arena chunk's layout, which both files walk, is pinned
by the same `_Static_assert`s in each. `scripts/build.sh` pairs the unit and
`src/driver/run-cache.ts` lists it in one commit, as the AES unit's were. A program
that answers, sends or guards no string keeps none of it, by section GC.

### The byte-class unit

`runtime/runtime-bytes.c` (wp38 S6a, [wp38-simd.md](wp38-simd.md) §3.1) holds
the four runs `nish/bytes` steps over — JSON's blanks, the digits and the bytes
a JSON string holds as themselves, UTF-8 checked, sixteen or thirty-two bytes
at a time, and the bytes a JSON writer copies without an escape, sixteen at a
time. The compiler calls its kernels in place of four private walkers of
`std/bytes.ts`, as it calls `runtime-simd.c`'s in place of `indexOfAny`'s, and
each has a scalar path of its own, so there is no branch back to the Nish
walker. Its 1,891 bytes are the first three classes' scalar path 137, SSE2 path
735 and AVX2 path 290, the UTF-8 step 238, the writer class's own scalar path
49 and SSE2 path 110, the resolver 249 and the four entry points 83. The SSE2
path checks a text block that holds a high byte as UTF-8 whole, so a string
with accented or CJK text steps sixteen bytes at a time rather than one
sequence; the AVX2 path hands a run to it at its first high byte, takes it
back once a block is ASCII again, and otherwise keeps its ASCII loop.

It is a tenth unit rather than more of `runtime-simd.c` by the same rule as
the AES unit: folded in, the two measured 1,960 bytes against that file's
ceiling of 768. Apart, a program that searches text links no JSON run and one
that tokenizes JSON no byte-set search. The paths and their choice are
`runtime-simd.c`'s, `NISH_SIMD` included; the one difference is freestanding
wasm32, which has no libc to read `NISH_SIMD` with, where the kernels call the
base path directly. `scripts/build.sh --profile wasm` adds the file to a
freestanding link whose IR calls a kernel, as it adds `runtime-aes.c`, so a
module compiled for the host links there too. `scripts/build.sh` pairs it,
`src/driver/run-cache.ts` lists it and the compiler first calls it in one commit. A
program that never reaches a run keeps none of it, by section GC.

### The checksum unit

`runtime/runtime-checksum.c` (wp38 CRC, [wp38-simd.md](wp38-simd.md)) holds
CRC-32 for `nish/compress/checksum`: on x86-64, four 128-bit lanes folded with
PCLMULQDQ and a Barrett reduction (Gopal et al., Intel, 2009), never SSE4.2's
`crc32`, which is CRC-32C; on AArch64, the ARMv8 `crc32x`/`w`/`h`/`b`
instructions. The compiler branches on `nish_crc32_hw` in front of the private
walker `crc32Walk` and joins the two answers at a `phi`, so where the CPU has
neither, or `NISH_CRC32=soft` pins it, the Nish slicing-by-8 runs as before.
The 718 bytes are the folding kernel 514, the nibble-table tail 58, the
resolver 121 and the entry point 25. It is an eleventh unit rather than more of
`runtime-aes.c` by the same rule as the byte-class unit. A wasm build emits no
seam; a module compiled for the host and linked with `--profile wasm` gets the
file's wasm32 stub, whose `nish_crc32_hw` answers 0. A program that never
reaches a CRC keeps none of it, by section GC.

S8 put Adler-32 in the same unit on the same seam: `nish_adler32_hw` answers
once per process (CPUID leaf 1, ECX bit 9, SSSE3, on x86-64; always yes on
little-endian AArch64, where NEON is baseline), `NISH_ADLER32=soft` pins the
Nish loop, and the compiler branches in front of `adler32Walk` as it does in
front of `crc32Walk`. The unit is 1,153 bytes on x86-64 with it.

### Checked arithmetic

When signed `+ - *`, negation and the loop steps became checked panics (#426),
the core gained `nish_panic_overflow(op)` ("attempt to add with overflow" and
its siblings, exit 1). It has to be in the core, because any program with an
unproven `+` can call it. The first shape tried was a second function with its
own four strings, which cost 23 bytes. Sharing one table of six messages with
`nish_panic_div` cost 2 bytes (3,604 → 3,606, and 3,729 → 3,731 threaded). The
core was one byte under its ceiling, so the ceiling moved by exactly the one
missing byte. A unit of its own would have added a file to every link line for
22 bytes of code.

### What FFI does and does not do to the budget

WP27's `declare function` lets a program call its own C, and
[wp27-ffi.md](wp27-ffi.md) §6 asks whether that makes the runtime an open set.
It does not, because the budgets measure what ships in every binary. A foreign
declaration adds a `declare` line and a link symbol to one program, and
nothing to any runtime file. What FFI *does* open is the set of C that a
*program* can reach. `docs/LANGUAGE.md` used to bound that set by having no
way to name a foreign function. WP27 removed that bound deliberately, and the
cost is paid in the attribute fixpoint rather than in bytes (wp27 §2).

## Linking

### WASI target

`--target wasm32-wasi` only pins the data layout. The `wasi` profile of
`scripts/build.sh` compiles the runtime against wasi-libc and links a command
module (`node examples/wasi-host.mjs` or `wasmtime` runs it):

- **Sysroot.** It looks in `WASI_SYSROOT`, `/usr/lib/wasi-sysroot`,
  `/opt/wasi-sdk/share/wasi-sysroot` and `/usr/share/wasi-sysroot`. Without
  one the script exits 2 and `tests/run.js` records a counted skip.
- **Builtins.** `strtoll` needs compiler-rt's `__multi3`. When clang has no
  wasm32 `libclang_rt.builtins` of its own, the script finds wasi-sdk's
  tarball, or uses `WASI_BUILTINS`, and links `-nodefaultlibs -lc` explicitly.
- **Entry.** wasi-libc's `_start` calls `__main_argc_argv`. `runtime.c`
  bridges it to the compiler's `@main` under `#ifdef __wasi__`, with a weak
  declaration so that a reactor build without an entry would still link.

`runtime.c` and `runtime-os.c` compile with `-Werror` under `__wasi__`, where
`nish_readdir` answers NULL and `nish_spawn_impl` answers -1. The freestanding
`wasm` profile does not use them; it uses `runtime/runtime-wasm.c`.

## Not in this package

- **`toString(x)`**: templates and `console.log` already convert.
- **`Math.min` / `max` with more than two operands, and a `-0` from
  `Math.round`.**
- **Parser deviations**: `parseInt(s, radix)`, automatic hex, `0b` / `0o` in
  `Number`, Unicode whitespace, and a `0x` guard in `parseFloat`. Each is a
  documented deviation, mirrored by the shim.
- **`process.env`**: still not provided. It later arrived as the `getenv(name)`
  call (WP19 R1), deliberately a call rather than member access
  (LANGUAGE.md).
- **A WASI reactor profile** (`_initialize` instead of `_start`). Not built.
