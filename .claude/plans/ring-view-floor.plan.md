---
name: Ring view floor — measure memcpy Ir with an A-vs-A band, sweep NR_VIEW_MIN below 256, lower it or record why not
overview: A ring receive under NR_VIEW_MIN (256) is still copied twice, ring buffer to rbuf to the program's array (#3424, criterion 3 of #3405). Per the owner's decision on #3424, bench/runtime-copies gains a memcpy-Ir column and an A-vs-A instruction band, the floor is swept at 0, 64, 128 and 256 against main, and NR_VIEW_MIN is lowered to the lowest floor no row rises past its band at, or stays 256 with the measured reason recorded.
stages:
  - id: floor-measure-lower
    title: ring view floor S1 — memcpy-Ir column, A-vs-A band, floor sweep, and the floor main keeps
    goal: bench/runtime-copies --instructions prints each column's total and memcpy Ir per iteration and an A-vs-A band, the sweep at floors 0, 64, 128 and 256 is recorded against main, and NR_VIEW_MIN on the branch is the lowest swept floor with no row past its band (or 256, with the reason recorded where the floor is described).
    verification: node bench/runtime-copies/run.mjs --instructions --base-compiler <main's build/nish> && node tests/run.js uring && node tests/run.js net_ring && node tests/run.js net_http_server_ring && node tests/run.js net_handler && node tests/run.js budget && node tests/run.js c-symbols && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/security-scope.mjs && node examples/break-web/build.mjs --check
    todos:
      - id: memcpy-column
        content: Add a memcpy-Ir figure per column and case to bench/runtime-copies/run.mjs --instructions, and a memcpy line to bench/http-server-ring/callgrind.sh, both read from the glibc copy symbols' per-function counts — see Stage S1 → The bench
        status: pending
      - id: instr-band
        content: Print each build's A-vs-A band under --instructions (nish vs nish-copy, base vs base-copy, for total and memcpy Ir) and the callgrind band as three runs of base — see Approach
        status: pending
      - id: floor-sweep-bench
        content: Build four compilers from main with the NR_VIEW_MIN define edited to 0, 64, 128 and 256, and run run.mjs --instructions against base for each; done when the README holds one row per case per floor — see Stage S1 → The sweep
        status: pending
      - id: floor-sweep-callgrind
        content: Run bench/http-server-ring/callgrind.sh at 64 connections three times on base and twice on each floor; done when the README holds the band and each floor's runs — see Stage S1 → The sweep
        status: pending
      - id: floor-pick
        content: Set NR_VIEW_MIN in runtime/runtime-net.c to the lowest swept floor with no row past its band, or keep 256, and write the rule's outcome and what it leaves copied twice into the README — see Stage S1 → The rule
        status: pending
      - id: floor-tests
        content: If the floor moves, update NV_FLOOR's fallback and the 100-byte netviews asserts in tests/runtime/uring-test.c, the check names in tests/run.js and docs/security/net-uring.md together, and record the 10000-connection uring stats; if it stays, the PR body says this todo was skipped — see Stage S1 → If the floor moves
        status: pending
      - id: floor-records
        content: Update the floor's description in runtime/runtime-net.c, NURING-63 in docs/security/net-uring.md, docs/wp63-iouring-net.md and docs/BENCHMARKS.md to the floor main keeps and the sweep that chose it — see Stage S1 → Records
        status: pending
---

## Context

On a `NET_LISTEN_RING` connection, [`runtime/runtime-net.c`](../../runtime/runtime-net.c) keeps a receive as a view in its provided buffer only when it brings `NR_VIEW_MIN` bytes or more and the connection's queue is empty (`nr_view_receive`, ~1733; dispatch, ~1922). `NR_VIEW_MIN` is 256 (~1511, under `#ifndef`, so `-DNR_VIEW_MIN=<n>` overrides it). A smaller receive is copied ring buffer → `nr_conn.rbuf` → the program's array by `nr_read` (~2256), so it is copied twice. A plain HTTP request is about 60 bytes, so every request on the http1 ring bench takes the two-copy path.

