# Security record: static files

The record of `nish/net/static`, which serves the files under one directory
through `nish/net/http-server` (HTTP/1.1, HTTP/2 over TLS and cleartext,
HTTP/3) and through `nish/net/handler` (HTTP/1.1). It says which request
paths it refuses and how, what it reads from the request's fields and what
a malformed one gets, what its cache holds and when that goes stale, and the
test that pins each property. It is written with the code rather than after
an audit, so that the audit of the HTTP application layer starts from
evidence.

Anchors are function names in `std/net/static.ts` at the commit that stops
each file answer from keeping memory, the last to change it on the head that
merges this record.

**Result.** A request path is served only when it decodes cleanly, has no
empty, dot-led, backslash or control-byte segment, and resolves, symbolic
links followed, to the root's real path or under it; anything else answers
`STATIC_NOT_FOUND` with `refused` set and sends nothing (STATIC-1 to
STATIC-3). Under `--sandbox --allow fs.read=<root>` the kernel holds the
reads to the root as well (STATIC-4). A `Range`, `If-None-Match`,
`If-Modified-Since`, `If-Range` or `Accept-Encoding` value of any bytes and
length is read inside its span and answers 200, 206, 304 or 416, never more
than the file (STATIC-5, STATIC-6). The cache's memory is bounded by limits
the program sets, and a file whose size or modification time moved is read
again (STATIC-7, STATIC-8). The file bytes that responses hold at one time are
bounded (STATIC-16, Medium, fixed), and so is the memory they leave behind
(STATIC-17, Medium, fixed). An answer `serve` or `serveHandler` sends keeps
none of its own (STATIC-18, Medium, fixed). One Low finding was fixed: a cache
limit past 2^30 could overflow the slot's size (STATIC-13). Five Low findings
are left open: a file that shrinks, or whose read fails, while it is sent, its
missing bytes sent as zeros (STATIC-9), a link swapped between the check and
the open on a system that cannot open a path without following links
(STATIC-10), a change of the same size within the same millisecond
(STATIC-11), the module not being proven free of panics under `--number-mode
f64` (STATIC-12), and the 16 bytes `tryServeHandler` keeps for each answer
(STATIC-19).

## Scope

| File | Functions |
| --- | --- |
| `std/net/static.ts` | `StaticLimits`; `StaticFiles` (`serve`, `serveHandler`, `tryServeHandler`, `staticPlan`, `staticResolve`, `staticFile`, `openServed`, `staticAccept`, `staticSecond`, `staticTag`, `staticSameTag`, `staticNoneMatch`, `staticIfRange`, `staticRange`, `staticLoad`, `staticFill`, `staticClose`, `staticBodyLength`, `staticFields`, `staticContentRange`, `staticSpans`); `staticContentType`; the helpers `staticLower`, `staticIs`, `staticSpace`, `staticDigits`, `staticTwo`, `staticDate`, `staticNumber`, `staticQ`, `refill`, `clearList`, `staticValue`, `readPiece`, `staticReadAll`; `StaticWords` |

Out of scope: the carriers that parse the request and frame the answer
(`docs/security/http-server.md`, `handler.md`, `http1-codec.md`, `http2.md`,
`http3.md`), the router that hands the program its `*` span (`router.md`),
`percentDecode` (`url.md`), and the runtime's `realpathSync`, `fileOpen`,
`fileOpenNoLinks`, `fileMtime` and `fileReadAt` (`runtime.md`, RT-50 and
RT-67).

## Threat model

The attacker is the client: the path span and every request field are
theirs, any bytes of any length, as many requests as the carrier lets them
send. A win is a byte served from outside the root, a panic, a read outside
a span or an array, time or memory a request can make the module spend
beyond its own length and the program's limits, or a stale or wrong body
sent under a validator that says it is current.

The directory and its contents are the operator's and are trusted to hold
what should be served; someone who can write into it is outside this model
except where STATIC-10 and STATIC-11 say what such a writer can do. The
limits are the program's: out of range, they fail closed.

## Findings

