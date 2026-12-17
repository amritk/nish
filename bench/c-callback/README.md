# C callback cost

What a C library pays to call a top-level Nish function it was handed as a
function pointer (`docs/wp66-c-headers.md`, S6), against a C callback doing the
same work.

```sh
node bench/c-callback/run.mjs                    # the table
node bench/c-callback/run.mjs --check            # fails when the scalar row passes its recorded figure
node bench/c-callback/run.mjs --base <nish>      # adds a column built by another compiler
```

It needs valgrind (cachegrind). Binaries go under `build/bench/c-callback/`.

| File | What it is |
| --- | --- |
| `main.ts` | Runs one `SELECT` over a recursive CTE through `sqlite3_exec`, with a top-level Nish function as the row callback. Its `c-*` modes run the same query through `twin.c` instead. |
| `twin.c` | The C side: `sqlite3_exec` with static C callbacks that do the Nish callbacks' work. |
| `sink.c` | The noinline sinks every callback on both sides ends in, writing to volatile globals, so link-time optimisation cannot fold either side's work away. |
| `package.json` | Links `twin.c` and `sink.c` into the build. |

The three rows:

- `scalar` reads only the column count.
- `struct` also reads the `char **` values through `readStruct` (C: `values[0]`, `values[1]`).
- `cstring` also reads the second column through `readCString` (C: `strlen`).

Each binary runs under cachegrind at 100 and at 1,100 rows. The difference
over 1,000 is the instructions one callback costs, so opening the database,
preparing the statement and starting the process cancel out. Both sides must
print the same row count and checksum, or the run fails. An instruction count
is deterministic for one binary on one machine, so each side is measured once:
there are no rounds and no noise band.

## Result

The run of 2026-12-17. Bench code: `bench/c-callback/` as the squash commit of
the pull request that adds it lands on `main`, built by `build/nish` from that
commit's `src/`. Machine: Intel(R) Xeon(R) Processor, Linux 6.18, valgrind
3.22.0, the bundled SQLite.

Instructions per callback, from 100 to 1,100 rows:

| Row | C | Nish | Nish less C |
| --- | ---: | ---: | ---: |
| scalar | 2,671.43 | 2,673.46 | 2.03 |
| struct | 2,677.43 | 2,738.46 | 61.03 |
| cstring | 2,687.47 | 2,799.75 | 112.28 |

Most of each row is SQLite stepping the CTE. The two sides share that, so only
the last column is the callback's own cost.

The scalar row is the entry itself. In IR, `@f$.cb.entry` loads the
thread-local `@f$.cb.depth`, branches on it, and tail-calls the function. In
the linked binary, link-time optimisation inlines `scalar` into its entry. The
entry is then C's callback body plus two instructions:
`cmpl $0x0,%fs:<depth>` (the thread-local load and the compare in one) and the
`je` to the refusal path. Those are the two instructions over C in the table,
read from `objdump -d` of `build/bench/c-callback/nish/main`. The entry does no
arena work. Its refusal path (`@f$.cb.live`, the panic messages) runs only
when a rule is broken. `run.mjs --check` fails when this row passes
`RECORDED_SCALAR_OVER` (2) by more than `CHECK_SLACK` (1).

The `struct` and `cstring` rows add what `readStruct` and `readCString` cost in
`main.ts`, against reading the pointers and calling `strlen` in C. Those are
`nish:unsafe`'s readers as they are, not the callback entry, and S6 does not
change them.

`--base` builds `main.ts` with a second compiler. A compiler from before S6
refuses a function passed as a C callback, so the base column needs one that
has S6.
