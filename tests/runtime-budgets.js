// The runtime's `.text*` ceilings, in one place: the gate in tests/run.js
// (`node tests/run.js runtime-budget`) measures every row against its ceiling, and
// scripts/size-report.sh prints the same rows with the same ceilings, so neither can
// show a number the other does not apply. The report's ceilings used to be written
// into its own row labels, and stayed at 3,584 and 1,280 for two of the nine rows
// while the constants below moved -- see docs/wp7-runtime.md, "Runtime additions
// and budget", for what each ceiling is and why each moved.
//
// Run as a script, this prints one tab-separated line per row for the size report:
// label, source, ceiling, constant, flags. The flags come last because a shell's
// `read` folds two adjacent tabs into one, and most rows have none.

/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime.c`.
 *
 * Measured 3,480 bytes on 2026-09-12 with clang 18.1.3 on linux-x64 (`.text` 3,449 plus
 * `.text.unlikely.` 31), the whole runtime's 4,670 less the 1,190 bytes that moved into
 * runtime-os.c. The budget is the next 256-byte boundary above that measurement, so 104
 * bytes are left. That is deliberately tight: this half is a closed set, so a commit that
 * needs the room is a commit that grew something which was not supposed to grow, and
 * raising this number -- unlike raising the one below it -- should be rare enough to be
 * argued for. Either way it comes with its own measurement and a row in
 * docs/wp7-runtime.md ("Runtime additions and budget"); it is not a way to get green.
 *
 * Raised by 21 bytes, from 3,584 to 3,605, for `nish_wipe` (#385, `secureZero`): measured
 * 3,583 before it and 3,604 with it on 2026-10-03 with clang 18.1.3 on linux-x64. Every
 * other unit was as close to its own ceiling, and the wipe is no system call, so it is here,
 * and the raise is the measured size of what was added and nothing more.
 *
 * Raised by 1 more, to 3,606, by checked signed arithmetic: `nish_panic_overflow` sits
 * beside the division panic and the two share one table of messages, which measured 3,606
 * against 3,604 the same day (docs/wp7-runtime.md, "Checked arithmetic").
 *
 * Raised by 16, to 3,622, for `nish_panic` (#611): `panic`, `expect` and a failed range
 * entry call it where they called `nish_write` and then `nish_exit`, so that the runtime
 * owns the message and the exit together and only the first of several panicking threads
 * prints. Measured 3,622 on 2026-10-12 with clang 18 on linux-x64. The claim that parks a
 * second panic is compiled only into the threads build below; here it is empty.
 *
 * Raised by 34, to 3,656, in the same change, for retrying `write` on `EINTR` in
 * `nish_write`, the one place a panic's message is written: a C host may install a signal
 * handler without `SA_RESTART`, and the loop used to stop there and lose the rest of the
 * message. Measured 3,656 against 3,622 on 2026-10-16 with clang 18 on linux-x64; calling
 * `exit` rather than `_exit` after the claim measured the same.
 *
 * Raised by 28 more, to 3,684, in the same change: the newline is retried on `EINTR` as
 * well, and `nish_die`, the arithmetic and out-of-memory panics, writes its message through
 * the same retrying loop (`nish_write_all`) instead of `fputs`, which gives up on `EINTR`.
 * Measured 3,684 on 2026-10-16 with clang 18 on linux-x64.
 *
 * Raised by 14, to 3,698, for `nish_fatal_exit` (`nish:term`): a panic that ends in
 * `_exit` runs no atexit handler, so it calls this where it called `_exit(1)`, and it
 * runs `nish_fatal_hook` first, which `setRawMode(true)` sets to its restore. Without it
 * a failed bounds check in a terminal UI left the shell in raw mode. Each call site is a
 * call where a call was, so the raise is the function alone (a load, a test, the
 * hook's call and the `_exit`); the hook's pointer is `.bss`. Measured 3,698 against
 * 3,684 on 2026-10-23 with clang 18 on linux-x64; calling the hook from the inlined
 * `nish_panic_claim` instead measured 3,752, because every site grew its own test.
 * It is not a unit of its own, as the rule for an addition asks, because `runtime.c`
 * links alone (a C host's one file, and the direct `clang` lines in `tests/run.js`) and
 * its own panics call it: defined in `runtime-term.c` the core measured 3,675, and a
 * lone `runtime.c` no longer linked.
 *
 * Lowered by 1,975, to 1,723, by WP50 stage 4: strings and number formatting (the
 * concatenation, the comparisons, `String(x)` and the Zmij shortest-`f64` printer) moved to
 * `runtime/runtime-text.c`, which compiles freestanding for wasm32 and has a ceiling of its
 * own below. Measured 1,723 against 3,495 before the move on 2026-11-08 with clang 18.1.3
 * on linux-x64; the two halves sum to 3,510, 15 more than the one file, which is the
 * calls the compiler could inline across one file and now makes across two.
 *
 * Raised by 96, to 1,819, by ASYNC-15 (docs/security/async.md): an `awaitAll` lane's
 * adopt carves what the caller's chunk had left into a chunk of its own, marked by bit 0
 * of its cap, so every walker of the chunk list reads the cap through a mask, the frees
 * pass a carved chunk by, `nish_reset_arena` keeps the first chunk that is not carved,
 * and `nish_arena_keep` leaves a carved head alone. Measured 1,819 against 1,723 on
 * 2026-11-09 with clang 18.1.3 on linux-x64. It is not a unit of its own because those
 * walkers are the core's.
 *
 * Raised by 279, to 2,098, for growing an array where it is (`nish_array_grow_here`):
 * bumping the arena past the block when it is the last one, or `realloc`ing the exact
 * chunk a block over 64 KB fills, and `NISH_REUSE_CAP`, which keeps a chunk past 64 KB
 * reused from its start a word short so that a scope's mark at that start is never
 * under a reallocated chunk. Measured 1,805 before and 2,098 after on 2026-11-17 with clang
 * 18.1.3 on linux-x64 (the 1,805 is what the 1,819 had left in hand). A walk 12 bytes
 * smaller relinked the head through a pointer to `nish_arena.chunks`, which took the
 * arena's address and cost Queens 0.35% instructions under LTO (the function's comment).
 * It is the core's because both cases read the arena and its chunk list, and it took the
 * large Goose benchmarks' peak resident size from 392 to 179 MB (records), 358 to 162
 * (strlist) and 804 to 411 (words) (bench/goose/README.md).
 *
 * Raised by 489, to 2,587, for `nish_panic_chain` (WP67 S4,
 * docs/wp67-error-causes.md): `expect` on an `Err` prints the error and one
 * `caused by:` line per cause, from the stack, with its control bytes escaped, a
 * link seen before or the 65th ending the walk. Measured 2,094 before and 2,587
 * after on 2026-12-03 with clang 18.1.3 on linux-x64: `nish_panic_chain` 334 and
 * `nish_write_escaped` 159. A visited test that re-walks the chain instead of
 * keeping a 64-slot array measured 11 more, and one render for both link kinds 23
 * more. It is the core's because a panic is: it claims the first panic and exits
 * as `nish_panic` does, and `runtime.c` links alone.
 *
 * Raised by 73, to 2,660, for `nish_write`'s line buffer (#1904): `console.log`'s
 * text and newline leave in one `write` when they fit 4,096 bytes, so two processes
 * on one pipe never mix them (docs/security/runtime.md, RT-11). Measured 2,660
 * against 2,587 on 2026-12-22 with clang 18.1.3 on linux-x64.
 *
 * Raised by 320, to 2,980, for the host's panic hook and `nish_init` (WP99 S14,
 * docs/wp99-native-interop.md D5), measured 2,980 against 2,660 on 2026-12-25 with
 * clang 18.1.3 on linux-x64. A native panic now hands its message to the hook, so
 * the range panics format into a buffer, and `nish_panic_chain` keeps the first 1,024
 * bytes of what it writes. It is the core's because every panic is.
 *
 * Raised by 27, to 3,007, for `nish_wipe`'s 16-byte stores: a TLS connection wipes
 * buffers of 16 to 36 KB when it closes. Measured 3,007 against 2,980 on 2027-01-01
 * with clang 18.1.3 on linux-x64.
 */
// TEXT here is the .text section of the core runtime.c, not runtime-text.c (next).
const RUNTIME_TEXT_BUDGET = 3007
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-text.c`:
 * strings (`nish_str_*`) and the number formatting (`nish_f64_format`, the Zmij tables'
 * code), moved out of `runtime.c` by WP50 stage 4 so that a wasm module can link them
 * without the rest of the host runtime.
 *
 * Measured 1,787 on 2026-11-08 with clang 18.1.3 on linux-x64.
 *
 * Raised to 2,304 by `nish:string`'s builder (WP56 S2, docs/security/runtime.md): the
 * malloc'd buffer's growth, its appends and copy out, and the per-thread stack a scope's
 * exit releases. Measured **2,276 bytes** against 1,787 on 2026-12-22 with clang 18.1.3
 * on linux-x64; the next 256-byte boundary. A wasm module compiles none of it.
 */
// The .text of the unit runtime-text.c, the strings and number formatting.
const RUNTIME_TEXT_UNIT_BUDGET = 2304
/**
 * The same file with `-DNISH_THREADS=1`, where the builder stack is thread-local.
 * Measured **2,285 bytes** on 2026-12-22 with clang 18.1.3 on linux-x64 (1,787 before
 * the builder, the plain build's size); the next 256-byte boundary.
 */