STATIC-1 to STATIC-8 are the shapes an attacker's request can take, each
checked and found to hold; they are recorded so that the audit can see what
was tried, and are not counted as findings. STATIC-9 to STATIC-12
and STATIC-19 are open; STATIC-13 to STATIC-18 are fixed.

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| STATIC-1 | High if it failed | `staticResolve` | A path must not climb out of the root by `..`, in any spelling: raw, percent-encoded in either case, behind an encoded `/` or `\`, or after a NUL. | **Holds.** The span is decoded once, strictly (`percentDecode` refuses `%00` and a bad escape), then split on `/`; a segment that is empty, starts with `.` (so `.`, `..` and every dotfile), or holds a byte below 32, 127 or `\` refuses the whole path. An encoded `/` decodes to a separator before the split, so it is checked like a raw one. |
| STATIC-2 | High if it failed | `staticResolve` | A symbolic link inside the root that points out of it must not be followed out, nor a precompressed sibling that is one. | **Holds.** The joined path is opened by `fileOpenNoLinks`, one `openat2` call that refuses a link in any part of the path. There is no link anywhere in it and no `.`, `..` or empty segment, so the real path is the string we passed, and that string starts with the root's own real path and a `/`. This depends on two things: the root was resolved by `realpathSync` at startup, and the segment checks (STATIC-1) run before the call. The file served is the descriptor that call answered, never opened again by name. A path with a link in it, or any answer but "missing", goes to `realpathSync` and is served only when the result starts with the root and a `/`; that resolved path is then opened by `fileOpenNoLinks` too. So is each `.br` and `.gz` sibling before it replaces the file. Every request asks again: no answer is remembered from an earlier one, for a cached file either. A link out answers `STATIC_NOT_FOUND` with `refused` set; a sibling that leads out is passed over, for the other coding or the file as it is. |
| STATIC-3 | Medium if it failed | `staticResolve`, `fileOpen` | A path that names a directory, a FIFO or a device must not hang or serve it. | **Holds.** `fileOpen` and `fileOpenNoLinks` hand out only a regular file, and close what they opened when it is not one (a directory is `Err(21)`, a FIFO or a device `Err(22)`, a socket `Err(6)`, and `O_NONBLOCK` stops a FIFO from hanging the open), which is a 404. A `.br` or `.gz` sibling does not get round it: the file it stands in for is opened too, and one they refuse is a 404. A path that ends in `/` serves that directory's `index.html` when `index` is on, and is a 404 otherwise. |
| STATIC-4 | High if it failed | the sandbox, `fs.read=<root>` | A program built with `--sandbox --allow fs.read=<root>` must not read beside its root even when told to serve there. | **Holds** where the kernel has Landlock: the same binary pointed at a directory beside its grant answers 404 for a file there. Landlock holds `openat2` as it holds `open`, answering `EACCES` (`node tests/run.js sandbox`, `nolinks`). Without Landlock the sandbox cannot hold reads to a path (`sandbox.md`), and STATIC-1 and STATIC-2 are what remain. |
| STATIC-5 | Medium if it failed | `staticRange`, `staticNumber`, `staticIfRange` | A `Range` must not make the module read or send past the file, nor overflow: a start past the end, a last before the first, an empty suffix, a number of 19 digits, not a number, another unit, several ranges. | **Holds.** One `bytes=` range answers 206 with `from` and `to` clamped inside the file; a number longer than 18 digits, not a number, a start at or past the size, a last before the first, an empty suffix or a range of an empty file answers 416 with `bytes */<size>`. A list or another unit is answered 200 whole. `If-Range` keeps the range only for an equal strong ETag, or for a date that parses to the file's `Last-Modified` second when the file has been unchanged for a second or more (RFC 9110 §13.1.5); STATIC-14 is the finding that added the second. |
| STATIC-6 | Medium if it failed | `staticAccept`, `staticQ`, `staticNoneMatch`, `staticDate` | A malformed `Accept-Encoding`, `If-None-Match` or `If-Modified-Since` must not panic, read past its span, or choose a coding the client refused. | **Holds.** Each is read inside the `[start, end)` span its carrier gave. An `Accept-Encoding` element whose `q=` value is not a q-value, or with bytes after its token and no `;`, is skipped; a parameter other than `q=` is not read, so `gzip;foo=bar` counts as `gzip` at q=1; `q=0` refuses a coding and `*` stands for one not named. The file as it is is sent when no sibling is acceptable, even under `identity;q=0` or `*;q=0`: RFC 9110 §12.5.3 lets a server disregard the field rather than answer 406, and a 406 would leave the client with nothing. `If-Modified-Since` is read only in the IMF-fixdate form; any other text is ignored and the file is sent. |
| STATIC-7 | Medium if it failed | `StaticFiles` (constructor), `staticLoad` | Requests must not grow the cache's memory without bound. | **Holds.** The cache has `maxEntries` slots (1 to 4096), each holding a file of at most `maxCachedBytes` (0 to 2^30) in a buffer rounded up to a power of two, so the doubling cannot overflow; keys are at most `maxPath` + 16 bytes. The constructor keeps its own copy of the limits (STATIC-15). Limits out of range leave `root` empty, so every `GET` or `HEAD` is a 404 (another method a 405) rather than a panic or an allocation the program did not ask for. A larger file is streamed a 64 KiB chunk at a time. A request adds no slot that the limits do not already count: the hand replaces the oldest. |
| STATIC-8 | Medium if it failed | `staticLoad`, `staticTag` | A cached file must not be served after it changed on disk, under its old ETag. | **Holds** for a change of size or modification time: each request opens and stats the file again, and a slot whose size or time differs is read again before it is sent, with an ETag made from the new pair. A removed file is a 404. STATIC-11 is the change this does not see. |
| STATIC-9 | Low | `staticFill` | A file streamed from disk that shrinks after its size was read, or whose read fails (a negative errno such as EIO), is sent with the declared length, the bytes it could not read as zeros, because the head has gone out and no carrier offers an abort. | **Open.** A file larger than `maxCachedBytes` streams; so does a cacheable one whose read into its slot comes up short or fails (`staticLoad` leaves `slot` at -1), and its chunks are read again, each one short or failed sent as zeros. A file read whole into its slot is served from memory. A writer of the served directory, or a failing disk, can do this; a client cannot. |
| STATIC-10 | Low | `staticFile` | Where `fileOpenNoLinks` answers ENOSYS (macOS, Windows, WASI, Android, Linux before 5.6) or EPERM (a container whose system-call filter does not know `openat2`), the path is checked by `realpathSync` and then opened by name, so a link swapped in between could be followed out of the root. | **Open**, for exactly those two answers. Anywhere else there is no such moment: the check and the open are one call, and a path that had a link is resolved and the resolved path opened by that same call, so a link swapped into it is refused. `node tests/run.js net_static` swaps a directory for a link out of the root while it is asked for, and no byte from outside is sent; it also runs the suite and a tree of links under a filter that answers ENOSYS, then EPERM, and every answer is the same. The fallback needs the filter to answer one of those two: a filter that kills the process for a call it does not list (a hardened service with an older allow-list) ends the server at its first file, which fails closed but is an outage, and the library cannot detect it beforehand. Android's filter for apps may be one, so a build for Android never makes the call. On those systems only someone who can write into the served directory can swap it. `--sandbox --allow fs.read=<root>` still holds the open to the root where the kernel has Landlock (STATIC-4). |
| STATIC-11 | Low | `staticResolve`, `staticLoad`, `staticTag` | A file rewritten with the same size within the same millisecond keeps its slot and its ETag, so the old bytes are served as current. | **Open.** The size and the modification time are what the module has to compare; reading the file to hash it on each request would undo the cache. A writer that changes a file in place can rename a new one over it instead. The time is the open descriptor's own (`fileMtime`), read before its bytes are, so a rename cannot pair one file's time with another's bytes, and a write in between is served under the older time and read again by the next request. On the fallback of STATIC-10 the time is read by name before the file is opened, so a rename between the two pairs the new bytes with the older time: that request is served under a tag no later request repeats. Read after the open, the older bytes could have been cached under the newer time for good. |
| STATIC-12 | Low | `std/net/static.ts` | The module is not proven free of panics under `--number-mode f64`: its calls to `HttpServer.start`, `write` and `end` reach an index in `std/crypto/sha3.ts` the prover cannot discharge there. In the default `i32` mode the whole module compiles without `--allow-panics`. | **Open** for `f64`. `examples/http-app` and `examples/file-server.ts` build without `--allow-panics` in both modes, and every span and range the module indexes with is checked first. |
| STATIC-13 | Low | `StaticFiles` (constructor), `staticLoad` | A program that set `maxCachedBytes` past 2^30 and served a file that large overflowed the `i32` doubling that sizes the slot, a panic. A program's limit, not a client's choice, but the client picks the file. | **Fixed.** The constructor takes `maxCachedBytes` from 0 to 2^30 only; past it the root is empty and nothing is served. Before: the limits were accepted. After: `limits out of range: a cache past 2^30, nothing served`. |
| STATIC-14 | Low | `staticIfRange` | `If-Range` with the `Last-Modified` text kept the range for a file changed within the same second as that date, so a client resuming a download could join the bytes of two versions. | **Fixed.** A date is a validator only when it parses to the file's `Last-Modified` second and that second ended a second or more ago (RFC 9110 §13.1.5); otherwise the whole file is sent. Before: the range was sent. After: `If-Range with the date of a file changed this second: the whole file`. |
| STATIC-15 | Low | `StaticFiles` (constructor) | The files kept the program's `StaticLimits` by reference, so raising `maxEntries` or `maxPath` after construction walked the cache past the arrays sized for the old values, a panic, and changing `precompressed` changed what was served. A program's change, not a client's. | **Fixed.** The constructor keeps a copy, within its ranges. Before: the cache indexed past its slots. After: `main` changes `maxEntries`, `maxPath` and `precompressed` after the files are made, and every check after it, `a tie goes to br` among them, still passes. |
| STATIC-16 | Medium | `serve`, `tryServeHandler`, `staticPlan` | The file bytes that responses hold for clients which have not taken them must stay within a bound the program sets. | **Fixed.** Each response counts its whole body on its server from the moment it starts (`HttpServer.holdBody`, `HttpHandler.holdBody`), and the count comes off as its request goes back to the pool, however the response ended (HTTPSRV-37 in [http-server.md](http-server.md), HANDLER-19 in [handler.md](handler.md)). `staticPlan` answers 503, with the file closed unread, when a body would take the count past `StaticLimits.maxWaitingBytes` (256 MiB by default). With nothing counted a body of any length is sent, so the bound is the larger of the limit and one body. A `HEAD`, a 304, a 404, a 416 and the 503 itself count nothing. The count is the server's, so every `StaticFiles` it serves shares it. What this costs: clients that read slowly can keep the count at the limit, and other file requests are answered 503 until one of them ends; `idleTimeout` ends a client that takes nothing, on every version but HTTP/3 (HTTPSRV-38). Before: every request for a file was read and held, whatever was held already. After: `link/net_static_slow_reader`, on HTTP/1.1, on h2c and through `HttpHandler`; the lines are under "Properties verified". |
| STATIC-17 | Medium | `serve`, `serveHandler`, `tryServeHandler` | The memory that sent bodies leave behind must be bounded too. | **Fixed.** The bytes a response has not sent wait in blocks of 16,384 bytes that every response of one server shares (HTTPSRV-41 in [http-server.md](http-server.md), HANDLER-24 in [handler.md](handler.md)). A block goes back as its last byte is sent, and all of a response's blocks go back when it ends, however it ends. A block is made only when none is free, so the server keeps as many as were ever in use at once: at most the bytes that waited then, and under two blocks more for each response that waited, 32 MiB at the default 1024 requests. The kept blocks serve later responses and are not returned to the operating system. A body the program itself writes waits in the same blocks, but only `holdBody` counts bytes, so `maxWaitingBytes` does not limit it. Before: a request kept the largest buffer it had needed, and a program has no way to free one, so the memory kept could approach the pool (`HttpServerLimits.requests`, or the handler's `slots`) times the largest file, or twice that. After one file of 60,000,000 bytes, six more over HTTP/1.1 grew the process by 352,856 KiB, and nineteen clients that left in the middle of one by 3,352,888 KiB. After: 1,592 KiB and 1,988 KiB. `link/net_static_memory_rounds` pins it with files of 16,000,000 bytes on HTTP/1.1, on h2c and through `HttpHandler`, and holds seven bodies of 60,000,000 bytes to under 100 MiB for the whole process; without the fix those took 414,724 to 1,239,088 KiB. Its lines that fail without the fix are under "Properties verified". |
| STATIC-18 | Medium | `serve`, `serveHandler`, `tryServeHandler`, `staticFields` | Answering a request must not use up memory, or a client can grow the server until it is killed by asking for small files, or for paths with a bad range or the wrong method, as fast as it can. | **Fixed.** The names and values of the response fields, the two lists that hold them and the `Result` of each read were made for each answer outside any `arena()` block, where memory is never given back. The fixed ones are now made once for each `StaticFiles` (`StaticWords`); the ETag, the date and the `Content-Range` are written again into the same bytes, which is safe because `start` and `tryStart` encode the fields before they return; each read gives its `Result` back. Before: an answer over h2c kept 180 to 917 bytes, and one over HTTP/1.1 184 to 906. After: 0, once the cache and the lists are warm. Through `HttpHandler` an answer kept 399 to 1,152 bytes, and `serveHandler` now keeps 0; `tryServeHandler` keeps the one `Result` it returns (STATIC-19). `link/net_static_memory_rounds` pins it for a 200, a coded 200, a `HEAD`, both kinds of 304, a 206, a 404, a 405 and a 416 over `HTTP/1.1`, `h2c` and `HttpHandler`; 38 of its lines fail without the fix, and are under "Properties verified". Over HTTP/3 `link/net_static` pins it for a 200, a 206, a 304 and a coded 200, which kept 2,944 bytes together before. |
| STATIC-19 | Low | `tryServeHandler` | The same must hold of the call that gives a reason. | **Open.** It returns a `Result`, 16 bytes, which stays in the arena: a million requests keep 16 MB. The caller cannot give it back, because the compiler refuses a call to it inside a `using arena()` block (NL2424). `serveHandler` answers the same requests and keeps nothing, and `HttpHandler.whyRefused` gives the reason after a `HANDLER_REFUSED` that came from one of the handler's own calls. For the one refusal `serveHandler` makes itself, a header field the handler gives no value span for, `whyRefused` is not set; only `tryServeHandler` names it. |

Recorded as decisions, not findings: a file of 2 GiB or more is a 404, since
a carrier's body length is an `i32`; dotfiles are refused, `.well-known`
among them, so a program that serves one routes it itself; a multipart
range is answered 200 whole, as RFC 9110 §14.2 allows; and with `precompressed`
on, a request for a name that does not exist resolves up to three paths, its
`.br`, its `.gz` and the file, when it offers both codings, and one when it
offers neither.

## Properties verified

The module's own checks are lines of `tests/link/net_static/expected.out`,
which `link/net_static: exits with 0 and stdout matches expected.out`
compares byte for byte. The example is driven by curl in `tests/run.js`.

- **Traversal refused** (STATIC-1): `traversal refused: /static/../outside.txt is 404 and refused`,
  and the same for `/static/sub/../../outside.txt`, `/static/%2e%2e/outside.txt`,
  `/static/%2E%2E%2Foutside.txt`, `/static/sub%2f..%2f..%2foutside.txt`,
  `/static/.secret`, `/static/%2esecret`, `/static/sub%5c..%5c..%5coutside.txt`,
  `/static/site.css%00.js`, `/static/sub//index.html` and `/static/%ZZ`;
  `a missing file is 404, not refused`. On each carrier: `HTTP/2 over TLS: a traversal, 404`,
  `h2c: a traversal, 404`, `HTTP/3: a traversal, 404`, `handler: a traversal, 404 and refused`, and
  that the files marked each one refused rather than missing: `HTTP/2 over TLS: the traversal is refused, not only missing`,
  `h2c: the traversal is refused, not only missing`, `HTTP/3: the traversal is refused, not only missing`.
  Through curl, which sends `..` as it is: ``net_static app: a `..` sent as it is is 404``.
