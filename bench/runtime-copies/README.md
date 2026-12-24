# Copies and bounds checks

Where the stdlib benches spend their `memcpy`, `memmove` and
`nish_plain_base` calls, and their bounds checks. `main.ts` repeats each of
these patterns alone in a timed loop. A change to how the compiler or runtime
emits one then shows outside the noise band, which a whole request path would
hide. This README also records the one cut this stage shipped, `join`'s
one-byte part, and ranks what is left for the next stage.

```bash
npm run build
node bench/runtime-copies/run.mjs --validate                     # pinned checksums, no timing
node bench/runtime-copies/run.mjs --instructions --base-compiler build/nish-base  # pinned counts
node bench/runtime-copies/run.mjs --base-compiler build/nish-base # before (base) against after (nish)
node bench/runtime-copies/run.mjs --base-compiler build/nish-base --cpu x86-64-v3
node bench/runtime-copies/run.mjs --case chars --rounds 21
```

`--base-compiler` must be a copy of a compiler built before the change, placed
in `build/`, so that it reads this checkout's `std/` and `runtime/`.

The script prints the median of interleaved rounds with the min–max spread.
Each build is timed beside a byte-identical copy of itself (`nish-copy`,
`base-copy`). The copy's distance from its build is the noise band: a change
inside the band is noise.

## The cases

| Case | Pattern | Where it was found |
| --- | --- | --- |
| `chars` | Encodes 48 bytes base64url-style: one `String.fromCharCode` per output byte, pushed to a `string[]`, then `join("")` | `base64urlEncode` (`std/crypto/base64url.ts`), the largest copy caller in `sha256-block hs256` and `jwt-verify` |
| `small-copies` | `copyBytes` of 1 to 64 bytes between two arrays | `pg-decode params`: 12,800 copies of 1 to 64 bytes a run |
| `records` | 64 records of 13 bytes an iteration, each copied by `copyBytes` from a table of 256 into one of a packet's 16 slots, at offsets picked from the iteration | A server writing each visible player's fixed-size record into a tick's packet |
| `records-walk` | The same records copied by a loop this bench wrote, `copyByWalk`: `copyBytes`'s range check, then `copyBytesWalk`'s forward branch (`std/bytes.ts`), one byte at a time with each index tested | What `copyBytes` would cost if the compiler did not replace the walk with `llvm.memmove`, as under Node |
| `grow` | A `u8[]` grown from empty to 4096 bytes by `push` | `nish_array_grow` in `hs256` |
| `checked` | An indexed read-modify-write over a stride (`at = (at + 389) & 1023`) whose index the prover cannot bound | The checks that stay. It carries its one performance warning on purpose |
| `json-strings` | A `JsonWriter` object of sixteen 24-byte string members (the mean; 17 to 29 bytes) | `nish_plain_base` in `http1-request json4k`, whose strings average 24 bytes |
| `ring-100`, `ring-65536` | One echo an iteration of 100 or 65,536 bytes through a connection a `NET_LISTEN_RING` listener accepted: a client descriptor writes, the slot reads on `pollWait`'s word and writes the bytes back, and the client reads them. One process, one loop | `runtime-net.c`'s receive copies (the ring buffer into the connection's queue, the queue into the program's array) and `netWrite`'s copy into the send area |
| `ring-16`, `ring-200`, `ring-512`, `ring-1000` | The ring echo at 16, 200, 512 and 1,000 bytes: the sizes around a view's floor, which [the floor](#the-floor-small-ring-receives-read-in-place) was swept over ([and again](#the-floor-swept-again-memcpy-and-a-band)) | The same copies, for the receives below the old 1,024-byte floor |
| `epoll-100`, `epoll-65536` | The same echoes through a descriptor listener | The fallback's path, which shares `pollWait` and `netRead` with the rings |

Each case folds every byte it leaves behind, every iteration, into an FNV-1a
checksum: the whole destination of `small-copies`, the whole grown array of
`grow`, the whole JSON object of `json-strings`. An echo case folds the first, middle and
last byte of every echo and every byte of the last, against the bytes it
sent. The checksum of one iteration
is pinned in `run.mjs`, so a build that skips or misplaces work fails the pin.

## Pinned counts

Every instruction count in this README runs under the same pinned
environment, which `run.mjs --instructions` and `server.mjs --callgrind` set
themselves:

```bash
GLIBC_TUNABLES=glibc.cpu.hwcaps=-AVX_Fast_Unaligned_Load,-AVX2,-AVX512F,-AVX512VL,-ERMS,-FSRM,-SSSE3:glibc.cpu.x86_non_temporal_threshold=0x0fffffffffffffff:glibc.cpu.x86_rep_movsb_threshold=0x0fffffffffffffff:glibc.cpu.x86_rep_stosb_threshold=0x0fffffffffffffff
NISH_SIMD=base
NISH_SHA256=soft   # sha256-block and jwt-verify only
```

The tunables hold glibc to its SSE2 `memmove`, which callgrind then names
`memcpy@GLIBC_2.2.5` (in `memmove-vec-unaligned-erms.S`) for both `memcpy`
and `memmove`. Without them the count depends on the host's AVX2 and ERMS.
Builds are `--profile speed --cpu x86-64`. A count of a whole program is