const RUNTIME_TEXT_UNIT_THREADS_BUDGET = 2304
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-os.c`.
 *
 * Measured 1,251 bytes on 2026-09-14 with clang 18.1.3 on linux-x64 (`.text` 1,216 plus
 * `.text.unlikely.` 35, which is `nish_io_fail`), for the file I/O, the directory and
 * subprocess calls, `getenv`, the monotonic clock and the two constant host strings. It
 * was 1,190 until WP21 S2 put the `fstat`/`S_ISDIR` guard in the reader (now
 * `nish_read_into`), which is 61 of those bytes and is what makes reading a directory answer null rather
 * than ask the arena for `LONG_MAX`.
 *
 * **Raised to 1,536 on 2026-09-20 by `nish_realpath`**, which is what the paragraph
 * that used to stand here said would happen: 29 bytes were left, a syscall wrapper does
 * not fit in 29 bytes, and the next one to reach into the operating system raises this
 * number in the commit that adds it rather than borrowing room from the arena to hide
 * in. Measured **1,347 bytes** (`.text` 1,312 plus `.text.unlikely.` 35) with clang 18
 * on linux-x64, so `nish_realpath` is **157** of them and the budget is the next
 * 256-byte boundary above the new measurement, leaving 189.
 *
 * 8 of those 157 are a portability choice worth its own number, because the cheaper
 * spelling is the wrong one. `realpath(p, NULL)` measures 1,339 and allocates the
 * result, which is POSIX 2008 -- but on Darwin it is the `__DARWIN_EXTSN` variant that
 * implements it, and which variant a translation unit binds depends on its
 * feature-macro level. A caller-supplied `PATH_MAX` buffer is defined for both, so it
 * is the spelling that cannot depend on that, and 8 bytes is what it costs.
 *
 * The two together are 5,120; they were 4,864, which was exactly the single budget they
 * replaced -- a coincidence then and not a constraint now.
 *
 * WP34 N2's `nish_read_file_bytes` (`readFileBytesSync`) spends **46** of the 189:
 * measured **1,393 bytes** on 2026-09-28 (`.text` 1,358 plus `.text.unlikely.` 35) with
 * clang 18 on linux-x64, leaving 143. It is that small because it reads nothing itself:
 * it hands the bytes `nish_read_into` already put in the arena to a fresh array
 * header, so there is one read path and one `S_ISDIR` guard for both builtins.
 *
 * It measured **1,530 bytes** at the head WP34 N12 started from, 6 under the ceiling.
 * **Raised to 2,560 by WP34 N12**, measured **2,383 bytes** on 2026-10-20 with clang
 * 18.1.3 on linux-x64, 853 more, in two parts. 276 are the new process builtins: `spawn`
 * (`nish_spawn_child`, 9, and the start factored out of `nish_spawn_impl`, 31 more for
 * its errno answers), `kill` (53), `waitPid` (134) and `totalMemory` (49), as
 * `-ffunction-sections` sizes them. The other 577 are not new: they are the CPU count
 * (`nish_cpu_online`, the affinity mask, the cgroup v2 quota and `NISH_NUM_THREADS`)
 * moved here from runtime-parallel.c, whose `--threads` row fell by 575, because
 * `availableParallelism` reads it in a build without `--threads` and that build of
 * runtime-parallel.c compiles none of it. The two files together grew by 278. The
 * budget is the next 256-byte boundary above the measurement, leaving 177.
 *
 * It measured **2,380 bytes** at the head WP37's file builtins started from. **Raised to
 * 2,816 by `renameSync`, `unlinkSync`, `writeFileBytesSync` and `writeBytes`**, measured
 * **2,745 bytes** on 2026-10-29 with clang 18.1.3 on linux-x64, 365 more, as
 * `-ffunction-sections` sizes them: `nish_rename` 85, `nish_unlink` 53,
 * `nish_write_file_bytes` 139 and `nish_write_bytes` 34, plus `nish_put_all` (106), the
 * write loop the two byte writers share with `writeFileSync`, which took `nish_put_file`
 * from 142 to 93. `writeBytes` lives here rather than beside `write` in runtime.c because
 * that file is a closed set and its loop answers nothing: sharing it would have grown
 * runtime.c by 21 bytes past its ceiling. The budget is the next 256-byte boundary above
 * the measurement, leaving 71.
 *
 * **Raised to 3,072 when `main`'s `setNice` and `setIdlePriority` met them**, measured
 * **2,822 bytes** on 2026-10-29 with clang 18.1.3 on linux-x64: `nish_set_nice` 31 and
 * `nish_set_idle_priority` 46, which fit the old 2,560 alone and the 2,816 above only
 * without each other's 77. The budget is the next 256-byte boundary, leaving 250.
 *
 * **Raised to 3,328 by `writeFileSyncMode`, `createFileExclusiveSync` and
 * `mkdirSyncMode`** (#992), measured **3,174 bytes** on 2026-10-29 with clang 18.1.3 on
 * linux-x64, 346 more, as `-ffunction-sections` sizes them: `nish_put_file_mode` 253,
 * the open, `fchmod`, write and the `unlink` of a failed exclusive create that the two
 * file builtins share, `nish_write_file_mode` and
 * `nish_create_file_exclusive` 12 each, and `nish_mkdir_mode` 72. They are file calls
 * beside `nish_put_file` and `nish_put_all`, which they reuse, so they belong in this
 * file. The budget is the next 256-byte boundary above the measurement, leaving 154.
 *
 * **Raised to 4,608 for `spawnPiped`**, measured **4,450 bytes** on 2026-10-29 with
 * clang 18.1.3 on linux-x64, from 3,174 on `main`: under `-ffunction-sections`,
 * `nish_spawn_piped` 1,082 (three pipes, the `poll` loop that writes stdin while it reads
 * both outputs, the 16 MiB cap and SIGPIPE blocked on the calling thread,
 * docs/security/runtime.md RT-27 to RT-31), `nish_pipe` 109 (close-on-exec ends off descriptors 0 to 2), and
 * `nish_spawn_start` 284 to 365 for the descriptors it now hands the child and the failed `dup2` action it refuses; the rest is
 * layout. The poll loop is the cost of not deadlocking against a child that writes before
 * it has read everything. The budget is the next 256-byte boundary, leaving 158.
 *
 * **Raised to 4,864 for `spawnWithFds`**, measured **4,726 bytes** on 2026-10-31 with
 * clang 18.1.3 on linux-x64, from 4,514 at the head it started from: under
 * `-ffunction-sections`, `nish_spawn_with_fds` 178 (the 64-descriptor bound and the
 * `F_DUPFD_CLOEXEC` copies above every target, which make self-dups and collisions one
 * case, docs/security/runtime.md RT-40) and `nish_spawn_start` 365 to 380 for the base its
 * `dup2` actions count from. It is `spawn` with descriptors handed on, so it belongs beside
 * `nish_spawn_start`, which it reuses. The budget is the next 256-byte boundary, leaving 138.
 *
 * **Raised to 5,376 for `spawnPipedWithin`**, measured **5,225 bytes** on 2026-11-11 with
 * clang 18.1.3 on linux-x64, from 4,858 on `main`: under `-ffunction-sections`, the
 * capture loop moved into `nish_spawn_piped_within` at 1,444 (1,089 as
 * `nish_spawn_piped`), the deadline read on the monotonic clock, the `poll` wait it
 * bounds, the SIGKILL and the `WNOHANG` reap with its doubling nap that keep the final
 * wait inside the deadline (docs/security/runtime.md RT-49), and `nish_spawn_piped` is a
 * 9-byte call with no deadline. One loop serves both, so `spawnPiped` costs nothing
 * twice. The budget is the next 256-byte boundary, leaving 151.
 *
 * **Raised to 5,888 for WP44's streaming reads** (`fileOpen`, `fileReadAt`, `fileSize`,
 * `fileClose`, docs/wp44-streaming-files.md), measured **5,705 bytes** on 2026-11-11 with
 * clang 18.1.3 on linux-x64, from 5,225 with `spawnPipedWithin` in: under
 * `-ffunction-sections`, `nish_file_open` 169 (the empty-or-NUL path refusal, the `fstat`
 * regular-file test and the close of what it refuses), `nish_file_read_at` 115 (the `pos` refusal and the `EINTR` retry),
 * `nish_file_size` 50, `nish_file_close` 27 (each before the refusal of a negative descriptor,
 * -9 before the call, which WASI would otherwise answer -22, which added 26 across the three) and `nish_fs_err` 96, the errno table by name
 * that gives Darwin and WASI Linux's numbers (its 76-byte jump table is `.rodata`). They
 * are file reads beside `nish_read_into`, and §7 links them into a WASI build
 * through this file, so they are here rather than in a unit of their own. The budget is the
 * next 256-byte boundary, leaving 183. The 480 bytes are the same before and after
 * `spawnPipedWithin` (5,338 from 4,858 without it).
 *
 * The file measures **5,761 bytes** on 2026-11-12, same toolchain: 5,791 after the
 * exec grant's identity check (#1447), then 30 given back when a spawn under an exec
 * allowlist was handed whole to `runtime-sandbox.c`. The ceiling stands, leaving 127.
 *
 * **5,782 bytes** on 2026-11-24, same toolchain (`.text` 5,750 plus `.text.unlikely.`
 * 32): `nish_file_close` tells `runtime-host.c` when the descriptor it closes is the
 * signal pipe (a weak call to `nish_signal_fd_closing`, so that this file still links
 * beside only `runtime.c` and `runtime-text.c`), +21. The ceiling stands, leaving 106.
 *
 * **Raised to 6,144 for the path builtins' errno** (#2888: the `Result` forms of
 * `mkdirSync`, `readdirSync` and `realpathSync`), measured **5,999 bytes** on 2026-12-07, same toolchain, from
 * 5,840 at the merge-base (#2903 grew the file past the 5,782 above without recording
 * it): under `-ffunction-sections`, `nish_mkdir_status` 63, `nish_readdir_list` 413 and
 * `nish_realpath_into` 85 carry the errno out, and `nish_mkdir` (39 → 13), `nish_readdir`
 * (388 → 27) and `nish_realpath` (39 → 27) become calls that keep their old answers, +162
 * across the six against the file's +159. The old entries stay until a follow-up
 * removes them (#2890 removed only the `…Result` names). The budget is the next 256-byte boundary,
 * leaving 145.
 *
 * **5,972 bytes** on 2026-12-11, same toolchain, from 5,999: `readFileBytesSync` is
 * gone (#2604), and `nish_read_file_bytes` with it, -27. Its replacement
 * `readBytesSync` was already `nish_read_bytes`. The ceiling stands, leaving 172.
 */
const RUNTIME_OS_TEXT_BUDGET = 6144
/**
 * Ceiling on the same `runtime.c` compiled with `-DNISH_THREADS=1`, which is the build
 * `--threads` links (WP20 T0): the arena and the RNG seed become `_Thread_local`.
 *
 * Measured 3,605 bytes on 2026-09-12 with clang 18.1.3 on linux-x64, 125 more than the
 * default build and 21 *above* `RUNTIME_TEXT_BUDGET` — which is exactly why it needs a
 * number of its own instead of sharing one. The default measurement cannot see this
 * configuration, so without a row of its own the threads build's code size was ungated
 * while the gate stayed green: `--threads` is a flag a user passes, not a experiment, and
 * `_Thread_local` storage is the kind of thing that grows quietly.
 *
 * It is deliberately a *separate* ceiling rather than a raised shared one. Making the core
 * budget 3,840 to cover both would give the default build 360 bytes of room it has no
 * business having, and the point of the split was that a number should mean one thing.
 *
 * Raised by 20, to 3,860, by #611: the first-panic claim (measured 3,826 with it, under the
 * old 3,840) and then the `EINTR` retry in `nish_write` (34 bytes, as above), measured
 * 3,860 on 2026-10-16 with clang 18 on linux-x64, and then 3,885 with the newline's retry
 * and `nish_die` writing through the same loop (as above). The raise is what was measured
 * and no more, as `nish_wipe`'s was.
 *
 * Raised by 14, to 3,899, for `nish_fatal_exit` (as above), measured 3,899 against 3,885
 * on 2026-10-23 with clang 18 on linux-x64.
 *
 * Lowered by 1,961, to 1,938, by WP50 stage 4's move of strings and number formatting to
 * `runtime-text.c` (as above): measured 1,938 against 3,710 before it on 2026-11-08 with
 * clang 18.1.3 on linux-x64.
 *
 * Raised by 87, to 2,025, by ASYNC-15's carved chunk (as above), measured 2,025 against
 * 1,938 on 2026-11-09 with clang 18.1.3 on linux-x64.
 *
 * Raised by 290, to 2,300, for growing an array where it is and the reuse cap (as above),
 * measured 2,300 against 2,010 on 2026-11-17 with clang 18.1.3 on linux-x64.
 *
 * Raised by 504, to 2,804, for `nish_panic_chain` (as above), measured 2,804
 * against 2,300 on 2026-12-03 with clang 18.1.3 on linux-x64.
 *
 * Raised by 73, to 2,877, for `nish_write`'s line buffer (as above), measured 2,877
 * against 2,804 on 2026-12-22 with clang 18.1.3 on linux-x64.
 *
 * Raised by 308, to 3,185, for the panic hook and `nish_init` (as above): 279, and 29
 * for the thread-local flag that lets a hook that panics end the process, measured
 * 3,185 against 2,877 on 2026-12-25 with clang 18.1.3 on linux-x64.
 *
 * Raised by 27, to 3,212, for `nish_wipe`'s 16-byte stores (as above), measured 3,212
 * against 3,185 on 2027-01-01 with clang 18.1.3 on linux-x64.
 */
const RUNTIME_THREADS_TEXT_BUDGET = 3212
/**
 * Ceilings on the sum of the `.text*` sections of `clang -Oz -DNISH_ARENA_RANGE=1 -c
 * runtime/runtime.c`, alone and with `-DNISH_THREADS=1`: the compact-class runtime of
 * WP48 stage 1 (docs/wp48-ref32-classes.md §3.3), which `scripts/build.sh --arena-range`
 * links only for a program with a compact class. It adds the reservation of the 15 GiB
 * range before main, the power-of-two classes from 4 KiB to 2 MiB with a free list each
 * under one lock, the exhaustion panic, the chunk frees that tell a range chunk from a
 * malloc'd one by its address, and the 8-byte realign of `off` in `nish_alloc_struct`.
 * The default rows above do not move: the objects are byte-identical to the ones before
 * the variant existed.
 *
 * Measured 2,299 and 2,517 on 2026-11-17 with clang 18.1.3 on linux-x64, against 1,805
 * and 2,010 for the default build the same day. The ceilings are the measurements, so
 * any growth of the variant is a decision recorded here.
 *
 * Raised to 2,353 and 2,571 (54 more each) the same day by RT-55, RT-56 and RT-57
 * (docs/security/runtime.md): the realign of the mark in `nish_arena_keep`, the panic
 * that names a refused fixed mapping, the debug fault handler's first-page window, and
 * the exhaustion check's guard against a test size under one span. The default rows
 * still measure 1,805 and 2,010.
 *
 * Raised to 2,695 and 2,917 the same day by the merge of growing an array where it is
 * (#1697) and RT-58: `nish_array_grow_here`, which the default rows above took for 289
 * and 290, and its guard that copies an array out of a range chunk instead of passing
 * the chunk to `realloc`, 53 and 56 more. Measured 2,695 and 2,917 against 2,094 and 2,300 for the
 * default build, which is byte-identical to main's.
 *
 * Raised to 3,188 and 3,421 (493 and 504 more) for `nish_panic_chain` (as above),
 * measured on 2026-12-03 with clang 18.1.3 on linux-x64 against 2,695 and 2,917.
 *
 * Raised to 3,261 and 3,494 (73 more each) for `nish_write`'s line buffer (as above),
 * measured on 2026-12-22 with clang 18.1.3 on linux-x64 against 3,188 and 3,421.
 *
 * Raised to 3,581 and 3,802 (320 and 308 more) for the panic hook and `nish_init` (as
 * above), measured on 2026-12-25 with clang 18.1.3 on linux-x64 against 3,261 and
 * 3,494.
 *
 * Raised to 3,608 and 3,829 (27 more each) for `nish_wipe`'s 16-byte stores (as
 * above), measured on 2027-01-01 with clang 18.1.3 on linux-x64 against 3,581 and
 * 3,802.
 */
const RUNTIME_RANGE_TEXT_BUDGET = 3608
const RUNTIME_RANGE_THREADS_TEXT_BUDGET = 3829
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c
 * runtime/runtime-parallel.c` -- the half that divides a range of work across
 * threads (WP20 T1, the stage under wp29's surface).
 *
 * Two rows, for the same reason the two above are two: the file compiles in both
 * configurations and they are not the same file. Without `-DNISH_THREADS` it is the
 * sequential fallback and measured **49 bytes** on 2026-09-18 with clang 18.1.3 on
 * linux-x64 -- one bounds test, a call, and the cached CPU count -- and the 207 bytes
 * of slack under the 256-byte boundary are not room to spend: the point of gating the default build is
 * that nothing but a fallback belongs in it, so a commit that needs the room has put
 * code on the path a program which never spawns still links.
 *
 * Raised to 320 by wp29 P2, measured **286 bytes** on 2026-09-27 with clang 18.1.3 on
 * linux-x64: a scope's tasks exist in this configuration too — filed by
 * `nish_scope_spawn` and run, on the calling thread, by `nish_scope_join` — because a
 * task stores its answer when its scope joins in every build, and a build that stored
 * it at the spawn instead would give a program that reads its destination early a
 * different answer. That is the fallback's own semantics rather than room spent, and
 * 34 bytes of slack are left, not 207.
 *
 * wp29 P3 adds `nish_mutex_wait`, a lock's contended path, which every configuration
 * defines so that a `nish/threads` program links on WASI too: measured **304 bytes** on
 * 2026-10-11 with clang 18.1.3 on linux-x64, 18 more, inside the same ceiling.
 *
 * Raised to 768 by wp29 P3's channels, measured **597 bytes** on 2026-10-11 with clang
 * 18.1.3 on linux-x64 (304 before them, with P3's `nish_mutex_wait`): `nish_channel_send`,
 * `nish_channel_count` and `nish_channel_receive` and the helper that makes a channel's
 * buffer on first use. A channel's buffer lives outside every arena in every build,
 * because a value sent outlives its sender's arena whether the sender ran on a thread of
 * its own or, as here, on the calling thread at the join, so the fallback carries all of
 * it but the lock and the wait. The ceiling is the next 256-byte boundary above the
 * measurement, as every ceiling here was set.
 *
 * The worker pool measured **610 bytes** on 2026-10-11 with clang 18.1.3 on linux-x64,
 * 13 more, inside the same ceiling: `nish_pool_disable`, which a Node addon's shim
 * calls whatever the build, and which does nothing in this one. The pool itself is
 * `-DNISH_THREADS` only.
 */
const RUNTIME_PARALLEL_TEXT_BUDGET = 768
/**
 * Ceiling on the same file with `-DNISH_THREADS=1`, which is the build `--threads`
 * links: the partitioner, the worker trampoline, `pthread_create`/`join` and the
 * nesting guard.
 *
 * Measured 482 bytes on 2026-09-18 with clang 18.1.3 on linux-x64. This is the number
 * that made the file a third translation unit rather than a third of `runtime-os.c`,
 * which had 29 bytes of its ceiling left: 482 bytes of partitioner does not fit in 29,
 * and raising the syscall half's ceiling to hold it would have moved the number a
 * reader sees for "the operating-system surface" for a reason that has nothing to do
 * with the operating system. Section GC means a program that runs nothing in parallel
 * pays none of it, and `examples/hello.ts` is checked to be the same size to the byte.
 *
 * Raised to 1,024 by wp29 P2, measured **901 bytes** on 2026-09-27 with clang 18.1.3 on
 * linux-x64: the 419 bytes are a scope's tasks — `nish_scope_spawn`, which copies a
 * task's payload into a list of its own, `nish_scope_join`, which runs a scope's tasks
 * one thread each and joins them, and the worker that frees each thread's arena. They
 * are this file's subject, the language's other way of dividing work across threads,
 * and a program that never opens a scope still pays none of it.
 *
 * wp29 P3's `nish_mutex_wait` measured **954 bytes** in all on 2026-10-11 with clang
 * 18.1.3 on linux-x64, 49 more for the spin and the yield, inside the same ceiling.
 *
 * Raised to 1,536 by wp29 P3's channels, measured **1,403 bytes** on 2026-10-11 with clang
 * 18.1.3 on linux-x64 (954 before them, with `nish_mutex_wait`): the same three entry
 * points as the fallback's row above, with the mutex and condition variable that let a
 * receiver wait for a sender on another thread.
 *
 * Raised to 2,816 by the worker pool, measured **2,660 bytes** on 2026-10-11 with clang
 * 18.1.3 on linux-x64 (1,403 before it). The 1,257 bytes are three things. The pool:
 * workers started once and parked, a first-in-first-out queue the caller drains too,
 * the spin before a thread parks, the arena rewound after each job, the fork handler,
 * and the per-call threads it keeps for an addon (`nish_jobs_run` is 542 bytes and the
 * drain loop it shares with the workers 271).
 * The core count: the affinity mask, the cgroup v2 quota read up the hierarchy, and
 * `NISH_NUM_THREADS` (`nish_cpu_count` went from 48 bytes to 532 with them). And the
 * small pieces that route a region and a join through the queue. They are this file's
 * subject, and they took a divided region from ~100 us to ~10 us (docs/wp20-threads.md
 * §8e). A program that never divides a region or joins a scope still pays none of it.
 *
 * threads-complete's copy-at-join measured **2,665 bytes** on 2026-10-16 with clang
 * 18.1.3 on linux-x64, 5 more, inside the same ceiling: the copies themselves are
 * `runtime-cross.c`'s, below.
 *
 * threads-complete's adoption measured **2,695 bytes** on 2026-10-16 with clang 18.1.3
 * on linux-x64, 30 more, inside the same ceiling: the two `mallopt` calls with which
 * the pool's first start fixes glibc's trim and mmap thresholds, so that an arena's
 * release no longer hands a task's 1 MB temporary back to the kernel and faults it in
 * again on the next call (200 such tasks: 314 ms at one thread before, 48 ms after).
 * Only under glibc: WASI and darwin compile none of it.
 *
 * Its idle trim measured **2,805 bytes** on 2026-10-17 with clang 18.1.3 on linux-x64,
 * 110 more, inside the same ceiling: a worker that freed an arena larger than one chunk
 * waits for its next job with a one-second timeout and calls `malloc_trim(0)` when it
 * runs out, so a parked pool hands a burst's temporaries back to the kernel (an idle
 * 68 MB after ten rounds of 8 tasks that each build 16 MB, 52 MB with the trim).
 *
 * Raised to 2,944 by the trim reaching the workers' arenas, measured **2,900 bytes** on
 * 2026-10-17 with clang 18.1.3 on linux-x64, 95 more: `malloc_trim(0)` cuts back only
 * the main arena's top, and a worker's arena keeps a burst's top below the 64 MB trim
 * threshold, so the parked worker lowers the threshold, frees a 16 MB block through its
 * own arena and then trims, and the next region restores the threshold
 * (`nish_pool_drain` 381 → 441 bytes, `nish_jobs_run` 572 → 607). Four maps of 1.2
 * million strings on four threads idled at 82 MB before and 2.3 MB after
 * (`tests/link/par_map_idle`), the ten rounds of 16 MB tasks at 52 MB and 2.3 MB. The
 * file had nothing to give: the bytes are the pool's, and dropping the 64 MB threshold
 * instead cost the bursts it was set for (586-700 ms against 440-466 ms on the 1.2
 * million strings).
 *
 * Raised to 3,328 by threads-followups' dynamic pieces, measured **3,097 bytes** on
 * 2026-10-20 with clang 18.1.3 on linux-x64 (2,900 before them), 197 more: a divided
 * region is cut into up to eight pieces a thread, which the threads claim one at a
 * time off an atomic counter (`nish_par_run` 21 → 102 bytes, with `nish_par_piece` 49
 * and `nish_par_run_lead` 21 new, `nish_parallel_range` 245 → 280), and a worker
 * rewinds its arena between pieces. On bench/par-heavy.ts at four threads they took the
 * median from 846 ms to 792 ms (15 interleaved rounds; the copy band 834-846), the
 * slowest thread no longer holding the join a quarter of each region. The fallback's
 * row above is unchanged at 610 bytes: none of it is compiled there.
 *
 * **Lowered to 2,560 by WP34 N12**, measured **2,522 bytes** on 2026-10-20 with clang
 * 18.1.3 on linux-x64, 575 fewer: the CPU count's reading (the affinity mask, the cgroup
 * v2 quota and `NISH_NUM_THREADS`) moved to runtime-os.c as `nish_cpu_online`, which
 * `availableParallelism` calls in every build, and `nish_cpu_count` here keeps only its
 * cache and the call. The ceiling comes down with it, to the next 256-byte boundary
 * above the measurement, so the room the move freed is not left for something else.
 * WP37's `nish_cpu_prime` and the ceiling `nish_cpu_count` clamps to took it to
 * **2,558 bytes** on 2026-10-24, 2 under the ceiling.
 *
 * WP37's `nish_cpu_prime` measured **2,558 bytes** on 2026-10-24 with clang 18.1.3 on
 * linux-x64, 39 more than the 2,519 the file measured before it: the call `--sandbox`
 * makes to read the CPU count before Landlock closes /sys/fs/cgroup, kept as a ceiling
 * that the first region's fresh read (which sees `NISH_NUM_THREADS`, unset while
 * `.preinit_array` runs) may lower. The fallback above measured 608, 1 more, inside its
 * ceiling.
 *
 * **Raised to 2,896 by `scopeWithStack`**, measured **2,881 bytes** on 2026-10-31 with
 * clang 18.1.3 on linux-x64, 323 more: a scope with a stack runs each task on a thread of
 * its own made with that stack, the size rounded to the page and a guard page below it
 * (`nish_jobs_run_sized`, 256 in `.text.unlikely`), and `nish_stack_fail` (51, cold) ends
 * the program when one cannot be started, saying whether the system was out of threads
 * or memory. Both are out of line and cold, so `nish_scope_join`, which
 * `-ffunction-sections` sizes at 133 against 117 before, gains only the load of the
 * scope's stack and a predicted branch. Inlined, the sized path made it 328. A thread per
 * task reuses the unpooled path's `nish_job_thread`; a queue that a CPU-count of sized
 * threads shared measured 3,166. The fallback measured 608, unchanged.
 *
 * **Raised to 3,148 by `s.join()`** (#2592), measured **3,132 bytes** on 2026-12-05 with
 * clang 18.1.3 on linux-x64, 251 more: a thread that cannot be started is the join's
 * `Err(errno)` instead of the end of the program, so `nish_stack_fail` (51) goes and the
 * start becomes all or nothing. Each sized thread waits at a gate (`nish_sized_thread`,
 * 80) until every one is created, and `nish_jobs_run_sized` (256 → 431, still cold)
 * allocates the threads' starts, opens or calls off the gate and returns the errno.
 * `nish_scope_try_join` is 175 against `nish_scope_join`'s 133: the freeing of a failed
 * scope's tasks and the status; the emitted exit join is a 5-byte call to it.
 *
 * Measured **3,147 bytes** on 2026-12-19 with clang 18.1.3 on linux-x64, 15 more and
 * still under the ceiling: `nish_parallel_range` (280 → 295) rounds a grain-capped piece
 * count down to a multiple of the threads (#3442).
 */
const RUNTIME_PARALLEL_THREADS_TEXT_BUDGET = 3148
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-cross.c`
 * -- the copies at a join (threads-complete's copy-at-join): `nish_cross_out` and
 * `nish_cross_in`, which copy a task's or a chunk's `string` or scalar array out of the
 * arena it was made in and into the one that takes it, `nish_cross_send`, which copies
 * every string a `Channel<string>` sends, `nish_cross_keep`, which moves a map's element
 * into its chunk's transfer block as the chunk loop rewinds the arena,
 * `nish_cross_begin`, `_end` and `_adopt`, which open a chunk's transfer list and link
 * its blocks into the caller's arena, and `nish_guard_keep` with the set of the copies a
 * `Mutex` owns.
 *
 * Measured **1,170 bytes** on 2026-10-16 with clang 18.1.3 on linux-x64. A copy-out first
 * collects the arena's spans since the mark and sorts them, so that a map's million
 * slots each take a binary search rather than a walk of every chunk. Every configuration
 * defines them, because a task's arena is rewound once it has returned whether it ran on
 * a thread of its own or on the calling thread at the join. An eighth translation unit
 * rather than more of `runtime-parallel.c`: folded in, they took that file from 610
 * bytes to 1,786 against its ceiling of 768, and the rule gives a separate area a file of
 * its own with its own measured ceiling, and raises a ceiling only for an addition to the
 * file's own area. A program that sends, answers or guards no string pays none of it. The
 * budget is the next 256-byte boundary above the measurement, as every ceiling here was
 * set.
 *
 * threads-complete's adoption measured **1,196 bytes** on 2026-10-16 with clang 18.1.3
 * on linux-x64, 26 more, inside the same ceiling. A map's answers are no longer copied
 * out of the worker's arena range by range and copied in again at the caller: each
 * element is moved once, into a transfer block, and the caller links the blocks into its
 * own chunk list (`nish_cross_adopt`), as `nish_cross_in` now links a task's answer of
 * 64 KB or more. That retired the `_range` pair and the sorted span table, and paid for
 * the transfer list and the adoption.
 *
 * The copy-back join measured **1,427 bytes** on 2026-10-17 with clang 18.1.3 on
 * linux-x64, 231 more, and the ceiling moves to 1,536. Every chunk took a 64 KB block
 * however little it kept, and adopting it left the caller's current chunk behind, so a
 * small map run in a loop grew without bound (`link/par_map_join_small`). Blocks now
 * start at 4 KB and double to 64 KB, each records what it used when its chunk ends, and
 * a join that kept under 64 KB in all copies its elements into the caller's arena and
 * frees the blocks rather than adopting them.
 *
 * The one-thread rewind measured **1,552 bytes** on 2026-10-20 with clang 18.1.3 on
 * linux-x64, 108 more than the 1,444 it sat at, and the ceiling moves to 1,664.
 * `nish_cross_keep` rewinds through `nish_rewind`, inlined (262 → 370): when an
 * element's body grew a 64 KB chunk past a mark at the end of a full one, the chunk is
 * kept, emptied, rather than freed, so a map at one thread stops doing a `malloc` and a
 * `free` per element. 1M short strings at `NISH_NUM_THREADS=1` went from 72.8 ms to
 * 54.9 ms, inside the loop's 56.4–57.6 ms band.
 *
 * The compact-class runtime (`-DNISH_ARENA_RANGE=1`, WP48 stage 1) measured **1,571
 * bytes** on 2026-11-17 with clang 18.1.3 on linux-x64, 13 more than the default build's
 * 1,558, for the 8-byte realign of `off` before a copy is bumped into the arena. It
 * shares this ceiling, as its threads build shares the one below (1,648 against 1,637).
 */
const RUNTIME_CROSS_TEXT_BUDGET = 1664
/**
 * Ceiling on the same file with `-DNISH_THREADS=1`: measured **1,235 bytes** on
 * 2026-10-16 with clang 18.1.3 on linux-x64, 65 more than the row above for the lock
 * `nish_guard_keep` takes over the set of a `Mutex`'s copies, which another thread's
 * guard may be changing.
 *
 * threads-complete's adoption measured **1,277 bytes** on 2026-10-16 with clang 18.1.3
 * on linux-x64, 42 more, inside the same ceiling: the row above's change, with the
 * chunk's transfer state thread-local here, which takes 16 bytes more to reach than
 * the row above's plain static.
 *
 * The copy-back join measured **1,508 bytes** on 2026-10-17 with clang 18.1.3 on
 * linux-x64, 231 more, and the ceiling moves to 1,536: the row above's change.
 *
 * The one-thread rewind measured **1,631 bytes** on 2026-10-20 with clang 18.1.3 on
 * linux-x64, 118 more than the 1,513 it sat at, and the ceiling moves to 1,664: the row
 * above's change (`nish_cross_keep` 264 → 382).
 */
const RUNTIME_CROSS_THREADS_TEXT_BUDGET = 1664
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-host.c`
 * -- the wall clock, entropy, a file's modification time and the signal descriptor
 * (WP34 N3): `Date.now`, `crypto.getRandomValues`, `statMtimeSync`, `signalFd` and
 * `readSignal`.
 *
 * Measured **571 bytes** on 2026-09-29 with clang 18 on linux-x64 (`.text` 514 plus
 * `.text.unlikely.` 57, which is the entropy panic): `nish_date_now` 53,
 * `nish_random_fill` 86 and its panic 57, `nish_stat_mtime` 83, `nish_signal_fd` 150,
 * its handler 53 and `nish_read_signal` 89. They are a fourth translation unit rather
 * than more of `runtime-os.c` because that file had 143 bytes of `RUNTIME_OS_TEXT_BUDGET`
 * left and these are 571, and the rule gives a separate area a file of its own with its
 * own measured ceiling, and raises a ceiling only for an addition to the file's own area;
 * `runtime-os.c` is untouched. The budget is the next 256-byte boundary above the
 * measurement, as every ceiling here was set.
 *
 * The signal half is a handler writing to a pipe rather than a `signalfd` on Linux,
 * which measured 503 in all: a `signalfd` hears only a signal blocked in every thread,
 * and a thread already running when `signalFd()` is called keeps its own mask, so the
 * cheaper form ended the process when the signal landed there (`test_host_signal_threads`
 * in tests/runtime-test.c).
 *
 * **825 bytes** on 2026-11-24 with clang 18.1.3 on linux-x64 (`.text` 768 plus
 * `.text.unlikely.` 57), 764 before, once WP63's batch wait asks whether the signal
 * descriptor exists (`nish_signal_fd_made`, which answers -1 once it is closed) and a
 * close of that descriptor tells this file so (`nish_signal_fd_closing`), +61 between
 * them, so that a loop holding only ring slots and that descriptor can wait on its ring
 * directly (the ceiling stands at 1,024, leaving 199).
 *
 * **845 bytes** on 2026-11-28 with clang 18.1.3 on linux-x64, 825 before, once
 * `crypto.tryGetRandomValues` (examples-strict S7e) shares the fill: the loop moves into
 * `nish_random_draw`, which answers false where it called the panic, and
 * `nish_random_try_fill` answers it, +20 between them; the ceiling stands at 1,024,
 * leaving 179.
 *
 * **772 bytes** on 2026-12-01 with clang 18.1.3 on linux-x64, all `.text`, 845 before,
 * once `crypto.getRandomValues` answers a `Result` and its twin is gone: one
 * `nish_random_fill` answers 0 or a positive errno, and the panic, its `.text.unlikely.`
 * and `nish_random_try_fill` go, -73; the ceiling stands at 1,024, leaving 252.
 *
 * **866 bytes** on 2026-12-07 with clang 18.1.3 on linux-x64, all `.text`, 772 before,
 * for the stat builtins' errno (#2889: the `Result` forms of `statMtimeSync` and
 * `lstatOwnerModeSync`):
 * under `-ffunction-sections`, `nish_stat_mtime_into` 97 and `nish_lstat_owner_mode_into`
 * 67 carry the errno out, and `nish_stat_mtime` (87 → 30) and `nish_lstat_owner_mode`
 * (50 → 37) become calls to them that keep their answers, +94 across the four. The old
 * entries stay until a follow-up removes them; the ceiling
 * stands at 1,024, leaving 158.
 *
 * **1,142 bytes** on 2027-01-01 with clang 18.1.3 on linux-x64, all `.text`, 866 before,
 * for `fileOpenNoLinks` and `fileMtime`: under `-ffunction-sections`,
 * `nish_file_open_no_links` 187 (the empty-or-NUL path refusal, the `openat2` system call
 * and the `fstat` regular-file test) and `nish_file_mtime` 89. They are here and not in
 * `runtime-os.c` because they are this file's two subjects, who owns a path and when a file
 * changed. The ceiling goes from 1,024 to 1,280, leaving 138.
 */
const RUNTIME_HOST_TEXT_BUDGET = 1280
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-net.c`
 * -- the sockets of `nish:net` (WP34 N5): `netAddress`, `netLocalPort`, `tcpListen`,
 * `tcpListenFlags`, `tcpAccept`, `netRead`, `netWrite`, `netShutdown`, `netClose` and
 * `netSetOption` and `netMss`, then `udpBind`,
 * `udpSendTo` and `udpRecvFrom`, then the readiness loop: `pollCreate`, `pollAdd`,
 * `pollModify`, `pollRemove` and `pollWait`, then the Unix-domain calls: `unixListen`,
 * `unixListenMode`, `unixConnect`, `unixAccept` and `unixSocketPair`, then the
 * descriptor calls: `sendFd`, `recvFd` and `peerCredentials`.
 *
 * Measured **853 bytes** on 2026-09-29 with clang 18 on linux-x64, all of it `.text`,
 * **1,782 bytes** on 2026-09-30 once UDP, its segmentation offload and its ECN
 * control messages were added (the ceiling went from 1,024 to 2,048), and
 * **2,071 bytes** the same day once the epoll loop was added (2,048 to 2,304), and
 * **2,335 bytes** on 2026-10-20 once `tcpListenFlags` and its `SO_REUSEPORT` were
 * added (2,304 to 2,560), and **2,588 bytes** on 2026-10-29 once `netSetOption` and
 * its five-option whitelist were added (2,560 to 2,816), and **2,797 bytes** on
 * 2026-10-30 once `netMss` was added, inside the same ceiling, and **3,841 bytes**
 * on 2026-10-31 once the Unix-domain calls were added (2,816 to 4,096): most of the
 * growth is the stale-socket probe and the unlink on each failure after a bind. It
 * measured **4,511 bytes** on 2026-10-31 with clang 18.1.3 on linux-x64 once the
 * descriptor calls were added (4,096 to 4,608): under `-ffunction-sections`,
 * `nish_recv_fd` 318 (the control buffer for eight descriptors and the loop that keeps
 * the first and closes the rest), `nish_send_fd` 188, `nish_peer_credentials` 109 and
 * `nish_unix_only` 55, the family check the three share, leaving 97, and **4,619
 * bytes** on 2026-11-02 once `tcpListenFlags` flag 4 was added (4,608 to 4,864): the
 * two-instruction classic BPF program that steers a connection to the listener bound
 * in the place of the CPU that received it, its `SO_ATTACH_REUSEPORT_CBPF` call and
 * the flag checks. It went into `nish_net_bound`, sharing its close on failure, with
 * the program as static data; a separate attach function measured 4,684, and attaching
 * before the bind or inside the stream clause saved nothing under 4,608.
 * **4,879 bytes** on 2026-11-12 once `udpBind` flag 4 was added (4,731 to 5,120): the
 * seven-instruction classic BPF program that hands a QUIC datagram to the group's socket
 * at its DCID byte 0 modulo the group's count (docs/h3-multicore.md), copied from static
 * data so the count can be patched in, its attach, and the flag word's checks; as built
 * on the stack the program measured 4,893.
 * They are a fifth translation unit rather than more of `runtime-host.c` because the
 * surface grows -- UDP and the readiness loop were the second and third slices of N5,
 * and each raised this ceiling alone, with a fresh measurement in docs/wp7-runtime.md -- and
 * the rule gives a separate area a file of its own with its own measured ceiling, and
 * raises a ceiling only for an addition to the file's own area. The budget is the next
 * 256-byte boundary above the measurement, as every ceiling here was set.
 * **10,869 bytes** on 2026-11-16 once WP63 S2's ring slot layer was added (5,120 to
 * 11,008): the slot tables that give a ring connection a descriptor-shaped handle, the
 * dispatch of every socket call on a slot to runtime-uring.c, the readiness loop's
 * drain of ring completions, the send backpressure and close of a slot, the fallback
 * to epoll whenever the probe or a set's open fails (NURING-20, NURING-22), and the room
 * left for epoll's events when ring slots fill the batch (NURING-18). It is an
 * addition to this unit's own area, so the rule above raises the ceiling, and
 * a unit of its own would save nothing: `nish_net_poll` and every socket call
 * branch on the handle kind, so any program that uses `nish:net` links the slot layer
 * from whichever file holds it, and the speed build's full LTO optimises across the
 * units either way. The split would add a sixth budget and a cross-unit interface for
 * no smaller program and no faster one.
 * **11,190 bytes** on 2026-11-18 once WP63 ring gaps gave `netShutdown` and `netMss` a
 * slot path (11,008 to 11,264; main measured 10,994): `nish_net_shutdown`'s slot branch,
 * which decodes the handle and queues the shutdown behind the slot's sends (+169),
 * `nr_send`'s refusal after a write shut (+11), and `nish_net_mss`'s explicit `-1` on a
 * slot (+16), NURING-39. It stays here for the reason above. The budget is the next
 * 256-byte boundary, leaving 74.
 * **12,593 bytes** on 2026-11-24 with clang 18.1.3 on linux-x64, 11,190 before, once
 * `pollWaitBatch` and the direct ring wait landed (11,264 to 12,800):
 * `nish_poll_wait_batch` and its batch loop, which waits on the one live ring set for
 * `minEvents` completions or `maxWaitMs`, and the check that sends a loop holding only
 * ring slots and at most the signal descriptor to its ring rather than through the
 * eventfd and epoll (NURING-45 on), with the batch's check that its loop holds a ring
 * source (NURING-47) and the note of a closed signal descriptor (NURING-48). It stays
 * here for the reason above.
 * **13,003 bytes** on 2026-11-24 with clang 18.1.3 on linux-x64, 12,593 before, once a
 * ring listener prints its counters on `SIGUSR1` under `NISH_URING_STATS` (12,800 to
 * 13,056): `nr_stats_print` 106, the `uring-stats` line; `nr_stats_signal` 11, the
 * handler, which only sets a flag; `nr_pump_all` 65 to 140, which prints the lines once
 * the flag is set; `nish_tcp_listen_flags` +194, which reads the variable and installs
 * the handler when the first ring listener opens; and `nish_net_close` +24, the `close`
 * line. The budget is the next 256-byte boundary, leaving 53.
 * **13,290 bytes** on 2026-11-25 with clang 18.1.3 on linux-x64, 13,014 on `main` before,
 * once a ring set keeps its receive queues for reuse and a drained slot leaves the ready
 * list at once (13,056 to 13,312): `nr_rbuf_give` 114, which keeps a first-size queue
 * on the set's stack of 4,096 rather than freeing it; `nr_pump` +66, which takes one
 * from it; `nish_net_close` +53, which gives the slot's back and frees the stack with
 * its set; `nish_net_read` +44, which gives a drained queue back and unlists the slot.
 * The budget is the next 256-byte boundary, leaving 22.
 * **13,435 bytes** on 2026-11-26 with clang 18.1.3 on linux-x64, 13,290 on `main` before,
 * once a listener may ask for wide rings, `NET_LISTEN_RING_WIDE`, and a set splits its
 * handles by its rings' width (NURING-54; 13,312 to 13,568): `nish_tcp_listen_flags`
 * +107, the new flag's check and, with `nr_open` inlined, the split's width found from
 * the slots; `nr_slots` +19, the wide cap; `nr_decode` +18, the set's split read before
 * the ring; `nish_net_ring_premake` +2. The budget is the next 256-byte boundary, leaving
 * 133.
 * **13,588 bytes** on 2026-12-01 with clang 18.1.3 on linux-x64, 13,435 on `main` before,
 * once a ring listener may accept from eight `SO_REUSEPORT` listeners of its port,
 * `NET_LISTEN_RING_SPREAD` (NURING-57; 13,568 to 13,824): `nish_tcp_listen_flags` +122,
 * the flag's check and the seven listeners bound and handed to the set; `nish_net_close`
 * +31, which closes them with it. The budget is the next 256-byte boundary, leaving 236.
 * **13,638 bytes** on 2026-12-02 with clang 18.1.3 on linux-x64, 13,588 on `main` before,
 * once a set lays its handles out by shift and mask (NURING-54): `nish_tcp_listen_flags`
 * +71, the slot field's width and masks found once with `nr_open` inlined; `nr_decode`
 * -23, a shift and two masks where it divided; `nish_tcp_accept` +2. The budget is
 * unchanged, leaving 186.
 * **13,632 bytes** on 2026-12-02 with clang 18.1.3 on linux-x64, 13,638 before, once
 * `nr_decode` drops its ring-index range test, which the layout makes unreachable
 * (NURING-54): `nr_decode` -6. The budget is unchanged, leaving 192.
 * **13,891 bytes** on 2026-12-04 with clang 18.1.3 on linux-x64, 13,669 on `main` before
 * (`nr_stats_print` +45 there, NURING-61), once a ring listener may reserve its rings at
 * startup, `NET_RING_RESERVE` (NURING-62; 13,824 to 14,080): `nish_net_set_option` +222,
 * which takes option 6 on a ring listener and inlines `nr_reserve`, the call to the ring
 * layer and each reserved ring's connection records allocated and written a page at a
 * time. Raised to the next 256-byte boundary, leaving 189.
 *
 * **15,431 bytes** on 2026-12-04 with clang 18.1.3 on linux-x64, 13,891 on `main` before,
 * once a ring receive of at least 1,024 bytes into an empty queue stays in the ring's
 * buffer as a view that `netRead` copies from once (NURING-63; 14,080 to 15,616):
 * `nr_view_receive` 350, `nr_read_views` 267, `nr_views_spill` 212, `nr_view_drop` 139
 * and `nr_views_drop` 38; `nr_pump` +183, the DATA dispatch's view branch; `nr_poll_wait`
 * +116, the spill before a wait; `nish_net_read` +66, `nish_poll_ctl` +62,
 * `nish_net_close` +57 and `nish_net_shutdown` +44, mostly `nr_touch` inlined (its own
 * copy -41); `nr_rbuf_take` +40; and `nr_bits` +7. The budget is
 * the next 256-byte boundary, leaving 185.
 *
 * **15,704 bytes** on 2026-12-04 with clang 18.1.3 on linux-x64, 15,431 on `main` before,
 * once a batch window's step is one ring enter with the missing pairs as `min_complete`
 * and the window runs in microseconds, `pollWaitBatchUs` (NURING-64): the batch loop
 * +173 (a ring step before its poll(2) fallback, inlined into `nr_poll_wait_batch`),
 * `nr_now_us` 49, the `pollWaitBatch` and `pollWaitBatchUs` entry points 15 and 8,
 * `nr_poll_wait` +31 for the wait's bound in microseconds, 273 in all. With the read in
 * place above merged in the unit measures 15,704, past the 15,616 ceiling: raised to
 * 15,872, the next 256-byte boundary, leaving 168.
 *
 * **17,079 bytes** on 2026-12-07 with clang 18.1.3 on linux-x64, 15,716 on `main` before,
 * once `udpSendBatch` and `udpRecvBatch` send and take many datagrams a call (#2904):
 * `nish_udp_send_batch` 750 and `nish_udp_recv_batch` 613, each checking every range
 * before its first system call and building the kernel's records for up to 64 messages
 * on the stack; nothing else moved. Raised to 17,152, the next 256-byte boundary,
 * leaving 73.
 *
 * **17,221 bytes** on 2026-12-09 with clang 18.1.3 on linux-x64, 17,079 on `main` before,
 * once a pollWait that finds events after a direct wait returns them without another pump,
 * and one about to sleep in epoll first asks each set whether its eventfds were left unread
 * (`nish_uring_fd_arm`) and pumps once more if so (#2957): `nr_poll_wait` 939 → 1,081;
 * nothing else moved. Raised to 17,408, the next 256-byte boundary, leaving 187.
 *
 * **17,079 bytes** on 2026-12-10 with clang 18.1.3 on linux-x64, 17,221 on `main` before,
 * once both of #2957's early returns are reverted (#2961): `nr_poll_wait` 1,081 → 939, its
 * return after a direct wait and its arm before an epoll sleep gone; nothing else moved.
 * Lowered back to 17,152, leaving 73.
 *
 * **17,417 bytes** on 2026-12-11 with clang 18.1.3 on linux-x64, 17,079 on `main` before,
 * once a slot's first queue is 256 bytes with a second cache of 512-byte queues, the pump
 * polls the rings without reading their eventfds and a pollWait reads them before it sleeps
 * in epoll (#3015): `nr_rbuf_take_sz` 100 in place of `nr_rbuf_take` 40; `nr_rbuf_give`
 * 114 → 192, the second cache; `nish_net_close` 897 → 952, `nr_close_listener` inlined and
 * freeing it; `nr_pump` 1,738 → 1,736, `nish_uring_poll` in place of the eventfd reads;
 * `nr_poll_wait` 939 → 1,088, the return with slots ready and nothing to watch, the read of
 * the eventfds and the bound asked again after it; `nr_views_spill` -6, `nish_poll_wait` +2,
 * `nr_poll_wait_batch` +2. Raised to 17,664, the next 256-byte boundary, leaving 247.
 *
 * **17,704 bytes** on 2026-12-18 with clang 18.1.3 on linux-x64, 17,505 on `main` before,
 * once the pump asks the cache for each event's connection record 8 events ahead and a read
 * that drains a slot's request asks for that slot's ring entry (docs/wp63-iouring-net.md
 * §5.7, row H): under `-ffunction-sections`, `nr_pump` 1,728 → 1,870; `nr_prefetch` 45,
 * new; `nish_net_read` 474 → 486. Raised to 17,920, the next 256-byte boundary, leaving
 * 216.
 *
 * **17,393 bytes** on 2026-12-21 with clang 18.1.3 on linux-x64, 17,704 on `main` before,
 * once a connection's state lives in its ring slot's 128-byte record in place of a table
 * of its own (docs/wp63-iouring-net.md §5.9): under `-ffunction-sections`, `nr_pump`
 * 1,870 → 1,724 and `nish_net_set_option` 352 → 188, with `nr_reserve` no longer
 * allocating a table; `nish_tcp_accept` −16, `nr_decode` −7, `nish_net_read` −5;
 * `nish_net_shutdown` +17, `nr_read_views` +4, `nish_poll_ctl` +4. Inside the ceiling,
 * leaving 527.
 *
 * **17,536 bytes** on 2026-12-23 with clang 18.1.3 on linux-x64, 17,393 on `main` before,
 * once `udpSendBatch` takes an ECN mark a message (WP111 S16): under `-ffunction-sections`,
 * `nish_udp_send_batch` 750 → 893, the check of every mark before the first send and the
 * second control message, and nothing else moved. Inside the ceiling, leaving 384.
 */
const NET_TEXT_BUDGET = 17920
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-simd.c`
 * -- the byte searches that read a vector at a time (WP38 S1): `nish_str_index_of_any`
 * and `nish_regex_scan`, their scalar, base and AVX2 paths, the CPU question and the
 * resolvers that pick one.
 *
 * Measured **675 bytes** on 2026-10-09 with clang 18.1.3 on linux-x64, all of it
 * `.text`: the scalar path 105, SSE2 189, AVX2 169, the resolver 203 (the `NISH_SIMD`
 * pin and the `cpuid` question are inlined into it) and the entry point 9, the load
 * and tail call through the stored path. The AVX2 path and the resolver count here
 * because a binary that calls the kernel carries them whatever its CPU. A sixth
 * translation unit rather than more of `runtime.c` because that file had one byte of
 * `RUNTIME_TEXT_BUDGET` left, and the rule gives a separate area a file of its own with
 * its own measured ceiling, and raises a ceiling only for an addition to the file's own
 * area. The budget is the next 256-byte boundary above the measurement, as every ceiling
 * here was set.
 *
 * Measured **2,337 bytes** on 2026-10-23 once `nish/regex`'s match-start scan was
 * added (the ceiling went from 768 to 2,560): the scan's AVX2 path 1,323, its scalar
 * path 202, its resolver 97 and entry point 9; `indexOfAny`'s paths as before, and its
 * resolver 76 now that the CPU question, `nish_simd_choose` 158, serves both. The scan
 * is the same subject as `indexOfAny` -- a byte search a vector at a time, on the same
 * CPU question and `NISH_SIMD` pin -- so it raised this ceiling with a measurement in
 * docs/wp7-runtime.md rather than opening a file of its own.
 *
 * Measured **2,495 bytes** on 2026-10-29 once `Math.floor`, `ceil` and `trunc` took
 * SSE4.1's `roundsd` behind a CPU question (#943): `nish_round_init`, the
 * `NISH_SIMD` pin and the `cpuid` leaf it reads and the three libm pointers it
 * keeps on a CPU without SSE4.1, and the three entry points, each the pointer
 * test, `roundsd` and the indirect jump to libm. It is the same CPU question and pin
 * as the kernels above, so it lives here, inside the ceiling.
 */
const RUNTIME_SIMD_TEXT_BUDGET = 2560
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-aes.c`
 * -- AES-GCM on the CPU's AES instructions (WP38 S5): `nish_aes_hw`, its CPUID
 * question and `NISH_AES` pin, and the four kernels on AES-NI and PCLMULQDQ.
 *
 * Measured **2,532 bytes** on 2026-10-11 with clang 18.1.3 on linux-x64, all of it
 * `.text`: the key schedule with H and its powers 594, one block 84, GCTR 654, GHASH
 * 1,082 and the resolver 118. A seventh translation unit rather than more of
 * `runtime-simd.c`: folded in, the two measured 3,207 bytes against that file's
 * ceiling of 768, and the rule gives a separate area a file of its own with its own
 * measured ceiling, and raises a ceiling only for an addition to the file's own area.
 * Apart, a program that searches text carries no AES and one that speaks TLS no byte
 * search. The budget is the next 256-byte boundary above the measurement, as every
 * ceiling here was set.
 *
 * Measured **2,709 bytes** on 2026-11-13 with the same clang, after AEAD-4
 * (docs/security/crypto-aead.md): `nish_aes_clear`, 95 bytes out of line, zeroes the
 * vector and caller-saved general registers as each kernel tail-calls it, and GHASH
 * packs its middle operands to end a spill (1,155). Inlined into the four kernels
 * the clear measured 2,977. The row is in docs/wp7-runtime.md.
 *
 * Measured **2,650 bytes** on 2027-01-01 with the same clang, after AEAD-4's second
 * fix: GCTR keeps its four blocks in named vectors (692) and GHASH takes its group
 * of four one product at a time (1,062), so neither spills at `-Oz`.
 *
 * Measured **2,704 bytes** on 2027-01-02 with the same clang: GCTR starts on a
 * 64-byte line, which is padding and no instruction.
 */
const RUNTIME_AES_TEXT_BUDGET = 2816
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-sha256.c`
 * -- the SHA-256 block on the CPU's SHA instructions: `nish_sha256_hw`, its CPU
 * question and `NISH_SHA256` pin, and `nish_sha256_compress` on SHA-NI (or the ARMv8
 * SHA-256 instructions on AArch64).
 *
 * Measured **495 bytes** on 2026-10-30 with clang 18.1.3 on linux-x64, all of it
 * `.text`: the guard and the block 341, the resolver 154; the round constants are
 * `.rodata`. Its own translation unit rather than more of `runtime-aes.c`: a program
 * that hashes carries no AES, and the rule gives a separate area a file of its own with
 * its own measured ceiling, and raises a ceiling only for an addition to the file's own
 * area. The budget is the next 256-byte boundary above the measurement, as every ceiling
 * here was set.
 *
 * Raised to **4,544 bytes** on 2026-12-04 with the same clang, for the AVX2 and BMI2
 * block that x86-64 CPUs without SHA-NI run (Skylake-SP, Cascade Lake):
 * `nish_sha256_block_avx2` 3,869 (64 rounds unrolled, as OpenSSL's and Intel's AVX2
 * code are; the 16 rounds folded into a loop measured 2,497 bytes and 135.5 ns a
 * block against 128), the guard and SHA-NI block 372, the resolver 211 (36 in
 * `nish_sha256_hw` and 175 in the cold `nish_sha256_resolve` its first call takes, in
 * `.text.unlikely`), the AVX2 CPU question 92. Only a program that hashes links the file, and only an x86-64
 * build carries the AVX2 block.
 *
 * Raised again on 2027-01-01, same clang, at **4,666 bytes**: both kernels zero the
 * registers the last round left its values in before they return, and the AVX2 body's
 * dead frame is zeroed by assembly that starts at its return address
 * (docs/security/crypto-sha256-hw.md, SHA256HW-2).
 */
const RUNTIME_SHA256_TEXT_BUDGET = 4864
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-chacha20.c`
 * -- ChaCha20's keystream on vectors (WP38 S10): `nish_chacha20_hw`, its CPUID and
 * XGETBV question and `NISH_CHACHA20` pin, and `nish_chacha20_xor`, the eight-block
 * AVX2 loop, the four-block 128-bit one and the one-block tail (NEON's four-block
 * loop on AArch64).
 *
 * Measured **4,063 bytes** on 2027-01-02 with clang 18.1.3 on linux-x64, all of it
 * `.text`, 33 under the ceiling: the two unrolled vector loops 3,115, the one-block
 * tail 486, the entry with its register clear 233, the stack burn 62, the resolver
 * 163, the two DIT functions 4;
 * the rotate masks are `.rodata`. Its own translation unit rather than
 * more of `runtime-aes.c`: a program that speaks AES-GCM carries no ChaCha20, and the
 * rule gives a separate area a file of its own with its own measured ceiling, and raises
 * a ceiling only for an addition to the file's own area. The budget is the next 256-byte
 * boundary above the measurement, as every ceiling here was set.
 */
const RUNTIME_CHACHA20_TEXT_BUDGET = 4096
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-checksum.c`
 * -- CRC-32 on the CPU's carry-less multiply (WP38 CRC): `nish_crc32_hw`, its CPUID
 * question and `NISH_CRC32` pin, and the PCLMULQDQ folding kernel; and Adler-32 on
 * SSSE3 (WP38 S8): `nish_adler32_hw`, its pin `NISH_ADLER32`, and the kernel.
 *
 * Measured **718 bytes** on 2026-10-30 with clang 18.1.3 on linux-x64, all of it
 * `.text`: the folding kernel with its Barrett reduction 514, the nibble-table tail
 * 58, the resolver 121 and the entry point 25. A translation unit of its own rather
 * than more of `runtime-aes.c`, which shares only the instruction: apart, a program
 * that checks a gzip trailer carries no AES and one that speaks TLS no CRC. The
 * AArch64 build is the CRC32 instructions and is smaller; the ceiling is measured
 * where the gate runs. The budget is the next 256-byte boundary above the
 * measurement, as every ceiling here was set.
 *
 * Raised to 1,280 on 2026-11-11 by Adler-32 on SSSE3 (WP38 S8), measured **1,153
 * bytes**: the SSSE3 kernel with its scalar tail inlined 297, `nish_adler32_hw` with
 * its CPUID question and `NISH_ADLER32` pin 113, and the entry point 22. Raised in
 * place rather than split into a file of its own because both checksums are the
 * same seam over the same `nish_array` window, and a program that inflates zlib or
 * gzip already links this unit. The gate measures the x86-64 build only: the test
 * shards run on x86-64, and the AArch64 CI job runs the kernel sections, not this
 * one. The AArch64 build, NEON Adler-32 and the CRC32 instructions, measured **752
 * bytes** (`--target=aarch64-linux-gnu -ffreestanding`, clang 18), under the ceiling.
 */
const RUNTIME_CHECKSUM_TEXT_BUDGET = 1280
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-term.c`
 * -- the terminal half, `nish:term`: `readStdin`, `waitStdin`, `isTerminal`,
 * `terminalSize`, `setRawMode` and `setTerminalRestore`, with the restore that the
 * exit, a panic and every signal whose default ends the program run while raw
 * mode holds or restore bytes wait, and the SIGTSTP handler that gives the
 * terminal back on Ctrl-Z and raw mode on `fg`.
 *
 * Raised to 2,048 on 2026-10-24 by `setTerminalRestore`, measured **1,825 bytes**:
 * `nish_set_terminal_restore` 238, `nish_term_finish` 94 (the one `write` loop of
 * the bytes, inlined into it), the handlers' setup split out of `setRawMode` as
 * `nish_term_arm` for both callers (+16), the restore's keeping the panic hook
 * while bytes wait (+10), and every signal blocked while the bytes go out, in the
 * ending handlers' mask and around the atexit and panic write (+48). Raised in place rather than split into a file of its
 * own because the bytes go out from this file's static handlers, under its lock.
 *
 * Measured **1,419 bytes** on 2026-10-23 with clang 18.1.3 on linux-x64, all of it
 * `.text`, 333 of them the SIGTSTP handler and the lock it shares with
 * `setRawMode` (`nish_term_on_signal`, `_mask`, `_hold`, `_drop` and `_leave`),
 * and 261 `nish_stdin_ready`, whose `select` a caught Ctrl-Z interrupts and
 * which then asks again for what is left of a monotonic deadline (100 of them).
 * The clock is `runtime-os.c`'s `nish_monotonic_nanos` (36 bytes), which a
 * program that waits links from there and this ceiling does not count.
 * A ninth translation unit rather than more of `runtime-os.c`, which had 177
 * bytes of its ceiling left, because the rule gives a separate area a file of its own
 * with its own measured ceiling, and raises a ceiling only for an addition to the file's
 * own area. The budget is the next 256-byte boundary above the measurement, as every
 * ceiling here was set.
 */
const RUNTIME_TERM_TEXT_BUDGET = 2048
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-bytes.c`
 * -- the byte-class runs of `nish/bytes` (WP38 S6a): `nish_bytes_skip_blank`,
 * `nish_bytes_skip_digits`, `nish_bytes_skip_json_text` and `nish_bytes_skip_json_plain`,
 * their scalar, SSE2 and AVX2 paths, the UTF-8 step the JSON text class takes, and the
 * resolver with its CPUID question and `NISH_SIMD` pin.
 *
 * Measured **1,891 bytes** on 2026-11-14 with clang 18.1.3 on linux-x64, all of it
 * `.text`: the scalar path 137, the SSE2 path 735, the AVX2 path 290, the UTF-8 step
 * 238, the plain class's scalar path 49 and SSE2 path 110, the resolver 249 and the
 * four entry points 83. It was 1,525 before the SSE2 path checked a text block's
 * UTF-8 whole (+366: the SSE2 path 265 to 735 with the check, the cut-sequence
 * back-off and the resume, 26, now inlined into it; the AVX2 path 368 to 290, which
 * hands text past a high byte to the SSE2 path, 62 of it the out-of-line hand-off
 * that takes the run back once a block is ASCII again), for 116 to 67 Ir a JSON text
 * run on twitter.json, 8.1% of the document's tokenize Ir
 * (docs/wp7-runtime.md). It was 1,303 with three classes; the
 * fourth, the writer's plain bytes, added 222: its own paths 159, its entry point 21
 * and the resolver's second pointer 45 (the resolver 204 to 249), less 3 from the
 * UTF-8 resume (29 to 26, layout). The three class paths' instructions are as they
 * were. A tenth
 * translation unit rather than more of `runtime-simd.c`: folded in, the two measured
 * 1,960 bytes against that file's ceiling of 768, and the rule gives a separate area a
 * file of its own with its own measured ceiling, and raises a ceiling only for an
 * addition to the file's own area. Apart, a program that searches text carries no JSON
 * run and one that tokenizes JSON no byte-set search. The budget is the next 256-byte
 * boundary above the measurement, as every ceiling here was set.
 * **2,961 bytes** on 2026-11-25 with clang 18.1.3 on linux-x64, 1,891 before, with
 * `nish_json_put_string`, `nish/json`'s `jsonPutString` (2,048 to 3,072): its 964, the
 * SSE2 and NEON finds of the next byte to escape, a 4- to 16-byte overlapping copy of
 * the run before it and the escape itself, all inlined into the one entry point; and
 * `nish_plain_base` 110 to 216, whose last partial block is now one overlapping load
 * rather than a byte loop. It is a fifth class beside the four, so no program that
 * does not write JSON strings this way carries more than the base path's growth.
 * **5,062 bytes** on 2026-12-02 with clang 18.1.3 on linux-x64, 2,961 before, with
 * `nish_json_put_string` scanning and copying in one pass (3,072 to 5,120): the entry
 * point 964 to 57, and out of line beside it a string under 4 bytes a byte at a time
 * 134, 4 to 32 bytes copied whole with no loop 524, the 16-byte walk 656, the 32-byte
 * AVX2 walk 824 and the walk's first resolve 97, the shared escape 131, the 16-byte
 * find 172, the scalar find 321 and the overlapping copy 113; the resolver hands its
 * level to both pointers through `nish_run_level` 158 (`nish_run_resolve` 249 to 136,
 * `nish_run_avx2` 228 to 222, `nish_run_base` 8 to 5). The AVX2 walk takes an 8,192-byte
 * plain string from 13,004 Ir to 4,038.
 * **5,442 bytes** on 2026-12-15 with clang 18.1.3 on linux-x64 (5,120 to 5,504), with
 * the writer's plain paths down from six saved registers to three (bench/json-fields): the AVX2
 * walk split into a 239-byte entry that copies blocks with no stop and ends on one
 * overlapping block, handing a stop to the old walk, now `nish_json_put_avx2_walk`
 * 824; the 4- to 32-byte path 524 to 445, its escape out of line in
 * `nish_json_put_escaped` 241; the 16-byte find folded into `nish_json_plain_end`
 * (172 + 321 to 472). A field-mix object built for x86-64-v3 goes from 1,398 Ir to
 * 1,370 (docs/BENCHMARKS.md). The ceiling leaves 62 bytes.
 */
const RUNTIME_BYTES_TEXT_BUDGET = 5504
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-sandbox.c`
 * -- the confinement `--sandbox` applies (WP37, docs/security/sandbox.md):
 * `nish_sandbox`, which a sandboxed program's `.preinit_array` calls, and
 * `nish_sandbox_check`, which its `main` calls first, with the capability drop, the
 * Landlock ruleset and the seccomp filter they build.
 *
 * Measured **2,264 bytes** on 2026-10-24 with clang 18.1.3 on linux-x64. An eleventh
 * translation unit rather than more of `runtime-os.c`, so a program built without
 * `--sandbox` links none of it: the linker drops the object nothing references. The
 * budget is the next 256-byte boundary above the measurement, as every ceiling here was
 * set.
 *
 * Raised to 2,560, the next 256-byte boundary, for the `fs.read=<dir>` and
 * `fs.write=<dir>` scopes (WP37 stage 2): one Landlock rule per scope directory, the
 * strict refusal and best-effort line for a directory gone since the build, and the
 * metadata rows kept for a scoped write. Measured 2,545 against 2,264 before it on
 * 2026-10-30 with clang 18 on linux-x64. Only a sandboxed build links any of it.
 *
 * Raised to 3,328, the next 256-byte boundary, for SBX-1 (WP37): the identities of
 * the interpreters the exec allowlist marks, and the spawn-target check that
 * resolves a spawn's program as `posix_spawnp` would and refuses one of them.
 * Measured 3,143 against 2,558 before it on 2026-11-11 with clang 18.1.3 on
 * linux-x64. Here rather than in `runtime-os.c`, whose spawn reaches it through a
 * pointer only `nish_sandbox` sets, so a build without `--sandbox` links none of it.
 *
 * Raised to 4,096, the next 256-byte boundary, for SBX-1's second part (WP37): the
 * one exec a spawn under an exec allowlist is held to, which is two threads, a
 * seccomp filter with a user-notification listener and the loop that answers it.
 * Measured 4,067 against 3,143 before it on 2026-11-12 with clang 18.1.3 on
 * linux-x64; `runtime-os.c` gave back 30 bytes (5,761 from 5,791), its spawn now
 * handed over whole.
 *
 * Raised to 4,352, the next 256-byte boundary, the same day: a spawn whose exec the
 * supervisor cannot answer "continue" has its exec failed, or the child killed and
 * reaped, so that the spawn answers its refusal. Measured 4,199 against 4,067.
 *
 * Raised to 4,608, the next 256-byte boundary, the same day: both threads of a spawn
 * run with every signal blocked and the child is given the calling thread's mask
 * through spawn attributes, and a thread that cannot be started prints the refusal
 * line. Measured 4,409 against 4,199, leaving 199.
 *
 * Unchanged for `process.spawn=exec:<program>` (WP40 §2a): the marked identities
 * carry which kind each is, and a spawn of a program granted `exec:` is started by
 * the supervisor itself, without the filter, through the `posix_spawn` call the
 * spawner now shares. Measured 4,507 against 4,409 on 2026-11-13 with clang 18.1.3
 * on linux-x64. The ceiling stands, leaving 101. **4,789 bytes** on 2026-11-16
 * once `--sandbox` premakes restricted rings and lets `io_uring_enter` take only
 * their descriptors (WP63 S3, NURING-35; 4,608 to 4,864): the premake call with
 * its descriptor array, and the filter's rows comparing `io_uring_enter`'s first
 * argument with each premade ring. The budget is the 256-byte boundary above it.
 * **5,169 bytes** on 2026-11-17 with clang 18.1.3 on linux-x64 once the filter
 * keeps a confined program from closing or replacing a premade ring's descriptor
 * (NURING-36; 4,864 to 5,376): the `close`, `dup2` and `dup3` rows comparing the
 * descriptor argument with each ring and the keeper, `dup3`'s exception for the
 * keeper as its source, `close_range` answered ENOSYS, and the row builder they share.
 *
 * Measured 5,238 against 5,201 on 2026-12-24 with clang 18.1.3 on linux-x64 for the
 * EPERM rows on `io_uring_setup` and `io_uring_register` that go with the file
 * metadata rule (SBX-3). The ceiling stands, leaving 138.
 */
const RUNTIME_SANDBOX_TEXT_BUDGET = 5376
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-shm.c`
 * -- the shared-memory regions of `nish/sync/shm` and `nish/sync/ring`
 * (docs/wp47-shared-memory.md, docs/security/shm.md): the handle table, the create,
 * open, unlink and close of a named region, the 32- and 64-bit slot accesses with
 * their bounds, alignment and ordering checks, the byte copies, the futex wait and
 * wake, and the panic text they build.
 *
 * Measured **2,539 bytes** on 2026-10-30 with clang 18.1.3 on linux-x64 (2,576 with
 * `-DNISH_THREADS=1`, where the table is thread-local; the ceiling holds both). A
 * fourteenth translation unit rather than more of `runtime-os.c`, so a program that
 * imports neither module links none of it: the linker drops the object nothing
 * references. The budget is the next 256-byte boundary above the measurement, as
 * every ceiling here was set. It measured **2,964 bytes** (2,988 thread-local) on
 * 2026-11-06 with clang 18.1.3 on linux-x64 once the windows of `SharedRegion.lend`
 * were added (2,816 to 3,072): `nishshm_lend` 180, `nishshm_give_back` 112 and the
 * loop in `nishshm_close` that empties every window before the unmap. They stay
 * here rather than in a file of their own because `close` must reach them.
 */
const RUNTIME_SHM_TEXT_BUDGET = 3072
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-uring.c`
 * -- the io_uring ring layer of WP63 S1 (docs/wp63-iouring-net.md, docs/security/net-uring.md):
 * the probe, the ring set's open and destroy, each ring's setup with its registered
 * file table and provided buffers, the bounded single-shot accept, the receive arm,
 * the completion drain with its DEFER_TASKRUN re-entry and overflow catch-up, the
 * send queue with its short-send requeue, and the slot close with its generation.
 *
 * Measured **6,299 bytes** on 2026-11-16 with clang 18.1.3 on linux-x64, after
 * `nish_uring_sleep_ms`, the bound on every sleep on a set (NURING-8, a wake 7.0
 * loses); 6,045 before NURING-8. **6,852 bytes** on 2026-11-16 once S2 called it
 * from `nish:net` (6,400 to 6,912): `nish_uring_hold`, which cancels a slot's receive
 * and arms it again so a peer the program does not read cannot grow its queue
 * (NURING-9), `nish_uring_queued`, the unsent bytes that bound a send area (NURING-2),
 * and `nish_uring_full`, the full-set check behind tcpAccept's -23 (NURING-6).
 * **7,277 bytes** on 2026-11-16 once an accept that found memory short paused and
 * resumed rather than stopping the set (NURING-28; 6,912 to 7,424): the back-off's
 * clock and doubling, its event, and the sleep bound that wakes the caller when it
 * ends. **8,023 bytes** on 2026-11-16 once `--sandbox` premakes restricted rings
 * before its filter (WP63 S3; 7,424 to 8,192): `nish_uring_premake` with its
 * R_DISABLED setup, the opcode and flag restrictions and ENABLE_RINGS, the pool a
 * ring listener takes its rings from (NURING-33, NURING-34), and `nish_uring_pooled`.
 * The budget is the 256-byte boundary above it. **8,244 bytes** on 2026-11-17 with
 * clang 18.1.3 on linux-x64 once the premake also makes a keeper ring, enabled and
 * restricted to NOP, and a freed pooled ring's descriptor is overwritten with it by
 * `dup3` instead of closed, so that no ring number is ever free (NURING-36; 8,192 to
 * 8,448). **8,274 bytes** on 2026-11-17 once that `dup3` is tried again on `EINTR`
 * and `EBUSY`. **9,412 bytes** on 2026-11-24 with clang 18.1.3 on linux-x64 once a ring
 * slot's sends coalesce from a per-ring buffer pool (8,448 to 9,472, and to 9,728 by
 * the NURING-43 fix below; main measured 8,446): `nish_uring_send` 202 to 802, which appends to the slot's unsubmitted last
 * record, moves its unsent bytes to the front to make room, replaces an overflowed pool
 * buffer with one exact record, and takes buffers from the pool (`ur_record` and the
 * replace are inlined into it); `ur_mark` 49 and `ur_send_marked` 86, the deferred
 * submit (NURING-40); `ur_release` 65, the capped free list (NURING-41); `ur_make_ring`
 * +78 and `ur_free_ring` +36 for the marked-slot list and the pool's free;
 * `nish_uring_close` +35, the submit of an unsubmitted head before the close
 * (NURING-40); and +31 across `ur_submit_queued`, `nish_uring_sleep_ms` and the
 * `sends` counter. The branch first measured 9,530: the append and the fresh record
 * had two copies of a record's fill, now one path, and a byte array of marked slots
 * became the `ST_MARKED` bit of the slot's state. **9,477 bytes** on 2026-11-24 once a
 * shutdown of a side already queued queues nothing, so repeated shutdowns between writes
 * cannot each strand a pool buffer (NURING-43; 9,472 to 9,728): `nish_uring_shutdown`
 * 123 to 188, the two `ST_SHUT` side bits read and set. **9,936 bytes** on 2026-11-24
 * with clang 18.1.3 on linux-x64, measured on the merge of that pool with the direct
 * ring wait, which measured 8,880 alone (8,446 before): `nish_uring_wait_direct`, the
 * `IORING_ENTER_EXT_ARG` enter with its timeout and the `IORING_FEAT_EXT_ARG` probe, the
 * `POLL_ADD` that watches the signal descriptor from the ring, and the write of the
 * marked slots' sends before the enter (+20), so a coalesced send goes out in the wait's
 * own enter. The budget is the next 256-byte boundary, leaving 304. A unit of its own
 * beside runtime-net.c, so that a build whose probe fails runs the epoll path alone.
 * **9,772 bytes** on 2026-11-24 once a write over one buffer's room chains across pool
 * buffers, each its own SEND, rather than taking an exact record from `malloc`, and a
 * shutdown takes a pool buffer too (NURING-12, NURING-44; 10,240 to 9,984):
 * `nish_uring_send` 802 to 541, with the fill out of line as `ur_record` 84;
 * `nish_uring_shutdown` +12, `ur_unlink_all` +7 and `ur_release` -6. The budget is the
 * 256-byte boundary above it, leaving 212.
 * **10,010 bytes** on 2026-11-26 with clang 18.1.3 on linux-x64, 9,907 on `main` before,
 * once a busy set of several rings sleeps in its first ring (NURING-55; 9,984 to
 * 10,240): `nish_uring_wait_direct` +98, the busy check, the other rings' submissions
 * handed to the kernel and the sleep cut to `UR_DIRECT_BUSY_MS`; `nish_uring_wait` +5,
 * the count of events it hands out. The budget is the next 256-byte boundary, leaving
 * 230.
 * **10,517 bytes** on 2026-12-01 with clang 18.1.3 on linux-x64, 10,124 on `main` before
 * (NURING-56's close by tag had taken it from 10,010), once a set accepts from several
 * listeners (NURING-57; 10,240 to 10,752): `ur_top_up` +185, `ACCEPT_DEPTH` on each
 * listener, each new accept on the one with the fewest and tagged with its index, and the
 * hand-off of a ring with no room once a listener has nothing in flight; `ur_service` +145,
 * where the accept completion it inlines counts the accept back to its listener;
 * `nish_uring_add_listener` 45; `nish_uring_open` +18, the first listener recorded. The
 * budget is the next 256-byte boundary, leaving 235.
 * **10,569 bytes** on 2026-12-02 with clang 18.1.3 on linux-x64, 10,517 on `main` before,
 * once a wait services only a ring with completions, flags or queued work (NURING-54):
 * `nish_uring_wait` +52, `ur_has_work` inlined in its loop. The budget is unchanged,
 * leaving 183.
 * **10,732 bytes** on 2026-12-02 with clang 18.1.3 on linux-x64, 10,569 before, once a
 * ring keeps its send records on a free list sized by its live connections and fills
 * its SQ array once at setup (NURING-41): `nish_uring_close` +96, which frees the list;
 * `ur_make_ring` +43, the SQ array's fill; `ur_release` +34, the push and the cap;
 * `ur_sqe` -10, the array store it no longer makes. The budget is unchanged, leaving 20.
 * **10,757 bytes** on 2026-12-02 with clang 18.1.3 on linux-x64, 10,732 before, once a
 * ring caches its free list's cap in a field an accept and a close set (NURING-41), so a
 * release reads one field: `ur_service` +42, the cap computed at the accept;
 * `ur_make_ring` +10, its first value; `nish_uring_close` +4; `ur_release` -31, the cap
 * it no longer computes. Raised to the next 256-byte boundary, leaving 251.
 * **11,164 bytes** on 2026-12-04 with clang 18.1.3 on linux-x64, 10,757 before, once a
 * recv that ends with -ENOBUFS is parked on its ring's FIFO and each wait wakes at most
 * as many of the oldest as the ring has buffers free, with one single-shot recv each
 * (NURING-61; 11,008 to 11,264): `nish_uring_wait` +295, the free-buffer count over the
 * CQ, the unpark loop and the single-shot recv inlined in it; `ur_park` +95, the push onto
 * the FIFO; `nish_uring_stats` +53, the -ENOBUFS count, the queues' lengths summed over the
 * rings and the longest's peak; `ur_make_ring` +7; `ur_arm` -31 and `ur_service` -12, the
 * re-arm-all path they no longer take. It stays in this unit, where the rings live. The
 * budget is the next 256-byte boundary, leaving 100.
 * **11,516 bytes** on 2026-12-04 with clang 18.1.3 on linux-x64, 11,164 before, once a
 * set may reserve its rings ahead of need (NURING-62; 11,264 to 11,520):
 * `nish_uring_reserve` 221, which checks the count against `rings_max`, makes the rings
 * and faults each one's buffers, slot records and parked FIFO in; `ur_prefault` 110, the
 * `MADV_POPULATE_WRITE` over a page-aligned range; `ur_top_up` +13 and
 * `nish_uring_open` +8, the count of rings in use kept beside the count made. Raised to
 * the next 256-byte boundary, leaving 4.
 * **11,770 bytes** on 2026-12-04 with clang 18.1.3 on linux-x64, 11,516 on `main` before,
 * once a DATA event's buffer may be kept past the next wait for `netRead` to copy from
 * in place (NURING-63): `nish_uring_keep` 97 and `nish_uring_give` 53; `nish_uring_wait`
 * +95, a kept buffer skipped when the lent ring is recycled and counted taken by
 * `ur_free_bufs` (+6), inlined in it; `ur_service` +9. Raised to the next 256-byte
 * boundary, leaving 6.
 *
 * **11,854 bytes** on 2026-12-04 with clang 18.1.3 on linux-x64, 11,770 on `main` before,
 * once `nish_uring_wait_direct` takes `min_complete` capped by the CQ and its bound in
 * microseconds, raised to the caller's step only on a single ring with no watch and no
 * accept back-off (NURING-64): `nish_uring_wait_direct` +84. With the keep and give
 * above merged in the unit measures 11,854, past the 11,776 ceiling: raised to 12,032,
 * the next 256-byte boundary, leaving 178.
 *
 * **12,177 bytes** on 2026-12-04 with clang 18.1.3 on linux-x64, 11,854 on `main` before,
 * once an enter that finds IORING_SQ_TASKRUN stale holds the ring off it for the NURING-8
 * bound (NURING-65): `nish_uring_sleep_ms` +147, the bound cut to what is left of it since
 * the stale mark; `ur_service` +106, the mark set, cleared and counted; `ur_due` 63 and
 * `ur_flagged` 17, the flags with a fresh stale TASKRUN dropped, now out of line;
 * `nish_uring_wait` -10. Raised to 12,288, the next 256-byte boundary, leaving 111.
 *
 * **12,317 bytes** on 2026-12-09 with clang 18.1.3 on linux-x64, 12,177 on `main` before,
 * once a wait of 0 after a direct wait skips the eventfds when no ring is flagged and
 * `nish_uring_fd_arm` asks the caller for the one wait of 0 that reads them before it sleeps
 * on `nish_uring_fd` (#2957): `nish_uring_wait` 1,143 → 1,233, the skip and the stale mark
 * cleared; `nish_uring_wait_direct` 609 → 636, the mark set; `nish_uring_fd_arm` 23, new.
 * Raised to 12,544, the next 256-byte boundary, leaving 227.
 *
 * **12,177 bytes** on 2026-12-10 with clang 18.1.3 on linux-x64, 12,261 on `main` before,
 * once the stale mark and `nish_uring_fd_arm` are reverted and every wait of 0 that finds
 * nothing reads the eventfds again (#2961): `nish_uring_wait` 1,177 → 1,143;
 * `nish_uring_wait_direct` 636 → 609; `nish_uring_fd_arm` gone (23). Lowered back to
 * 12,288, leaving 111.
 *
 * **12,416 bytes** on 2026-12-11 with clang 18.1.3 on linux-x64, 12,177 on `main` before,
 * once `nish_uring_poll` services the rings with work without reading their eventfds and
 * `nish_uring_drain_efd` reads them for a caller about to sleep on `nish_uring_fd` (#3015):
 * `nish_uring_poll` 825, the first pass of a wait out of line; `nish_uring_wait` 1,143 →
 * 423, which calls it; `nish_uring_drain_efd` 119; `ur_top_up` +17, `ur_service` -2.
 * Raised to 12,544, the next 256-byte boundary, leaving 128.
 *
 * **12,680 bytes** on 2026-12-16 with clang 18.1.3 on linux-x64, 12,507 on `main` before,
 * once a ring's receive buffers, its per-slot block and runtime-net.c's connection tables
 * come from `nish_huge_alloc`, which maps a table of 2 MiB or more on 2 MiB-aligned
 * transparent huge pages (docs/wp63-iouring-net.md, "Huge pages for the per-connection
 * tables"): `nish_huge_alloc` 233 and `nish_huge_free` 14, new; `ur_make_ring` 1,048 →
 * 986, one block for `sl`, `parked` and `mlist`; `ur_free_ring` 265 → 253. Raised to
 * 12,800, the next 256-byte boundary, leaving 120.
 *
 * **12,898 bytes** on 2026-12-16 with clang 18.1.3 on linux-x64, 12,680 on `main` before,
 * once `nish_huge_alloc` commits a table whole before it advises it, or a `now` one after,
 * and reads NISH_HUGE_PAGES (docs/wp63-iouring-net.md, "Huge pages for the per-connection
 * tables"): `nish_huge_alloc` 233 → 399; `ur_make_ring` 986 → 1,019, `nish_uring_premake`
 * 472 → 482, `nish_uring_open` 691 → 694, `ur_add_ring` 292 → 294 and `nish_uring_reserve`
 * 221 → 223, which pass `now` on. Raised to 13,056, the next 256-byte boundary, leaving 158.
 *
 * **14,423 bytes** on 2026-12-18 with clang 18.1.3 on linux-x64, 12,898 on `main` before,
 * once a write of at most `UR_ARENA_REC_MAX` bytes to an empty send queue is copied into an
 * exact-size record in its ring's current 64 KiB arena page, with a cap on the pages a ring
 * keeps pinned (docs/wp63-iouring-net.md, "Send records in per-ring arena pages"): under
 * `-ffunction-sections`, `nish_uring_send` 547 → 915 with the pool chain out of line as
 * `ur_chain` 400; `ur_arena_take` 293, `ur_evacuate` 217 and `ur_arena_release` 109, new;
 * `ur_free_ring` 253 → 324, which frees the pages; `ur_service` +31, `ur_unlink_all` +18,
 * `ur_enqueue` +10 and `ur_record` +5. Raised to 14,592, the next 256-byte boundary,
 * leaving 169.
 *
 * **14,586 bytes** on 2026-12-18 with clang 18.1.3 on linux-x64, 14,349 on `main` before,
 * once a ring's hot loops ask the cache for each connection's state ahead of reading it
 * (docs/wp63-iouring-net.md §5.7, row H): under `-ffunction-sections`, `ur_send_marked`
 * 90 → 188, which prefetches each marked slot's entry 16 ahead and its head record 8
 * ahead; `ur_service` 2,217 → 2,258, with `ur_reap` inlined into it, which prefetches 8
 * completions ahead through `ur_prefetch` 49, new; `nish_uring_prefetch` 46, new, which
 * runtime-net.c calls when a read drains a slot's request; `ur_record` 89 → 92, the pool's
 * next head. Inside the ceiling, leaving 6.
 *
 * **14,694 bytes** on 2026-12-21 with clang 18.1.3 on linux-x64, 14,586 on `main` before,
 * once each ring slot is one 128-byte record whose user area holds runtime-net.c's
 * connection state (docs/wp63-iouring-net.md §5.9): under `-ffunction-sections`,
 * `ur_make_ring` 1,019 → 1,101, with `ur_records` inlined, which aligns a calloc'd table
 * to 128 bytes by hand; `nish_uring_users` 40, new, and `nish_uring_prefetch` 46, gone;
 * `ur_free_ring` 289 → 296; `ur_service` +24, `nish_uring_poll` +4, `ur_arm` +3,
 * `ur_send_marked` +3, `nish_uring_shutdown` −9. Raised to 14,848, the next 256-byte
 * boundary, leaving 154.
 */
const RUNTIME_URING_TEXT_BUDGET = 14848
/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-region.c`
 * -- the regions of docs/wp46-long-running-memory.md (stage 1, the runtime): the handle
 * table, `nish_region_new`, `_enter`, `_leave` and `_free` with their zero, stale,
 * thread and entered checks, and the panic table (docs/security/runtime.md).
 *
 * Measured **664 bytes** on 2026-11-01 with clang 18.1.3 on linux-x64. A fifteenth
 * translation unit, so a program that makes no region links none of it. The budget is
 * the next 256-byte boundary above the measurement.
 *
 * Raised to 1,024 by ASYNC-15 (docs/security/async.md): `nish_region_adopt` carves what
 * the caller's chunk had left into a chunk above the region's, so a loop that never
 * releases keeps its lanes' bytes rather than a chunk per lane. Measured **850 bytes**
 * against 766 on 2026-11-09 with clang 18.1.3 on linux-x64; the next 256-byte boundary.
 * Raised to 1,536 by parent/child regions (RT-48, docs/security/runtime.md): each slot
 * links its parent and children, `free` cascades deepest first and unlinks, and adopt
 * refuses a region in a tree. Measured **1,486 bytes** against 850 on 2026-11-10 with
 * clang 18.1.3 on linux-x64; the next 256-byte boundary.
 *
 * The compact-class runtime (`-DNISH_ARENA_RANGE=1`, WP48 stage 1) measured **1,501
 * bytes** on 2026-11-17 with clang 18.1.3 on linux-x64, 15 more for the 8-byte realign
 * of the caller's offset before adopt carves its chunk (RT-55). It shares this ceiling,
 * as its threads build shares the one below (1,748 against 1,733).
 * Raised to 1,792 by ASYNC-16's lazy lane region (docs/security/async.md):
 * `nish_region_lane` makes an `awaitAll` member's region only when it first waits and
 * carves what it bumped in the caller's chunk into the region. Measured **1,695 bytes**
 * against 1,486 (1,710 against 1,501 under `-DNISH_ARENA_RANGE=1`) on 2026-12-19 with
 * clang 18.1.3 on linux-x64; the next 256-byte boundary.
 */
const RUNTIME_REGION_TEXT_BUDGET = 1792
/**
 * The same file with `-DNISH_THREADS=1`: the table's spin lock, the thread number taken
 * from a process-wide counter, and the innermost entered handle, which is thread-local.
 * Measured **852 bytes** on 2026-11-01 with clang 18.1.3 on linux-x64; a row of its own,
 * as `runtime.c`'s threads build has, so neither number covers the other's room.
 * Raised to 1,280 by ASYNC-15's carve (as above): measured **1,099 bytes** against 994 on
 * 2026-11-09 with clang 18.1.3 on linux-x64; the next 256-byte boundary.
 * Raised to 1,792 by parent/child regions (as above): measured **1,733 bytes** against
 * 1,099 on 2026-11-10 with clang 18.1.3 on linux-x64; the next 256-byte boundary.
 * Raised to 2,048 by ASYNC-16's lazy lane region (as above): measured **1,959 bytes**
 * against 1,733 (1,974 against 1,748 under `-DNISH_ARENA_RANGE=1`) on 2026-12-19 with
 * clang 18.1.3 on linux-x64; the next 256-byte boundary.
 */
const RUNTIME_REGION_THREADS_TEXT_BUDGET = 2048

/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-async.c`
 * -- the executor of docs/wp49-async-server.md (stage 5, part 1): the node slabs, one per
 * spawned kind, the epoll (kqueue on Darwin) set with its `(task, generation)` entries,
 * the binary-heap timer list, `nish_async_next`'s one blocking wait, and the copy of a
 * spawned `string` into the task's region (docs/security/async.md).
 *
 * Measured **2,596 bytes** on 2026-11-07 with clang 18.1.3 on linux-x64, the same with
 * `-DNISH_THREADS=1` at the time; the threads build has a row of its own below. A sixteenth translation unit, linked only into a
 * program whose IR declares a `nish_async_*` function (scripts/build.sh), so a program
 * that never awaits a wait or spawns carries none of it. The budget is the next 256-byte
 * boundary above the measurement.
 *
 * Raised to 3,840 by cancellation (stage 5, part 7): a task's cancel flag and the list of
 * its pending waits, a bounded descriptor wait's deadline timer, `cancelAfter`'s timer,
 * and taking a task off the ready queue when it finishes queued (ASYNC-18). Measured
 * **3,797 bytes** against 2,627 on 2026-11-09 with clang 18.1.3 on linux-x64; the next
 * 256-byte boundary.
 *
 * Raised to 4,096 by recycling (stage 6, ASYNC-20): `nish_async_done` rewinds a finished
 * task's region and the node keeps it, with the per-chunk and total bounds on what is
 * kept and the count of kept bytes, in place of `nish_region_free` and a new region per
 * spawn. Measured **3,910 bytes** against 3,797 on 2026-11-12 with clang 18.1.3 on
 * linux-x64 (3,921 with `-DNISH_THREADS=1`, where the arena it rewinds is thread-local);
 * the next 256-byte boundary. `runtime-region.c` did not move.
 *
 * Raised to 4,608 by starting a spawned task in place (stage 6, #1637): `nish_async_start`
 * runs a task inline up to its first suspend and `nish_async_settle` links it only then,
 * with the inline stack a deadline set while inline waits on, split out of
 * `nish_async_spawn`, which only the probes call now, and `nish_async_done`, which still
 * finishes a task that suspended.
 * Measured **4,372 bytes** against 3,983 on 2026-12-16 with clang 18.1.3 on linux-x64;
 * the next 256-byte boundary.
 */
const RUNTIME_ASYNC_TEXT_BUDGET = 4608
/**
 * The same file with `-DNISH_THREADS=1`, where every thread has an executor of its own:
 * the state is thread-local, and `nish_async_end` releases it for a thread that ends
 * (docs/security/async.md, ASYNC-30). Measured **5,923 bytes** against 4,591 on 2027-01-01
 * with clang 18.1.3 on linux-x64; the next 256-byte boundary. The build without threads
 * did not move.
 */
const RUNTIME_ASYNC_THREADS_TEXT_BUDGET = 6144

/**
 * Ceiling on the sum of the `.text*` sections of `clang -Oz -c runtime/runtime-keychain.c`
 * -- the reader of the macOS trust settings behind `pkiLoadSystemRoots` (WP75 S2). A unit
 * of its own because it calls Security.framework, which only a program that loads the
 * system's roots links (scripts/build.sh).
 *
 * Measured **0 bytes** on 2026-12-26 with clang 18.1.3 on linux-x64: everything in it is
 * inside `#ifdef __APPLE__`, and the budget is 0 so that nothing in it can reach another
 * target. The macOS half has no ceiling, as no budget is measured on macOS.
 */
const RUNTIME_KEYCHAIN_TEXT_BUDGET = 0

/**
 * The SQLite compile-time options `scripts/build.sh` compiles `runtime/sqlite/` with
 * (its `SQLITE_THREADSAFE=0` build; `--threads` gives 2). `nish-sqlite.c` includes the
 * amalgamation and refuses to compile without the options its cursors rely on, so the
 * budget row below compiles with these, and they must stay the ones build.sh passes.
 */
export const SQLITE_BUILD_DEFINES = [
  "-DSQLITE_DQS=0",
  "-DSQLITE_DEFAULT_MEMSTATUS=0",
  "-DSQLITE_DEFAULT_WAL_SYNCHRONOUS=1",
  "-DSQLITE_LIKE_DOESNT_MATCH_BLOBS",
  "-DSQLITE_MAX_EXPR_DEPTH=100",
  "-DSQLITE_OMIT_DEPRECATED",
  "-DSQLITE_OMIT_PROGRESS_CALLBACK",
  "-DSQLITE_OMIT_SHARED_CACHE",
  "-DSQLITE_USE_ALLOCA",
  "-DSQLITE_OMIT_LOAD_EXTENSION",
  "-DSQLITE_THREADSAFE=0",
]

/**
 * Ceiling on the `.text*` bytes the adapter `nish/sqlite` calls adds over SQLite itself:
 * the sum of the `.text*` sections of `clang -Oz <SQLITE_BUILD_DEFINES> -c
 * runtime/sqlite/nish-sqlite.c`, less the same sum for `runtime/sqlite/sqlite3.c` alone
 * with the same options. The adapter is the thread-local connection, statement and cursor
 * tables that turn SQLite's pointers into `i32` handles, and the `nishsqlite_*` entry
 * points over them (open, close, exec, prepare, step, reset, bind, column reads, the copy
 * of a column into a caller's buffer, and the B-tree cursors). SQLite itself is not
 * counted: it is vendored, linked only into a program that imports `nish/sqlite`, and its
 * size is upstream's.
 *
 * Measured 1,831 bytes on 2026-10-24, when the adapter was its own translation unit and
 * compiled alone. The cursors read SQLite's B-tree layer, which only the amalgamation's
 * own translation unit can call, so `nish-sqlite.c` now includes `sqlite3.c` and the
 * measurement subtracts it. Measured **7,564 bytes** on 2026-11-18 with clang 18.1.3 on
 * linux-x64 (561,803 for the unit, 554,239 for `sqlite3.c` alone). Measured **8,213
 * bytes** on 2026-11-19 (562,452 for the unit), with the cursor shape cache and the read
 * transaction's kept statements (docs/wp7-runtime.md, "How the ceilings moved"). Measured
 * **9,307 bytes** on 2026-11-24 (563,546 for the unit), 8,230 on `main` before it (the
 * single handle lookup per cursor call added 17), with the index cursor's kept seek key
 * and `countRange`. The budget is the next 256-byte boundary above the measurement, as
 * every ceiling here was set. Measured **10,631 bytes** on 2026-11-25, 9,462 on `main`
 * before it, once a cursor reads its record's header itself rather than through
 * `sqlite3VdbeRecordUnpack` and a Mem a field, with `Cursor.record` (9,472 to 10,752):
 * `field_value` 236, the in-place decode of an integer, NULL, text or blob; `row_of`
 * 149 to 379, the header walk; `nishsqlite_cursor_rowid` 104 to 340, an index entry's
 * rowid read off the record's end without the walk; `nishsqlite_cursor_record` 175;
 * `nishsqlite_cursor_read_row` 200 to 333, with the per-row checks made once;
 * `nishsqlite_cursor_open` +88, the two field tables in the cursor's block; less
 * `column_value` 299 to 174 and `cursor_free` -29, which no longer build or free Mems.
 * The serial types' integer decode is one function, `serial_int`, inlined into both of
 * its callers at -Oz as at -O2; out of line it would be a call per field read.
 * Measured **10,873 bytes** on 2026-11-26 (565,112 for the unit), 10,631 on 0.48.0
 * before it, with the page cache's wrapped fetch, rekey, truncate and destroy and the
 * constructor that installs them (`nishsqlite_pcache_*`, 242). Measured **11,144 bytes**
 * on 2026-11-30 (565,383 for the unit), 10,873 on `main` before it, once the page cache
 * is the default one behind a handle of the adapter's own, called through the methods
 * `SQLITE_CONFIG_GETPCACHE2` hands out, rather than pcache1's functions with `iMaxKey`
 * written back: the nine pass-through methods and the handle's create and destroy (271).
 * Measured **11,157 bytes** on 2026-12-02 (565,396 for the unit), 11,144 on `main` before
 * it, once a fetch at or under the page cache's second bound, `below`, runs one compare
 * and the rest is out of line in `nishsqlite_pcache_raise` (13).
 * Measured **11,299 bytes** on 2026-12-02 (565,538 for the unit), 11,157 on `main`
 * before it, and **11,261** (565,500) once merged over `main`'s 11,119, the cursor's
 * one-step-back seek in, with `Cursor.nextRowid` and `previousRowid`: the step and the rowid read in
 * one call, `nishsqlite_cursor_next_rowid` and `_previous_rowid` 25 each, `step_rowid`
 * 47 and `nishsqlite_cursor_step_status` 24; with the step and the rowid read each called
 * from two exports, clang keeps them out of line at -Oz (`nishsqlite_cursor_next` and
 * `_previous` 73 to 12 + 68 each, `nishsqlite_cursor_rowid` 340 to 12 + 335, +21 in all).
 * Measured **11,476 bytes** on 2026-12-02 (565,715 for the unit), 11,157 on `main` before
 * it, and **11,580** (565,819) once merged over `main`'s 11,261, `nextRowid` in, with
 * `Cursor.withRecord`'s lend (docs/sqlite-cursor.md): `nishsqlite_cursor_lend` 198, which
 * takes the lend mutex, checks the row and hides the three handle tables;
 * `nishsqlite_cursor_give_back` 88, which empties the window and restores them;
 * `nishsqlite_lend_code` 7; and `nishsqlite_open` +26, its refusal while a record is lent
 * (319). Raised to the next 256-byte boundary.
 * Then **11,840 bytes** on 2026-12-02 (566,079 for the unit), over that 11,580, once a
 * cursor call on the handle its thread used last runs one compare and one load, the slot
 * lookup out of line in `cursor_lookup` and the cached pair cleared where a slot is given
 * back and where the lend hides the tables (87), and an index cursor's rowid is read in
 * place from its record's last bytes (173), in `unlocked_cursor_rowid`, which `nextRowid`
 * and `previousRowid` read through too. Raised to the next 256-byte boundary.
 * Measured **13,460 bytes** on 2026-12-12 (567,699 for the unit), 11,936 on `main` before
 * it, with `nish-wal`, the Linux VFS over SQLite's `unix` that coalesces sequential WAL
 * frame writes into a per-thread buffer and flushes it at a barrier, an unlock, a sync, a
 * read, a truncate, a size query, a close and a commit frame's page (docs/sqlite-vfs.md).
 * Raised to the next 256-byte boundary.
 * Measured **13,680 bytes** on 2026-12-15 (567,919 for the unit), over that 13,460, once
 * `countRange` compares an integer first key in place instead of through
 * `sqlite3VdbeRecordCompare` (docs/sqlite-cursor.md): `nishsqlite_cursor_count_range`
 * 653 → 873, the header and serial-type guards and the signed compare inlined into its
 * walk. Raised to the next 256-byte boundary.
 * Measured **14,430 bytes** on 2026-12-15, over that 13,680, once `countRange` seeks
 * from the leaf its cursor is on and steps its walk within a leaf (docs/sqlite-cursor.md,
 * "Seeking from the cursor's own leaf"): `nishsqlite_cursor_count_range` 873 → 1,254,
 * with `leaf_seek` inlined, plus `cell_order` 254 and `count_next` 82 kept out of line
 * at -Oz. Raised to the next 256-byte boundary.
 * Measured **14,941 bytes** on 2026-12-16 (569,180 for the unit) by CI's clang 18, over
 * that 14,430 (+511; +326 under a local clang 23, 15,315 → 15,641 there), once
 * a closed cursor's block is kept as its shape's spare and the next open of the shape
 * takes it (docs/sqlite-cursor.md, "Kept shapes"): `cursor_free` 96 → 248, the spare's
 * keep and its buffer caps; `shape_empty` 77 and `cursor_block_free` 43, now out of
 * line; `nishsqlite_cursor_open` 2,665 → 2,769, the spare taken on a hit and the cached
 * pair filled; less `nishsqlite_close` −46 and `main_in_read` −4, `main`'s B-tree read
 * from `aDb[0]` with no name lookup (the sizes are clang 23's). Raised to the next
 * 256-byte boundary.
 * Measured **15,723 bytes** on 2026-12-16 by clang 18.1.3, as CI's: 15,023 once `nextRowid`,
 * `previousRowid` and `seekRowid` answer with no call (inside 15,104), then +700 once `countRange` reads each entry of a leaf in place
 * and its counts back in one call (docs/sqlite-cursor.md, "The range count's walk, entry
 * by entry"): `nishsqlite_cursor_count_range` 1,310 → 1,707, the leaf loop; `first_int`
 * 134 and `cell_local` 104, out of line at -Oz and shared with `cell_order` 270 → 250;
 * `nishsqlite_cursor_counts_into` 74 (the sizes are clang 23's, +689 on 15,641 → 16,330 before
 * the rowid change). Raised to the next 256-byte boundary, with 149 bytes left.
 * Measured **17,003 bytes** on 2026-12-16 by clang 18.1.3, over that 15,723 (+1,280), once
 * a large page cache's pages come from 2 MiB slabs on transparent huge pages
 * (runtime/sqlite/README.md, "The page cache's memory"): the allocator hook `nsh_malloc`
 * 316, `nsh_free` 200, `nsh_realloc` 133, `nsh_size` 55, `nsh_unlist` 38, `nsh_list` 36,
 * `nsh_roundup`, `nsh_init` and `nsh_shutdown` 6 each; `nishsqlite_pcache_cachesize`
 * 12 → 319, which engages a class; `nishsqlite_pcache_install` 167 → 338;
 * `nishsqlite_pcache_create` 88 → 94. Raised to the next 256-byte boundary, with 149
 * bytes left.
 * Measured **17,068 bytes** on 2026-12-16 by clang 18.1.3 (+65, inside the ceiling, 84
 * bytes left), once the slab range is bounded by a finite RLIMIT_AS and published start
 * last: `nishsqlite_pcache_cachesize` 319 → 373, the `getrlimit` bound; `nsh_free`
 * 200 → 195, `nsh_realloc` 133 → 118 and `nsh_size` 55 → 49, with `nsh_mine` (37) inlined.
 * Measured **18,531 bytes** on 2026-12-17 by clang 18.1.3, over that 17,068 (+1,463), once
 * the cursor entries answer their hit paths with no frame and no stack canary
 * (docs/sqlite-cursor.md, "The hot path"): each entry's handle miss is a cold
 * `<entry>_miss` (28 bytes each, 616 for the 22; `close` keeps the `cursor_of` lookup) that tail-calls the entry again after
 * a shared `preserve_most` `cursor_refresh` (106), with `cursor_unrefresh` (29) putting
 * the cached pair back after a handle that names nothing; `index_rowid_walk` 266,
 * `seek_rowid_back` 77, `seek_rowid_descend` 66, `field_value_mem` 88 and `parse_cell`
 * 33, new and out of line, against `unlocked_cursor_rowid` 508 → 278,
 * `nishsqlite_cursor_seek_rowid` 190 → 99, `field_value` 236 → 155 and `column_value`
 * 174 → 0 (inlined); the column entries `_into` 108 → 246, `_type` 42 → 137 and `_i64`
 * 51 → 137 with their bodies inlined; `nishsqlite_cursor_lend` 216 → 242 and
 * `nishsqlite_cursor_give_back` 88 → 114, which keep and put back the lent cursor's
 * cached pair. Raised to the next 256-byte boundary, with 157 bytes left.
 * Measured **18,685 bytes** on 2026-12-17 by clang 18.1.3 (+154 on 18,531; +154 on
 * 17,068 alone, 17,222), once a chunk is committed whole before it is advised and
 * NISH_HUGE_PAGES is read (runtime/sqlite/README.md, "The page cache's memory"):
 * `nsh_malloc` 316 → 347, which inlines `nsh_take` and `nsh_ready`; `nsh_free` 195 → 220,
 * the give-back's `MADV_NOHUGEPAGE`; `nishsqlite_pcache_cachesize` 373 → 471, the variable
 * read. Inside the ceiling, with 3 bytes left.
 * Measured **17,611 bytes** on 2026-12-17 by clang 18.1.3 (-1,074), once a cursor
 * entry's handle miss makes the slot check itself (`cursor_slot`, inside `cursor_of`,
 * 20 → 82, which -Oz leaves out of line) instead of the cold `<entry>_miss`
 * (the 22 of 28 bytes go), `cursor_refresh` (106), `cursor_unrefresh` (29) and
 * `cursor_lookup` (44); the entries shrink with them (`next`, `previous`, `rowid` and
 * `key_reset` 22 → 12, `read_row` 381 → 333, `record` 200 → 173, `seek` 312 → 287,
 * `column_into` 246 → 211; `count_range` 1,693 → 1,701 and `seek_rowid` 99 → 100).
 * Lowered to the next 256-byte boundary, with 53 bytes left.
 * Measured **18,526 bytes** on 2026-12-17 by clang 18.1.3 (+915), once `countRange`
 * reads a leaf's cells through `leaf_int` from fields copied once a leaf, and counts
 * back from where the cursor stands (docs/sqlite-cursor.md, "Counting back from where
 * the cursor stands"): new out of line at -Oz, `leaf_int` 229, `leaf_count` 221 and
 * `leaf_count_back` 161 (`COUNT_INLINE` keeps one copy each in a size build);
 * `nishsqlite_cursor_count_range` 1,701 → 2,180, which inlines `count_back`;
 * `cell_order` 198 → 258, which now inlines `cell_local` (104), and `first_int` (131)
 * is inlined into its one caller. Raised to the next 256-byte boundary, with 162 bytes
 * left.
 * Measured **19,670 bytes** on 2026-12-27 by clang 18.1.3 (+1,094), once a program's own
 * functions answer calls from SQL (`createFunction`, `stepWith` and `FunctionCall`): the
 * trampoline SQLite calls, `function_call` 120; `nishsqlite_create_function` 180 and
 * `nishsqlite_step_with` 29; the argument reads 382 with `arg_of`, of which
 * `nishsqlite_arg_into` is 192; the results 332 with `result_of`;
 * `nishsqlite_call_function` 30; and `tables_hide` 106 with `tables_show` 70, which a
 * cursor's lend now shares (`nishsqlite_cursor_lend` 242 → 146 and
 * `nishsqlite_cursor_give_back` 114 → 55). Raised to the next 256-byte boundary, with
 * 42 bytes left.
 */
const RUNTIME_SQLITE_TEXT_BUDGET = 19712

/**
 * Ceiling on what `new Http1Server(config, listener, 16384)` takes from the arena
 * before its first connection -- not a `.text` budget, so not a row of
 * `RUNTIME_BUDGETS`: `tests/run.js` links `tests/link/net_http1_server/startup.ts`,
 * which builds that pool on the default `Http1Config` and prints the bytes.
 *
 * Measured **16,928 bytes** on 2026-11-18 with clang 18 on linux-x64: the 16,384-byte
 * read scratch every server keeps, and the pool's own bookkeeping, with no connection
 * built (16,688 before a slot rested without one: the five slot arrays that lend a
 * connection to a busy slot add 240). A connection is built only when a busy slot
 * finds none spare, 752 bytes on the same defaults (2026-11-13). Built eagerly, as every slot was before, a
 * 16,384-slot server was 65.3 MB resident at start-up against 2.6 MB now, and peaked
 * at 65 MB against 4 MB under keep-alive c=500 (`bench/README.md`). The budget is the
 * next 256-byte boundary above the measurement, as every ceiling here was set.
 */
export const HTTP1_SERVER_START_BYTES = 17152

/**
 * Ceiling on what one idle keep-alive `Http1Server` connection holds in the arena on
 * the default `Http1Config` -- not a `.text` budget: `tests/run.js` links
 * `tests/link/net_http1_server/startup.ts`, which builds a connection as the server
 * builds a slot's, on its outputs, input and head pools and shared `Date`, serves it
 * four GETs, parks it and prints the bytes, after a first connection has served the
 * same so that what the pools keep for every connection is not counted.
 *
 * Measured **904 bytes** on 2026-11-13 with clang 18 on linux-x64, against 3,384
 * on the base before the idle trims: a built connection no longer allocates a
 * `Date` it drops or spans and fields it replaces on the first request, the head
 * it keeps to write again is sized to that head, not `H1_HEAD_KEEP`'s 1 KB, and
 * `Http1Config.idleInput`, now on by default, lends its input and head buffers to
 * the pools while it rests (2,232 bytes with it off). The budget is the next
 * 256-byte boundary above the measurement, as every ceiling here was set. Since
 * 2026-11-18 a resting keep-alive slot holds no connection at all, so this is what a
 * connection kept spare between the requests it is lent to holds, once for every
 * request in flight at the peak rather than once for every open connection.
 */
export const HTTP1_SERVER_IDLE_BYTES = 1024

/**
 * Ceiling on what `new TlsTcpServer(config, listener, 16384)` takes from the arena
 * before its first connection -- not a `.text` budget: `tests/run.js` links
 * `tests/link/net_tls_record_tcp/startup.ts`, which builds that pool on the test
 * configuration and prints the bytes.
 *
 * Measured **41,640 bytes** on 2026-10-20 with clang 18 on linux-x64: the
 * record-sized read scratch, the P-256 signer and the empty record pools, with no
 * slot's handshake state or server random built. Each slot's are built on the first
 * accept into it. Built eagerly, as every slot was before, the interop server's
 * HTTP/2 pool on 1,024 slots was 78.2 MB resident at listening against 27.8 MB now
 * (`bench/pool-rss.mjs --per-pool`, three runs each, base and head each against a
 * byte-identical copy of itself within 0.1 MB). The budget is the next 256-byte
 * boundary above the measurement: the 88 bytes of headroom are intended, and a slot
 * built eagerly again costs far more than they hold.
 */
export const TLS_TCP_START_BYTES = 41728

/**
 * Ceiling on what `new Http1TlsServer(tlsConfig, config, listener, 16384)` takes from
 * the arena before its first connection, linked by `tests/run.js` from
 * `tests/link/net_http1_server/tls-startup.ts` on the default `Http1Config`.
 *
 * Measured **58,384 bytes** on 2026-10-25 with clang 18 on linux-x64:
 * `TLS_TCP_START_BYTES`'s pool and the HTTP/1.1 read scratch, `Date` and empty output
 * pool, and the two empty pools `Http1Config.idleInput` lends input and head buffers
 * to (88 bytes, against 58,296 before them), with no slot's connection built. Built eagerly, a 1,024-slot pool was 31.2 MB
 * resident at listening against 4.6 MB now, and 18.1 MB against 4.6 MB at 256 slots
 * (measured as `TLS_TCP_START_BYTES` says). The budget is the next 256-byte boundary
 * above the measurement: the 240 bytes of headroom are intended, and one slot's
 * connection built eagerly again costs far more than they hold.
 */
export const HTTP1_TLS_SERVER_START_BYTES = 58624

/**
 * Ceiling on what `new Http3Server(quicConfig, config, fd, 65536, entropy)` takes from
 * the arena before its first connection -- not a `.text` budget, so not a row of
 * `RUNTIME_BUDGETS`: `tests/run.js` links `tests/link/net_http3_server/startup.ts`,
 * which builds that pool, the most slots a server takes, on the test configuration
 * and prints the bytes.
 *
 * Measured **16,435,200 bytes** on 2026-11-22 with clang 18 on linux-x64, about 251
 * bytes a slot: the fixed per-slot tables, some 232 bytes a slot (the connection ID
 * index 184, the timer wheel 20, the signature, state, ready, dirty, queued and free
 * tables 28), and the 64 KB receive buffer, the transmit scratch and the pools' own
 * bookkeeping, with no slot's connections built. Each slot's QUIC and HTTP/3
 * connections and address are built on the first Initial accepted into it, which
 * `HTTP3_SERVER_SLOT_BYTES` pins. The budget is the next 256-byte boundary above the
 * measurement, as every ceiling here was set.
 *
 * WP82's panic proofs in the server (`docs/security/http3.md`, "Panic sites")
 * moved it by +256 from main's 16,434,944: the constructor builds its per-slot
 * tables to a length the prover can see.
 *
 * Measured **16,435,744 bytes** on 2026-12-23 with clang 18.1.3 on linux-x64, +544:
 * the arrays and fields of the send batch (WP111 S16), eight messages' offsets,
 * lengths, segment sizes, ECN marks and addresses, once a server whatever its slots.
 */
export const HTTP3_SERVER_START_BYTES = 16435968

/**
 * What one `Http3Server` slot's QUIC and HTTP/3 connections and address take from
 * the arena when they are built: the second figure
 * `tests/link/net_http3_server/startup.ts` prints, the slot `connection(0)` builds
 * on the test configuration. `tests/run.js` holds it to this exactly, not under a
 * ceiling: the arena's count is deterministic (five runs gave the same figure), so a
 * slot that costs a byte more or less fails, and this is moved with the change that
 * moved it.
 *
 * Measured **111,688 bytes** on 2026-10-22 with clang 18 on linux-x64. #474's ECN
 * state added 120 of them: the four ECN counts of each of the three packet-number
 * spaces (96), recovery's ECN state and the connection's `ecnMarking` and
 * `datagramEcn` (24 with padding). Whether a packet was marked rides in its state
 * byte, so the sent-packet rings grew by nothing.
 *
 * Moved to **110,536 bytes** (-1,152) when array fields of unknown length became
 * boxed: such a field holds its `len` and `data` in the object, so the 24-byte
 * header each one used to allocate is gone (`docs/LANGUAGE.md`, "Fixed-length
 * array fields are stored inline").
 *
 * Moved to **110,920 bytes** (+384) by path validation (RFC 9000 §9): the six
 * arrays a `QuicConnection` keeps for its current, validated, arriving and probed
 * addresses, the PATH_RESPONSE it owes on another path and its last three
 * PATH_CHALLENGEs, with their headers.
 *
 * Moved to **110,912 bytes** (-8) when `QuicConnection`'s path and ECN fields
 * were declared widest first, which took out the padding the path fields had
 * added to the object (NL9010).
 *
 * Moved to **110,976 bytes** (+64) by path MTU discovery (RFC 9000 §14.3): the
 * connection's path MTU, its limit, the search's bounds, the probe in flight and
 * its counters, and recovery's datagram size.
 *
 * Moved to **110,984 bytes** (+8) by #1485's early probe: the connection's
 * `earlyProbeAcked`, the largest acknowledged packet its last early probe was
 * asked at, so that one probe goes per acknowledgement.
 *
 * Moved to **111,008 bytes** (+24) by the HTTP/3 clock (H3-5,
 * `docs/security/http3.md`): the two times an `Http3Connection` measures its
 * idle and head timeouts from, and the counts and mode that say whether a
 * client made progress, filling padding the object already had.
 *
 * Moved to **111,016 bytes** (+8) by the reset budget (H3-9,
 * `docs/security/http3.md`): the `resetCredit` an `Http3Connection` charges each
 * request reset against, which the clock's fields had left no padding for.
 *
 * Moved to **111,088 bytes** (+72) by CUBIC (RFC 9438): recovery's controller
 * choice and its eight CUBIC fields (the window before the last reduction, K,
 * the epoch start, the Reno-friendly estimate and its carry, the step carry,
 * the prior window and the idle start).
 *
 * Moved to **111,080 bytes** (-8) by growing an array where it is
 * (`nish_array_grow_here`, runtime.c): an array the build pushes to extends its
 * block instead of leaving the smaller one behind it in the arena.
 *
 * Moved to **111,160 bytes** (+80) by echoing ECN counts (RFC 9000 §13.4.1,
 * QUIC-10, `docs/security/quic.md`): each of the three spaces' `QuicAckRanges`
 * counts ECT(0), ECT(1) and CE, and the connection and the server each keep
 * the codepoint the datagram in hand arrived with.
 *
 * Moved to **111,240 bytes** (+80) by the panic-free QUIC wire helpers (WP82 S4,
 * `docs/security/quic.md`): `quicDatagramBytes`, `quicDatagramLengths`,
 * `quicPacketTake` and `quicCidSequences` grow a long array with `push` or return
 * another call's array, so the layout pass cannot prove they return a fresh array
 * (`freshReturnOf`, `src/analysis/inline-arrays.ts`) and the fields they fill keep a
 * pointer to a header of their own instead of a boxed `len` and `data`: the
 * datagram ring takes 32 bytes more, the packet header 32 and the
 * connection-ID retire list 16.
 *
 * Moved to **111,608 bytes** (+368) when the QUIC engine stopped reaching a
 * panic site (#2142): methods of recovery's sent-packet rings, the stream table
 * and the connection now read array fields into a local to guard an index, and a
 * field taken as a value is no longer stored inline, so its array keeps the
 * pointer layout and a header of its own (`docs/LANGUAGE.md`, "Fixed-length
 * array fields are stored inline"). Recovery's rings take +240, the streams +96
 * and the connection +32.
 *
 * Moved to **111,488 bytes** (-120) by WP82's panic proofs
 * (`docs/security/http3.md`, "Panic sites"): an `Http3Connection` keeps one
 * per-request `contentLeft` table where it kept `dataTotal` and
 * `contentLength`.
 *
 * Moved to **111,496 bytes** (+8) by relay's panic-free std (examples-strict
 * S8c): an `Http3Connection` keeps `fault`, the string naming the rule a
 * configuration breaks, where it panicked in the constructor.
 *
 * Moved to **111,528 bytes** (+32) by X25519MLKEM768 on the server (PQ S5): a
 * `QuicConnection`'s ephemeral key holds the ML-KEM draw after the x25519
 * scalar, `TLS_SERVER_EPHEMERAL_SIZE` (64) bytes where it held 32.
 *
 * Moved to **111,880 bytes** (+352) by the two rings of streams to send (WP109
 * S6): the stream table keeps one for what a stream has yet to send and one for
 * what it lost, each an `i32` a stream slot with its header and counts, so a
 * packet looks only at the streams that have something to send. The mark on each
 * stream takes padding the object already had.
 *
 * Moved to **113,232 bytes** (+1,352) by the QPACK table that holds the `date`
 * (WP109 S6): the encoder keeps, for 128 sections the client has yet to
 * acknowledge, the stream each is on (`i64`) and the row it names (`u8`), a copy
 * of the last date, a use count for each of the three rows, and its counters.
 *
 * Moved to **189,080 bytes** (+75,848) by 32 STREAM frames a packet where there
 * were 4 (#4095, `QUIC_CONN_PACKET_STREAMS`): the application space keeps 21
 * bytes a frame for each of its 129 rows, so that a lost packet's streams go
 * again.
 *
 * Moved to **189,088 bytes** (+8) by the count of walks `bufferBlocked` makes
 * (#4098), which `link/net_quic_recovery` reads to pin that a packet costs none.
 *
 * Moved to **189,272 bytes** (+184) by `QuicStream.ackedTop`, eight bytes in
 * each of the 23 stream records a slot is built with: the end of the bytes
 * acknowledged past one still owed, which is where the marks of a send buffer
 * stop, so a stream acknowledged in order marks none.
 */
export const HTTP3_SERVER_SLOT_BYTES = 189272

/**
 * Ceiling on what `new Http2TlsServer(tlsConfig, config, listener, 16384)` takes from
 * the arena before its first connection, linked by `tests/run.js` from
 * `tests/link/net_http2_tls/startup.ts` on the default `Http2Config`.
 *
 * Measured **58,560 bytes** on 2026-10-21 with clang 18 on linux-x64:
 * `TLS_TCP_START_BYTES`'s pool, the shared `Http2Pools` and `HttpDate`, and slot 0's
 * connection, which the constructor still builds so that a bad `Http2Config` is
 * refused there; every other slot's is built on the first accept into it. Built
 * eagerly, as at `c8a00d6`, the interop server's HTTP/2 pool on 1,024 slots was 27.7 MB
 * resident at listening with the lazy TLS pool against 11.7 MB now, 23 kB a slot
 * against 7 kB (`bench/pool-rss.mjs --per-pool`, three interleaved rounds of three
 * runs, head against a byte-identical copy of itself within 0.1 MB). The budget is
 * the next 256-byte boundary above the measurement: the 64 bytes of headroom are
 * intended, and one more slot's connection built eagerly costs far more than they hold.
 */
export const HTTP2_TLS_SERVER_START_BYTES = 58624

/**
 * Every unit and configuration the gate measures: the source compiled with
 * `clang -Oz <flags> -c`, the ceiling on the sum of its `.text*` sections, and the
 * name of the constant that holds the ceiling, which a failure tells the reader to
 * raise.
 */
export const RUNTIME_BUDGETS = [
  ["runtime/runtime.c", RUNTIME_TEXT_BUDGET, "RUNTIME_TEXT_BUDGET", []],
  ["runtime/runtime-text.c", RUNTIME_TEXT_UNIT_BUDGET, "RUNTIME_TEXT_UNIT_BUDGET", []],
  [
    "runtime/runtime-text.c",
    RUNTIME_TEXT_UNIT_THREADS_BUDGET,
    "RUNTIME_TEXT_UNIT_THREADS_BUDGET",
    ["-DNISH_THREADS=1"],
  ],
  ["runtime/runtime-os.c", RUNTIME_OS_TEXT_BUDGET, "RUNTIME_OS_TEXT_BUDGET", []],
  ["runtime/runtime.c", RUNTIME_THREADS_TEXT_BUDGET, "RUNTIME_THREADS_TEXT_BUDGET", ["-DNISH_THREADS=1"]],
  ["runtime/runtime.c", RUNTIME_RANGE_TEXT_BUDGET, "RUNTIME_RANGE_TEXT_BUDGET", ["-DNISH_ARENA_RANGE=1"]],
  [
    "runtime/runtime.c",
    RUNTIME_RANGE_THREADS_TEXT_BUDGET,
    "RUNTIME_RANGE_THREADS_TEXT_BUDGET",
    ["-DNISH_ARENA_RANGE=1", "-DNISH_THREADS=1"],
  ],
  ["runtime/runtime-parallel.c", RUNTIME_PARALLEL_TEXT_BUDGET, "RUNTIME_PARALLEL_TEXT_BUDGET", []],
  [
    "runtime/runtime-parallel.c",
    RUNTIME_PARALLEL_THREADS_TEXT_BUDGET,
    "RUNTIME_PARALLEL_THREADS_TEXT_BUDGET",
    ["-DNISH_THREADS=1"],
  ],
  ["runtime/runtime-cross.c", RUNTIME_CROSS_TEXT_BUDGET, "RUNTIME_CROSS_TEXT_BUDGET", []],
  [
    "runtime/runtime-cross.c",
    RUNTIME_CROSS_THREADS_TEXT_BUDGET,
    "RUNTIME_CROSS_THREADS_TEXT_BUDGET",
    ["-DNISH_THREADS=1"],
  ],
  [
    "runtime/runtime-cross.c",
    RUNTIME_CROSS_TEXT_BUDGET,
    "RUNTIME_CROSS_TEXT_BUDGET",
    ["-DNISH_ARENA_RANGE=1"],
  ],
  [
    "runtime/runtime-cross.c",
    RUNTIME_CROSS_THREADS_TEXT_BUDGET,
    "RUNTIME_CROSS_THREADS_TEXT_BUDGET",
    ["-DNISH_ARENA_RANGE=1", "-DNISH_THREADS=1"],
  ],
  ["runtime/runtime-host.c", RUNTIME_HOST_TEXT_BUDGET, "RUNTIME_HOST_TEXT_BUDGET", []],
  ["runtime/runtime-net.c", NET_TEXT_BUDGET, "NET_TEXT_BUDGET", []],
  ["runtime/runtime-simd.c", RUNTIME_SIMD_TEXT_BUDGET, "RUNTIME_SIMD_TEXT_BUDGET", []],
  ["runtime/runtime-aes.c", RUNTIME_AES_TEXT_BUDGET, "RUNTIME_AES_TEXT_BUDGET", []],
  ["runtime/runtime-sha256.c", RUNTIME_SHA256_TEXT_BUDGET, "RUNTIME_SHA256_TEXT_BUDGET", []],
  ["runtime/runtime-chacha20.c", RUNTIME_CHACHA20_TEXT_BUDGET, "RUNTIME_CHACHA20_TEXT_BUDGET", []],
  ["runtime/runtime-checksum.c", RUNTIME_CHECKSUM_TEXT_BUDGET, "RUNTIME_CHECKSUM_TEXT_BUDGET", []],
  ["runtime/runtime-term.c", RUNTIME_TERM_TEXT_BUDGET, "RUNTIME_TERM_TEXT_BUDGET", []],
  ["runtime/runtime-bytes.c", RUNTIME_BYTES_TEXT_BUDGET, "RUNTIME_BYTES_TEXT_BUDGET", []],
  ["runtime/runtime-sandbox.c", RUNTIME_SANDBOX_TEXT_BUDGET, "RUNTIME_SANDBOX_TEXT_BUDGET", []],
  ["runtime/runtime-shm.c", RUNTIME_SHM_TEXT_BUDGET, "RUNTIME_SHM_TEXT_BUDGET", []],
  ["runtime/runtime-shm.c", RUNTIME_SHM_TEXT_BUDGET, "RUNTIME_SHM_TEXT_BUDGET", ["-DNISH_THREADS=1"]],
  ["runtime/runtime-uring.c", RUNTIME_URING_TEXT_BUDGET, "RUNTIME_URING_TEXT_BUDGET", []],
  ["runtime/runtime-region.c", RUNTIME_REGION_TEXT_BUDGET, "RUNTIME_REGION_TEXT_BUDGET", []],
  [
    "runtime/runtime-region.c",
    RUNTIME_REGION_THREADS_TEXT_BUDGET,
    "RUNTIME_REGION_THREADS_TEXT_BUDGET",
    ["-DNISH_THREADS=1"],
  ],
  [
    "runtime/runtime-region.c",
    RUNTIME_REGION_TEXT_BUDGET,
    "RUNTIME_REGION_TEXT_BUDGET",
    ["-DNISH_ARENA_RANGE=1"],
  ],
  [
    "runtime/runtime-region.c",
    RUNTIME_REGION_THREADS_TEXT_BUDGET,
    "RUNTIME_REGION_THREADS_TEXT_BUDGET",
    ["-DNISH_ARENA_RANGE=1", "-DNISH_THREADS=1"],
  ],
  ["runtime/runtime-async.c", RUNTIME_ASYNC_TEXT_BUDGET, "RUNTIME_ASYNC_TEXT_BUDGET", []],
  [
    "runtime/runtime-async.c",
    RUNTIME_ASYNC_THREADS_TEXT_BUDGET,
    "RUNTIME_ASYNC_THREADS_TEXT_BUDGET",
    ["-DNISH_THREADS=1"],
  ],
  ["runtime/runtime-keychain.c", RUNTIME_KEYCHAIN_TEXT_BUDGET, "RUNTIME_KEYCHAIN_TEXT_BUDGET", []],
  [
    "runtime/sqlite/nish-sqlite.c",
    RUNTIME_SQLITE_TEXT_BUDGET,
    "RUNTIME_SQLITE_TEXT_BUDGET",
    SQLITE_BUILD_DEFINES,
    "runtime/sqlite/sqlite3.c",
  ],
].map(([src, budget, constant, flags, baseline = null]) => ({ src, budget, constant, flags, baseline }))

/**
 * Ceilings on the wasm32 `CODE` section of the threaded runtime that `scripts/build.sh
 * --profile wasm-host --threads` links for a page running `nish:parallel` on Web Workers
 * (WP89 S19b, docs/wp89-gfx.md §21): each unit compiled as build.sh compiles it, with
 * `-matomics -DNISH_WASM_THREADS` and the host profile's `-DNISH_WASM_HOST`, at `-Oz`, and
 * measured by `llvm-size -A` (a wasm object has no `.text`; its code is the `CODE`
 * section). The native rows above do not cover these builds.
 *
 * Measured 2026-12-05 with clang 18.1.3 on linux-x64. runtime-wasm.c is 1,802 bytes under
 * the host profile without threads and 3,464 with them: the locked size-class heap with its
 * 16-byte header (`nish_wasm_malloc`, `_calloc`, `_free` and the spinlock), runtime.c's
 * chunk list in place of the single arena chunk, the recorded worker panic and its replay
 * on the main thread, and the exports the page's pool calls (`nish_thread_block`). The
 * parallel unit is the spinlocked queue, the `wait32` sleep of a worker, `nish_worker_run`
 * with its stack canary, and the partitioner and scope, 1,828 bytes (1,791 before
 * `nish_scope_try_join` returned a status, #2592, and 1,805 before a grain-capped region's
 * piece count was rounded to a multiple of its threads): a lock's contended
 * path and the channels are left out of this build (§21, "Left out"), 615 bytes; the cross unit is its threaded form compiled for wasm32.
 */
export const WASM_THREADS_CODE_BUDGETS = [
  ["runtime/runtime-wasm.c", 3464],
  ["runtime/runtime-parallel.c", 1828],
  ["runtime/runtime-cross.c", 1936],
].map(([src, budget]) => ({ src, budget }))

/**
 * The ceiling on the wasm32 `CODE` section of `runtime/page-libc.c`, which `scripts/build.sh`
 * links into a page that has C sources (WP115 S1): its flags at `-Oz`, measured 2026-12-29
 * with clang 18.1.3. The `page-c` section reads it, because it needs a WASI sysroot's headers.
 */
export const PAGE_LIBC_CODE_BUDGET = 3386

/** The flags `scripts/build.sh` compiles the threaded wasm-host runtime with (`wasm_compile`, `host_define`, `tls`). */
export const WASM_THREADS_CODE_FLAGS = [
  "--target=wasm32-unknown-unknown",
  "-Oz",
  "-mbulk-memory",
  "-ffp-contract=off",
  "-matomics",
  "-DNISH_WASM_THREADS",
  "-DNISH_WASM_HOST",
  "-DNISH_THREADS=1",
  "-ftls-model=initial-exec",
]

/**
 * The page's bytes under `--profile wasm-host` (WP50 stage 1, docs/wp50-wasm-host.md):
 * for each example, the ceilings on the three files a page ships -- the `.wasm`, the
 * `--emit-dts` loader and the `--inline` module -- raw, after `gzip -9` and after
 * brotli (Node's zlib at its defaults), as `[raw, gzip, brotli]`. The `wasm-size`
 * block of tests/run.js builds each and holds it to every ceiling.
 *
 * Measured 2026-11-07 with clang 18 on linux-x64 and no wasm-opt; each ceiling is the
 * measurement, so any growth is a decision recorded here with its own figures. Against
 * `--profile wasm`, the explicit export list takes add.wasm from 316 to 102 bytes (gzip
 * 233 to 111, brotli 211 to 87) and arrays.wasm, linked with runtime-wasm.c, from 2,827
 * to 2,091 (gzip 1,479 to 1,092, brotli 1,302 to 970).
 *
 * The ceilings are of that build, whatever is installed: the block links with
 * NISH_WASM_OPT=0 and a stand-in wasm-opt first on PATH, and fails if it ran. A wasm-opt
 * does not always shrink the module (#1257): clang 18 runs one itself after the link
 * and keeps the `target_features` section for it, which took add.wasm to 150 bytes.
 * build.sh's own pass drops that section again; with binaryen 132 it gives add.wasm
 * 106 / 115 / 99, arrays.wasm 1,851 / 1,074 / 987, results.wasm 72 / 90 / 69 and
 * label.wasm 12,464 / 11,710 / 11,207, which these ceilings do not pin.
 *
 * add.ts and arrays.ts answer their overflows (examples-strict S3, #2385, measured
 * 2026-11-27): `add` and `sumI32` return `Result<i32, i32>`, `squares` and `sumI64`
 * check their inputs and exit. Of add's loader growth (828 bytes raw), 350 are the
 * Result word's decoder `resultOut`, 361 its encoder `resultIn`, which only a `Result`
 * parameter calls and the loader emits whenever a signature has a `Result`, and the
 * rest the call's wrapper; arrays' loader grows by the same three. add.wasm's 20 bytes
 * are the two range checks. arrays.wasm grows 210 bytes over main's build (2,039; its
 * ceiling of 2,091 predates #2207): code 164 (the checks, the stderr writes and the
 * exits), the two messages 40, a signature 6.
 *
 * label.ts is the string row (WP50 stage 4, measured 2026-11-08): a template with an
 * `i32` and an `f64` links runtime-text.c beside runtime-wasm.c. Of its 13,046 bytes,
 * 10,296 are the shortest-f64 printer's power-of-ten table (the data section) and the
 * code is 2,502; the same template with only the `i32` links to 1,111 bytes, because
 * `--gc-sections` drops the printer and its table. Its loader is 3,556 bytes (gzip
 * 1,483, brotli 1,302): 28 of them the `ignoreBOM` option that keeps a leading U+FEFF.
 *
 * examples/wasm-arena/client.ts is the whole-page row (WP50 stage 6, measured
 * 2026-11-10): client.ts, sim.ts and nish/host/ring compiled with `--host
 * examples/wasm-arena/host.ts --memory 4` (the page's own build), one `.ll` each,
 * linked with no runtime-wasm.c. Its `.wasm` is the whole simulation, the
 * renderer's instance packing and the input ring: 10,197 bytes (gzip 5,102, brotli
 * 4,683), and the inline module 30,500 (gzip 6,387, brotli 5,594), measured
 * 2027-01-01, when the page's WebGL 2 shaders went (10,995 before). The link does
 * not export the standard library's own functions, so `--gc-sections` drops the
 * ring functions the page never calls. Its loader is 10,614 bytes (gzip 3,484,
 * brotli 3,054), most of it the eight module-storage views and the host import
 * that takes a string.
 *
 * tests/host-import/wasm-memories/encoded.ts is the row of a program over a standard module
 * (`modules`: one `.ll` each, linked together, WP59 S3, measured 2026-12-24). Its
 * one export takes and returns a number, while `nish/base64` exports functions
 * over strings and arrays, which the page never sees, so no crossing helper may be
 * linked for them.
 *
 * tests/link/store_class/todos.ts is the store-class row (WP97 S12, measured 2027-01-01):
 * the todo store of the WP97 plan with the bridge module Nish generates for it. The plan
 * measured a bridge written by hand at 27,961 bytes (gzip 8,278) and allowed the
 * generated one 10 % more. That same hand-written program links to 36,280 (gzip 9,626)
 * against the `nish/signals`, compiler and runtime of this commit, so the row is over
 * the plan's figure because of what both programs link, not because of the generated
 * module, which comes out 76 bytes under the hand-written one. Of the code section's
 * 33,118 bytes, the bridge is 6,646, the store with its instances of `ListSignal` and
 * `Store` 5,434, the runtime 4,767 and the rest of `nish/signals` 16,271.
 *
 * A row's own `wasm`, `loader` and `inline` are of the `--memories 1` build, the
 * Safari fallback (WP59 S3). Its `two` holds the same three files of the default
 * two-memory build a page ships, compiled and linked with no `--memories`,
 * measured 2026-12-21 at the bytes each ceiling states. The `.wasm` grows by the
 * runtime's crossing entry points (WASM_TWO_MEMORY_OVERHEAD below), the loader by
 * the copies through memory 1 (raw, over the row's one-memory ceiling: add 0,
 * results -7, arrays +704, label +750, encoded 0, the wasm-arena client +381,
 * the todo store +1,221), and the inline module by the larger `.wasm` it carries. `crosses` says whether a string, an
 * array or module storage crosses to the page, which picks the overhead ceiling
 * below: stated here, not read from the link, so that a link that wrongly takes in
 * the crossing runtime fails.
 */
export const WASM_HOST_SIZE_BUDGETS = [
  {
    src: "examples/add.ts",
    crosses: false,
    runtime: false,
    // Raised for the Result answer (examples-strict S3): wasm 102/111/87 to 122/127/126,
    // loader 1625/732/625 to 2453/1073/940, inline 396/253/223 to 475/274/235.
    wasm: [122, 127, 126],
    loader: [2453, 1073, 940],
    inline: [475, 274, 235],
    two: { wasm: [431, 319, 292], loader: [2453, 1073, 940], inline: [7672, 1655, 1485] },
  },
  {
    src: "examples/arrays.ts",
    crosses: true,
    runtime: true,
    // Raised for the Result answer (examples-strict S3): wasm 2091/1092/970 to
    // 2249/1182/1077, loader 4560/1602/1399 to 5372/1909/1679, inline 6163/1468/1267
    // to 6666/1578/1391.
    wasm: [2249, 1182, 1077],
    loader: [5372, 1909, 1679],
    inline: [6666, 1578, 1391],
    two: { wasm: [3741, 1913, 1768], loader: [6076, 2103, 1849], inline: [12178, 2523, 2215] },
  },
  {
    src: "examples/results.ts",
    crosses: false,
    runtime: false,
    wasm: [82, 99, 76],
    loader: [2508, 1082, 943],
    inline: [339, 234, 197],
    two: { wasm: [391, 294, 285], loader: [2501, 1075, 936], inline: [7509, 1632, 1459] },
  },
  {
    src: "examples/label.ts",
    crosses: true,
    runtime: true,
    wasm: [13046, 11786, 11297],
    loader: [3556, 1483, 1302],
    inline: [44371, 15639, 13682],
    two: { wasm: [14191, 12451, 11811], loader: [4306, 1692, 1474], inline: [49832, 16627, 14425] },
  },
  {
    src: "tests/host-import/wasm-memories/encoded.ts",
    modules: true,
    crosses: false,
    runtime: false,
    wasm: [699, 460, 436],
    loader: [1684, 742, 626],
    inline: [2227, 691, 631],
    two: { wasm: [1161, 700, 663], loader: [1684, 742, 626], inline: [3628, 988, 895] },
  },
  {
    src: "examples/wasm-arena/client.ts",
    host: "examples/wasm-arena/host.ts",
    crosses: true,
    memory: 4,
    runtime: false,
    wasm: [10197, 5102, 4683],
    loader: [10614, 3484, 3054],
    inline: [30500, 6387, 5594],
    two: { wasm: [11684, 5852, 5365], loader: [10995, 3568, 3121], inline: [34870, 7300, 6377] },
  },
  {
    src: "tests/link/store_class/todos.ts",
    modules: true,
    crosses: true,
    runtime: true,
    wasm: [36204, 9640, 8521],
    loader: [14075, 4703, 4187],
    inline: [99190, 11590, 9779],
    two: {
      wasm: [38083, 10525, 9284],
      loader: [15296, 4943, 4406],
      inline: [104793, 12659, 10696],
    },
  },
]

/**
 * The raw bytes a WASM_HOST_SIZE_BUDGETS row's `.wasm` may grow under the two-memory
 * default (WP59 S3, docs/wp59-wasm-arena-memory.md §5.7) over its one-memory
 * (`--memories 1`) build, which the rows' own ceilings hold. The runtime is linked
 * only where the program needs it: a module that crosses no value links the page
 * helpers alone (nish_memory_bytes, nish_page_copy_in/out, nish_page_fill,
 * nish_page_grow) and memory 1's declaration; one that crosses values adds the
 * exchange allocator, nish_alloc_array_from, nish_string_from, nish_export_out,
 * nish_string_out, nish_mirror_in and the host-import text path. Measured at this commit's
 * two-memory link, raw `.wasm` bytes over the `--memories 1` build: add +309,
 * results +309, encoded +462, arrays +1492, label +1145, wasm-arena client +1548,
 * todos +1879.
 * The owner accepted this ceiling for a module that crosses values (#1953,
 * 2026-12-22): shrink the crossing to fit it, and raise it only on a new decision
 * there.
 */
export const WASM_TWO_MEMORY_OVERHEAD = 2200

/**
 * The same growth for a module that crosses no value (a row's `crosses: false`),
 * whose link exports no `nish_exchange`: WP59's own +1 KiB budget, which the
 * decision above left alone.
 */
export const WASM_TWO_MEMORY_PAGE_OVERHEAD = 1024

/**
 * What a program that uses no stage-2 or stage-3 feature gets is what it got before
 * them (WP50 stage 3, docs/wp50-wasm-host.md §6): the sha-256 of the `--emit-dts`
 * `.d.ts` and loader, and of the `.wasm` linked by `--profile wasm` and by
 * `--profile wasm-host`, for each example. Only a program with module storage or a
 * host module gets the guarded loader and the `nish.panic` import; results.ts pins the
 * plain `{ ok, value }` packing a `Result` parameter gets. Taken from the
 * 0.36.0 compiler and main's scripts/build.sh and runtime-wasm.c, with clang 18
 * on linux-x64 and no wasm-opt; the `wasm-size` block of tests/run.js holds
 * every build to them. A change that moves one is a change to every plain program's
 * bytes: it updates the digest here and says why in its commit.
 *
 * WP44 stage "files" moved the `--profile wasm` digest of arrays.ts and label.ts
 * (105 bytes raw each; `--profile wasm-host`, the `.d.ts` and the loader are
 * unchanged). runtime-wasm.c defines nish_file_open, nish_file_read_at,
 * nish_file_size and nish_file_close, each answering -38, so a program that calls
 * them still links on freestanding wasm (docs/wp44-streaming-files.md §9 Q7). That profile
 * links with `--export-all`, which exports every defined symbol whatever its
 * visibility, and an exported symbol survives `--gc-sections`, so the four stubs
 * are in every module that links runtime-wasm.c. Keeping them out of a program
 * that never calls them is a change to scripts/build.sh's link line.
 *
 * The game-page stage moved the same two digests again, for the same reason:
 * runtime-wasm.c defines nish_arena_keep, the call-site reclaim's keep, as the
 * identity, so string code reached from wasm (nish/term) links
 * (docs/wp6-memory.md §2a), and `--export-all` keeps it in every module.
 *
 * #2207 moved arrays.ts's `--profile wasm` and `wasm-host` digests, and the
 * native and wasm32 IR digests in tests/run.js: `new Float64Array(xs.length)`
 * and `new BigInt64Array(xs.length)` are proven non-negative, so their length
 * checks and panic blocks leave the IR (`squares`' `new Int32Array(n)` keeps
 * its own). The `.d.ts` and the loader are unchanged.
 *
 * examples-strict S3 (#2385) moved all four digests of add.ts and arrays.ts: `add`
 * and `sumI32` answer a `Result<i32, i32>` whose `Err` arm is the overflow, so their
 * `.d.ts` and loader read the Result word, and `squares` and `sumI64` check their
 * inputs instead of panicking, so both builds of the `.wasm` change.
 *
 * WP67 S4 moved the `--profile wasm` digest of arrays.ts and label.ts again, by
 * 32 bytes raw each (3116 to 3148 and 14719 to 14751; `--profile wasm-host`, the
 * `.d.ts` and the loader are unchanged): runtime-wasm.c defines
 * nish_panic_chain, the panic `expect` calls to print the error and its causes,
 * and `--export-all` keeps it in every module that links runtime-wasm.c. Built
 * from the same IR, main's runtime-wasm.c gives the old digests and this one the
 * new.
 *
 * WP97 S10 moved the `.d.ts` digest of label.ts: the comment at the top of a `.d.ts`
 * that names a string says a string argument is encoded into the module, where it
 * said an export that takes one is left out. Its loader and both `.wasm` files are
 * unchanged.
 */
export const WASM_PLAIN_DIGESTS = [
  {
    src: "examples/add.ts",
    dts: "f4c27c6af8ec4eed9366b44eb5eb5dc136540c861fc6175e5399ae2ac8415135",
    loader: "401a7f184a2301eae0f06d6ed7ced6981efed3ed8d8399b2942b37a71938c16f",
    wasm: "c1da26806667b318710fc77b6e1f08f3342bddf13ba89cdc1ff27a4d862fb9a5",
    host: "bbef5a283aae7553c4c607f1dff84afa008f90793fe3b98d6006ae4b02f212e5",
  },
  {
    src: "examples/arrays.ts",
    dts: "e395d58a260c322bd8aa0a0aed484d5d23a1d1d52edda43a234c8783b629a48d",
    loader: "aade9a0e4c6e1788f274c90bd1b0bf4c5c2ff5cac0e6a14f17dffa3193cfee91",
    wasm: "f0cff0c6c805e245f56c5faf6bdc75b2cbcea913197ef3f7e08e9e21d0bc9f90",
    host: "0912699b41391eb55e60e13b5fbc560b01019fa95b79ad273163d0121b5cf29d",
  },
  {
    src: "examples/results.ts",
    dts: "44fe9b7f259835e31570e83ddf00a31462e83032e733f378b75d6936ed2ca542",
    loader: "700569e5007824aafbe0d99b42639db6f2280b65488a575edeb21d26da05aee6",
    wasm: "5040e616dfcf06673d5de62b5926e840734aaf550d2c0e1d8d7b1d1319c211a3",
    host: "4a93551c63373e264d34dd074f3f1e9da4a1ff10b8ed0225087bc7b24e9c0c22",
  },
  {
    // WP50 stage 4: new with the string bridge, so its bytes have no earlier build to match;
    // its .d.ts carries the string header, which a program with no string in a signature does not.
    src: "examples/label.ts",
    dts: "0d7d61d7c50b9d8b3a7cbe5f154bd12795465b7d5cf23ba8968c4df103936cb2",
    loader: "8c8c983e487e7fce8d39053ce902bf0ad83851e4263f5f177de7438bb25c755b",
    wasm: "710e1b0fed61c43f871b560c16e177a5f151273c35190f49ed20df0d07f12d64",
    host: "ef8d59319dfcc282e9db6017e616dc07c6c65c913f388d00bdc9e0fe83a0b65f",
  },
]

/**
 * What `nish/store` (runtime/store.mjs) may add to a page: the module alone, minified by
 * the Vite that tests/web-store/ pins, in bytes and after gzip -9. It measured 1,260 and
 * 695 on 2027-01-02 (WP97 S13), and the ceiling is 10 % above.
 */
export const NISH_STORE_SIZE_BUDGET = [1386, 764]

/**
 * A row's name in a check and in the report: the file, and its flags when it has any,
 * so the two rows for `runtime.c` read as the two configurations they are rather than
 * as a repeat. A row measured over a baseline is named for what it subtracts instead of
 * for its flags, which are build.sh's and the same for both compiles.
 */
export const budgetLabel = ({ src, flags, baseline }) =>
  baseline === null
    ? [src.replace(/^runtime\//, ""), ...flags].join(" ")
    : `${src.replace(/^runtime\//, "")} less ${baseline.replace(/^.*\//, "")}`

if (process.argv[1] === import.meta.filename) {
  for (const row of RUNTIME_BUDGETS) {
    process.stdout.write(
      `${[budgetLabel(row), row.src, row.budget, row.constant, row.flags.join(" "), row.baseline ?? ""].join("\t")}\n`
    )
  }
}
