# Security record: the HTTP/2 client connection

The record of `nish/net/http2-client`, the client side of an HTTP/2
connection (RFC 9113) with no socket in it: bytes from the server go in,
events and bytes for the server come out. It says what a server can make the
client do, what is refused and with which code, what each connection may hold,
and the test that fails when each bound goes. Written with the code, from
RFC 9113, against `main` at `dacb16ff`; functions are cited by name.

**Result.** Nothing was fixed, the module being new. Two findings are open and
accepted, both Low: no deadline of the connection's ends a response that keeps
moving without finishing (H2CL-1), and response octets stay in the
connection's buffers until they are overwritten (H2CL-2). Every connection
error of RFC 9113 a server can cause ends the connection with a GOAWAY naming
its code, and every stream error resets that stream alone. None of them panics.

## Scope

| File | Functions |
| --- | --- |
| `std/net/http2-client.ts` | `Http2ClientConfig` and its `outOfRange`; `Http2ClientConnection`: what a server reaches through `feed` and `next` (`handleFrame`, `handleData`, `dataError`, `credit`, `creditStream`, `handleHeaders`, `handleContinuation`, `gather`, `endBlock`, `response`, `trailers`, `handlePriority`, `handleRstStream`, `handleSettings`, `applyOwnSettings`, `applyWindow`, `windowPassesMax`, `handleGoaway`, `handleWindowUpdate`, `drain`, `resetEvent`, `streamError`, `chargeReset`, `fail`), what the program calls (`start`, `request`, `writeData`, `writeTrailers`, `reset`, `goaway`, `consume`, `wantsWrite`, `isDone`), and the clock (`begin`, `expired`, `expiresNoSooner`, `timeOut`); and what writes the client's side (`sendHead`, `writeHeader`, `writeU32`, `writeWord`, `writeFrame`, `writeSetting`) |

Out of scope: the frame parser and writer (`std/net/http2-frame.ts`), HPACK
(`std/net/hpack.ts`, fuzzed) and the server connection, all in
[http2.md](http2.md); the header rules of `std/net/http-fields.ts`; and the
carrier. The module opens no socket and checks no certificate: whoever feeds
it does.

## Threat model

The attacker is the server, or anyone who can write to the connection when
the carrier is not TLS. Every byte `feed` is given is theirs, split anywhere,
and they choose when to read what the client sends.

A win is a panic, memory that grows with what the server sends, work out of
proportion to it, a response taken for another request's or for a longer or
shorter one than was sent, a request sent again although the server may have
acted on it, or a field of the program's that splits into two.