- **Links out** (STATIC-2): `net_static app: a symbolic link out of the directory is 404`;
  over the committed links in `tests/link/net_static/links`, `a symbolic link to a file beside it is followed, 200`
  and `a symbolic link out of the root is 404 and refused`.
  Links that appear while the server runs: `swapped links: a cached file that becomes a link out of the root is 404 and refused`,
  `swapped links: and so it is with br offered`, `swapped links: a cached file under a directory that leads out is 404 and refused`,
  `swapped links: a .br that leads out of the root is not sent, the file is`, `swapped links: a .br that leads out is passed over for the .gz`,
  `swapped links: a .br outside the root, beside a link back into it, is not sent`,
  `swapped links: a .br linked within the root is sent`, `swapped links: a file under a directory linked within the root, as br`.
- **Index** (STATIC-3): `a directory serves its index.html`,
  `a subdirectory's trailing slash serves its index.html`.
- **Only a file** (STATIC-3): `a .br beside a directory of its name is not sent for it`,
  `descriptors: none is left open by a .br that is not`, `descriptors: none is left open by a .br that is sent`.
- **The sandbox** (STATIC-4): `net_static app: examples/http-app links under --sandbox --allow net,signal,clock,fs.read=<www>`,
  `net_static app: beside fs.read=<www>, Landlock refuses the directory and its file is 404`.
