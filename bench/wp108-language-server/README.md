# wp108-language-server

A program shaped like a language server, to find out what Nish lacks for one.
It holds 200 generated files (1,061,583 bytes), each with a syntax tree, a
symbol table and imports from other files. An edit replaces one file, frees its
old state and re-resolves the files that import it; ten queries (go to
definition, list errors, find references) follow each edit. Handlers and
visitors are closures. What it found, and what to do about it, is in
[`docs/wp108-language-server-memory.md`](../../docs/wp108-language-server-memory.md).

```sh
npm run build
taskset -c 2 node bench/wp108-language-server/run.mjs [--rounds 5]
node bench/wp108-language-server/run.mjs --instructions
node bench/wp108-language-server/refusals.mjs
```

The first takes about a minute, the others about twenty seconds each.
`--instructions` needs `valgrind`.

| File | What it is |
| --- | --- |
| `lang.ts` | the small language: generator, parser, scopes, resolver |
| `session.ts` | what every server shares: requests, routes, queries, the edit loop |
| `server-arena.ts` | everything in the thread's arena, so nothing is freed |
| `server-one-region.ts` | one region for each file, the first thing one writes |
| `server-region.ts` | two regions for each file: what its text decides, and what its names mean |
| `captures.ts` | what a stored closure's state costs a call |
| `run.mjs` | builds and times them, interleaved in a shuffled order, and checks they print one checksum |
| `refused/`, `accepted/` | the smallest program for each thing that got in the way, and the rewrites; the first line of a `refused/` file says what the compiler answers |
| `refusals.mjs` | compiles those and fails when an answer changes |

## Recorded run

Intel(R) Xeon(R) Processor @ 2.30GHz, 4 cores, `taskset` CPU 2, compiler built
from `a1421c30`, bench code of the commit that added this file. 200 files,
1,000 edits, 5 interleaved rounds, median (least to most). `arena2` and
`region2` are byte copies of `arena` and `region`, for the A-vs-A band;
`arena-slice` copies a string with `slice`, where the others use the byte loop
a region asks for.

| server | edit, µs | ten queries, µs | slowest edit, ms | opening 200 files, ms | resident, MB |
| --- | ---: | ---: | ---: | ---: | ---: |
| arena | 896 (768 to 1247) | 49 (39 to 77) | 2.4 (2.2 to 2.7) | 29.8 (22.9 to 33.7) | 674.7 |
| arena2 | 937 (738 to 1194) | 53 (38 to 72) | 2.4 (2.0 to 3.2) | 29.7 (23.1 to 34.2) | 674.7 |
| arena-slice | 849 (686 to 1096) | 53 (38 to 74) | 2.3 (1.5 to 2.4) | 29.3 (23.5 to 33.4) | 674.6 |
| one-region | 1120 (744 to 1143) | 78 (46 to 80) | 2.5 (2.1 to 3.2) | 33.6 (24.6 to 34.8) | 460.4 |
| region | 781 (626 to 1024) | 46 (34 to 67) | 2.2 (1.8 to 2.5) | 30.5 (25.3 to 36.1) | 37.8 |
| region2 | 773 (666 to 1041) | 46 (35 to 69) | 3.2 (2.2 to 4.5) | 33.1 (22.0 to 36.9) | 37.8 |

The resident figure was the same in all five rounds of each row. The A-vs-A
band, the median over the rounds of the gap between a server and its copy in the
same round, is 3.9% for an edit and 2.1% for the queries on the arena, 3.0% and
4.3% on regions. Single rounds of one program spread far wider than that, because the
host's speed drifts. So the table says regions are no slower here, not that they
are faster.

`one-region`'s median edit is 25% above `arena`'s in this table, past the band.
The program does not do more work: callgrind counts 4.30 against 4.28 million
instructions an edit. Nor does the gap repeat. Twelve more shuffled rounds on the
same CPU gave:

| server, 12 rounds | edit, µs |
| --- | ---: |
| arena | 989 (768 to 1052) |
| arena2 | 971 (809 to 1058) |
| one-region | 910 (654 to 1035) |
| region | 797 (562 to 878) |

| handler, 5 rounds | ns a call, median (least to most) |
| --- | ---: |
| four captures | 0.58 (0.54 to 0.65) |
| one captured object of four fields | 0.56 (0.55 to 0.65) |
| one captured object, and a count written to it | 0.96 (0.93 to 1.58) |

Making and calling them moved the arena by 0 bytes.

Resident memory over a long run, MB, one run each. This is a trend and not a
timing, and a run repeats its memory figures closely:

| edits | arena | one-region | region |
| ---: | ---: | ---: | ---: |
| 2,000 | 1366.2 | 763.2 | 41.4 |
| 4,000 | 2830.1 | 1114.5 | 45.4 |
| 8,000 | | 1388.2 | 50.5 |
| 20,000 | | | 53.8 |

`region` moved its arena mark by 0 bytes throughout.

Instructions an edit and its ten queries take, by callgrind, as the difference
between a run of 100 edits and one of 10 (one deterministic count each, not a
timing):

| server | millions |
| --- | ---: |
| arena | 4.28 |
| arena-slice | 3.44 |
| one-region | 4.30 |
| region | 4.36 |
| region-builder | 5.67 |

The first four were counted on `a1421c30`. `region-builder` copies with a helper
that answers a `nish:string` builder's text, which `a1421c30` did not have, and was
counted on `a2510b0a`; there the first four count 4.28, 3.44, 4.29 and 4.36.