The program is trusted, and its mistakes are answered with a code: a
configuration out of range makes a connection that has already failed, and a
window outside its buffer, a field a request may not carry and a call on a
stream that is not open are refused.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| H2CL-1 | Low | `std/net/http2-client.ts` (`expired`) | The connection has two deadlines: `settingsTimeout`, for the acknowledgement of its SETTINGS, and `idleTimeout`, for a connection on which nothing moves. A server that sends a byte of body, an interim (1xx) head or a PING now and then passes neither, and holds its stream for as long as it likes. The number of interim heads is not capped. | **Open, accepted.** The bound is a deadline on the whole request, which belongs to the program or to the carrier, as only they know how long a response may take. `nish/net/fetch`, as a carrier, has one, `totalTimeoutMs`, which is off unless the program sets it: `readTimeoutMs` starts again at every read, so a PING is enough to hold it (on a connection several async fetches use, only the fetch's own stream does). It stops at 32 interim heads whatever is set ([fetch.md](fetch.md#http2)). Memory does not grow meanwhile (below). |
| H2CL-2 | Low | `std/net/http2-client.ts` (`feed`, `gather`, `sendHead`, `writeFrame`) | The input, output, header-block and encoding buffers, and the decoder's scratch and dynamic table, keep the octets last written to them, `authorization` and `set-cookie` included, until they are overwritten or the connection is dropped. | **Open, accepted.** The octets are the program's own requests and the responses to them, on a connection that serves one program; no other peer's traffic passes through the same buffers, and the module holds no key. |

## Protocol errors refused

Every case below is in `tests/link/net_http2_client_errors`, whose check is
`link/net_http2_client_errors: exits with 0 and stdout matches expected.out`;
the quoted text is the line of its output. Each frame goes to a real
connection, and the case compares the GOAWAY or RST_STREAM written, its code
and the event answered. A case whose output has a second line,
"…: the connection goes on", also has the same connection answer a PING after
the stream error.

| The server sends | Answer | Case |
| --- | --- | --- |
| a first frame that is not SETTINGS, or is a SETTINGS acknowledgement | connection, PROTOCOL_ERROR | "a first frame that is not SETTINGS", "a first SETTINGS that is an acknowledgement" |
| PUSH_PROMISE, though SETTINGS_ENABLE_PUSH is 0 | connection, PROTOCOL_ERROR | "a PUSH_PROMISE" |
| any other frame inside a header block, a CONTINUATION of another stream, or one of no block | connection, PROTOCOL_ERROR | "another frame inside a header block", "a CONTINUATION of another stream", "a CONTINUATION of nothing" |
| a frame on a stream the client never opened, or on an even one | connection, PROTOCOL_ERROR | "a response to a stream not opened", "a response on an even stream", "DATA on a stream not opened", "a WINDOW_UPDATE of a stream not opened", "a RST_STREAM of a stream not opened" |
| a header block that does not decode | connection, COMPRESSION_ERROR | "a header block that does not decode" |
| HEADERS or DATA after the response ended, or after the server's own RST_STREAM | HEADERS: connection, STREAM_CLOSED; stream, STREAM_CLOSED while the request is still going. DATA: stream, STREAM_CLOSED. This holds for the last `maxConcurrentStreams` + 16 streams the server closed; frames for an older one are dropped, with no RST_STREAM and no charge to `resetBudget` | "HEADERS after the response ended", "and while its request is still going", "DATA after the response ended", "and once the whole exchange has", "DATA after the server's own RST_STREAM", "and HEADERS after it", "a stream that closed sixteen closes ago is still known", "and one more close forgets it, its frames dropped" |
| a SETTINGS value out of range, or SETTINGS_ENABLE_PUSH other than 0 | connection, that setting's error | "an ENABLE_PUSH of 2", "an ENABLE_PUSH of 1, which no server may send", "an initial window past 2^31 - 1", "a frame size under 16384", "a frame size over 2^24 - 1" |
| a GOAWAY naming a higher last stream than an earlier one | connection, PROTOCOL_ERROR | "a GOAWAY that raises the last stream" |
| a frame of the wrong length, on the wrong stream, or with padding past its end | connection, the frame's error; stream for a PRIORITY of the wrong length | "a PING of seven bytes", "a PING on a stream", "SETTINGS of five bytes", "padding past the end of its frame", "a RST_STREAM of three bytes", "a PRIORITY of four bytes", "DATA on stream 0", "HEADERS on stream 0", "a PRIORITY on stream 0", "a RST_STREAM on stream 0", "a PUSH_PROMISE on stream 0", "a CONTINUATION on stream 0", "SETTINGS on a stream", "a GOAWAY on a stream", "a SETTINGS acknowledgement with a payload", "a GOAWAY of seven bytes", "a WINDOW_UPDATE of three bytes", "a WINDOW_UPDATE of five bytes", "padded DATA with no pad length", "HEADERS too short for its priority", "a PUSH_PROMISE too short for its stream" |
| a stream made to depend on itself | stream, PROTOCOL_ERROR | "a stream that depends on itself", "a PRIORITY that depends on its own stream" |
| a response with no `:status`, two, one after a field or one that is not a status; another pseudo-header, an upper-case name, a connection-specific field, a CR or LF in a value, or two lengths that differ | stream, PROTOCOL_ERROR | "a response with no status", "two statuses", "a status after a field", "a status that is no number", "a status below 100", "a request's pseudo-header", "a field name in upper case", "a connection field", "a field value with a line break", "two lengths that differ" |
| a 101, or an interim response that ends the stream | stream, PROTOCOL_ERROR | "a 101", "an interim response that ends the stream" |
| DATA before a final response head | stream, PROTOCOL_ERROR | "DATA before the response", "DATA after an interim response alone" |
| a body longer or shorter than its `content-length`, or one to a HEAD or with a 204 | stream, PROTOCOL_ERROR | "DATA past the content-length", "DATA that ends short of it", "a length with no body", "trailers before the body's length is reached", "a body to a HEAD", "a body to a 204" |
| trailers that do not end the stream, that hold a pseudo-header, or on a tunnel a CONNECT opened | stream, PROTOCOL_ERROR | "trailers that do not end the stream", "a pseudo-header in trailers", "nor does a tunnel carry the server's" ("but a refused CONNECT may end in trailers") |
| a `te` field, which only a request may carry | stream, PROTOCOL_ERROR | "a te field, which only a request may carry", "a te field in trailers" |
| a WINDOW_UPDATE of 0 | stream, PROTOCOL_ERROR; connection when it is for the connection | "a WINDOW_UPDATE of nothing", "and of nothing for the connection" |

## Bounds

What one connection may hold or be made to do, and the case that fails without
each bound. "errors" is `tests/link/net_http2_client_errors`, as above, and
"client" is `tests/link/net_http2_client`, whose check is
`link/net_http2_client: exits with 0 and stdout matches expected.out`. Both
run again under `--number-mode f64`, in `net_http2_client_errors_f64` and
`net_http2_client_f64`.

| Bound | Limit | Past it | Case |
| --- | --- | --- | --- |
| A frame | `maxFrameSize`, 16,384 bytes | connection, FRAME_SIZE_ERROR, from its nine-byte header, before the payload arrives | errors: "a frame over the size this end allows, from its header alone" |
| A header block, compressed | `maxHeaderBlock`, 16,384 bytes. The buffer it is gathered in starts at no more than 16,384 and doubles as bytes arrive, so a larger limit costs nothing until a server uses it | connection, ENHANCE_YOUR_CALM, with `headersTooLarge` | errors: "a header block at its limit is still read", "a header block past maxHeaderBlock", "which the connection says"; `net_http_fetch_tls`: "h2: a small fetch takes little memory however large maxHeaderBytes is" |
| The frames of one header block | 64, and one more for every 1,024 bytes of the block received; `maxHeaderBlock` does not move it | connection, ENHANCE_YOUR_CALM, with `headersTooManyFrames`, so empty CONTINUATION frames end too | errors: "sixty-four frames of a header block are read", "the sixty-fifth is not", "nor is it called too large", "a block of 2048 bytes is read in sixty-six frames", "and not in sixty-seven, whatever maxHeaderBlock is" |
| A header list, decoded | `maxHeaderListSize`, 16,384 bytes | stream, ENHANCE_YOUR_CALM; the table stays in step | errors: "a header list past maxHeaderListSize", "and the next block may name a field that came after the limit", "which has its value" |
| Octets one header block copies out of the HPACK table | `HpackDecoder`'s copy budget, or twice `maxHeaderListSize` where that is more: a field's copies cost at most twice its size, so a list within its limit is never refused here | connection, ENHANCE_YOUR_CALM, with `headersTooLarge` | errors: "a header block that copies its table over and over", "whose list would be too large", "the same block is read where maxHeaderListSize has room for its list" |
| The table a server can make the client's encoder keep | none: requests are encoded by the static table alone | whatever the server advertises, nothing is kept; its SETTINGS_HEADER_TABLE_SIZE is answered by one size update to 0 | errors: "a header table of 0 is a size update of 0" |
| Body in flight on a stream | `initialWindow`, 65,535 bytes; at least that until the server acknowledges it | stream, FLOW_CONTROL_ERROR | errors: "DATA past the stream's window", "two DATA that pass the stream's window together", "a window not yet acknowledged is not held against the server", "and is from its acknowledgement, on a stream already open" |
| Body in flight on the connection | `connectionWindowSize`, 1,048,576 bytes | connection, FLOW_CONTROL_ERROR | errors: "DATA past the connection's window", "two that pass the connection's together"; client: "and what is given back may be sent again" |
| The windows the client sends into | 2^31 − 1 | connection or stream, FLOW_CONTROL_ERROR; for a SETTINGS, at the largest value in the frame | errors: "a connection window past 2^31 - 1", "a stream window past it", "an initial window that takes an open stream past 2^31 - 1", "even when a smaller one follows it in the frame" |
| Bytes sent | both windows, and the server's frame size | `writeData` takes only what fits | client: "a body stops at the stream's window", "nor does another stream, the connection's window being spent", "in frames of the server's size, none ending the stream", "a window below zero takes nothing" |
| Open streams | the lower of `maxConcurrentStreams`, 100, and the server's limit | `request` answers `H2_CLIENT_AGAIN`; `openable` says how many more may open now, for a carrier that keeps a line of its own | client: "the configured stream limit", "the server's stream limit" |
| Answers owed to a server that does not read them | the output buffer, `outputSize`, 65,536 bytes, which only the caller's own `reserveHead` makes larger | `next` reads no further frame until it drains, and `reset` and `goaway` answer `H2_CLIENT_AGAIN`, with 128 bytes left for the GOAWAY that ends the connection | errors: "a PING flood nobody reads the answers of stops being read", "or behind them, unread", "resets nobody reads leave room for the GOAWAY of a deadline" |
| Resets, by the server or for its errors, net of the responses it completes | `resetBudget`, 100; DATA on a closed stream counts while the stream is among those remembered, above | connection, ENHANCE_YOUR_CALM | errors: "resets within the budget", "a reset past the budget", "a response that completes gives one back", "DATA on a closed stream spends it too", "nor does a NO_ERROR after a whole response", "and a stream error, which then ends the connection" |
| Waiting for the SETTINGS acknowledgement | `settingsTimeout`, 10 s | `expired`; `timeOut` sends SETTINGS_TIMEOUT | errors: "SETTINGS not acknowledged in time", "are SETTINGS_TIMEOUT"; client: "and is just after" |
| A connection on which nothing moves | `idleTimeout`, 60 s from `lastActive`, which the program sets when it has read or written bytes | `expired`; `timeOut` sends NO_ERROR | client: "an idle connection does", "bytes alone do not put it off", "the time the program sets does" |
| Allocation as events are read | none, but for a header block larger than any before it, which grows the buffer above | — | client: "two hundred rounds of events", "allocate nothing" |

## Properties verified

| Property | How | Case |
| --- | --- | --- |
| A request is said to be unprocessed only on the server's word: a RST_STREAM with REFUSED_STREAM, or a GOAWAY whose last stream is below it, and never once a response head, interim or final, has come | `resetEvent` sets `notProcessed` for that code, which `drain` uses for those streams, only while the stream has had no response head | client: "a reset by the server, and one that says it was not processed", "GOAWAY, then each stream above it", "a request the server answered is never said to be unprocessed", "nor one it sent an interim response for", "which an answer to an earlier request does not change" |
| After a GOAWAY no request goes out on the connection, and the streams it covers finish | `request` answers `H2_CLIENT_CLOSED` once a GOAWAY went either way | client: "no request after it", "whose response still comes", "closes the connection to requests" |
| A response reaches the stream it was sent on: identifiers are odd, only rise, and are not used again | `request` counts `lastOpened` up by two and answers `H2_CLIENT_CLOSED` past 2^31 − 1 | client: "the second is stream 3", "the last stream id", "has none after it" |
| Frames that crossed the client's own reset are dropped, and leave the header table and the connection's window in step | `endBlock` decodes before it looks for the stream; `handleData` credits the connection | client: "frames that crossed the reset are dropped", "and the header table stayed in step", "with the entry the dropped head added"; errors: "DATA on a stream the program reset is credited to the connection", "and so is DATA that is a stream error", "frames that crossed the RST_STREAM of a stream error are dropped" |
| A field that would split a request, or that HTTP/2 does not carry, is refused before a byte is written | `readRequest` checks a request's fields and `httpFieldsCheckOutgoing` what it leaves, a second `date`; `writeTrailers` asks the second | client: "a line break in a value", "a second date", "a name in upper case", "a connection field", "no pseudo-headers", "none of them wrote a frame", "or used up a stream id" |
| `authorization`, `cookie` and the other fields `httpFieldSensitive` names are sent as never indexed, and no field of a request enters the compression table | `sendHead` encodes with `hpackEncodeStaticField`, never indexed where `httpFieldSensitive` says so | client: "a credential is never indexed" |
| A failed connection stays failed: it opens nothing, sends nothing more than its GOAWAY, and answers the same error, not the streams a GOAWAY left out before it | the state is checked first by `next`, `request`, `writeData`, `writeTrailers`, `reset` and `timeOut` | errors: "a failed connection answers its error again", "and opens nothing", "no body goes on an open stream", "nor a trailer", "nor a reset", "a deadline adds no second GOAWAY", "has only the error to answer" |
| A configuration out of range is not used | the constructor falls back to the defaults and fails the connection with INTERNAL_ERROR | errors: "… out of range is named" and "and its connection has failed, with nothing to send", for each of the eleven settings |
| The program is told when the window that held a write back opens, so no wakeup is lost. With both shut it is told once both are open; if a SETTINGS shuts the stream's after the write began to wait for the connection's, the retry answers `H2_CLIENT_AGAIN` and waits for the stream's | `writeData` records which window a write waits for, the stream's own when both are shut; `growSend` turns to the connection's when that is still shut as the stream's opens | client: "an update that leaves it shut is no event", "and the one that opens it is", "a stream's window opening while the connection's is shut is no event", "the connection's own opening is", "the connection's opening while the stream's is shut is no event", "and the stream's then is", "a larger initial window is none while the connection's is shut", "and the update that opens it is", "the window a write waited for opens, the other shut since", "so the write waits again", "and hears of the other" |
| No byte of the server's, however it is split, changes what is answered | `feed` and `next` keep a frame until it is whole | client: "the same events a byte at a time" |
| The module has no panic site the compiler has not proven unreachable | guards and unsigned counts | `std-panics: no std/ module has more panic sites of a kind than tests/std-panics.json allows (…)` |

Against `Http2Connection`, the server of `nish/net/http2`, the same client
runs a hundred streams at once with bodies and trailers both ways, a reset
from each side and a GOAWAY ("two connections open without an event" to "and
the connection is done").

## What it does not bound

- How long a response takes: H2CL-1.
- The body as a whole. The program reads it a frame at a time, and stops when
  it has had enough by calling `reset`.
- One stream apart from the others. The windows are credited as `next`
  answers the data, so a program that stops reading holds back every stream.
- What the program sends. `request` and `writeData` do not hold a body to the
  `content-length` the program declared for it, and a head past the server's
  SETTINGS_MAX_HEADER_LIST_SIZE is sent as it is; the server refuses them.

It is not fuzzed as a whole. HPACK, under it, is ([http2.md](http2.md)).
