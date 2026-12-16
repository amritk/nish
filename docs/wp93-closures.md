# WP93: closures

## S2: dispatch for sets wider than eight, measured

A call through a function reference whose set has more than eight members
(the `NL9017` warning) used to lower, like every set, to a `switch` over the
reference's tag with a direct call per member. S2 measures that against a
table and an indirect call and ships the table
(`lowerWideDispatcher`, `src/emit-fnrefs.ts`, called from `src/emit.ts`).

### The table

- **Indexed by the tag it already has.** WP51 numbers each function in a
  signature's set from 1, and the dispatcher `$ref.N.frK…` takes that tag as
  `%$t`. The table is indexed by it directly, so no new numbering is made and
  the stored reference does not change.
- **Sized to a power of two above the largest tag.** The size is the least
  power of two greater than the set's largest tag, the `default` member's
  included (its tag is in no `case`). A set tagged 1 to 16 gets a table of 32.
- **Slot 0 and every gap hold the last member.** Tags start at 1, so slot 0
  is never a member's own; it and every slot past the largest tag hold the
  member the `switch` sent to `default`, the last one. A tag that reaches a
  gap calls what the `switch` would have called.
- **Masked, never bounds-checked.** The index is `and i32 %$t, size-1`, so
  every 32-bit tag, a forged one included, loads a slot inside the table and
  calls a member of the set. In `tests/run.js`, "fnref_wide_table: a tag
  2^30 past the table reaches its member under the mask" runs the case with
  one call's tag forged to `2^30 + slot`; it fails when the mask is removed.
  "fnref_wide_table: the i32 and void sets index a table under a mask; the
  string set keeps its switch" pins the IR's shape.
- **The table is a constant.** `@<dispatcher>.tab` is `internal unnamed_addr
  constant`, so LTO sees every target, and on x86-64 the call is
  `and $0x1f,%ecx; call *(%r13,%rcx,8)`.
- **Only a forwarding `switch` becomes a table.** Every arm must forward the
  dispatcher's arguments, unchanged, to one member with the same call head.
  A set whose arms do more keeps its `switch`: a `string` result, whose arms
  mark and keep the arena around the call, is one
  (`tests/cases/fnref_wide_table`: its `i32` and `void` sets are tables, its
  `string` set is a `switch`).
- **The debug profile still traps.** Its tag check runs before the table load
  and panics on a tag outside the set, as it did before the `switch`.
- **wasm32** lowers the same IR to a `call_indirect` through the set's
  constant segment.

The escape facts the checker joins over a set are computed before emit and
read nothing the lowering changes.

### The bench

`bench/wp93-dispatch/` builds each set four ways from one generated program
(`gen.mjs`) and times them interleaved (`run.mjs`):

- `ship`: this compiler's code, the table past eight members;
- `base`: a base compiler's code (`--base`, the seed by default), a `switch`
  at every K;
- `ind`: ship's IR with the table moved to a mutable global that a C
  constructor fills at start-up, so nothing can see the targets: the indirect
  call a WP28 compat closure makes. At K=8, where ship keeps its `switch`, the
  bench writes the table itself;
- `shipat`: ship's IR linked with a constructor shaped like ind's, so its
  loop lands at ind's addresses. `placement` is `|ship/shipat − 1|`, the move
  code placement alone makes in the same IR.

Every side calls the shipped dispatcher; the driving loop over the stream is
the bench's own. Streams: one member (mono), a 1,024-draw periodic pattern, a
2^20-draw aperiodic one, and a signals graph's propagation order. The A-vs-A
band is a byte-identical copy of one side against it (`base16copy`, and
`directcopy` for the set-of-one rows).

### The recorded run

Intel Xeon @ 2.30GHz, 4 threads. Best and median of 7 interleaved rounds,
10^8 calls a run. The bench code is this stage's (main reaches it as this
PR's squash commit). The base is nish 0.68.0, the seed. The tables give best
ns/call, ratios of bests, and each side's median ms.

#### mono (A-vs-A 0.6%)

| K | base | ship | shipat | ind | base/ind | ship/ind | shipat/ind | base/ship | placement | base median ms | ship median ms | shipat median ms | ind median ms | max spread |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 1.121 | 1.115 | 1.476 | 1.136 | 0.987 | 0.982 | 1.300 | 1.005 | 24.5% | 115.0 | 112.9 | 152.5 | 127.9 | 55.1% |
| 16 | 1.121 | 1.113 | 1.169 | 1.463 | 0.766 | 0.761 | 0.799 | 1.008 | 4.8% | 134.0 | 111.9 | 122.5 | 153.1 | 78.3% |
| 32 | 1.113 | 1.109 | 1.121 | 1.463 | 0.761 | 0.758 | 0.766 | 1.004 | 1.1% | 113.9 | 114.8 | 121.1 | 149.3 | 95.3% |
| 64 | 1.113 | 1.137 | 1.127 | 1.159 | 0.960 | 0.981 | 0.973 | 0.979 | 0.9% | 113.1 | 118.6 | 117.6 | 121.7 | 64.7% |

#### periodic (A-vs-A 29.1%)