- **Ranges** (STATIC-5): `Range bytes=5-9: 206 with its Content-Range`, `Range bytes=11-: to the end`,
  `Range bytes=-2: the last two`, `Range past the end is clamped`, `a multipart Range is answered whole`,
  `a Range in another unit is ignored`, `If-Range with the ETag: the range`, `If-Range with the date: the range`,
  `If-Range with the date of a file changed this second: the whole file` (STATIC-14),
  `If-Range with another tag: the whole file`, `bad Range: a start past the end is 416 with bytes */size`,
  `bad Range: not a number is 416`, `bad Range: a last before the first is 416`,
  `bad Range: an empty suffix is 416`, `bad Range: a number of 19 digits is 416`,
  `bad Range: any range of an empty file is 416 with bytes */0`, `handler: bad Range, 416`, `and by range across a read`,
  `net_static app: curl -r 5-9, 206 with Content-Range bytes 5-9/20`.
- **Fields** (STATIC-6): `If-None-Match in a list, weak: still 304`, `If-None-Match: * is 304`,
  `If-None-Match with another tag: 200`, `If-Modified-Since not a date: ignored, 200`,
  `the higher q wins: gzip;q=0.8 over br;q=0.5`, `a tie goes to br`, `br;q=0 refuses br`,
  `identity preferred over a coding`, `* covers br`, `x-gzip counts as gzip`.