#3424 (criterion 3 of #3405) records the gap: ring-16, ring-100 and ring-200 did not move, the bench prints total Ir and not memcpy Ir, and callgrind measured 9519.9 vs 9400.2 Ir per request (+1.3%) with no A-vs-A band.

The owner's decision on #3424 (2026-12-19): *"Measure and lower floor — a follow-up run adds a memcpy-Ir column and an A-vs-A band to `bench/runtime-copies`, then sweeps floors below 256 (0, 64, 128), and lowers `NR_VIEW_MIN` (or copies small receives straight into the parser window) if no row rises past the band. The issue closes when that merges."*

The earlier sweep ([`bench/runtime-copies/README.md`](../../bench/runtime-copies/README.md) → "The floor: small ring receives read in place", base 011bb752, Intel Xeon @ 2.10GHz) measured total Ir per iteration:

| Case | base (1,024) | floor 0 | floor 128 | floor 256 |
| --- | ---: | ---: | ---: | ---: |
| ring-16 | 2867 | 2937 (+2.4%) | 2867 | 2867 |
| ring-100 | 2915 | 2969 (+1.9%) | 2915 | 2915 |
| ring-200 | 3020 | 3038 (+0.6%) | 3043 (+0.8%) | 3020 |
| ring-512 | 3200 | 3159 | 3164 | 3164 |
| ring-1000 | 3611 | 3351 | 3356 | 3356 |