```bash
valgrind --tool=cachegrind --cache-sim=no --cachegrind-out-file=out ./prog <args>
```

read from `out`'s `summary:` line. Shares and callers come from a `-g` build
of the same source (the speed build is stripped) under

```bash
valgrind --tool=callgrind --callgrind-out-file=cg ./prog <args>
callgrind_annotate --inclusive=yes cg     # inclusive shares
callgrind_annotate --tree=caller cg       # who calls memcpy@GLIBC_2.2.5
```

## Attribution

Pinned counts (above) of the nish build, after the cut, unless a row says
otherwise. "Copy share" is the program `Ir` spent inside the copy routines.
Callers come from `--tree=caller`. Sizes come from `copycount.c`, a counting
`LD_PRELOAD` shim for `memcpy` and `memmove` (see "`http1-server`" below for
how to run it); sizes do not depend on the pinning.

| Bench | Copy share of Ir | Largest callers (mean size) |
| --- | --- | --- |
| `http1-request browser 2000` | libc 3.88% | `http1HeadAppend`'s `memmove` 2.10% (73 bytes); `nish_main` 1.48%; `http1PutBytes` 0.27% (19 bytes) |
| `http1-request api 2000` | libc 2.94% | `http1HeadAppend` 1.33%; `nish_main` 1.26%; `http1PutBytes` 0.34% |
| `http1-request json4k 300` | `nish_plain_base` 2.51% (about 118 Ir a call); libc 1.35% | the JSON writer's string runs (24 bytes) |
| `sha256-block hs256 0 2000` | libc 1.66%; `nish_array_grow` 2.19% inclusive (1.21% in itself, 0.98% in its copies) | `base64urlEncode`, 21.09% inclusive |
| `jwt-verify` | under 1% | the same `base64urlEncode`, on the encode half |
| `pg-decode rows 64 200` | libc 2.24% | `PgConnection.receive`, nearly all of it (4517 bytes, already bulk); `nish_array_grow` under 0.01% |
| `pg-decode params 64 200` | libc 1.07% | 12,800 copies of 1–64 bytes, through `copyBytes` and `String.fromBytes` |

Before the cut, `hs256`'s libc share was 5.35% (not pinned), most of it
`base64urlEncode`'s `join("")`: one call per one-byte part.

`nish_main` in the `http1-request` rows is not the bench's own code. It is two
library copies inlined into the bench's loop, so callgrind names the loop
(addr2line on a `-g` build gives the chain). One is `Http1Connection.feed`
copying the read into the parser's input, through `Http1Parser.feed` and
`copyBytes`: 756 bytes an iteration of `browser`, one call. The other is
`Http1Connection.write` copying the response body, through
`http1ServerCopy`: 20 bytes, one call. The feed stands in for the socket
read a server makes, so it is real work, and it is already at libc's bulk
rate; the body write is one small copy. No candidate below covers either.

### `http1-server`

`bench/http1-server.ts` is the server `bench/http.mjs` drives with `wrk`.
`server.mjs` drives it without `wrk`, so it can run under callgrind or the
shim: one keep-alive connection, one request at a time, after which the server
returns from `main`. Per-request figures are a run of 4000 requests less a run
of 2000, over 2000, so start-up (about 1.24M `Ir`) cancels.

```bash
build/nish bench/http1-server.ts -o build/h1/ --link build/h1/h1 --profile speed -g
node bench/runtime-copies/server.mjs --callgrind cg.2000 build/h1/h1 plaintext 2000
node bench/runtime-copies/server.mjs --callgrind cg.4000 build/h1/h1 plaintext 4000
cc -O2 -fno-builtin -shared -fPIC -o build/copycount.so bench/runtime-copies/copycount.c -ldl
node bench/runtime-copies/server.mjs --copycount build/copycount.so build/h1/h1 plaintext 2000
```

| Scenario | `Ir` a request | libc copy share |
| --- | ---: | ---: |
| `ping` | 6,271 | 2.15% |
| `query` | 7,629 | 2.02% |
| `body` | 10,711 | 1.91% |
| `plaintext` | 6,942 | 1.87% |
| `json` | 7,519 | 1.84% |
| `post-json` | 49,821 | 1.31% |
| `post-json-doc` | 69,053 | 2.01% |
| `deep-route` | 9,732 | 1.58% |

The copies that reach libc are small and few. A GET makes about ten a
request: five through `http1PutBytes` (12 bytes on average), two through
`http1HeadAppend` (18 to 40 bytes), and one each in `HttpHandler.drive`,
`Http1Connection.write` and `Http1Connection.feed` (the request bytes, 41 to
117). `post-json-doc` adds 50 through `JsonTokenizer.stringInto` (6 bytes on
average, almost all 8 or fewer) and 10 through `JsonDocument.writeAt` (4
bytes). The largest single copies are the 545-byte response write and the
649-byte request read of the POSTs. The JSON string scan (`nish_run_base`)
costs 1,833 `Ir` a request, 3.68% of `post-json` and 2.65% of
`post-json-doc`. No copy caller is a candidate of its own: the whole libc
share is 1.3–2.2% of a request, spread across five or more callers.

