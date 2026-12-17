---
name: Cut the fixed cost of a Nish → C runtime call
overview: A feed-style request makes about 100 calls from compiled Nish into its C runtime (about 20 previousRowid, 20 seekRowid, 40 record reads, counts, and the net calls), and each carries 60–75 instructions around its real work. Profiled per call on a micro program at 89bdba94 (cachegrind, objdump of the call site and the entry), the overhead that is left is not the handle lookup, the mutex or LTO; it is frames and stack canaries on the C hit paths, and the packed Result word a std/ export returns. Remove those, each measured per call and on bench/sqlite against its noise band, and profile the io_uring/net crossings the same way.
priority: 70
labels: [ready]
stages:
  - id: s1-sqlite-hit-paths
    title: "perf(runtime): nish/sqlite cursor entries answer their hit paths without a frame or a stack canary"
    goal: The common paths of nishsqlite_cursor_seek_rowid (the cached key, the key one back), nishsqlite_cursor_rowid (the index in-place read) and the other small cursor entries run with no stack-protector canary and no callee-saved frame, because the address-taken locals (TableMoveto's &res, record_of's &sz/&p, field_value's &v) move into noinline slow-path helpers; every answer, rc and MISUSE path is unchanged, and per-call instructions fall beyond the micro's run-to-run spread (prototype at 89bdba94: seekRowid hit 62 → 50, seekRowid one back 154 → 141, index rowid 44 → 37).
    verification: node tests/run.js sqlite && node tests/run.js budget && node tests/run.js c-symbols && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/security-scope.mjs && node bench/sqlite/run.mjs --validate && node bench/sqlite/run.mjs --instructions
    status: pending
    todos:
      - id: s1-hit-paths
        content: Apply and finish the measured prototype (outline TableMoveto's descend, the step back and the index rowid walk) and audit record, column_i64, next/previous, step_status and count_at the same way with objdump; keep only a change whose per-call count falls — see S1
        status: pending
      - id: s1-safety
        content: Run the cursor stale/closed/misuse cases, the SQLITE_DEBUG run and an ASan/UBSan build of the micro; mutation-check each guard on a path the change moved — see S1
        status: pending
      - id: s1-record
        content: Per-call cachegrind table, the 12-round interleaved bench/sqlite table with its A-vs-A band, the .text budget row, docs/sqlite-cursor.md and docs/BENCHMARKS.md — see S1
        status: pending
  - id: s2-module-result-arms
    title: "perf(codegen): a word-sized Result returned from a std/ export travels as its arms"
    goal: A word-sized Result (Result<boolean,i32>, Result<i32,i32>, ...) crossing an ABI_MODULE boundary — every std/ export and method, every Nish-only export — is returned and passed as { i1, i32, i32 } as ABI_PRIVATE already does, instead of the packed i64 built and unpacked on every call; ABI_HOST (headers, napi, wasm module exports, foreign functions) keeps the packed word byte-for-byte. Measured at 89bdba94 by a two-line prototype in src/types.ts: −5 instructions per call on Cursor.next and Cursor.seekRowid.
    verification: npm run build && node tests/run.js result && node tests/run.js sqlite && node tests/run.js interop && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/self/goldens.js --update && NISH=build/nish bash docs/cookbook/regen.sh --check && node tests/nish-cmp.js
    status: pending
    todos:
      - id: s2-abi
        content: Change llvmAbiType/travelsAsArms (src/types.ts) and every place that packs or unpacks at an ABI_MODULE boundary (fnref thunks, closures, thread entries, async frames, wasm); prove ABI_HOST output is unchanged — see S2
        status: pending
      - id: s2-tests
        content: A golden .ll of a std-style export returning Result<boolean,i32> as arms, a check that an ABI_HOST export of the same type still packs, native round trips, and regenerated goldens, cookbook and nish-cmp DECLARED entries — see S2
        status: pending
      - id: s2-record
        content: Per-call cachegrind table, the bench/sqlite table with its band, docs/wp17-result-abi.md's ABI table, docs/BENCHMARKS.md — see S2
        status: pending
  - id: s3-net-call-profile
    title: "perf(runtime): the io_uring/net crossings of a request cost fewer instructions"
    goal: Every Nish → C call a keep-alive request makes on the ring server (nish_net_read, nish_net_write, the nish_uring_* waits and sends) is accounted instruction by instruction from the call site through its return, and each change that cuts that fixed cost beyond the bench's band lands as its own PR; if none does, the breakdown is posted on the tracking issue instead and no PR is opened.
    verification: node tests/run.js uring && node tests/run.js net && node tests/run.js budget && node tests/run.js c-symbols && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/security-scope.mjs
    status: pending
    todos:
      - id: s3-profile
        content: Per-request and per-call counts with bench/http-server-ring/callgrind.sh and objdump of the call sites and entries; start from docs/BENCHMARKS.md's 10,000-instruction breakdown (nr_pump 283, nr_send 154, nish_net_read 133, malloc 288 and free 297 per request) — see S3
        status: pending
      - id: s3-change
        content: For each crossing with removable fixed cost, a change measured interleaved against main with its A-vs-A band; a PR only for one outside the band — see S3
        status: pending
---

# Cut the fixed cost of a Nish → C runtime call

## Context

The owner measured about 60–75 instructions of fixed overhead per Nish → C
call on a real feed server (Nish 0.70.0), about 100 such calls per request.
They named the suspects: the handle lookup, the generation check, the mutex,
the Result pack, NUL scans, array plumbing and LTO. The lead profiled before
planning, on a micro program (`Cursor.previousRowid`, `seekRowid`, `record`,
`rowid`, `next` and `countRange` in tight loops over 100k rows, per call =
(Ir at 21,000 calls − Ir at 1,000) / 20,000 under cachegrind), and read the
call sites and entries with objdump. Per call at 89bdba94:

| call | instructions | where they go (callgrind self, per call) |
| --- | ---: | --- |
| previousRowid | 109.1 | SQLite's btreeParseCellPtr 36 and getCellInfo 17; the entry 37; main 13 |
| next | 75.8 | sqlite3BtreeNext 22; the entry 25; the std wrapper 14; main 9 |
| seekRowid, cached key | 62.0 | the entry 38 (a frame, a canary); the wrapper 15; main 9 |
| seekRowid, one back | 153.9 | the entry 47; btreeParseCellPtr 36; the wrapper 18; getCellInfo 17 |
| record | 93.0 | the entry 56; memcpy 11; Cursor.record 11; main 12 |
| rowid (index) | 44.0 | the entry 30; getCellInfo 3; main 8; the wrapper 3 |

The owner's suspects, settled in that order:

1. **Argument marshalling**: a handle and one or two scalars; nothing to cut.
2. **The Result return path**: the C entry answers `i32`. The std wrapper's
   `moved()` and the packed-`i64` Result build take about 20 instructions
   (the INT_MIN guard, `sete`, `cmov`, `shl`, `and`, `or`), and the caller
   unpacks them. The arms ABI removes 5 of them → **S2**.
3. **Handle lookup**: `cursor_of` is a compare and a load on a hit
   (`nishsqlite_last_h`). A miss goes to `cursor_lookup`, about 25
   instructions, which is the owner's ~0.6K per request. The 16-entry cache
   (3–4 more per hit) and the inline miss were measured and dropped
   (docs/sqlite-cursor.md). A pointer held per Cursor without slot+generation
   would reopen use-after-close (docs/security/sqlite.md). No new reason, so
   not planned.
4. **The generation check**: it runs only on the miss path.
5. **The mutex**: `--link` builds use `SQLITE_THREADSAFE=0`, so the mutex
   compiles to nothing.
6. **rc translation**: `moved()` is 3 instructions.
7. **Return**: the frame. Every runtime unit builds with
   `-fstack-protector-strong` (docs/security/runtime.md). One address-taken
   local (`&res` for `sqlite3BtreeTableMoveto`, `&sz/&p` for `record_of`)
   gives an entry a canary plus a five-register frame even on the path that
   never touches it → **S1**.

**LTO.** `nish-sqlite.c` is built natively with `-flto` stripped:
`scripts/build.sh` records that a bitcode link took 10.6 s against 0.04 s.
Its entries cannot inline into Nish code, and that build decision stands.
`runtime-uring.c` and `runtime-net.c` already build with `-flto` in the speed
profile.

**NUL scans.** The compiler already skips the scan for a literal argument to
a `declare function` (src/emit-strings.ts, WP27 S3.1). The 56 instructions
come from a literal passed through a std wrapper's parameter (`openCursor`),
paid once per cursor open: about 0.7% of a request. Not planned.

The lead's prototype of S1 (outline the descend, the step back and the
index-rowid walk into noinline helpers) measured seekRowid's cached key 62 →
50, one back 154 → 141, and index rowid 44 → 37, with every other call
unchanged. The prototype of S2 (`abi !== ABI_HOST` in `llvmAbiType` and
`travelsAsArms`) measured next 75.8 → 70.8 and seekRowid 62 → 57; it is
additive with S1.

Already measured and dropped (docs/sqlite-cursor.md, docs/BENCHMARKS.md),
not redone: the 16-entry handle cache; in-place record reads and JSON from C
(+4–6K instructions per iteration on a real app); `withRecord` lending
(#3195); leaf-local seekRowid (#3261).

## Approach

Three stages, none blocking another's development. Each stage opens a PR
only for a change that measures outside its noise band. The owner chose
merge on green at sign-off: the lead squash-merges each PR once its gate
passes.

**Cut as many instructions as can be cut safely.** The owner's direction is
to take every safe cut, not the first one that clears the band: each stage
works through every call its scope reaches (every Cursor method in S1,
every word-sized Result a std/ export returns in S2, every crossing a ring
request makes in S3), keeps each cut that measures, and lists the ones it
measured and dropped. "Safely" is the hard limit: no change to semantics,
safety checks or error reporting, `-fstack-protector-strong` stays,
use-after-close still answers `MISUSE` through slot + generation, and
every guard touched is mutation-checked and run under ASan/UBSan.

**Every stage** measures per call with cachegrind before and after. It runs
`node bench/sqlite/run.mjs --cpu x86-64-v3 --base 89bdba94 --no-rust
--rounds 12` (S3: its ring bench), interleaved and pinned with `taskset`,
and quotes the byte-identical-copy band. Its PR body carries both tables,
the CPU model and "No API change". The owner's real-app check
(`vm-rig/local/mk.sh`, `check.sh` passed=42, `route.sh` mix 60000 vs mix 0)
needs their computer, which is not attached to this run: each PR body says
that check was not run.

**No attribution of any kind** in commits, code or PR text: no
Co-Authored-By, no session links, no "Generated with" footer. Commit as the
configured git user. This is the owner's rule for this run and overrides
every default.

### Ownership

| Stage | Owns |
| --- | --- |
| s1-sqlite-hit-paths | `runtime/sqlite/nish-sqlite.c`, `docs/sqlite-cursor.md`, `docs/security/sqlite.md`, `tests/link/std_sqlite_cursor*/**` |
| s2-module-result-arms | `src/types.ts`, `src/emit-result.ts`, `src/emit-*.ts` (Result pack/unpack sites only), `docs/wp17-result-abi.md`, `docs/IR_COOKBOOK.md` and `docs/cookbook/**` (generated), `tests/cases/res_*`, `tests/self/goldens/checked/**`, `tests/differential/goldens/**` (generated), `tests/cases/*.ll`, `tests/ir/**` and `tests/link/*/*.ll` (IR goldens a Result ABI change moves; amended after PR #3301 hit four) |
| s3-net-call-profile | `runtime/runtime-uring.c`, `runtime/runtime-net.c`, `bench/http-server-ring/**`, `docs/security/net-uring.md`, `docs/security/runtime.md` (the records whose scope names those files) |

**Shared (append-only)**, each stage its own entries only: `tests/run.js`,
`tests/runtime-budgets.js` (own constant), `docs/wp7-runtime.md` (own row),
`docs/BENCHMARKS.md` (own section), `tests/nish-cmp.js` (`DECLARED`
entries), `docs/security/README.md` (own row), and
`bench/instructions.json`. The last is regenerated, never hand-merged: a
stage that rebases after another lands refreshes it.

Not touched by this run: `runtime/runtime-async.c` and
`std/net/{serve,router,handler}.ts`, which the live wp49-async-server run
owns.

## S1 — sqlite hit paths

**Owns:** see Ownership.

Start from the lead's prototype; its diff is reproduced here.

```c
static __attribute__((noinline)) int32_t seek_rowid_descend(nishsqlite_cursor *cur, int64_t rowid) {
  int res = -1;
  int rc = sqlite3BtreeTableMoveto(cur->bt, rowid, 0, &res);
  return moved(cur, rc, res == 0);
}
static __attribute__((noinline)) int32_t seek_rowid_back(nishsqlite_cursor *cur, int64_t rowid) {
  int rc = sqlite3BtreePrevious(cur->bt, 0);
  if (rc == SQLITE_OK && sqlite3BtreeIntegerKey(cur->bt) == rowid) return moved(cur, rc, 1);
  return seek_rowid_descend(cur, rowid);
}
/* unlocked_cursor_seek_rowid: d == 0 → moved(cur, SQLITE_OK, 1);
   d == 1 → seek_rowid_back; otherwise seek_rowid_descend */
/* unlocked_cursor_rowid: after the in-place read, the record_of /
   field_value walk moves into a noinline index_rowid_walk(cur, packed) */
```

Then audit `record`, `column_i64`, `next`/`previous`, `step_status` and
`count_at` with `objdump -d` the same way, and keep only what falls per call.
The `NISH_INLINE_CALL` on `nishsqlite_cursor_rowid` stays: outlining that
whole read measured 2% slower on feed-cursor-walk. Never drop
`-fstack-protector-strong`; move the address-taken local instead.

Run `node tests/run.js` on the sqlite budget check ("sqlite/nish-sqlite.c
less sqlite3.c: .text* at -Oz fits the … byte budget"); `RUNTIME_SQLITE_TEXT_BUDGET`
and its `docs/wp7-runtime.md` row move only with a measurement.

Safety: the stale, closed and misuse cases (`tests/link/std_sqlite_cursor_stale`
and the rest) answer the same codes. The SQLITE_DEBUG run passes. An
ASan/UBSan build of a cursor micro is clean. For each guard on a moved path,
remove it once and see a case fail.

## S2 — module Result arms

**Owns:** see Ownership.

`docs/wp17-result-abi.md` keeps a word-sized Result packed at `ABI_MODULE`
only because "a cross-module call is always packed", from before the arms
existed. The arms are what `ABI_PRIVATE` already uses, and wide all-scalar
Results already travel as arms at `ABI_MODULE` (#2776). The new reason is the
measured −5 per call. Every module of a build is compiled by the same
compiler, so both sides of an `ABI_MODULE` call always agree.

Check every boundary that packs or unpacks: fnref and closure thunks, thread
entries (`entryOperands`), async frames, `--emit-header`/napi/wasm module
exports (must stay packed, byte for byte), shared-library builds, and
`--no-strict-exports`. A tag-phi threading follow-up was seen in the
prototype (a further −4 in `next`); take it only if it measures.

The IR of most nish-cmp corpus programs moves. Add narrow `DECLARED`
entries, and make the PR title contain each `changelog:` string verbatim.

## S3 — net call profile

**Owns:** see Ownership.

`bench/http-server-ring/callgrind.sh` already counts per request. The last
recorded breakdown is in docs/BENCHMARKS.md ("Where user time goes"): 10,000
instructions a request, the ring runtime's own 894.7, plus malloc 288.0 and
free 296.5. Account every crossing the way the Context table does: the call
site's marshalling, the entry's frame and canary, the lookups, the rc path
and the return. If `std/net` code is the cheaper place for a change, stop
and say so on the PR, because `std/net/{serve,router,handler}.ts` belong to
another run. With no change outside the band, post the breakdown as one
comment on this run's tracking issue and open no PR.