- **Limits** (STATIC-7, STATIC-13, STATIC-15): `limits out of range: no entries, nothing served`,
  `limits out of range: a path past 4096, nothing served`, `limits out of range: a negative cache, nothing served`,
  `limits out of range: a cache past 2^30, nothing served`; STATIC-15 by the checks that run after `main` changes its limits.
- **Bodies waiting to be sent** (STATIC-16): lines of
  `tests/link/net_static_slow_reader/expected.out`, each for `HTTP/1.1`, `h2c` and `handler`:
  `unread files are answered up to the limit`, `and 503 past it`, `and are what the program grew by`,
  `a range one byte past the limit is 503`, `a HEAD is answered at the limit`, `and so is a 304`, `and neither is counted`,
  `the whole file is 503`, `and was not read`, `a file longer than the limit is answered alone`,
  `a second request for it is 503`, `the second is answered on the connection that got 503`;
  and that the count comes off: `and gives its bytes back` when sent whole,
  `when its client goes away, its bytes are given back`, `after idleTimeout, its bytes are given back`,
  `TLS: after idleTimeout, its bytes are given back, though it went on sending`,
  and for a drain `one is given back with its client`, `and is given back, its connection closed`;
  for h2c also `a stream's file is counted until it is reset`, `after a connection error, its bytes are given back`.