With an instruction band of 0, that data predicts floors 0 and 128 fail the rule: a view's keep/give bookkeeping costs more than a small memcpy. The sweep must run again because this run's gate adds a memcpy column, a floor of 64, the A-vs-A band, and main as it is now (#3419 and #3410 have landed since).

## Approach

- **One stage.** The bench columns feed the sweep, and the sweep picks the floor, so the work is one chain. The bench change alone is not worth a PR: nothing else reads it.
- **The gate metric is total Ir, not memcpy Ir.** The owner's rule is "if no row rises past the band". A row is any `ring-*` or `epoll-*` case in `bench/runtime-copies --instructions`, plus `bench/http-server-ring/callgrind.sh` process Ir per request at 64 connections. Each row is checked against its own A-vs-A band. memcpy Ir is printed next to it as the evidence for "copied once", and it is never the gate on its own: a floor that cuts memcpy Ir but raises total Ir fails.
- **The band.** It has two parts:
  - **`--instructions` rows.** `nish-copy` is a byte-identical binary, and cachegrind with `--cache-sim=no` and pinned glibc is deterministic, so this A-vs-A band is expected to be 0. It is still printed, as the check that the count is deterministic in this container. A nonzero band says the environment leaks into the count, and the sweep stops until that is explained. A band of 0 means any rise on these rows fails the rule.
  - **The http1 request row.** `callgrind.sh` is not deterministic: 64 connections are scheduled differently on each run. The earlier sweep's runs at one floor spread 9,709.6 to 9,866.7 Ir per request (README ~405), about 1.6%, which is wider than #3424's +1.3%. So the band is the spread of three runs of base, and a floor's row rises past it when its median is above base's highest run.
- **"Copy small receives straight into the parser window" is not built.** The receive completes inside `nr_pump` before the program asks to read, so at receive time the runtime has no window to copy into. That window exists only inside `netRead`, which is copy 2, the copy the view path already takes. Doing it needs a lend API, which #3405's plan deferred (question 1 there). The PR body and the README record this as the reason the alternative was not taken.
- **Only floor 0 can move the http1 request row.** `callgrind.sh` sends `GET /baseline11?a=1&b=2` with a Host line, about 58 bytes (callgrind.sh ~141). Only floor 0 of the swept floors is below that. A pick of 64 or 128 moves the `ring-*` cases between 64 and 255 bytes, and leaves the request that motivated #3424 copied twice. The README and the PR body say so in plain words, so a pick of 64 or 128 is not read as having met #3405's criterion 3.
- **Both outcomes close #3424.** The decision says the issue closes when this run merges. If no floor below 256 passes, the stage still lands: it merges the bench columns, the sweep table and the recorded reason (receives under 256 keep their second copy because a view costs more Ir than the copy, with the figures), and leaves `NR_VIEW_MIN` at 256. Close-out comments the outcome on #3405.

## Stage S1 — memcpy-Ir column, A-vs-A band, floor sweep, and the floor main keeps

**Owns:** `bench/runtime-copies/**`, `bench/http-server-ring/callgrind.sh`, `runtime/runtime-net.c`, `tests/runtime/uring-test.c`, `tests/run.js`, `docs/security/net-uring.md`, `docs/security/README.md`, `docs/wp63-iouring-net.md`, `docs/BENCHMARKS.md`, `tests/runtime-budgets.js`, `docs/wp7-runtime.md`

**Sensitive:** `runtime/runtime-net.c` and `docs/security/**`. The PR ends reviewed and escalated with `sensitive paths: awaiting human merge`.

### The bench

[`bench/runtime-copies/run.mjs`](../../bench/runtime-copies/run.mjs) `--instructions` (`countRun`, ~254; the loop, ~286):

- `countRun` keeps the cachegrind out file long enough to sum the `fn=` entries whose names are the copy routines the pinned glibc resolves (`memcpy`, `memmove` and their `__mem*_*` variants, matched by a regex the comment names). It returns `{ total, memcpy }`, then removes the file as it does today.
- The loop counts every column, including `nish-copy` and `base-copy` (today it skips them, ~292), and prints `case  column  an iteration  memcpy  vs nish`. A footer line gives the band: `band: total ±x%, memcpy ±y%` for nish and, with `--base-compiler`, for base.
- The figure counts calls into glibc's copy routines only. A copy clang inlines (a small constant-size `memcpy`) is in the caller's Ir, not in this column, and the comment says so.
- The header comment (~12) describes the new column and the band.
- `bench/http-server-ring/callgrind.sh` prints `process`, `runtime`, `runtime+`, `malloc+free` and `top`, and no memcpy line. Add a `memcpy` line per request, the inclusive cost of the same glibc copy symbols, computed as its `malloc+free` line is. Fix the header's "four lines" to the real count.

Done when `node bench/runtime-copies/run.mjs --instructions --case ring-100 --base-compiler <nish>` prints total and memcpy Ir for all four columns and the band line, and `callgrind.sh` prints a `memcpy` line.

### The sweep

- Build main's compiler as `base`. Then make four candidate checkouts or builds, each with the `#define NR_VIEW_MIN` line edited to 0, 64, 128 and 256 and the compiler rebuilt. A `-D` cannot reach a program build: `scripts/build.sh` (~740–776) adds only its own fixed flags. The earlier sweep built its floors the same way (README ~339–362). Floor 256 is the same source as base, so its rows are a second A-vs-A check.
- For each floor, run `run.mjs --instructions --base-compiler <base>` over every `ring-*` and `epoll-*` case. Run `callgrind.sh --compiler <build> --conns 64 --n1 2000 --n2 22000` three times on base and twice on each floor.
- Record one table in [`bench/runtime-copies/README.md`](../../bench/runtime-copies/README.md) under a new section after "The floor: small ring receives read in place". Each row gets total Ir, memcpy Ir and Δ vs base. The section names the base commit (one main can reach), the CPU model string and the band, and states the rule the floor was picked by.

### The rule

The floor main keeps is the lowest of 0, 64 and 128 at which no row's total Ir rises past its band against base (see Approach → The band). If none qualifies, it stays 256. The README section states which rows failed each rejected floor, with their figures, and whether the http1 request row moved (see Approach: only floor 0 can move it). Edit [`runtime/runtime-net.c`](../../runtime/runtime-net.c) ~1505–1513 so the comment lists the floors swept (0, 64, 128, 256 as well as the earlier 1,024) and the one chosen, with a pointer to the README section.

### If the floor moves

- [`tests/runtime/uring-test.c`](../../tests/runtime/uring-test.c):
  - The fallback `#define NV_FLOOR 256` (~3695) becomes the new floor. Without that change, the default `uring` build runs `smallviews` against the wrong floor and fails.
  - In `netviews`, the short receive behind a view (~3519–3531, 2,048 + 100 bytes) and "a 100-byte receive is copied, not kept" (~3533–3537) hard-code 100 bytes. Any floor at or below 100 flips them. Size each from `NV_FLOOR` so it still tests the side of the floor it names (below the floor: `NV_FLOOR - 1`, where the floor is above 0). At floor 0 no receive is copied, so the "copied" assert becomes a "kept" assert with its message changed to match. Do not delete a case.
- [`tests/run.js`](../../tests/run.js) ~25895 and ~25908: the check names say "256 bytes or more" and "NR_VIEW_MIN (256)", and smallviews names sizes "256, 300 and 1,000". Change them to the new floor. [`docs/security/net-uring.md`](../../docs/security/net-uring.md) NURING-63 (~254) quotes these names, so change both files in one commit and grep the old strings afterwards. The `-DNR_VIEW_MIN=1` build (~25955–25970) stays as it is.
- Run `bash bench/http-server-ring/run.sh --conns 10000 --rates 20000 --rounds 3 --designs "ring ref" --uring-stats --ref-compiler <base>` (the README's earlier command, ~409), with `ring` built at the new floor. Record `nobufs_s` and `parked_peak` for both designs in the README section. It passes when the new floor's `nobufs_s` and `parked_peak` are no higher than base's in each round. A rise is stated as a finding, with its figures, and it is reason to keep the floor at 256 unless the PR body argues otherwise.
- `node tests/run.js budget`: the floor is a constant, so `.text` should not grow. If it does, move the ceiling in `tests/runtime-budgets.js` and its row in `docs/wp7-runtime.md`, with the measurement.

### Records

Whichever floor main keeps:

- [`docs/security/net-uring.md`](../../docs/security/net-uring.md) NURING-63 (~254) and the scope prose (~125) state the floor and keep citing the checks that pin it (their names change if the floor does). Grep the record and its `docs/security/README.md` row (~653) for "256". Today that row does not state the floor, so it changes only if the record's counts change.
- [`docs/wp63-iouring-net.md`](../../docs/wp63-iouring-net.md) ~372 states the floor.
- [`docs/BENCHMARKS.md`](../../docs/BENCHMARKS.md) ~7668, "io_uring receives of 256 bytes or more read in place": if the floor moves, add a section for the new floor and leave the old one as history. If it does not move, add a short paragraph under it that links the new README section and states why 256 stays.
- [`bench/runtime-copies/README.md`](../../bench/runtime-copies/README.md) ~39 and ~342–422 are reconciled with the new section.
- `changelog/` is history and is not edited. The commit subject is the changelog line (`perf(runtime): ...` if the floor moves, `docs(runtime): ...` or `test(runtime): ...` if it does not).

## Out of scope

- Cutting the cost of a view (`nr_view_take`'s malloc of the views array, `nish_uring_keep` / `give`) so a small view costs no more than a copy. This is a separate plan if the sweep shows it is the blocker.
- A lend API, or copying into the parser window at receive time (see Approach).
- Removing `rbuf`, `rlen`, `roff` and `rcap` from `nr_conn` (#3411, #3400).
- The send path's malloc at 10,000 connections, and #3425, #3426 and #3427.

## Tests

- `node tests/run.js uring` covers the netviews, smallviews and NR_VIEW_MIN-1 builds. With a moved floor, each rewritten assert fails when the floor is reverted to 256: run it once with the floor reverted and say so in the PR body.
- `net_ring`, `net_http_server_ring` and `net_handler` cover the ring listener end to end.

## Verification

```
node bench/runtime-copies/run.mjs --instructions --base-compiler <main's build/nish>
bash bench/http-server-ring/callgrind.sh --conns 64 --n1 2000 --n2 22000   # each side, twice
node tests/run.js uring && node tests/run.js net_ring && node tests/run.js net_http_server_ring && node tests/run.js net_handler
node tests/run.js budget && node tests/run.js c-symbols && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi
npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node scripts/security-scope.mjs
node examples/break-web/build.mjs --check
```

The PR body gives the sweep table with its rounds, the band, the CPU model and the base commit, and says "No API change". It also states how many figures and `check(...)` strings it cited and checked (CLAUDE.md → "A record states only what its code or its recorded run does").
