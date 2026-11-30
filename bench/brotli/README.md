# brotli: gzip's levels against Brotli's qualities on json-comp's bodies

WP73 S1 ([docs/wp73-brotli.md](../../docs/wp73-brotli.md) §1). It asks one
question: on the bodies HttpArena's `json-comp` profile requests, does a Brotli
quality score better than gzip under `json-comp`'s own formula? The answer
decides whether `nish/compress/brotli` is built.

```bash
node bench/brotli/run.mjs --rounds 5
```

Linux only. It needs `clang`, `ldd`, `libbrotlienc` (`libbrotli-dev`),
`python3`, `taskset`, and network access the first time it fetches HttpArena's
dataset. It reads libbrotlienc's version from the versioned file name
(`libbrotlienc.so.1.1.0`) that the library `ldd` shows the Brotli side loading
resolves to, and exits 1 before measuring when it cannot.
Flags: `--rounds` (default 5, at least 1) sets the rounds; with an even count a
median is the mean of the two middle rounds. `--calls` (default 2000) sets the
timed calls per row and body.
`--requests` (default 30000) sets the requests per uncompressed server run.
`--compiler` sets the Nish compiler; the default is `build/nish`, or the seed
when that is missing.

| file | what it is |
| --- | --- |
| `bodies.mjs` | json-comp's three bodies: `/json/25?m=4`, `/json/40?m=8` and `/json/50?m=6`. They are built from HttpArena's `data/dataset.json` at 3388e458 (checked against its SHA-256), in the entry's `JsonWriter` field order. |
| `main.ts` | the gzip side: the shipped `HttpCompressor.compressAnyway`, which the entry (`bench/httparena/server.ts`) calls. It has rows for `HTTP_ENCODER_LEVEL` at `DEFLATE_FAST`, `DEFLATE_DEFAULT` and `DEFLATE_BEST`. A fourth row, `1-auto`, is the entry's own setting: `DEFLATE_FAST` under `HTTP_ENCODER_AUTO`, which sends a body under 16 KB through the fixed-Huffman encoder. |
| `brotli.c` | the Brotli side: the system's reference `libbrotlienc` 1.1.0, linked and not copied. It calls `BrotliEncoderCompress` at qualities 0 to 5, in `BROTLI_MODE_TEXT` with a 22-bit window. `BrotliEncoderCompress` builds and frees its encoder state inside every call, while `main.ts` reuses one `HttpCompressor` per row, so the timing favours gzip, not Brotli; 1.1.0 has no call that resets an encoder for reuse. |
| `run.mjs` | builds both sides and `bench/http-compress/server.ts` (a Nish `Http1Server`), runs the rounds, checks the streams and scores every row |

## What it measures

Each round runs the two compressors and then the uncompressed server. Every
other round reverses that order. All three are pinned to one core.

- **Compression time.** Each compressor makes 200 untimed calls, then
  `--calls` timed ones, for each body and row. It writes the last stream. The
  run exits 1 unless `zlib.gunzipSync` or `zlib.brotliDecompressSync` gives
  back the body byte for byte.
- **Per-request cost.** For each body, the server runs under `none` and answers
  that body to `bench/http-compress/client.py` over one loopback keep-alive
  connection. It first takes a tenth of `--requests` as a warm-up, then
  `--requests` measured requests. The server's CPU run time per response is
  the uncompressed per-request cost. It is read from `/proc/<pid>/schedstat`
  in ns, and covers the kernel's loopback work in the sender's context. The
  client's `TCP_INFO` bytes received, less the body, is the response head:
  110 bytes for every body.

json-comp rotates its three requests evenly, so each row's figures are the
mean of one response per body:

- **bytes per response** is the response on the wire. That is the measured
  head, plus the coded body. A coded row also adds the two fields
  `HttpCompressor.addFields` writes, `content-encoding: gzip` or `br` (24 or
  22 bytes with CRLF) and `vary: accept-encoding` (23 bytes), and the change
  in the content-length's digit count.
- **rate** is 1 ÷ (uncompressed per-request cost + the row's compression time).
- **score** is rate × (smallest bytes per response in the table ÷ the row's)².
  This is json-comp's `rps * (min_bpr / bpr)**2` with this machine's figures.

Each round scores every row from its own timings. The table gives each row's
median score, and its band: the spread, max − min, of its five rounds. The
verdict is **go** when the best Brotli row's median beats the best gzip row's
by more than the larger of their two bands.

The bench has no "without the static dictionary" row. `libbrotlienc` 1.1.0
has no parameter that turns its built-in dictionary off.
`BrotliEncoderAttachPreparedDictionary` only adds a custom dictionary, and a
stream that uses one needs a decoder that holds the same dictionary. Neither
Node's decoder nor json-comp's clients hold one.

## Result

The table below is the run of 2026-11-30. Bench code: `bench/brotli/` as the
squash commit of the pull request that adds it lands on `main`. Machine: Intel(R) Xeon(R) Processor @
2.10GHz, 4 logical cores, Linux 6.18. Software: `libbrotlienc` 1.1.0, Node
v22.23.5, `build/nish` (0.51.0), built from the bench commit's `src/`.

The uncompressed per-request cost was 16,391, 16,194 and 16,341 ns for the
three bodies (the median of 5 rounds of 30,000 requests). Each row and body
had 2,000 timed calls. Every row's bytes per response is divided into
1,285.0, Brotli q5's.

| row | coded bytes (3 bodies) | bytes/response | compress µs/response | score | band |
| --- | --- | --- | --- | --- | --- |
| identity | 4190, 6707, 8397 | 6541.3 | 0.00 | 2381 | 256 |
| gzip 1 | 1008, 1420, 1703 | 1534.0 | 21.48 | 18442 | 2341 |
| gzip 6 | 943, 1288, 1505 | 1402.0 | 48.12 | 13102 | 1572 |
| gzip 9 | 938, 1271, 1481 | 1386.7 | 60.82 | 11161 | 935 |
| gzip 1-auto | 1272, 1832, 2214 | 1929.7 | 9.12 | 16960 | 1483 |
| brotli q0 | 1169, 1639, 1944 | 1739.0 | 14.68 | 17610 | 1958 |
| brotli q1 | 1084, 1554, 1876 | 1659.7 | 18.85 | 16928 | 1257 |
| brotli q2 | 961, 1315, 1553 | 1431.0 | 31.50 | 16746 | 1470 |
| brotli q3 | 917, 1272, 1499 | 1384.0 | 37.67 | 15673 | 553 |
| brotli q4 | 917, 1269, 1489 | 1379.7 | 61.72 | 11053 | 1041 |
| brotli q5 | 846, 1170, 1375 | 1285.0 | 75.46 | 10828 | 969 |

**The verdict is no-go.**

- The best gzip row is level 1 (`HTTP_ENCODER_LEVEL`), with a score of 18,442.
- The best Brotli row is q0, with 17,610, which is 832 lower (the bench
  prints 833, from the unrounded scores). The band is 2,341, gzip 1's.
- No Brotli quality scores above gzip 1. q5 sends the fewest bytes, 249 a
  response fewer than gzip 1, but its 75 µs of compression costs more rate
  than the size squared gives back.
- The entry's own setting, `1-auto`, scores 16,960. That is 1,482 under gzip
  1, inside the band.