- **Memory after bodies are sent** (STATIC-17): lines of
  `tests/link/net_static_memory_rounds/expected.out`, each for `HTTP/1.1`, `h2c` and `HttpHandler`:
  `/static/big.txt: and the first one's memory serves the rest` for a file, `/made: and the first one's memory serves the rest`
  for a body the program writes, and `and what waited on it is given back` for `client gone`, `client gone part-way`, `idle timeout`
  (20 times, every second client after a quarter of the body) and `client gone after the end`.
  Each fails when the process grows by as much as one body.
- **Memory at full size** (STATIC-17): in the same file, at 60,000,000 bytes a body, `/static/full.txt at 60 MB: and the process stays under 100 MiB` and
  `/made at 60 MB: and the process stays under 100 MiB`, each in a process of its own.
- **Memory for each answer** (STATIC-18): in the same file, for `HTTP/1.1`, `h2c` and `HttpHandler` and each of
  ten requests, answered 200, 206, 304, 404, 405 and 416: `every request is answered` and `and none keeps more than 0 bytes`,
  and for `HttpHandler tryServeHandler` the same with 16 bytes (STATIC-19). The second of each pair fails without the fix,
  but for a 404 through `serve`, which has no fields to make.
  Over HTTP/3, in `tests/link/net_static/expected.out`: `HTTP/3: once warm, an answer keeps nothing in the arena`.
- **One client's answer in another's** (STATIC-18): what is used again for the next answer never reaches another client:
  `two clients at once each get their own file and ETag` and
  `one client asking for two files in turn gets each one's own file and ETag`, in the same file for each of the three.
- **The cache** (STATIC-7, STATIC-8): `a file past the cache streams whole`, `data.json served, and cached`,
  `again from the cache`, `changed file: rewritten, the new bytes are served`, `changed file: with a new ETag`,
  `changed file: rewritten at the same size, the new bytes are served`, `changed file: at the same size, with a new ETag`,
  `changed file: the old ETag no longer matches`, `changed file: removed, it is not found`,
  `changed file: a .br rewritten at the same size is served new`.