**Do small fixed copies reach libc?** A copy whose length is a constant does
not. LLVM turns `llvm.memcpy` of a constant length into loads and stores, and
the separator copy of a constant `""` folds away. Small copies of a length
LLVM cannot see do reach libc. The hot case was `join`'s part copy: 640,013
calls of one byte for 10,000 iterations of `chars`, 16 Ir each in libc
alone: 25% of the case. `copyBytes` of 1–64 bytes and the
`http1` copies also reach libc, but they cost less and inlining them did not
pay (see "Tried and dropped").

## `copyBytes` against a byte walk

Natively, the compiler replaces `copyBytes`'s call to its private walk with
one `llvm.memmove` on the two data pointers (`bytesWalkOf` in
`src/features/simd/kernels.ts`, `emitBytesKernel` in `src/codegen/arrays.ts`). For a constant
count, LLVM then writes the move out itself. A 13-byte `copyBytes`, once its
range check is inlined, is three loads (8, 4 and 1 bytes) and then three
stores, with no loop and no libc call. The loads all come before the stores,
which keeps `memmove`'s overlap rule. `records` measures that copy, and
`records-walk` measures the per-byte walk it replaces, on the same records.
Both print the same checksum.

Counts are `run.mjs --instructions` (pinned counts, above): one iteration of
64 copies, a run of 1000 less a run of 500, over 500.

| Case | `Ir` an iteration | a record |
| --- | ---: | ---: |
| `records` | 3,733 | 58 |
| `records-walk` | 9,826 | 154 |

The walk costs 6,093 more instructions an iteration, about 95 a record. Both
cases also spend the same checksum work: two FNV steps a record and a fold of
the 208-byte packet.

Wall time is `run.mjs --case records --case records-walk --rounds 16`,
`--cpu x86-64`, `--profile speed`: medians in ns per iteration, with the
min–max spread. CPU: Intel Xeon Processor, 4 cores, with avx2, bmi2, avx512f
and sha_ni. Ubuntu clang 18. The compiler was built from `5869a18c`, which
already lowers `copyBytes` this way.

| Case | nish | nish-copy | band |
| --- | ---: | ---: | ---: |
| `records` | 358.1 (354.2–385.3) | 364.6 (354.7–407.6) | ±1.8% |
| `records-walk` | 601.9 (532.9–773.2) | 563.3 (534.3–744.3) | ±6.4% |

The walk takes 1.54 to 1.68 times as long as `copyBytes` per iteration (each
`records-walk` median over each `records` median), far outside both bands.
Both cases do the same checksum work, so the copies alone differ by more than
that ratio.

## The cut: `join` stores a one-byte part

`emitJoin` (`src/codegen/arrays.ts`) used to copy each part with `llvm.memcpy` of
the part's length. That length is a load, so LLVM emitted a libc call for
every part, including the one-byte strings a byte-at-a-time encoder pushes.
The copy loop now tests `len == 1` and does one `load i8` and one `store i8`
in that case. Every other length, the empty part included, is the same
`memcpy` as before. The store lands inside the total the first pass summed,
so no byte is written past the result. Nothing is read through the byte, so a
secret character is stored, never used as an address
(`docs/security/codegen.md`, "Properties verified").

### Instruction counts

Pinned counts (above), base (`build/nish-base`, before the cut) against nish
(after). `runtime-copies` is `run.mjs --instructions`: one iteration, a run of
1000 less a run of 500, over 500. The others are whole runs with these
arguments.

| Program | base | nish | change |
| --- | ---: | ---: | ---: |
| `runtime-copies chars`, an iteration | 3,960 | 3,061 | **−22.7%** |
| `runtime-copies` `small-copies`, `grow`, `checked`, `json-strings` | | | 0.0% each |
| `sha256-block hs256 0 2000` | 114,440,131 | 110,216,035 | **−3.69%** |
| `sha256-block hmac 64 2000` | 39,551,209 | 39,551,113 | −0.00% |
| `jwt-verify verify 0 2000` | 49,798,339 | 49,765,603 | −0.07% |
| `jwt-verify verify 1 2000` | 143,550,546 | 143,437,362 | −0.08% |
| `http1-request browser 2000` | 24,816,468 | 24,813,306 | −0.01% |
| `http1-request api 2000` | 19,499,507 | 19,498,038 | −0.01% |
| `http1-request short 2000` | 8,039,735 | 8,039,638 | −0.00% |
| `http1-request json4k 300` | 22,578,556 | 22,578,459 | −0.00% |
| `pg-decode params 64 200` | 19,780,391 | 19,749,779 | −0.15% |
| `pg-decode pool 64 200` | 17,338,943 | 17,308,383 | −0.18% |
| `pg-decode rows 64 200` | 16,627,481 | 16,596,921 | −0.18% |

No program got more instructions.

