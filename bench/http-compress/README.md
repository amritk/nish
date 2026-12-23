# http-compress: compression that pays for itself

`server.ts` is one `Http1Server` on plain TCP answering `GET /<k>` with one of
16 JSON bodies of 560 to 8,045 bytes (feed JSON from `../gzip/feed.mjs`, sizes
in even steps of the logarithm, mean 2,666). `client.py` asks for them in a
fixed random order over one keep-alive connection, each with
`Accept-Encoding: gzip`, gunzips what comes gzip and checks every body against
its file. `run.mjs` builds the server and runs the client against each
setting:

```bash
npm run build && node bench/http-compress/run.mjs --requests 50000 --rounds 5
```

| setting | what the server does |
| --- | --- |
| none | no compression: `respond` and `write` |
| level | every body gzipped by `GzipCompressor` at `DEFLATE_FAST` (`encoder = HTTP_ENCODER_LEVEL`, `minLength` 0): compress always, as `HttpCompressor` did before its policy |
| always | every body gzipped, the encoder picked by size (`HTTP_ENCODER_AUTO`: the fixed-Huffman encoder under 16 KB, which is every body here) |
| small | every body gzipped by `GzipCompressor.compressSmall` (`encoder = HTTP_ENCODER_SMALL`): a Huffman code per body, at any size |
| threshold | as `always`, but `minLength` 1024: smaller bodies sent as they are |
| segment | as `always`, with `segmentMode`: gzip sent only when the response, head included, takes fewer TCP segments of 1,448 bytes than it would as it is |

`--settings a,b,...` picks the settings, and one named twice is measured twice,
as `<setting> again`, so the band between the two rows is the noise. The
settings take turns within a round. `--bodies file,...` serves those files in
place of the feed.

Per response it reports:

- the server's CPU time, user and system, from `/proc/<pid>/stat`, over the
  measured requests. A loopback send runs the receiver's side of the network
  stack in the sender's context, so this counts the kernel's per-segment work
  as well as the encoder.
- the bytes, segments and pure ACKs the client's `TCP_INFO` counts:
  `bytes_received`, `data_segs_in`, and `segs_out - data_segs_out`.
  Loopback's MTU is 64 KB, so the client sets `TCP_MAXSEG` to 1460 before it
  connects, the MSS an Ethernet peer advertises, and the server's segments
  carry 1,448 bytes each (1,460 less the timestamp option), as on a real
  network.
- the share sent gzip, and each `HttpCompressor.decision` as a share of the
  requests (the server counts them; `GET /stats` returns the counts).

## Result

A 2.3 GHz Xeon virtual machine (4 cores, `Intel(R) Xeon(R) Processor @
2.30GHz`), Linux 6.18, the server built with `--profile speed`. 50,000
requests a setting after 5,000 to warm up; CPU is the median of 5 rounds with
its lowest and highest, and the counts are the same in every round. The
kernel counts CPU in 10 ms ticks, so the CPU figures are multiples of 0.2 µs.

| setting | server CPU µs/response | lowest to highest | bytes/response | segments/response | client ACKs/response | sent gzip |
| --- | --- | --- | --- | --- | --- | --- |
| none | 16.40 | 15.00 to 19.80 | 2783 | 2.44 | 0.63 | 0% |
| level | 37.00 | 31.20 to 45.40 | 1235 | 1.38 | 0.31 | 100% |
| always | 21.40 | 18.40 to 28.00 | 1621 | 1.56 | 0.44 | 100% |
| small | 31.40 | 30.40 to 43.80 | 1228 | 1.31 | 0.31 | 100% |
| threshold | 20.80 | 18.40 to 23.40 | 1618 | 1.56 | 0.44 | 75% (too small 25%) |
| segment | 20.60 | 19.60 to 21.80 | 1708 | 1.56 | 0.44 | 57% (no fewer segments 43%) |

- **Compressing saves wire, not time, on loopback.** Every compressed setting
  takes more server CPU than `none`. Gzip at `DEFLATE_FAST` doubles it, from
  16 to 37 µs. The fixed encoder adds 5 µs, a quarter of that cost, for 1.31
  times `level`'s bytes. The saving is on the wire: 0.9 to 1.1 fewer segments
  and 0.2 to 0.3 fewer ACKs per response. That matters on a network with a
  real round trip and a congestion window. On loopback it costs nothing.
- **`small` takes 10 µs more than `always` for 24 % fewer bytes.** Its bytes
  are `level`'s to within 1 %. Its median CPU is below `level`'s, but their
  ranges overlap here and for the longer bodies below.
- **Segment mode keeps `always`'s segment count.** It sends 43 % of responses
  as they are, the ones whose gzip would have filled as many segments, so it
  sends 87 bytes more per response than `always` with the same number of
  segments and ACKs, and the client gunzips 43 % fewer responses. Its CPU is
  within `always`'s range. A response that fits one segment as it is runs no
  encoder at all (the one-segment skip below); the rest compress first and
  then decide.
- **The size threshold alone** keeps the bodies under 1 KB as they are. Their
  gzip saves bytes but not a segment, and here it costs the same as `always`.

### Longer bodies, and the noise

The same machine with three generated bodies in the shape of HttpArena's
`/json` answers of 25, 40 and 50 items (4,270, 6,783 and 8,461 bytes; not the
benchmark's own data set), 20,000 requests a setting, 5 rounds, with
`--settings always,small,level,always,small --bodies ...`:

| setting | server CPU µs/response | lowest to highest | bytes/response | segments/response |
| --- | --- | --- | --- | --- |
| always | 26.50 | 24.50 to 29.00 | 2163 | 2.00 |
| always again | 25.00 | 25.00 to 28.50 | 2163 | 2.00 |
| small | 32.50 | 32.00 to 36.50 | 1645 | 1.66 |
| small again | 33.00 | 32.00 to 43.50 | 1645 | 1.66 |
| level | 37.00 | 35.50 to 38.00 | 1698 | 1.66 |

The medians of a setting measured twice differ by up to 1.5 µs. `small` costs
about 7 µs more than `always` and sends the fewest bytes of the three. Its
median is 4 µs below `level`'s, with overlapping ranges.

## The one-segment skip

`respondEncoded` in segment mode now sends a response as it is, without
running an encoder, when its identity form, head included, already fits one
segment: gzip cannot take it below one. Here that is the six bodies of 560
and 1,027 bytes, 37.5 % of the requests. The decisions, bytes, segments and
ACKs are unchanged, as they must be: those responses were already sent as
they are, after a wasted compression.

Three runs of 3 rounds on a slower 4-core virtual machine than the table above
(`none` at 27 to 29 µs), the server built with the same compiler each time: the base
twice, then the change.

| setting | base | base again | change |
| --- | --- | --- | --- |
| none | 27.40 | 28.80 | 28.80 |
| level | 51.60 | 50.20 | 50.60 |
| always | 37.60 | 36.60 | 37.60 |
| threshold | 35.20 | 35.60 | 37.00 |
| segment | 37.40 | 36.40 | 37.80 |

The segment row moves by 1.0 µs between the two base runs and the change
lands inside that band, so the saving is below what this bench resolves.
Compressing a 560 or 1,027-byte body with the fixed encoder is a small part
of a response whose cost is mostly the system calls and the loopback stack.
What the change removes is the encoder run itself, which
`tests/link/std_http_compress` counts (`encoderRuns`) rather than times.

`server.ts` uses the module's own `respondEncoded`, so each row is what an
application gets from the setting.