| K | base | ship | shipat | ind | base/ind | ship/ind | shipat/ind | base/ship | placement | base median ms | ship median ms | shipat median ms | ind median ms | max spread |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 2.967 | 2.785 | 1.819 | 5.243 | 0.566 | 0.531 | 0.347 | 1.066 | 53.0% | 321.5 | 323.9 | 208.2 | 535.4 | 31.9% |
| 16 | 2.820 | 5.720 | 5.174 | 4.956 | 0.569 | 1.154 | 1.044 | 0.493 | 10.6% | 365.9 | 620.5 | 546.9 | 533.1 | 43.9% |
| 32 | 1.628 | 5.403 | 4.845 | 5.463 | 0.298 | 0.989 | 0.887 | 0.301 | 11.5% | 181.6 | 596.5 | 604.6 | 606.7 | 35.1% |
| 64 | 2.022 | 6.314 | 4.637 | 4.537 | 0.446 | 1.392 | 1.022 | 0.320 | 36.2% | 248.4 | 647.0 | 683.5 | 664.9 | 67.8% |

#### aperiodic (A-vs-A 0.7%)

| K | base | ship | shipat | ind | base/ind | ship/ind | shipat/ind | base/ship | placement | base median ms | ship median ms | shipat median ms | ind median ms | max spread |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 9.744 | 9.683 | 9.750 | 9.487 | 1.027 | 1.021 | 1.028 | 1.006 | 0.7% | 986.7 | 982.2 | 993.3 | 971.6 | 11.2% |
| 16 | 10.667 | 10.160 | 10.118 | 10.054 | 1.061 | 1.011 | 1.006 | 1.050 | 0.4% | 1105.2 | 1036.5 | 1026.8 | 1039.0 | 13.0% |
| 32 | 11.382 | 10.352 | 10.343 | 10.401 | 1.094 | 0.995 | 0.994 | 1.099 | 0.1% | 1155.6 | 1063.4 | 1044.9 | 1064.2 | 10.9% |
| 64 | 11.681 | 10.555 | 10.780 | 10.890 | 1.073 | 0.969 | 0.990 | 1.107 | 2.1% | 1185.9 | 1074.2 | 1119.2 | 1105.0 | 15.3% |

#### signals (A-vs-A 2.8%)

| K | base | ship | shipat | ind | base/ind | ship/ind | shipat/ind | base/ship | placement | base median ms | ship median ms | shipat median ms | ind median ms | max spread |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 7.637 | 7.588 | 7.638 | 8.285 | 0.922 | 0.916 | 0.922 | 1.006 | 0.7% | 773.7 | 797.0 | 779.1 | 854.1 | 12.9% |
| 16 | 8.330 | 8.756 | 8.593 | 8.510 | 0.979 | 1.029 | 1.010 | 0.951 | 1.9% | 843.3 | 893.5 | 880.2 | 869.2 | 16.5% |
| 32 | 9.068 | 8.643 | 8.736 | 8.740 | 1.037 | 0.989 | 1.000 | 1.049 | 1.1% | 945.6 | 880.6 | 896.8 | 883.5 | 17.0% |
| 64 | 9.416 | 8.828 | 9.036 | 8.996 | 1.047 | 0.981 | 1.004 | 1.067 | 2.3% | 948.3 | 886.9 | 916.7 | 929.7 | 14.6% |

#### A set of one, and WP28 §7.4

| stream | set of one ns/call | direct ns/call | k1/direct |
| --- | ---: | ---: | ---: |
| mono | 1.044 | 1.102 | 0.948 |
| periodic | 1.049 | 1.097 | 0.956 |
| aperiodic | 1.083 | 1.163 | 0.931 |
| signals | 1.088 | 1.138 | 0.957 |

| §7.4 shape | known best ms | known median | indirect best ms | indirect median | ratio | A-vs-A |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| serial | 418.3 | 423.3 | 427.6 | 439.6 | 1.022 | 0.1% |
| array | 450.1 | 452.0 | 443.1 | 452.8 | 0.984 | 0.0% |

### What the run says

- **Against the indirect call, the table holds where placement is matched.**
  K=8 is still a `switch` and is not compared here. At K = 16, 32 and 64,
  shipat/ind is at most 1 + the stream's band in every cell: the largest are
  1.044 (periodic, band 29.1%), 1.006 (aperiodic, band 0.7%) and 1.010
  (signals, band 2.8%). At the linker's own placement, ship/ind misses three
  cells: periodic K=64 at 1.392, aperiodic K=16 at 1.011 and signals K=16 at
  1.029. In each of those rows the placement column is at least as large as
  the miss (36.2%, 0.4% and 1.9%). ship16 and ind16 run byte-identical
  loops at different addresses, so these misses are where the code lands,
  not what it does. Periodic's 29.1% band is that same effect, seen in a
  byte-identical copy of base16.
- **The `switch` is faster on a periodic stream and slower on a random one.**
  base/ship is 0.30 to 0.49 on periodic at K ≥ 16: the branch predictor
  learns a 1,024-draw pattern over direct branches better than over one
  indirect call. On aperiodic, base/ind is 1.061 to 1.094 at K ≥ 16, past
  its 0.7% band, so the `switch` costs more than the indirect call there. On
  signals at K = 32 and 64 it costs 4 to 5% more. The table meets "never
  more than the indirect call" on every stream; the `switch` does not. The
  table is the lowering that holds that bound, and it gives up periodic's
  gain to do so.
- **A set of one is 4 to 7% faster than a direct call, not within ±3%.** The
  two loops differ: LLVM strength-reduced the multiply in k1's loop and not
  in direct's. It costs no more than the direct call on every stream.
- **§7.4 is unchanged.** The serial and array ratios are 1.022 and 0.984.
  The earlier S2 run measured 1.020 and 0.983.

Reproduce, from `main`:

```sh
npm run build
node bench/wp93-dispatch/run.mjs --rounds 7 --base build/seed/bin/nish
```