`bench/instructions.json` (`node bench/run.mjs --instructions`, which pins the
same way) moved by about 0.000% on every program. The one exception is the
`Storage` program, +56 instructions, which is drift: `Storage` does not join
strings, and it moves by that much between runs of the same build.

### Wall time

16 interleaved rounds of four columns a run. Medians, ns per iteration of
`chars`, with the min–max spread. Run 3 times the `main.ts` this README ships;
runs 1 and 2 predate its checksum change, which folds the whole joined string
where they folded part of it, so their figures are not on the same work.

CPU: Intel Xeon Processor @ 2.10GHz, 4 cores, with avx2, bmi2, avx512f and
sha_ni. Ubuntu clang 18, `--profile speed`.

| Run | `--cpu` | nish | base | base vs nish | band (nish-copy) |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | `x86-64` | 299.4 (227.1–420.7) | 381.5 (292.5–541.3) | +27.4% | ±4.7% |
| 2 | `x86-64` | 279.8 (237.3–368.4) | 380.4 (307.4–453.8) | +35.9% | ±2.2% |
| 1 | `x86-64-v3` | 283.1 (265.6–336.3) | 393.3 (335.3–497.6) | +38.9% | ±5.1% |
| 2 | `x86-64-v3` | 285.9 (216.3–398.3) | 394.3 (319.8–457.0) | +37.9% | ±0.6% |
| 3 | `x86-64` | 288.0 (212.6–359.1) | 416.6 (359.3–514.1) | +44.6% | ±8.9% |

