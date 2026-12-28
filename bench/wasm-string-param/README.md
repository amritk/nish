# String arguments of a wasm export

What a `string` argument costs a page against the `u8[]` arguments it replaces
([the guide](../../docs/guide/using-nish/interop.md#strings-and-the-page)): a
path and a source file passed to one export per call, as a formatter's page
does.

```sh
npm run build
node bench/wasm-string-param/run.mjs                # the table, about 15 seconds
node bench/wasm-string-param/run.mjs --rounds <n>   # rounds (default 7)
node bench/wasm-string-param/run.mjs --nish <path>  # another compiler
```

| File | What it is |
| --- | --- |
| `args.ts` | One body behind three exports: strings, bytes, and bytes the module makes strings of |
| `run.mjs` | Builds it with two memories and with one, and times the sides interleaved |

The sides:

- `string` passes the two JS strings; `string again` is the same code, and the
  distance between their medians is the A-vs-A band.
- `encode + u8[]` calls `TextEncoder.encode` on both and passes the arrays,
  which is what a page did before an export took a string.
- `encode + text` does the same and has the module make strings of the bytes.
- `u8[] ready` passes arrays encoded once, outside the timing.

## Results

µs a call, median (min to max) of 7 interleaved rounds, on an Intel Xeon at
2.30 GHz (its model string is "Intel(R) Xeon(R) Processor @ 2.30GHz") with Node
22.24.0. The table is from the commit that adds this file.

| Two memories | `string` | `string again` | `encode + u8[]` | `encode + text` | `u8[] ready` | A-vs-A |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 100 B, ASCII | 0.14 (0.13 to 0.14) | 0.13 (0.13 to 0.14) | 1.36 (0.98 to 1.42) | 1.36 (0.97 to 1.51) | 0.16 (0.15 to 0.17) | 7% |
| 50 KB, ASCII | 2.82 (2.64 to 3.09) | 2.82 (2.67 to 3.01) | 18.36 (17.77 to 28.92) | 16.44 (15.13 to 19.31) | 2.32 (2.24 to 2.36) | 0% |
| 50 KB, some not ASCII | 22.02 (21.31 to 37.36) | 21.47 (21.30 to 37.42) | 33.82 (33.31 to 54.65) | 34.77 (34.19 to 35.80) | 2.28 (2.25 to 2.34) | 2% |
| 1 MB, ASCII | 141.64 (131.57 to 145.96) | 128.96 (124.28 to 162.30) | 569.97 (518.14 to 753.31) | 613.00 (542.31 to 765.75) | 107.13 (103.61 to 128.59) | 9% |

| One memory | `string` | `string again` | `encode + u8[]` | `encode + text` | `u8[] ready` | A-vs-A |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 100 B, ASCII | 0.35 (0.35 to 0.45) | 0.35 (0.35 to 0.37) | 1.23 (1.12 to 1.27) | 1.47 (1.19 to 1.64) | 0.28 (0.27 to 0.30) | 0% |
| 50 KB, ASCII | 2.02 (1.90 to 2.09) | 1.90 (1.89 to 1.91) | 14.68 (14.36 to 15.11) | 15.43 (14.82 to 15.98) | 1.24 (1.23 to 1.30) | 6% |
| 50 KB, some not ASCII | 20.84 (20.56 to 21.10) | 20.59 (20.53 to 21.10) | 34.35 (33.44 to 35.40) | 34.77 (34.01 to 34.91) | 1.29 (1.28 to 1.30) | 1% |
| 1 MB, ASCII | 77.92 (73.72 to 95.72) | 72.74 (69.35 to 82.30) | 553.51 (472.91 to 614.68) | 527.63 (495.82 to 643.90) | 57.15 (48.44 to 58.94) | 7% |

A string argument is cheaper than encoding first on every row, because the
loader encodes straight into the module's exported memory, while `encode` makes
a fresh `Uint8Array` that is then copied in. A page that keeps bytes it has
already encoded saves the encoding: under 1 µs of a 50 KB ASCII call, and most
of the call for text that is not ASCII. Node is the only engine measured.