The base build is 27–45% slower in every run, on both CPUs, and always
outside the band (run 3's widest band is nish's ±8.9%; base's is ±1.1%). The
other four cases do not use `join`, and their pinned instruction counts are
identical in both builds, so their wall times are not compared here.

## The cut: a large ring receive is read in place

On a connection a `NET_LISTEN_RING` listener accepted, a receive used to be
copied twice: from the ring's provided buffer into the connection's receive
buffer when the completion was dispatched, then from there into the caller's
array by `netRead`. A receive of at least 1,024 bytes (256 since
[the floor](#the-floor-small-ring-receives-read-in-place)) that arrives while the
connection's receive queue is empty now stays in the provided buffer as a
view (`nish_uring_keep`), and `netRead` copies it once, straight into the
caller's array, then gives the buffer back (`nish_uring_give`) once its
last byte is read. A smaller
receive, or one behind queued bytes, is copied as before, so the order of the
bytes never changes. A set holds at most 512 views and a ring keeps at most
half its buffers. The views still unread when the program next waits are
copied into the receive buffer before that wait, so a ring never runs short
of buffers. A close drops its slot's views
(`docs/security/net-uring.md`, NURING-63).

The send path keeps its copy. `netWrite` returns before the send completes,
and the program may reuse its array at once, so the runtime cannot send from
the caller's bytes without changing what `netWrite` means.

### Instruction counts

`run.mjs --instructions --base-compiler <main's build/nish>`: one iteration,
a run of 1000 less a run of 500, over 500. Every echo's bytes were checked
against the pinned checksums.

| Case | base | nish | change |
| --- | ---: | ---: | ---: |
| `ring-100` | 3,234 | 3,269 | +1.1% |
| `ring-65536` | 50,330 | 40,810 | **−18.9%** |
| `epoll-100` | 688 | 684 | −0.6% |
| `epoll-65536` | 688 | 684 | −0.6% |

`ring-100` pays 35 instructions for the size test and the view checks on a
path that still copies. The epoll cases, which take no view, move by 4
instructions (0.6%); on them the kernel's
`read` does the copy, which cachegrind does not count, so both sizes cost the
same. On this container, `node bench/run.mjs --instructions --check` fails on
`main`'s own build: on Storage, std-text, std-ring, std-http1 and
crypto-jwt-verify, `main`'s build sits within 26 instructions of this one, so
the gate measures the container's toolchain rather than the change.

### Wall time

16 interleaved rounds of four columns a case, `--cpu x86-64`, `--profile
speed`. Medians in ns per iteration, with the min–max spread. The band is a
copy's median against its own build's.

CPU: Intel Xeon Processor @ 2.30GHz, 4 cores, with avx2, bmi2, avx512f and
sha_ni. Ubuntu clang 18.

| Case | nish | base | base vs nish | band (nish, base) |
| --- | ---: | ---: | ---: | ---: |
| `ring-100` | 4,393.1 (4,227.2–6,013.6) | 4,339.3 (4,213.2–5,832.7) | −1.2% | ±4.8%, ±2.9% |
| `ring-65536` | 27,128.0 (25,989.8–34,119.9) | 28,248.5 (26,843.6–35,065.1) | +4.1% | ±0.5%, ±3.8% |
| `epoll-100` | 2,709.3 (2,623.4–4,103.1) | 3,050.2 (2,636.7–3,889.2) | +12.6% | ±0.4%, ±10.2% |
| `epoll-65536` | 11,293.2 (10,858.0–12,918.8) | 11,024.6 (10,808.8–11,803.2) | −2.4% | ±2.5%, ±0.4% |

`ring-65536` is 4.1% faster: outside both nish's ±0.5% band and base's ±3.8%,
the latter by 0.3 points. `epoll-100` reads 12.6% faster, outside both its
bands too, on a path the change moves by 4 instructions and takes no view on:
its base column has the widest band of the table (±10.2%), so that gain is
within what this container's noise can produce and is not claimed for the
change. `ring-100` moves inside both its bands; `epoll-65536` reads 2.4%
slower, inside nish's ±2.5% band and outside base's ±0.4%. An earlier run of the same build measured
`ring-65536` at 27,125 against 29,122, 7.4% faster.

`bench/http-server-ring --quick` (102-byte responses, so no view is taken)
moved only inside its bands against base, which reach 19%.
`bench/ring-inplace --quick --rounds 5` (1, 4 and 10 KB records) passed on
this build with every body byte-identical. Its listener is a descriptor
listener, so it checks that the shared `netRead` path is intact; the views
themselves only apply on a ring listener.

## The floor: small ring receives read in place

[The cut above](#the-cut-a-large-ring-receive-is-read-in-place) held a ring
receive as a view only from 1,024 bytes (`NR_VIEW_MIN` in
`runtime/runtime-net.c`), and copied every smaller one. This stage swept that
floor over 0, 128, 256 and 1,024 bytes and kept the lowest that raised no case
past its band: **256**. A receive of 256 bytes or more that arrives while its
connection's receive queue is empty is now a view; a smaller one is copied, as
before. `ring-16`, `ring-200`, `ring-512` and `ring-1000` were added to
`run.mjs` for the sweep: the sizes either side of each floor.

Every table here was measured with the bench code of the commit that adds
this section (the PR's squash commit on `main`): `nish` is a compiler built
at that commit with the floor shown, `base` is `main` at 011bb752, whose
floor is 1,024. CPU: Intel Xeon Processor @ 2.10GHz, 4 cores, with avx2,
bmi2, avx512f and sha_ni. Ubuntu clang 18.

### Instruction counts

`run.mjs --instructions --base-compiler <main's build/nish>` per floor, one
iteration (a run of 1000 less a run of 500, over 500). A build at 1,024
against base read 0.0% on every case, so the band is zero: any move is the
floor's.

| Case | base (1,024) | floor 0 | floor 128 | floor 256 | floor 1,024 |
| --- | ---: | ---: | ---: | ---: | ---: |
| `ring-16` | 2,867 | 2,937 (+2.4%) | 2,867 | 2,867 | 2,867 |
| `ring-100` | 2,915 | 2,969 (+1.9%) | 2,915 | 2,915 | 2,915 |
| `ring-200` | 3,020 | 3,038 (+0.6%) | 3,043 (+0.8%) | 3,020 | 3,020 |
| `ring-512` | 3,200 | 3,159 (−1.3%) | 3,164 (−1.1%) | 3,164 (**−1.1%**) | 3,200 |
| `ring-1000` | 3,611 | 3,351 (−7.2%) | 3,356 (−7.1%) | 3,356 (**−7.1%**) | 3,611 |
| `ring-65536` | 41,854 | 41,694 (−0.4%) | 41,854 | 41,854 | 41,854 |
| `epoll-100` | 681 | 681 | 681 | 681 | 681 |

A view costs more to keep and give back than a copy of a few hundred bytes
costs: at 16, 100 and 200 bytes a view raises the count, from 512 bytes it
lowers it. Floors 0 and 128 raise `ring-200` (and floor 0 every case below
it), so 256 is the lowest floor that raises none. Floor 0 also lowers
`ring-65536` by 160 instructions; that fall was not traced.

### `http-server-ring` under callgrind

`bash bench/http-server-ring/callgrind.sh` at 64 and at 10,000 connections,
the server process's `Ir` per request, `cycles~` (its estimate with cache
misses), D1 and last-level misses per request, and the `Ir` per request spent
in `malloc` and `free`. The requests are about 60 bytes, below every floor but
0, so only floor 0 takes views here.

| Conns | Floor | `Ir`/req | `cycles~`/req | D1 read / write misses | LL read / write misses | malloc+free `Ir`/req |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 64 | 1,024 | 9,399.1 | 11,289.5 | 43.69 / 19.18 | 0.05 / 0 | 0 |
| 64 | 1,024 again | 9,398.3 | 11,283.3 | 43.30 / 19.09 | 0.05 / 0 | 0 |
| 64 | 0 | 9,464.8 (+0.7%) | 11,167.3 | 42.91 / 17.76 | 0.05 / 0 | 0 |
| 64 | 128 | 9,396.0 | 11,286.5 | 43.72 / 19.35 | 0.05 / 0 | 0 |
| 64 | 256 | 9,399.4 | 11,287.6 | 43.37 / 19.14 | 0.05 / 0 | 0 |
| 10,000 | 1,024 | 9,793.6 | 11,776.2 | 52.30 / 21.68 | 0 / 0 | 274.3 |
| 10,000 | 1,024 again | 9,712.9 | 11,690.1 | 52.05 / 21.61 | 0 / 0 | 274.2 |
| 10,000 | 0 | 9,689.2 | 11,623.8 | 51.90 / 21.45 | 0 / 0 | 268.2 |
| 10,000 | 128 | 9,804.0 | 11,794.4 | 52.41 / 21.77 | 0 / 0 | 269.2 |
| 10,000 | 256 | 9,709.6 | 11,690.2 | 52.47 / 21.61 | 0 / 0 | 274.1 |

At 64 connections the run is steady (A-vs-A 0.01%), and floor 0 raises
`Ir` by 0.7%: the view's bookkeeping on every request. 128 and 256 move
inside the band. At 10,000 connections how the completions batch varies from
run to run, so each of floors 1,024 and 256 was run more times, interleaved:
seven runs at 1,024 read 9,712.9 to 9,793.6 (median 9,726.5), five at 256
read 9,709.6 to 9,866.7 (median 9,719.7). One run at 256 sits above the
1,024 range by 0.8%; the medians are 0.07% apart, so the floor is not
claimed to move this server.

`bash bench/http-server-ring/run.sh --conns 10000 --rates 20000 --rounds 3
--designs "ring ref" --uring-stats`, floor 256 (`ring`) against base (`ref`),
interleaved:

| Design | `nobufs_s` (each round) | `parked_peak` (each round) | `srv_us` median (spread) | RSS MiB median (spread) |
| --- | --- | --- | ---: | ---: |
| `ring`, floor 256 | 0, 0, 0 | 0, 0, 0 | 11.23 (11.22–11.57) | 15.0 (14.6–19.4) |
| `ref`, base | 0, 0, 0 | 0, 0, 0 | 11.38 (10.97–11.73) | 13.6 (11.9–14.0) |

No round of either ran its ring short of buffers or parked a connection.
These requests take no view at either floor, so the two run the same receive
path; `srv_us` moves inside both spreads, and the RSS difference, outside them,
is not claimed for the floor, which this load does not reach. A load whose
requests are 256 bytes or more at 10,000 connections was not measured.

### Wall time

16 interleaved rounds of four columns a case, `--cpu x86-64`, `--profile
speed`, floor 256 against base. Medians in ns per iteration, with the
min–max spread. The band is a copy's median against its own build's.

| Case | nish | base | base vs nish | band (nish, base) |
| --- | ---: | ---: | ---: | ---: |
| `ring-16` | 4,506.5 (3,507.0–4,649.1) | 4,607.8 (4,030.9–4,873.1) | +2.2% | ±2.0%, ±2.3% |
| `ring-100` | 4,525.7 (3,665.9–4,761.5) | 4,514.4 (3,964.0–4,859.0) | −0.2% | ±0.9%, ±0.1% |
| `ring-200` | 4,529.5 (3,512.9–5,087.4) | 4,441.8 (3,810.2–4,814.5) | −1.9% | ±0.5%, ±2.2% |
| `ring-512` | 4,657.7 (4,021.5–5,066.6) | 4,611.4 (3,573.9–4,802.4) | −1.0% | ±0.4%, ±2.6% |
| `ring-1000` | 4,814.1 (3,743.7–5,152.7) | 4,704.8 (3,847.8–5,399.7) | −2.3% | ±1.3%, ±1.3% |
| `ring-65536` | 36,255.3 (28,688.3–39,506.0) | 36,553.8 (29,425.4–39,469.8) | +0.8% | ±3.3%, ±0.0% |
| `epoll-100` | 3,215.1 (2,469.3–3,358.2) | 3,128.1 (2,815.1–3,248.2) | −2.7% | ±2.7%, ±0.8% |

A second run of 16 rounds, of `ring-200`, `ring-512` and `ring-1000` only:

| Case | nish | base | base vs nish | band (nish, base) |
| --- | ---: | ---: | ---: | ---: |
| `ring-200` | 4,768.0 (3,780.8–5,664.2) | 4,593.8 (3,546.0–6,139.3) | −3.7% | ±2.4%, ±2.2% |
| `ring-512` | 4,670.7 (3,567.9–4,861.6) | 4,616.4 (3,557.4–5,899.7) | −1.2% | ±1.1%, ±0.4% |
| `ring-1000` | 4,718.3 (3,596.8–5,022.3) | 4,811.4 (3,767.5–5,098.9) | +2.0% | ±1.1%, ±1.2% |

An iteration is about 4.5 µs, almost all of it in the kernel, and the 36 to
255 instructions the floor saves are under 0.1 µs of it. `ring-1000` read
2.3% slower in the first run and 2.0% faster in the second, each just outside
both bands; `ring-200`, whose code is the same at both floors (it is copied
either way), read 1.9% and 3.7% faster in base. So this container's noise on
these cases reaches about 4%, and no wall-time change is claimed for the
floor: the instruction counts are its evidence.

## The floor swept again: memcpy and a band

`run.mjs --instructions` now prints a `memcpy` column, the `Ir` an iteration
spends in glibc's copies (`memcpy`, `memmove`, `mempcpy`, under the pinned
tunables `memcpy@GLIBC_2.2.5`), and closes with the A-vs-A band: the widest
distance over the cases of each byte-identical copy (`nish-copy`,
`base-copy`) from its build, in total `Ir` and in `memcpy` `Ir`.
`bench/http-server-ring/callgrind.sh` prints the same `memcpy` line per
request. With both, the floor above was swept again over 0, 64, 128 and 256
bytes against `main`, to find whether a floor under 256 gains what its smaller
copy saves.

It does not: **the floor stays 256**. Below 256 a view takes copy `Ir` away, as
the `memcpy` column shows, and adds more of its own to keep and give back, so
every lower floor raises some case past its band.

Every table here was measured with the bench code of the commit that adds
this section (the PR's squash commit on `main`): `nish` is a compiler built
from `main` at 529beaed with `NR_VIEW_MIN` set to the floor shown, `base` is
`main` at 529beaed itself, whose floor is 256. CPU: Intel(R) Xeon(R)
Processor @ 2.30GHz, 4 cores. The counts differ from the tables above, which
were taken on another host and an older `main`; compare within a table only.

### Instruction counts

Five rounds of `run.mjs --instructions --base-compiler <main's build/nish>`
per floor, run one floor after another, 20 runs in all. Every round read the
same count on every row, so each cell is the median with a spread of 0. Each
cell is the total `Ir` an iteration / the `memcpy` `Ir` of it.

| Case | base (256) | floor 0 | floor 64 | floor 128 | floor 256 |
| --- | ---: | ---: | ---: | ---: | ---: |
| `ring-16` | 2,985 / 33 | 3,038 / 22 (+1.8%) | 2,985 / 33 | 2,985 / 33 | 2,985 / 33 |
| `ring-100` | 3,033 / 81 | 3,070 / 54 (+1.2%) | 3,074 / 54 (+1.4%) | 3,033 / 81 | 3,033 / 81 |
| `ring-200` | 3,138 / 186 | 3,139 / 123 (+1 `Ir`) | 3,143 / 123 (+5 `Ir`) | 3,143 / 123 (+5 `Ir`) | 3,138 / 186 |
| `ring-512` | 3,264 / 244 | 3,260 / 244 | 3,264 / 244 | 3,264 / 244 | 3,264 / 244 |
| `ring-1000` | 3,456 / 436 | 3,452 / 436 | 3,456 / 436 | 3,456 / 436 | 3,456 / 436 |
| `ring-65536` | 43,956 / 25,618 | 43,806 / 25,618 | 43,956 / 25,618 | 43,956 / 25,618 | 43,956 / 25,618 |
| `epoll-100` | 675 / 0 | 675 / 0 | 675 / 0 | 675 / 0 | 675 / 0 |
| `epoll-65536` | 675 / 0 | 675 / 0 | 675 / 0 | 675 / 0 | 675 / 0 |

The band, the widest the runs printed: `nish` against `nish-copy` ±0.11 `Ir`
(±0.008%), `base` against `base-copy` ±0.09 `Ir` (±0.004%), and `memcpy`
±0.01 `Ir` on both in the 16 runs that print it in `Ir`. The first round of
each floor ran an earlier draft of `run.mjs`, which counted the same way but
printed the `memcpy` band as a percent of counts near 0. Every case this table leaves out read the same count at
every floor as in base.

A view at 16, 100 or 200 bytes cuts that receive's `memcpy` by about a
third (33 to 22, 81 to 54, 186 to 123) and raises its total by 1 to 53 `Ir`:
floor 0 raises `ring-16`, `ring-100` and `ring-200`, floor 64 `ring-100` and
`ring-200`, floor 128 `ring-200`, each past the band. Floor 0 lowers
`ring-512`, `ring-1000` and `ring-65536` by 4, 4 and 150 `Ir` with the same
`memcpy`, a fall this sweep did not trace either; it does not repay the three
rows it raises.

### `http-server-ring` under callgrind

`bash bench/http-server-ring/callgrind.sh` at 64 connections, five rounds of
each side, run one side after another: the server process's `Ir` per
request, `cycles~`, the `Ir` per request in its copies (callgrind.sh pins no
glibc tunables, so here they are `__memcpy_avx_unaligned_erms`), and D1 misses
per request. Medians, with the min–max spread. Every round read 0.05 / 0 LL
misses and 0 `Ir` in `malloc` and `free` per request.

| Floor | `Ir`/req | `cycles~`/req | `memcpy` `Ir`/req | D1 read / write misses |
| ---: | ---: | ---: | ---: | ---: |
| base (256) | 9,515.4 (9,515.0–9,516.9) | 10,875.0 (10,874.6–10,881.4) | 129.0 (129.0–129.0) | 43.41 / 19.30 |
| 0 | 9,665.8 (9,563.5–9,666.9) | 11,041.9 (10,922.8–11,049.2) | 117.0 (117.0–117.0) | 42.57 / 17.42 |
| 64 | 9,515.9 (9,515.3–9,516.6) | 10,875.9 (10,875.2–10,884.3) | 129.0 (129.0–129.0) | 43.44 / 19.23 |
| 128 | 9,515.7 (9,515.4–9,517.4) | 10,877.2 (10,875.5–10,883.4) | 129.0 (129.0–129.0) | 43.39 / 19.27 |
| 256 | 9,515.7 (9,515.3–9,516.3) | 10,875.3 (10,872.9–10,880.3) | 129.0 (129.0–129.0) | 43.42 / 19.28 |

The A-vs-A band is base's own spread, 9,515.0 to 9,516.9 (1.9 `Ir`, 0.02%).
The requests are about 57 bytes, so only floor 0 takes views: it saves 12
`Ir` of copy a request and raises the median by 150.4 `Ir` (+1.6%), far past
the band. Floors 64, 128 and 256 copy every request, as base does, and their
medians sit within 0.5 `Ir` of base's.

Wall time was not measured again: [the sweep above](#the-floor-small-ring-receives-read-in-place) found this
container's noise on the ring cases at about 4%, wider than any change a
floor makes, so the instruction counts are the evidence here too.

### Copying into the parser's window instead

Not built. A view's cost below 256 bytes is the keeping and the giving back,
not the copy; the copy those receives still make is from the ring's buffer
into the connection's queue, then from the queue into the program's array.
Copying the ring's bytes straight into the array the parser reads would cut
the first, but the runtime cannot know that array until the program has
asked to read into it: that needs an API through which the program lends the
runtime its buffer, which `netRead` does not have.

## What is left, ranked

These are estimates for the next copies-and-checks stage. Each one is a
pinned share of program `Ir` measured above, times the part of it the change
would remove; the derivation is in the row. None of them was built here.

| # | Candidate | Where the fix lives | Estimate |
| --- | --- | --- | --- |
| 1 | `base64urlEncode` writing a `u8[]` and ending in one `String.fromBytes`, instead of a `string` per character and a `join`. The function is still 21.1% of `hs256` `Ir` inclusive after the cut (16.4% in itself, the rest its runtime helpers), mostly allocating, pushing and joining the one-byte strings | `std/crypto/base64url.ts` (the crypto stage; read-only here). It must keep the encoder's constant-time rule: the character byte is stored, never used as an address | about −10.5 to −12.7% of `hs256`: half to 60% of the 21.1% goes. The 6-bit arithmetic and one store a byte stay, taken as the other 40–50%. The encode half of `jwt-verify` gains the same per byte |
| 2 | `nish_plain_base` fused scan and copy: the JSON writer scans a string run for bytes to escape, then copies it. One pass would do both | `runtime/runtime-bytes.c` and `std/json.ts` | about −1 to −1.5% of `http1-request json4k`: 40–60% of `nish_plain_base`'s 2.51% (about 118 Ir a call) goes. The scan stays; the separate copy pass, which reads the run again, goes |
| 3 | `nish_array_grow` from a known final size: `hs256` grows arrays whose length is fixed by the input | the std modules that build them (`std/crypto`, `std/bytes.ts`), or a reserve hint in the emitter | at most −2.2% of `hs256`, its whole inclusive share (1.21% in itself, 0.98% in the copies it makes); one allocation stays, so less in practice. `pg-decode rows` grows almost nothing (under 0.01%) |
| 4 | `http1HeadAppend` building the head in place rather than `memmove`-ing it (73 bytes average) | `std/net/http1-codec.ts` (the net stage) | about −1% of `http1-request browser` and −0.7% of `api`: its `memmove` is 2.10% and 1.33%, and the bytes must still be written once, taken as half |
| 5 | `join`'s separator copy of one byte (`join(",")`): the same test as the cut, on the separator | `src/codegen/arrays.ts` | about 16 Ir a part, only where the separator is one byte and not constant. No measured program has one hot |
| 6 | `pg-decode`'s `receive` copies | `std/net/postgres` | none: they average 4.5 KB, already at libc's bulk rate. Avoiding them needs a zero-copy read, which is a design change |

## Tried and dropped

- **Inlining small copies.** This turned `llvm.memcpy` of a non-constant
  length of 64 bytes or fewer into an inline loop in `emitCopyBytes` and the
  string builders. `Ir` moved −0.16% to −0.67% on `http1-request`, +0.5% on
  `pg-decode` and +0.23% on `hs256`. Wall time did not move outside the band
  on two runs. libc's small-copy path is already a few instructions after the
  PLT, so dropped.
- **`String.fromCharCode` from a constant table.** The 256 one-byte strings
  were made constants (`@nish.chars`), so `fromCharCode` allocated nothing.
  `chars` `Ir` fell 9.3% (40.48M to 36.73M per 10,000 iterations), and wall
  time improved 16.6% and 17.9% on `x86-64` and 32.1% and 32.9% on `x86-64-v3`,
  against bands of at most 6.7%. `hs256` `Ir` fell 1.56%. **Dropped for
  security.** The table makes the character byte a load address. In
  `base64urlEncode` that byte comes from a secret (a signature or a key), so
  the table opens a cache-timing channel. That breaks the encoder's
  constant-time rule in `docs/security/crypto-k1.md`: the byte is stored,
  never used as an address. A version that keeps the speed must not index by
  the byte. Candidate 1 above does that by writing the bytes into a `u8[]`.
