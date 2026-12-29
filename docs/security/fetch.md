# Security record: the HTTP client

The record of `nish/net/fetch`: the blocking client a command-line
program fetches with (`fetchSync`, `FetchSyncClient` and the proxy helpers),
and the async `fetch` that waits on `nish:async` instead
([The async fetch](#the-async-fetch)). Both speak HTTP/1.1, and over https
HTTP/2 when the server picks it ([HTTP/2](#http2)). It says
what the client sends and refuses, what bounds every wait and every body, what
a redirect may carry to another origin, how the proxy settings are read, and
the test that pins each property. It is written with the code, at base commit
`b21a21c0`, rather than after an audit. It names functions rather than lines,
so it holds at any commit that has them.

**Result.** Every request's head goes through `http1RequestHead`. Over HTTP/1.1
that is what is written, and every byte read goes through
`Http1ResponseParser`, so the framing guarantees of
[`http1-client-codec.md`](http1-client-codec.md) hold here unchanged: a caller's string
cannot end a line, and a smuggled response is refused, never repaired. Over
HTTP/2 the head that passed is sent by `Http2ClientConnection`, which reads
every byte that comes back, under the guarantees of
[`http2-client.md`](http2-client.md).

Every wait has a deadline, and `totalTimeoutMs` bounds a whole fetch, so a server
that drips its body cannot hold one forever. A body is capped by
`maxBodyBytes` and by what `readAll` is asked for. With `decodeContent` set, a
gzip or deflate body is decoded as it is read, and `maxBodyBytes` caps the
decoded bytes as well as the encoded ones ([Content codings](#content-codings)).

A redirect is followed only when asked, never from https to http, and to
another origin only when asked too, without the caller's credentials or the
client certificate.
`HTTP_PROXY` is ignored under CGI. A connection holding a byte past its last
response is never used again, and an error names a URL without its password or
query.

Seven findings were fixed while the module was written (HF-1 and HF-4 to HF-9,
Low), one with `decodeContent` (HF-14, Medium), one in it since (HF-15,
Medium), and two with HTTP/2, in how a kept connection was chosen over either
version (HF-16 and HF-17, Low); four are open (HF-2, HF-3, HF-18 and, on Windows, HF-W1, Low).

https is TLS 1.3 through `TlsRecordClient`, or the TLS 1.2 profile of
[`tls12.md`](tls12.md) when `HttpOptions.minTlsVersion` is `TLS_VERSION_1_2`
and the server has nothing newer. Under both, the server's chain is checked
under the caller's roots, or the system's, at the wall clock's time and for the URL's host before a byte of
the request is sent; no root to trust is a refusal before any connection; there
is no switch that turns the check off; and a body is whole only once the
server's `close_notify` or its framing says so. Revocation is not checked
([PKI-17](crypto-pki.md#pki-17-medium-revocation-is-not-checked)).

## Scope

| File | Functions |
| --- | --- |
| `std/net/fetch.ts` | `fetchSync`, `httpErrorName`, `httpChooseProxy`, `httpProxyFor`, `httpNoProxyMatch`; `HttpRequest` (`header`), `HttpOptions`, `HttpResponse` (`header`), `HttpBodyReader` (`read`, `readAll`); `FetchSyncClient` (`setProxies`, `fetch`, `close`, `exchange`, `open`, `tunnel`, `send`, `head`, `pump`, `fill`, `writeAll`, `dial`, `wait`, `watch`, `unwatch`, `quiet`, `leftover`, `overdue`, `readDeadline`, `drop`, `drain`, `readBody`, `readContent`, `scratch`, `refuseBody`, `failBody`, `failWait`, `refuse`, `fail`, `loadTrust`, `loadOwn`, `sameOwn`, `secure`, `receiveTls`, `flushTls`, `failTls`, `readRaw`, `writeRaw`, `trusted`, `kept`, `sendH2`, `flushH2`, `pumpH2`, `quietH2`); and the helpers (`httpClientParser`, `httpClientIsRedirect`, `httpClientIdempotent`, `httpClientDropField`, `httpClientLower`, `httpClientTrim`, `httpClientTrimDots`, `httpClientPort`, `httpClientHostText`, `httpClientUrlText`, `httpClientRedact`, `httpClientProxyUrl`, `httpClientProxyAuth`, `httpClientBodyCap`, `httpClientTotalMs`, `httpClientMaxRedirects`); `httpClientHostRefusal` and the policy branches of `open`, `dial` and `fetch` are [`outbound.md`](outbound.md)'s; the async client: `fetch`, `FetchError`, `FetchResponse` (`header`, `text`, `bytes`), `FetchPool` (every method), `RequestInit` (`header`), `HttpClientConn` (`overdue`, `ready`, `close`, `release`), `httpClientFillAsync`, `httpClientPumpAsync`, `httpClientWriteAsync`, `httpClientReadRawAsync`, `httpClientWriteRawAsync`, `httpClientReceiveTlsAsync`, `httpClientFlushTlsAsync`, `httpClientSecureAsync`, `httpClientTunnelAsync`, `httpClientLookupAsync`, `httpClientDialAsync`, `httpClientOpenAsync`, `httpClientSendAsync`, `httpClientBodyAsync`, `httpClientDecodeReady`, `httpClientDecodeSpan`, `httpClientDecoderFor`, `httpClientExchangeAsync`, `httpClientFetchAsync`, and the helpers both clients share (`httpClientTarget`, `httpClientRoute`, `httpClientRequestHead`, `httpClientRedirect`, `httpClientResolve`, `httpClientEnvProxies`, `httpClientParserFault`, `httpClientField`, `httpClientHostRefusal`, `httpClientWaitText`, `httpClientDeadline`, `httpClientLoadTrust`, `httpClientTlsStart`, `httpClientTlsOpening`, `httpClientTlsFault`, `httpClientTlsVerify`, `httpClientTls12`, `httpClientTlsClose`, `httpClientConnectHead`, `httpClientAnswers`, `httpClientTlsPending`, `httpClientAfter`, `httpClientWaitMs`, `httpClientNegate`, `httpClientCoding`, `httpClientDecodeCode`, `httpClientDecodeText`, `httpClientNameIs`, `HttpClientDecoder`, `HttpClientFault`, `HttpClientHop`, `HttpClientRoute`, `httpClientSameHashes`, `HttpClientOwn` (`choose`, `offer`, `current`, `load`, `wipe`)); and HTTP/2 under both: `HttpClientH2` (every method), `httpClientH2Config`, `HttpClientH2Request`, `httpClientH2Request`, `httpClientH2Name`, `httpClientH2Drops`, `httpClientH2Value`, `httpClientIsBlank`, `httpClientH2Pending`, `httpClientH2Fault`, `httpClientH2Unsent`, `httpClientH2Close`, `httpClientAuthority`, `httpClientPathQuery`; and the connection async fetches share: `HttpClientH2Stream`, `HttpClientBell`, `HttpClientMux`, `HttpClientOrigin` (every method of each), `httpClientAdoptMux`, `httpClientBeginAsync`, `httpClientBellAsync`, `httpClientConnectAsync`, `httpClientJoinAsync`, `httpClientMuxLate`, `httpClientMuxTurnAsync`, `httpClientOwnTurnAsync`, `httpClientPumpMuxAsync`, `httpClientOptionsCopy`, `httpClientSilenceMs`, `httpClientSameText` |

Out of scope: the request writer and response parser of
`std/net/http1-client-codec.ts` ([`http1-client-codec.md`](http1-client-codec.md)), the HTTP/2
connection of `std/net/http2-client.ts` ([`http2-client.md`](http2-client.md)), the URL
parser and resolver of `std/net/url.ts` ([`url.md`](url.md)), the stub
resolver of `std/net/dns-resolver.ts` ([`dns.md`](dns.md)), and the socket and
poll builtins of the runtime ([`runtime.md`](runtime.md)), the TLS 1.3
handshake and record layer of `std/crypto/tls*.ts` ([`tls.md`](tls.md)), the
TLS 1.2 ones ([`tls12.md`](tls12.md)), and
the chain, name and validity checks and the root loading of
`std/crypto/pki*.ts` ([`crypto-pki.md`](crypto-pki.md)). This module calls
them and trusts what they answer; what it adds is the order of the calls, the
deadlines between them, and the policy for keep-alive, redirects, proxies,
which roots are trusted and when a TLS connection has ended.

Out of scope too are the DEFLATE decoder and the checksums of `std/compress/*` and the
`Content-Encoding` parser of `std/net/http-compress.ts`
([`compress.md`](compress.md)); this module adds which codings it takes, the
zlib header and trailer around DEFLATE, and the limit it gives a decoder.

## Threat model

The attacker is the server, a server a redirect points to, a proxy, or
anything on the path to them: every byte read is theirs, split anywhere,
delayed by any amount, and the connection may close at any byte. They may
answer with a redirect anywhere, a body without end, interim responses, or
nothing.

A win is a fetch that never ends, memory a server can make the client
spend without bound (a small compressed body that decodes to a huge one
included), a caller's credential sent to an origin it was not meant
for, the client certificate among them, a request split or rewritten by a value the server chose (a `Location`),
a body cut short taken for a whole one, a POST sent twice, or a proxy setting
the attacker controls (the CGI `Proxy:` header).

The program driving the client, its options and its environment are trusted; so
are the proxy variables outside CGI, the root files (`rootsPemPath`,
`SSL_CERT_FILE`, `SSL_CERT_DIR`, the system bundle), the client certificate and
key files (`clientCertPemPath`, `clientKeyPemPath`), and the wall clock a
certificate's validity is judged by. Over https, a win is also a connection to
a server whose certificate the roots do not vouch for, for that host, now; a
request sent before the server is authenticated; or a truncation by the path
taken for the end of a body.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| HF-1 | Low | `std/net/fetch.ts` (`FetchSyncClient.readBody`) | A reader whose body had ended answered the client's latest error, not its own: once a later fetch failed, a body already read to its end answered that failure on its next `read`, so a program could take a whole body for a failed one, and a failed one could answer 0 after a later success. | **Fixed** before the module shipped: the client keeps the body's own failure in `bodyError`, set where that body fails and cleared when the next one opens. Before, `a body read to its end answers 0 again` failed; after, it passes. |
| HF-2 | Low | `std/net/fetch.ts` (`FetchSyncClient.fetch`) | With `crossOriginRedirects` set, a hop to another origin drops `Authorization`, `Proxy-Authorization`, `Cookie` and `Host`, but a credential the caller sends under another name (`X-Api-Key`, `Private-Token`) goes on to the new origin. | **Open, accepted.** The client cannot know which of a caller's fields is a secret. The option is off by default, and the guide says to leave it off for a request that carries a credential in a field of its own. |
| HF-4 | Low | `std/net/fetch.ts` (`fetchSync`) | `fetchSync` closed its client only when the fetch failed. After a success its connection stayed open, over https without a `close_notify`, until the process exited, and nothing could reach the client to close it: a CLI looping over `fetchSync` held a socket for every fetch, and the server never learned the session ended cleanly. | **Fixed** before the module shipped: `fetchSync`'s client is marked `once` and `release` closes it whole when its body ends, fails, or is refused past `readAll`'s limit. Before, `and once its body is read, it ends the connection with a close_notify` (in `net_http_fetch_tls`) failed; after, it passes. |
| HF-5 | Low | `std/net/fetch.ts` (`FetchSyncClient.send`) | A `Proxy-Authorization` the caller set went to the origin whenever the request did not go through an http proxy: fetched directly, or inside a CONNECT tunnel, whose CONNECT carries only the proxy URL's own userinfo. The proxy's credentials reached a server that has no use for them. | **Fixed** before the module shipped: `send` drops the caller's `Proxy-Authorization` unless the request goes to an http proxy. Before, `a caller's Proxy-Authorization never goes to an origin fetched directly` failed; after, it passes. |
| HF-6 | Low | `std/net/fetch.ts` (`FetchSyncClient.drop`) | A body whose client closed it before its end (`close()` on a cancel path, or any drop that keeps the generation) answered 0 on its next `read`, so `readAll` took the bytes read so far for the whole body. A stale reader also overwrote the client's error with its own, losing the later fetch's failure before the program reported it. | **Fixed** before the module shipped: `drop` sets the open body's `bodyError` to `HTTP_E_IO`, and a stale reader answers `-HTTP_E_IO` without touching the client. Before, `a body its client closed before its end answers an error, never 0` and `a stale body's read leaves the later fetch's error in place` failed; after, they pass. |
| HF-7 | Low | `std/net/fetch.ts` (`FetchSyncClient.readBody`, `open`) | A kept connection was used again with bytes past its last response on it: sent in the same segment as the response, or by the server while the connection sat idle. The next fetch on it read those bytes as its own response, one the server wrote before it saw the request, so a server out of step answered each request with the one before's answer. | **Fixed** before the module shipped: `release` closes a connection on which `leftover` finds a byte held by the parser or the TLS layer, and `open` reuses one only when `quiet`, a poll that does not wait, finds nothing to read on it. Before, `a response followed in its segment by another nobody asked for is read, and its connection dropped` and `and so is one whose server spoke while it sat idle` failed (the next fetch read the unasked-for `evil!`); after, they pass. |
| HF-8 | Low | `std/net/fetch.ts` (`FetchSyncClient.fetch`, `open`) | `errorText` named a request URL, a redirect's `Location` and a proxy setting whole, so a password in the userinfo or a token in the query went wherever a program reports its errors, a log or a CI transcript. | **Fixed** before the module shipped: every URL an error names, the target of a request refused before it is sent included, goes through `httpClientRedact`, which builds it from the parsed URL's scheme, host, port and path alone and marks a query or fragment left out with `?...`; a text that does not parse, or has no host, is not echoed at all. Two scans of the raw text came first and each leaked: cutting at `?` before stripping the userinfo left a password holding a `?` or `#`, and stripping to the last `@` first deleted a query's `?` along with everything before an `@` in it, leaving its token (`http://h/p?email=a@b.com&token=T`). Only the parser tells a password's `@`, `?` or `/` from a query's. The redaction is of the URL the parser sees: a text that parses differently from what its writer meant is named as parsed, so in `http://admin:8080/s3cret@example.com/` the `8080` is a port and `/s3cret@example.com/` a path, which is echoed (`but a password that reads as a port leaves a valid URL, and its path is echoed as a path`). Before, `and the error names it without its password or query` (for a request URL and for a proxy setting) and `a refused Location is named without its password or query` failed; after, they pass, as do the checks for an `@` in a query, fragment or path, URLs whose password holds `://`, `/`, `?`, `#` or `@` after a non-numeric start, which do not parse, a redirect whose query holds an `@`, and a scheme-less or unparseable proxy setting. |
| HF-9 | Low | `std/net/fetch.ts` (`FetchSyncClient.fill`, `writeRaw`) | `totalTimeoutMs` was checked only by a wait. A body whose next bytes were always on the socket before the client asked for them never waited, so a fetch read on past its deadline. | **Fixed** before the module shipped: `overdue` fails the fetch with `HTTP_E_TOTAL_TIMEOUT` before every read and every write once the deadline has passed. Before, `a body whose rest is already waiting is still cut off once totalTimeoutMs has passed` failed; after, it passes. |
| HF-3 | Low | `std/net/fetch.ts` (`FetchSyncClient.fetch`, `send`, `dial`) | Each fetch makes its field arrays, its response, the response's copies of the parser's fields, the lookup's address arrays and its error text afresh, so they stay in the arena until the program resets it, as HC-1 records for the parser beneath. Bounded for each fetch by `maxRedirects + 1` heads of `HTTP_CLIENT_MAX_HEADERS` fields within the parser's caps. | **Open, accepted for now.** A long-running program fetches inside an arena it resets; a per-connection arena closes it with HC-1. |
| HF-10 | Low | `std/net/fetch.ts` (`httpClientFillAsync`, `httpClientWriteAsync`, `httpClientDialAsync`, `httpClientReadRawAsync`) | The async `fetch` has no deadline on a single wait: `readable` and `writable` take none, so `readTimeoutMs` bounds nothing and `totalTimeoutMs` is checked only when a wait ends. A server that accepts and then never sends a byte, or never sends its ServerHello in the TLS handshake, holds the task, and its socket, until the connection drops. Other tasks keep running. | **Fixed** by the cancellation stage of WP49. Every wait of the async `fetch` goes through `httpClientWaitAsync`, which awaits `readableWithin` or `writableWithin` from `nish:async` for the time left: `readTimeoutMs` for a read (or `connectTimeoutMs` for the connect), and never past what is left of `totalTimeoutMs`. A wait that times out answers `HTTP_E_READ_TIMEOUT`, `HTTP_E_CONNECT_TIMEOUT` or `HTTP_E_TOTAL_TIMEOUT` as `fetchSync`'s would, and its socket is closed. A fetch whose task is cancelled (`cancel`, or a deadline set with `cancelAfter`) answers the new `HTTP_E_CANCELLED` at its next wait, the name lookup's sleeps included. A wait the system refused (the process at its descriptor limit, ASYNC-4 in `async.md`) answers `WaitOutcome.Failed` and not a timeout (ASYNC-26 there), so the fetch answers `HTTP_E_IO` rather than wait again, as waiting again would fail at once and spin until the deadline; `link/async_wait_poller_fail` pins it under a seccomp filter that refuses the poller, or its wait. Before: `link/net_fetch_async_deadline`'s first fetch, against a listener never accepted from, parked its task until the test's timeout killed it; after: "read: read timeout, within 2 s: true", "total: total timeout, within 2 s: true" and "cancelled: cancelled, within 2 s: true", with "main: still running, true". |
| HF-11 | Low | `std/net/fetch.ts` (`httpClientDialAsync`, through `httpClientResolve`) | The async `fetch` looked a name up with the blocking resolver, so a slow nameserver stalled every task in the process for up to `connectTimeoutMs`. | **Fixed.** `httpClientLookupAsync` drives a `DnsResolver` through a `DnsClient` on a poll loop of its own, sleeping on the executor between non-blocking polls, so a slow nameserver parks only the fetching task. It reads the same `/etc/resolv.conf` and `/etc/hosts` as `resolveHost` (`dnsLoadSystem`), or `HttpOptions.dns`, so its servers, tries and timeouts are the blocking path's; its answers go through the same outbound filter, and `connectTimeoutMs` bounds it. Before: the blocking lookup held the only thread, so a DNS server that is a task of the same program could never answer; after: `link/net_fetch_async_dns_slow` holds the answer until another task has fetched, and `literal` prints before `named`. |
| HF-12 | Low | `std/net/fetch.ts` (`httpClientOpenAsync`) | The async `fetch` refused every https URL with `HTTP_E_TLS`, naming `fetchSync`, because the TLS handshake and record layer blocked; a program that needed https and concurrency had neither in one call. | **Fixed.** The handshake and the record layer are driven from the task (`httpClientSecureAsync`, `httpClientReceiveTlsAsync`, `httpClientFlushTlsAsync`), with the roots, the chain, name and validity checks and the error text `fetchSync` uses. Before: `link/net_fetch_async_policy`'s `an https URL is HTTP_E_TLS, naming fetchSync, without a connection`; after: `link/net_fetch_async_https`, whose every refusal is compared with `fetchSync`'s on the same URL. |
| HF-13 | Medium | the async runtime and `awaitAll` (`runtime/runtime-region.c`, `runtime/runtime-async.c`, `src/features/async/emit.ts`), reached through `fetch` | Two tasks run by one `awaitAll`, each holding a large allocation (from about 256 KB) across an `await`, corrupt each other's memory: a fetch beside a DNS lookup panicked with `DnsResolver.result: 0 is not a lookup in progress`, and once died with SIGSEGV. The same tasks under `spawn` are sound. | **Fixed outside this module** (the `awaitall-regions` stage of WP49, [async.md](async.md) ASYNC-14). Every `awaitAll` call ran in its caller's arena, so the first call to finish and release handed back memory a sibling still held. Each call that waits now has a region of its own, joined to the caller's memory when it finishes. Before: `tests/link/async_await_all_lanes` and `tests/cases/async_await_all_lanes_large` died with SIGSEGV (exit 139); after: both print their expected output. `link/net_fetch_async_dns_slow` still uses `spawn`, which was always sound. |
| HF-14 | Medium | `std/net/fetch.ts` (`HttpClientDecoder`, `httpClientDecodeSpan`), over `InflateReader` ([compress.md](compress.md) COMP-28) | A decompression bomb. DEFLATE expands up to about 1032 times, so a client that decoded a body under a cap on the bytes it received alone would turn a response well under `maxBodyBytes` into hundreds of times that much memory or work. | **Fixed** with the option that decodes. The decoder is given the body cap in force (`maxBodyBytes`, or the outbound policy's where that is lower) as its limit on decoded bytes, and refuses the first byte past it: the fetch answers `HTTP_E_BODY_TOO_LARGE`. The cap on the encoded bytes stays as it was: in `link/net_http_fetch` and `link/net_fetch_async_coding`, `gzip that decodes to nothing but is sent past maxBodyBytes is HTTP_E_BODY_TOO_LARGE` serves 2000 bytes of empty gzip members under a cap of 1000, and `a run of empty gzip members decodes to an empty body` serves the same body under a cap of 4000. In `link/net_http_fetch`, `256 MiB of gzipped zeros past a 1 MiB maxBodyBytes is HTTP_E_BODY_TOO_LARGE through read and readAll` and its line for the arena, the same pair `past an OutboundPolicy's 1 MiB`, and the pair for `4 MiB of deflated zeros`; in `link/net_fetch_async_coding`, the same three bodies, each `refused each time, and a refusal grows the arena by no more than was measured`. |
| HF-15 | Medium | `std/net/fetch.ts` (`HttpClientDecoder`), over `InflateReader` in `std/compress/inflate-reader.ts` | With `decodeContent`, a gzip member header must cost time linear in its length, however the server cuts it. A header that ran past the bytes received was read again from its first byte when more came, so a long name or comment sent in small pieces cost the square of its length, up to the decoder's 16 KB input, and again for each member. | **Fixed.** The decoder keeps the field and the position it reached (`GzipHeaderScan`, held by `InflateReader`), counted from the header's first byte, and forgets both when a body starts and after each header; the length a header may have is unchanged. `link/net_fetch_gzip_split_header` times two bodies of about the same size sent in one-byte chunks, one of long names and one of short, against each other: before the fix, `long names cost under five times what about the same bytes of short ones do` failed (21.6 times); after it, it passes. `GzipReader` keeps its place with the same scanner ([compress.md](compress.md) COMP-27). |
| HF-16 | Low | `std/net/fetch.ts` (`FetchSyncClient.setProxies`, `open`) | A client reused its open tunnel after `setProxies` gave the https proxy another user or password at the same address, so requests went on under the credentials it had been told to stop using, and a proxy that accounts or refuses by user applied the first one's. | **Fixed.** `setProxies` forgets the open connection's route when the https proxy's text changes, so `open` does not use it again. Before, `h2: another proxy user opens a tunnel of their own` (in `net_http_fetch_tls`) failed; after, it passes. |
| HF-17 | Low | `std/net/fetch.ts` (`FetchSyncClient.open`, `loadTrust`) | A client reused its open TLS connection after its options named other roots (`rootsPemPath`) or distrusted a key, so a server the new options refuse was sent requests until the connection closed. The roots loaded for the first setting were kept too, so a new connection was still judged by them. | **Fixed.** The client keeps the root path and the distrusted hashes its connection was judged by (copies, so a caller changing the array in place is seen), and `trusted` compares them with the options before the connection or the loaded roots are used again. Before, `h2: other roots are asked of the server again` and `h2: a key distrusted since is asked of the server again` failed; after, they pass, and `h2: an empty distrust list changes nothing` shows an unchanged setting keeps the connection. |
| HF-18 | Low | `std/net/fetch.ts` (`FetchPool`, `httpClientJoinAsync`) | What an async fetch costs when it is handed a `FetchPool`. A shared HTTP/2 connection holds five descriptors and each fetch waiting for it one more, so a process at its `ulimit -n` answers `HTTP_E_IO` before `maxParked` is reached. About 6 KB for each fetch (21 KB over plain http) is kept until the function that made the pool returns, so one pool held by a loop that never ends grows with the number of fetches. | **Open.** Both are stated on `FetchPool` and in the guide, with the way round: a pool for each batch of work, closed before its function returns, which `tests/link/net_fetch_async_h2_pool_flat` runs over 40 pools. See [Shared connections](#shared-connections). |
| HF-W1 | Low | `trusting("")` under Wine, in the windows section | Which roots "the system roots" check reads: `SSL_CERT_FILE` or Wine's `ROOT` store, and the check passes either way. | Open, untested: described under [WP79 S4](#wp79-s4-the-client-on-windows). |

## The async fetch

`fetch(url, init)` drives the same parser and request writer as
`FetchSyncClient`, and takes its URL check, route and proxy choice, request
head, redirect rule, resolver (with the outbound policy) and error text from
the helpers the two share, so every property above that is about what is sent,
refused, redacted or followed holds for both by construction. What differs:

- **It waits on the executor.** The connect, each write and each read park
  the task on `writable` or `readable` from `nish:async` rather than blocking
  in `poll`, so a slow server holds up its own task alone. Each wait has
  the deadline `fetchSync`'s `poll` would have (HF-10), and a cancelled
  task's fetch answers `HTTP_E_CANCELLED`.
- **The name lookup parks only its task** (HF-11). An address literal is
  parsed where the lookup starts and needs no resolver; any other name goes
  to a `DnsResolver` of one lookup, driven by a `DnsClient` on a poll loop of
  the lookup's own: the task polls that loop without waiting and sleeps on
  the executor between polls, in slices that grow from 1 ms to 16 ms and never
  pass the resolver's next retry. `localhost` and a hosts entry answer without
  a query. The servers, tries and timeouts are the system's
  (`dnsLoadSystem`, as `resolveHost` reads them) or `HttpOptions.dns`; the
  answers pass the outbound filter as the blocking path's do; and
  `connectTimeoutMs` ends the lookup with `HTTP_E_CONNECT_TIMEOUT`.
  `fetchSync` keeps the blocking `resolveHost`.
- **https is the same TLS as `fetchSync`'s** (HF-12). The roots are loaded
  before a name is looked up (so roots that cannot be read are
  `HTTP_E_CERTIFICATE` without a connection); the handshake runs on the
  task, each flight flushed with `writable` and each record read with
  `readable`; the chain, the name and the validity are checked by the same
  `httpClientTlsVerify` call, so a refusal has `fetchSync`'s code and
  sentence; a body ends at the server's `close_notify` and one cut off
  without it is `HTTP_E_TLS`. Through an http proxy it is a CONNECT tunnel
  first, and bytes after the proxy's `200` belong to TLS.
- **https is pooled over HTTP/2 only.** A fetch handed a `FetchPool` may run
  on an HTTP/2 connection another fetch opened
  ([Shared connections](#shared-connections)). Every other https fetch, one
  without a pool or of a server that picks HTTP/1.1, opens its own
  connection, sends `close_notify` once its body is read and closes it.
- **The body is read whole before `fetch` answers**, capped by
  `maxBodyBytes` (and by the outbound policy's cap under one), so a body
  without end costs at most that and fails with `HTTP_E_BODY_TOO_LARGE`. The
  asynchronous client's buffer is grown by `push`, to exactly the bytes read;
  its next length is summed in 64 bits and stops at one array's reach
  (`HTTP_CLIENT_ASYNC_BODY_MAX`, 2^31 - 1 bytes): a `maxBodyBytes` raised
  past it fails there with `HTTP_E_BODY_TOO_LARGE` rather than wrapping. A
  redirect's own body is read to `HTTP_CLIENT_DRAIN_BYTES` only, and, as
  `drain` does, a failure to read it closes the connection without failing
  the fetch. The synchronous client's `drain` reads into one sink the client
  keeps, made at the first redirect that has a body, so a chain of redirects
  costs that buffer once rather than once per hop.
- **A coded body is decoded between reads**, by the decoder `fetchSync` uses,
  into the same capped buffer ([Content codings](#content-codings)). What one
  read brought, 16 KiB at most (`HTTP_CLIENT_READ_BYTES`), is decoded with no
  `await` in it: at DEFLATE's 1032 to 1 that is about 17 MB at most, so a
  cancel or `totalTimeoutMs` can wait for that much decoding. No check
  measures it.
- **The pool keeps an HTTP/1.1 connection only when it is clean.** `release` hands one
  back only when the response was read to its end, the parser holds no byte
  past it and it was kept alive; `FetchPool.take` reads one byte without
  waiting and closes a connection that answers anything, its end included,
  as HF-7's `quiet` does; at most `maxIdlePerOrigin` per route and 64 in all.
  The route is the origin, or the proxy, so a connection made for one origin
  never carries another's request. Under an outbound policy no HTTP/1.1
  connection is kept or taken, so one opened before a check is never reused
  past it.
- **A retry has one of two causes.** Over HTTP/1.1 it is `fetchSync`'s: a
  request goes once more on a fresh connection only when a kept one was lost
  before any byte of the answer and the method is idempotent. Over HTTP/2 it
  goes once more, whatever its method, only when the server said it did not
  process it (RFC 9113 §8.7); a connection that is lost without that word
  fails its fetches, a GET's included.
- **Memory is the task's.** What a fetch allocates is released with its task's
  scope; 2,000 fetches, each awaited in an `async` function of its own,
  leave `Arena.used()` where it was (`link/net_fetch_async_flat`), so HF-3
  does not apply to it. A response awaited straight in a loop of one
  function lives in that function's scope until it returns, so a loop in
  `main` that keeps fetching keeps every response: put the fetch in a
  function the loop awaits. A fetch handed a pool keeps more, for longer
  ([Shared connections](#shared-connections)).

`tests/link/net_fetch_async_policy` pins these against a scripted loopback
server. It runs itself again under `/usr/bin/env` with `http_proxy` set to the
server and `no_proxy=127.0.0.1`, and checks, each by its own line in
`expected.out`: a host in `no_proxy` fetched directly in origin form; a host
sent through `http_proxy` in absolute form with the origin's `Host`; a POST's
fields and `Content-Length` body; a 404 as an answer; a redirect answered
unfollowed by default, followed within the origin, `HTTP_E_REDIRECT_REFUSED`
across origins, and `HTTP_E_TOO_MANY_REDIRECTS` past `maxRedirects`;
`HTTP_E_BODY_TOO_LARGE` past `maxBodyBytes`; `HTTP_E_URL`; an https URL whose
roots cannot be read refused as `HTTP_E_CERTIFICATE` without a connection; `HTTP_E_BLOCKED` under an outbound policy,
with an error text that holds neither the URL's password nor its query (HF-8);
a redirect followed even when its own body fails to read; a hop to another
origin under `crossOriginRedirects` that drops `Authorization` and keeps the
caller's other fields; and the pool's reuse, its absence and `close`.

These are pinned only on the `fetchSync` side, in
`link/net_http_fetch`, where the code is shared and the
async path reaches it by the same call: the httpoxy rule (`HTTP_PROXY` ignored
under CGI), `https_proxy`, a proxy's userinfo as `Proxy-Authorization`, the
303 and 307/308 method rules, the outbound policy's cap on a body that is not
decoded (in `link/net_outbound`; `link/net_fetch_async_coding` pins it for a
decoded one). The async pool's retry of a kept plain-http connection lost
before its answer is the same rule as `fetchSync`'s, pinned there; the async
side has no check of its own for it yet. `link/net_fetch_async` checks
that a slow fetch does not hold up a second, and `link/net_fetch_async_overlap`
that `awaitAll` has two requests at the server at once.

`tests/link/net_fetch_async_https` runs `net_http_fetch_tls`'s loopback TLS
servers and CONNECT proxy and checks: a trusted server answers, by name and
by IP literal; a connection ends with a `close_notify`; an HTTP/1.1 one is not
pooled, and fetches of a server known to have no HTTP/2 do not wait for one
another; an
expired certificate, one for another name, a chain to an untrusted root and
a good server under other roots are each `HTTP_E_CERTIFICATE` with
`fetchSync`'s code and sentence; a server that does not speak TLS is
`HTTP_E_TLS` as from `fetchSync`; a body cut off without a `close_notify` is
`HTTP_E_TLS`, one with no length ends at it, and an alert is named; a CONNECT
tunnel through `https_proxy`; and a handshake the server never answers parks
only its task, shown by order. `tests/link/net_fetch_async_https_flat` checks
that 200 https fetches without a pool, past a warm-up, leave `Arena.used()` where it was.
`tests/link/net_fetch_async_dns_slow` checks, by order, that a lookup held by
its DNS server does not stop another task's fetch; that `HttpOptions.dns`
names the server; that the answer is `HTTP_E_BLOCKED` under the default
outbound policy; and that a server that never answers ends the lookup at
`connectTimeoutMs`.
`tests/link/net_fetch_async_deadline` checks HF-10: against a listener that
takes the request and never answers, `readTimeoutMs` ends a fetch, so does
`totalTimeoutMs` with no read limit, and a fetch whose task is cancelled by
`cancelAfter` answers `HTTP_E_CANCELLED`, each within 2 s.
`tests/link/async_wait_poller_fail`, which `tests/run.js` runs under seccomp
filters that refuse the poller and its wait, checks that a refused wait ends a
fetch with `HTTP_E_IO` and not with its read timeout.
The connect bound (`connectTimeoutMs`, `HTTP_E_CONNECT_TIMEOUT`) is not
tested: a connect to a loopback listener completes, or is refused, at once, so
no local peer leaves the connect pending; it goes through the same
`httpClientWaitAsync` as the read bound, which is.

## HTTP/2

Unless `HttpOptions.http2` is cleared, an https fetch offers `h2` and then
`http/1.1` by ALPN; that list is the only thing the option changes in the TLS
handshake. When the server picks `h2` the request goes out as one stream of an
`Http2ClientConnection`, which `HttpClientH2` drives; http URLs, and servers
that pick nothing, stay on HTTP/1.1. The roots, the chain and name checks, the
proxy, the redirects, the outbound policy, the deadlines and the content
codings are the same code over either version.

What a server can do over HTTP/2 that it cannot over HTTP/1.1, and what bounds
it. The checks named `h2:` are in `link/net_http_fetch_tls` (`fetchSync` and
`FetchSyncClient`) and `link/net_fetch_async_https` (the async `fetch`); both
have a server of this repository's own on the other end.

| A server may | What holds | Check |
| --- | --- | --- |
| send DATA without end | `maxBodyBytes`, or the outbound policy's where that is lower, ends the fetch: `HTTP_E_BODY_TOO_LARGE`, and the connection is closed. A `content-length` past it is refused from the head. Unread DATA is at most the 1 MiB window | `h2: maxBodyBytes ends a body with no length`, `h2: another policy opens its own, and its maxBodyBytes holds` (sync), `h2: whose maxBodyBytes holds` (async) |
| send a small body that decodes to a large one | the decoded bytes are counted as in HF-14 | `h2: maxBodyBytes counts the decoded bytes` |
| end a body early, by RST_STREAM or by closing | an error, never a short body | `h2: a stream reset in a body is an error, not a short body`, `h2: a connection dropped in a body is an error, not a short body` |
| never answer, or keep the stream open with PING frames, interim heads or a dripped body | Silence: `readTimeoutMs`. Anything that keeps bytes coming: only `totalTimeoutMs`, which is 0 (none) by default, because every read starts `readTimeoutMs` again, a PING's included. On a connection several async fetches are using, only the fetch's own stream starts it again. Interim heads also stop at `HTTP1_MAX_INFORMATIONAL` | `h2: a server that never answers is a read timeout`, `h2: PINGs hold a fetch past readTimeoutMs, until totalTimeoutMs`, `h2: totalTimeoutMs ends a body the server stopped sending`, `h2: 32 interim responses are skipped`, `h2: and one more is an error`; `a stalled fetch times out while others on its connection are answered` |
| send a large or long head | `maxHeaderBytes` for the section, counted as HTTP/1.1 writes it, for a head and for trailers each, and `HTTP_CLIENT_MAX_HEADERS` fields for the two together, both as over HTTP/1.1; the error names the limit. The connection's own limits, on the compressed block and on the decoded list, are 8,256 bytes above it, the 32 bytes HTTP/2 counts for each field. Memory follows what the server sends, not the limit. One bound is HTTP/2's alone: a section in more than 64 frames and one more for every 1,024 bytes of it is refused at any `maxHeaderBytes`, and the error says so ([http2-client.md](http2-client.md#bounds)) | `h2: a head of 256 fields is taken`, `h2: and one of 257 is an error`, `h2: a long field value is read whole`, `h2: a head near maxHeaderBytes is taken however many fields it is in`, `h2: and one past it is an error that names it`, `h2: a head past maxHeaderBytes is an error`, `h2: so is one the connection does not decode`, `h2: and one it does not gather`, `h2: and a trailer section past it`, `h2: and 257 are not` (head and trailers together), `h2: a head of 1.2 MB is read under a maxHeaderBytes of 4 MB`, `h2: a small fetch takes little memory however large maxHeaderBytes is`, `h2: one in frames of 500 is refused, and the error names the limit`. `h2-limits.ts` asks both versions for the same responses, at the default limit and at 4 MB |
| send trailers | they end the body and reach the program nowhere, so none can stand in for a field of the head | `h2: trailers end the body and are not fields` |
| answer before the request body is sent | the answer is given, and the rest of the body is not sent: the stream is reset with CANCEL | `h2: a response that comes before the body is sent is the answer`, `h2: and the next fetch is answered` |
| say it did not process a request (REFUSED_STREAM, or a GOAWAY below its stream) | the request is sent once more, whatever its method, and no more than once. Without that word from the server the HTTP/1.1 rule stands: only an idempotent request on a reused connection that closed with no byte of an answer | `h2: a POST the server says it did not process is sent once more`, `h2: and no more than once: the server saw two requests`; for a shared connection, [below](#shared-connections) |

**What is sent.** The head passes `http1RequestHead` before the stream opens,
so what HTTP/1.1 refuses is refused here with the same code. `:authority` is
the caller's `Host`, or the URL's, and no `host` field is sent (`h2: the URL's
host is :authority, and no host field is sent`, `h2: a Host the caller set is
:authority instead`). A head of any length goes out, as over HTTP/1.1: the
connection's output buffer grows to hold it (`h2: a head longer than the output
is sent whole`). A `content-length` or
`transfer-encoding` of the caller's own is refused there, as over HTTP/1.1.

`connection`, `keep-alive`, `proxy-connection`, `upgrade` and a `te` other than
`trailers` are left out, since HTTP/2 forbids them (`h2: the fields of an
HTTP/1.1 connection are not sent`, `h2: te: trailers is sent`), and
`proxy-authorization` goes to a proxy, never to the origin. Credentials are sent as never-indexed
fields, and no field enters a compression table ([http2-client.md](http2-client.md)).

**Which connection is used again.** A `FetchSyncClient` keeps one connection and
one stream at a time. It uses the connection again only for the same origin,
proxy and proxy user, outbound policy (the same object), roots and distrusted
keys, the same `maxHeaderBytes` and body limit, and only while `http2` still
allows it.

The checks: `h2: other roots are asked of the
server again`, `h2: a key distrusted since is asked of the server again`, `h2:
another proxy user opens a tunnel of their own`, `h2: and no proxy is a
connection of its own`, `h2: is not used under one that refuses its address`,
`h2: another policy opens its own, and its maxBodyBytes holds`, `h2: a raised
maxHeaderBytes holds for the next fetch`, `h2: and so does a lowered one` and
`h2: and not used once http2 is cleared`.

Before each reuse the client reads what the server sent while idle, so a GOAWAY is seen before a request is written (`h2: a
GOAWAY comes while a connection is idle`, `h2: and no request is written to that
connection`); a server that keeps it reading longer than
`HTTP_CLIENT_IDLE_READS` reads loses the connection instead. The async `fetch`
keeps one only in a `FetchPool`, by the rules below.

### Shared connections

Async https fetches handed one `FetchPool` run as streams of one HTTP/2
connection. The checks named here are in `tests/link/net_fetch_async_h2_pool`
unless another case is given.

**Which fetches share.** `HttpClientOrigin.matches` asks for the same origin and
route, proxy (its credentials included), roots file, distrusted keys,
`OutboundPolicy` object, response header cap, client certificate and
whether TLS 1.2 is allowed. Anything else opens a connection of its own:
`origin: another port opens its own connection`, and
`trust roots:`, `distrusted keys:`, `no policy and a policy:`, `two policies:`,
`response header limit:` and `proxy: another setting opens its own connection`;
for the certificate, "Client certificates" under
[Properties verified](#properties-verified) has the checks.

The `dns` settings are not compared, so a fetch that names another resolver uses
the connection already open. A policy is not asked about the address again for a
fetch that joins: it accepted that address when the connection was opened.

The pool is read and the options are copied once, when the fetch starts, so the
settings a connection is shared under are the ones it was verified with, on
every redirect hop (`roots changed while a pooled fetch is redirected do not
open its connection to a fetch that trusts only them`, in
`tests/link/net_fetch_async_https`). A fetch that starts without a pool shares
no connection, even when one is attached before it ends (`a pool attached with
other roots while a fetch is redirected is not given its connection`).

**What bounds it.** Open streams stay at the lower of the server's
`SETTINGS_MAX_CONCURRENT_STREAMS` and the client's 100, and at one until the
server's SETTINGS arrive (`the server never saw more than its 4 streams`). At most
`maxParked` fetches (1024) wait for a stream or for the connection to open; the
next is answered `HTTP_E_POOL_FULL` before anything is sent (`with 4 streams
open and 2 fetches waiting, 3 more are answered HTTP_E_POOL_FULL at once`, `the
3 refused were never sent`).

The line forms before the server's choice of
protocol is known, so it bounds the first fetches to a server that then picks
HTTP/1.1 too. A request the server left unprocessed waits again without being
counted, so those waiting can pass `maxParked` by as many as were running
(`with the line full, a GOAWAY that processed nothing has all 8 answered, none
HTTP_E_POOL_FULL`).

A fetch in line is held to its own deadlines (`with no
stream allowed, readTimeoutMs ends the wait of a fetch in line though PINGs
arrive`), and one whose turn comes too late is not sent (`a request whose turn
comes after its totalTimeoutMs is not sent`; the wait's own timer nearly always
ends it first, so no check fails without the last look at the clock before it is
sent). A pool has places for 64 shared
connections; with all in use, another key's fetch gets a connection of its own,
which no check reaches.

**What is sent twice.** A stream above a GOAWAY's last id, or reset with
`REFUSED_STREAM` before its answer began, goes once more on a fresh connection,
a POST included (`only the 10 the GOAWAY left unprocessed
were sent again, POSTs, once each`, `one refused twice is an error`). A fetch
whose stream the connection refused to open, so that nothing of it was sent,
takes the same second try. A request the server may have processed is not sent
again over HTTP/2 (`POST /drop-6/: none is sent twice`, `a connection that dies
after its GOAWAY fails the 2 requests it had processed`). A server that answers this falsely can have a
request processed twice, at most.

**What one fetch can do to another.** Every fetch on the connection reads for
all of them, so one that ends early hands the socket on (`the others go on, on
the same connection`). `tests/link/net_fetch_async_wake` is a model of that
hand-off, not a run of `fetch.ts`: it cancels and times out the reading task,
and its control without the hand-off leaves 299 of 300 tasks waiting. A fetch that
leaves hands on what it had read (`an answer read by the fetch that leaves wakes
the one it is for`).

A fetch parked on the socket cannot be woken by another, so it looks again
within 50 ms if bytes waited for room to be written when it parked, and within a
second if none did, even when some have come to wait since: when the fetch that waited for room is stopped, the rest still goes
out (`the POST beside it is sent whole once the server reads again`).

A stalled fetch ends alone at its
`readTimeoutMs`, which bytes for other streams do not start again (`a stalled
fetch times out while others on its connection are answered`, `the others go on,
on the same connection`).

**When a connection is given up.** A fetch that times out on a connection takes
it out of the pool when the server has been silent for that fetch's
`readTimeoutMs` with a request to answer (`a connection that went silent takes no
further fetch`, `short deadlines give up a connection silent for readTimeoutMs`).

With `readTimeoutMs` at 0 it is half of the shorter of `totalTimeoutMs` and the
policy's own `totalTimeoutMs`, or 30 seconds when neither sets one (`with only totalTimeoutMs, a connection that went silent takes no
further fetch`), and a cancelled fetch asks the same (`nor when the fetch it left
unanswered was cancelled`).

The silence counts from the first request sent after the server's last bytes.
A `totalTimeoutMs` that ends sooner does not (`a fetch whose own deadline is short
leaves the connection to the others`), and neither does a fetch that times out
while it waits for a stream. A server that breaks the connection fails every
fetch on it.

**What it costs, recorded open (HF-18).** A shared connection holds five descriptors
(its socket and two socket pairs that wake tasks) and each waiting fetch one more, so a program that parks many needs a matching
`ulimit -n`: past it a fetch fails with `HTTP_E_IO` before `maxParked` is
reached.

A fetch handed a pool keeps about 6 KB (21 KB over plain http)
until the function that made the pool returns: a loop that never ends should
make a pool for each batch, and `close()` it, since a dropped pool leaves its
idle connections and their descriptors open. `tests/link/net_fetch_async_h2_pool_flat` shows that
form flat over 40 pools of 100 fetches; one pool held for the whole program
grows, which no check measures.

`FetchPool.close()` lets go of a connection still being opened as well (`close()
lets go of a connection that is still being opened`), so it and its descriptors
go with the fetches that wait on it (`and neither leaves a descriptor open`).

**Proxies and policies.** HTTP/2 to an origin behind a proxy runs inside the
CONNECT tunnel, itself HTTP/1.1; the proxy sees only the origin's authority (`h2:
through a CONNECT proxy`, `h2: which was asked for the origin's authority`). An
outbound policy is asked before the connection, in the same place as for
HTTP/1.1 ([outbound.md](outbound.md)).

Against another implementation, the `fetch-node-h2:` checks of
`tests/suite/net.js` run both clients against Node's
`http2.createSecureServer`: a GET, a POST, a streamed body, trailers and a
followed redirect, over connections Node reports as `h2` and without an error.

No check drips a body over HTTP/2: the `overdue` that would end it is the one
the PING check above reaches, and HF-9 pins a drip over HTTP/1.1.

## Fuzzing

Not fuzzed, and over HTTP/2 the path from the server's bytes to the response is
not fuzzed as a whole either: the checks above and those of
[http2-client.md](http2-client.md) are what it rests on. The one thing on the
wire the module parses itself is the two-byte
header and four-byte trailer of a zlib body under `decodeContent`, pinned by
the checks under [Content codings](#content-codings). The rest of an
HTTP/1.1 response goes
through `Http1ResponseParser`, which `tests/fuzz/targets/http1-client.ts`
fuzzes, and the URL and `Location` through `urlParse` and `urlResolve`, which
`url.md` covers. What else it parses is trusted configuration: the proxy
variables and `NO_PROXY`, pinned by the checks below.

## Content codings

`HttpOptions.decodeContent`, off by default, makes both clients ask for and
decode gzip and deflate. The checks named here are lines of
`link/net_http_fetch`'s `expected.out`, from `tests/link/net_http_fetch/coding.ts`;
`link/net_fetch_async_coding` runs most of the same answers (`coded.ts`)
through the async `fetch`. Checked only on the `fetchSync` side, whose decoder
the async one shares: a gzip body given as sent when `decodeContent` is off, the
coding's name in another case, a raw deflate body whose first byte could open a
zlib header, a gzip header with optional fields split into one-byte chunks, a
gzip body that is not gzip at all, a gzip member after one longer than the
window, a member that copies from the one before it, a second member cut short
and the cap across members, a gzip trailer and a zlib stream cut short, a
deflate body of one byte, a negative `maxBodyBytes` on a body with no
`Content-Length`, a cap lowered between fetches, the answer to a HEAD labelled
gzip, the response's fields left as sent, the code's name, a decode after a
refusal, and a coded body past `readAll`'s limit. The arena checks of both
measure how much of the arena each refused bomb leaves in use, and fail when it
is more than the figure measured when they were written: from 76,560 to
1,261,944 bytes, by the body and by how it is read. That memory stays until the
arena is reset (HF-3). `fetchSync` also reads the host's hosts file and DNS
settings into the arena for each connection. What that adds depends on those
files, so `link/net_http_fetch` measures it separately and leaves it out of its
figures. With 4 KiB receive buffers a refusal by either client leaves 6 to 14
KiB less, so there that much more could go unseen. The checks do not show how
high the arena went on the way.

- **Off changes nothing.** `without decodeContent no Accept-Encoding is sent`,
  `without decodeContent a gzip body is given as it was sent` and `without
  decodeContent no coding is refused`.
- **What is asked for.** `decodeContent sends Accept-Encoding: gzip, deflate`,
  and `the caller's own Accept-Encoding is sent alone`.
- **What is decoded.** gzip under either name, in any case, and deflate with
  and without its zlib header (`gzip is decoded`, `x-gzip is decoded`, `the
  coding's name has no case`, `deflate in the zlib format is decoded`,
  `deflate with no zlib header is decoded`), wherever the bytes are split
  (`gzip split into one-byte chunks is decoded`, and the same for deflate).
  Every member of a gzip body is decoded, and the optional fields of a member's
  header are read past (`every member of a gzip body is decoded`, `two gzip
  members split into one-byte chunks are decoded`, `a gzip header with every
  optional field is read`, `and so is one split into one-byte chunks`, `and one
  with a file name alone, split the same way`, `a gzip member after one longer
  than the decoder's window is decoded`). The bytes of a name or comment
  are not searched again when more of it arrives (HF-15), and `link/net_fetch_gzip_split_header` pins
  that every set of optional fields is answered alike whole and in one-byte
  chunks (`two members sent whole` and `and a byte at a time`, for each).
  `identity is given as it was sent`, and so is `a body with no
  Content-Encoding`. The response's fields are not rewritten (`the response's
  fields are left as they were sent`), so `Content-Length` counts the encoded
  bytes.
- **Any other coding is refused** with `HTTP_E_CONTENT_CODING`: `a coding
  that was not offered is HTTP_E_CONTENT_CODING`, `two codings in one field are
  HTTP_E_CONTENT_CODING` and `two codings in two fields are
  HTTP_E_CONTENT_CODING`. A body that is not there is not refused: `a
  zero-length body labelled br is empty`, `a 204 labelled gzip is empty`, `a
  304 labelled gzip is empty`, and `the answer to a HEAD is empty whatever its
  Content-Encoding`.
- **A corrupt stream is `HTTP_E_PROTOCOL`.** The checksum and length of gzip
  and the Adler-32 of zlib are checked (`a gzip body with a wrong CRC-32 is
  HTTP_E_PROTOCOL`, `a gzip body with a wrong length is HTTP_E_PROTOCOL`, `a
  zlib body with a wrong Adler-32 is HTTP_E_PROTOCOL`), a stream or trailer cut
  short is refused in each format (`a gzip stream cut short is
  HTTP_E_PROTOCOL` and the four lines after it, `a second gzip member cut short
  is HTTP_E_PROTOCOL`), and so are `bytes after a zlib stream
  are HTTP_E_PROTOCOL` and `bytes after a raw deflate stream are
  HTTP_E_PROTOCOL`. After a gzip member only another member may come (`bytes
  after a gzip member that open no other are HTTP_E_PROTOCOL`), and it may not
  copy from the one before (`a gzip member that copies from the one before it is
  HTTP_E_PROTOCOL`, `and so is one that copies from a member longer than the
  decoder's window`). A gzip header is refused for a wrong checksum, a reserved
  flag, a method other than DEFLATE, a wrong first byte, and an end inside its
  extra field or file name (`a gzip header with a wrong checksum is
  HTTP_E_PROTOCOL` and the five lines after it), and for being longer than the
  decoder's 16 KiB of input, to the byte (`a gzip header as long as the
  decoder's input is read`, `a gzip header longer than the decoder's input is
  HTTP_E_PROTOCOL`), so a name with no end is not read for ever. Only the async
  run of the second fails without that test: `fetchSync` then takes the full
  buffer for the end of the body, and answers the same code. Bytes `read`
  answered before the fault was reached have already gone to the program, as
  with any body that fails part way; a raw deflate body has no checksum, so a
  changed byte in one can decode to other content unseen.
- **The decoded size is capped** (HF-14), to the byte: `a gzip body of exactly
  maxBodyBytes is decoded` and `a gzip body one byte past maxBodyBytes is
  HTTP_E_BODY_TOO_LARGE`, with the same pair for zlib. The cap is on the body
  and not on each member of it: `two gzip members of exactly maxBodyBytes
  together are decoded` and `two gzip members one byte past maxBodyBytes
  together are HTTP_E_BODY_TOO_LARGE`. A body `readAll` gave
  up on hands out nothing more (`a coded body past readAll's limit stays
  refused`). With a cap below zero the parser's own body limit refuses a body
  at its `Content-Length`, or at the first encoded byte of one that has none,
  before the decoder is fed (`a negative maxBodyBytes refuses a gzip body`, `and
  a deflate one`, `a negative maxBodyBytes refuses a chunked gzip body read in
  pieces`, `and a chunked deflate one`). The decoder's own limit would answer
  those with the same code; the parser's alone answers the async `and one with no
  Content-Encoding`. That limit holds for the bytes as
  sent, whatever they decode to: `gzip that decodes to nothing but is sent past
  maxBodyBytes is HTTP_E_BODY_TOO_LARGE`.
- **A redirect's own body is drained as it was sent**, so a coding on a hop
  neither costs a decode nor fails the fetch: `a redirect in a coding that was
  not offered is followed` in both clients, then `and its body is discarded
  undecoded, so its connection carries the next request` in `fetchSync` and
  `and its body is discarded undecoded, so its connection goes back to the
  pool` in the async `fetch`.

## Properties verified

Each property below is pinned by a check that fails if it stops holding. The
checks are in `tests/link/net_http_fetch/checks.ts`, run as
`link/net_http_fetch: exits with 0 and stdout matches expected.out` (the
template `link/${name}: exits with ${wantCode} and stdout matches
expected.out` in `tests/run.js`), and again under `--number-mode f64` as
`link/net_http_fetch_f64`; each check's own line is in `expected.out`.
The test is its own server: it listens on two loopback ports and runs itself
again as the client, so every byte both ways is the test's.

**What is sent is checked first.** A header value holding CR LF, and a method
that is not a token, are `HTTP_E_REQUEST` with nothing written (`a header
value with CR LF is refused before a byte is sent`, `and so is a method that
is not a token`); a URL that is not absolute http or https is `HTTP_E_URL`
(`an ftp URL is HTTP_E_URL`, `and so is a relative one`).

The request line is origin-form, and `Host` comes from the URL unless the
caller gives one (`the request line is origin-form, and Host comes first from
the URL`, `a caller's Host is sent in place of the URL's`); its
`Proxy-Authorization` goes only to an http proxy (HF-5). A body goes with its
`Content-Length` (`a POST body goes with its Content-Length`, `an empty body
sends Content-Length: 0, and no body sends none`).

**Framing is the parser's.** Two `Content-Length` fields that disagree are
`HTTP_E_PROTOCOL`, the parser's code named in `errorText` (`two
Content-Length fields that disagree are HTTP_E_PROTOCOL`, `and errorText
names the parser's code`); a body cut short by the close is an error, never a
whole body (`a body cut short by the close is an error, never a whole body`);
an interim response is read past (`a 103 before the response is read past`).
A response head past `maxHeaderBytes` is `HTTP_E_PROTOCOL`, and the same head
is read under a limit above it (`a response head past maxHeaderBytes is
HTTP_E_PROTOCOL`, `and read under a limit above it`).

**Every wait ends.** A server that never answers is `HTTP_E_READ_TIMEOUT`
after `readTimeoutMs` (`a server that never answers is HTTP_E_READ_TIMEOUT`,
`after readTimeoutMs`); a body dripped a byte at a time, each byte inside the
read timeout, is cut off by `totalTimeoutMs`, counted from the start of the
fetch (`a body dripped a byte at a time is cut off by totalTimeoutMs`, `after
totalTimeoutMs, counted from the start of the fetch`, `and the error says the
fetch ran past totalTimeoutMs`), and so is one whose rest is on the socket
before it is asked for (HF-9); a listener that never
accepts is `HTTP_E_CONNECT_TIMEOUT` (`a listener whose backlog is full is
HTTP_E_CONNECT_TIMEOUT`).

A refused port and an unknown name have their own
codes (`a port nothing listens on is HTTP_E_REFUSED`, `a name that does not
exist is HTTP_E_DNS`). The connect budget is the lookup's and every address's
together, tried in turn: an address that drops the SYN uses up the whole
budget, so the addresses after it are never tried. A name whose first address
is black-holed fails with `HTTP_E_CONNECT_TIMEOUT` though a later one would
answer; `connectTimeoutMs` bounds that wait, and nothing races the addresses.

**Every body is capped.** A declared length past `maxBodyBytes` fails before a
byte of the body is read, and a chunked body as it passes the cap (`a
Content-Length past maxBodyBytes is HTTP_E_BODY_TOO_LARGE before the body is
read`, `and a chunked body is cut off as it passes maxBodyBytes`); `readAll`
refuses a body past its own limit and reads one exactly at it whole (`and so
is one past readAll's limit`, `while one exactly at the limit is read whole`).

A body that failed, cut short or refused, answers the same error on every later
read (`and the body answers that error again when read after it`, twice), and
a read never writes past the count it asked for (`a read asking for two bytes
of a longer body answers two`, `a body read two bytes at a time is read
whole`), and a read of none answers 0 without waiting (`an empty read answers
0 at once, waiting for nothing`). A stream is handed out as it arrives (`an event stream's first event is read
while the server holds the stream open`).

**Keep-alive cannot mix responses.** A second fetch reuses the connection
only once the first body is read (`the second fetch reused the first one's
connection`); a fetch while a body is unread closes the connection, and the
old reader answers an error rather than the next response's bytes (`a body
left unread answers an error once the next fetch starts`, `and the next fetch
went on a new connection`); a body read to its end answers 0 again (HF-1).

A stale reader leaves the later fetch's error alone, and a body its client
closed early answers an error (HF-6). A kept connection the server closed while
idle is seen closed before a request is written on it, so the request goes on a
new one, a POST included (`the close is seen before a GET is sent, and it goes
on a fresh connection`, `and so does a POST, which no retry could send`).

One the server closes under a request, before a byte of the answer, is retried
once on a new connection for an idempotent method and never for a POST, unless
the server said over HTTP/2 that it did not process it ([HTTP/2](#http2)): `a GET
a kept connection closes under, before any byte of answer, is sent again on a
new one`, the same for a PUT and a DELETE, `a POST is not sent twice: it fails
with HTTP_E_IO`.

A request whose answer was cut off part way, or that a kept
connection never answers, is not sent again (`a GET whose answer was cut off
part way is not sent again`, `nor one a kept connection never answers: it is
HTTP_E_READ_TIMEOUT`).

Bytes past a response close its connection (HF-7). A response that says `Connection:
close` ends its connection even when the server leaves the socket open (`a
response that says Connection: close is read`, `and its connection is not used
again, though the server left it open`), so a POST after it is sent once, on a
new connection (`a POST after it goes on a new connection, with no retry
needed`).

**Redirects.** Not followed by default (`a redirect is not followed by
default`); followed, bounded by `maxRedirects` (`a redirect loop is
HTTP_E_TOO_MANY_REDIRECTS after maxRedirects`, `exactly maxRedirects
redirects are followed`, `and one more is HTTP_E_TOO_MANY_REDIRECTS`); refused to another origin, to
a scheme other than http or https, and from http to https unless
`crossOriginRedirects` is set (`a redirect to another origin is refused by
default`, `and so is one to an ftp URL`, `and one from http to https, which is
another origin`).

Allowed to another origin, the hop drops `Authorization`,
`Proxy-Authorization` and `Cookie` and sends the new origin's `Host`
(`without Authorization, Proxy-Authorization or Cookie`, `with the new origin's Host and the caller's other fields`), and offers no
client certificate there or on any later hop (**Client certificates**, below). A hop
from https to http is refused whatever the options say (`a redirect from
https to http is refused even with crossOriginRedirects`, below).

The method and body change as RFC 9110 §15.4 says (`a POST redirected by 303
becomes a GET without its body`, `and so does one redirected by 302`, `307
keeps the method and the body`, `and so does 308, its relative Location
resolved`), a 302 turns only a POST into a GET (`a 302 turns only a POST into a
GET: a PUT keeps its method and body`), and a HEAD stays a HEAD through a 303
(`a HEAD redirected by 303 stays a HEAD`). A refused `Location` is named by its
scheme, host, port and path alone, never echoed when it does not parse (HF-8).

**Proxies.** `HTTP_PROXY` is ignored under CGI (`proxy variables: HTTP_PROXY is
ignored under CGI (httpoxy)`); https never falls back to the http proxy
(`httpProxyFor: https never falls back to the http proxy`); `NO_PROXY` matches
a name and the names under it, never a name that only ends the same way, an
address only exactly (`NO_PROXY: but not a name that only ends the same way`,
`NO_PROXY: an IPv4 address matches only itself, never as a suffix`); a proxy
that is not `http://` is `HTTP_E_PROXY`; an https fetch goes through `CONNECT`
with the proxy's credentials, and a refused `CONNECT` is `HTTP_E_PROXY_REFUSED`
(`a proxy that is not http:// is HTTP_E_PROXY`, `an https fetch through a proxy
is tunnelled with CONNECT, the proxy authorised`, `a CONNECT the proxy answers
with 407 is HTTP_E_PROXY_REFUSED`).

Through an http proxy, a caller's `Proxy-Authorization` is sent in place of the
one made from the proxy URL's userinfo (`a caller's Proxy-Authorization goes to
the proxy in place of the userinfo's`); a proxy setting an error names is its
scheme, host, port and path alone, and one that does not parse or has no host
is not echoed (HF-8).

A proxy URL's `user:password` too long to encode in base64, past 1,610,612,733
bytes, is `HTTP_E_PROXY` too, where `base64Encode` used to panic
(examples-strict S7b: `httpClientProxyAuth` sizes its output and calls
`base64EncodeIfFits`). **Untested:** reaching it needs a proxy URL of more than
1.6 GB in the environment, which no check builds; the encoding of a short
pair is pinned by `net_http_fetch_tls`'s "and the CONNECT carries the
proxy URL's user and password".

The async client's reads and writes test their window against the buffer
before each `netRead` and `netWrite`, as `readRaw` and `writeRaw` do, and
after every `await` again, since a wait takes what the prover knew of a
length (examples-strict S7b). A window outside its buffer is `HTTP_E_IO`
("a read asked for more than the read buffer holds", "the bytes to write lie
outside their buffer") where the slice used to panic. No caller reaches
either answer at run time: every caller asks for at most
`HTTP_CLIENT_READ_BYTES`, the buffer's size, and writes a window its entry
test already checked. Each read guard, and the write's test inside its loop,
is what proves the slice after it, so `tests/run.js`'s "std-panics: fetch's
read and write window guards and FetchPool's probe guard prove every slice in
FetchPool.take, httpClientReadRawAsync, httpClientWriteRawAsync" fails when
one is removed (WP83 S7: each removal leaves an unproven slice at
`httpClientReadRawAsync` or `httpClientWriteRawAsync`). **Untested:** the
write's entry test proves no site, since the test inside the loop refuses the
same windows; it alone refuses a negative `off` or `len`, which without it
writes nothing and answers true, and no check passes one. Neither is the
`at < 0` test after a write, which no window inside the buffer reaches.

`FetchPool`'s idle-connection probe reads one byte only into a probe buffer
that holds one (examples-strict S7b), where the read used to be unchecked.
The pool allocates that buffer with one byte when it is built, so no caller
reaches the empty-buffer arm; the arm's `probe.length > 0` is what proves
`FetchPool.take`'s slice of the probe, and the same `tests/run.js` check
fails when it is removed (WP83 S7).

**https.** The checks are in `tests/link/net_http_fetch_tls/main.ts`, run as
`link/net_http_fetch_tls: exits with 0 and stdout matches expected.out`. Its
servers are loopback TLS 1.3 servers over certificates made for the test and
frozen in `certs.ts`; the client trusts only the test's root through
`rootsPemPath`. A server the roots trust answers, and its connection is kept
(`an https fetch from a server the roots trust answers`, `and the next fetch
reuses the TLS connection`); an IP literal is matched against the
certificate's IP name (`an IP literal is matched against the certificate's IP
name, on its own connection`).

A client reads its roots once: a root file changed under it does not change
what its next connection trusts (`a client reads its roots once, not again for
each connection`). `fetchSync` ends its connection with a `close_notify` once
its body is read (HF-4; `and once its body is read, it ends the connection with
a close_notify`).

Every certificate the roots do not vouch for,
for this host, now, is `HTTP_E_CERTIFICATE` (`an expired certificate is
HTTP_E_CERTIFICATE`, `a certificate for another name is HTTP_E_CERTIFICATE`,
`a chain to a root the client does not trust is HTTP_E_CERTIFICATE`, `and so
is a good server under roots that are not its own`, `the system roots do not
trust the test's root`).

With no root to trust the fetch is refused before a
connection opens (`with no root certificate to trust, https is
HTTP_E_CERTIFICATE`, `and no connection was opened for it`). A server that
does not speak TLS is `HTTP_E_TLS` (`a server that does not speak TLS is
HTTP_E_TLS`), and a body the path cuts off without a `close_notify` is an
error, never a short body (`a body cut off without a close_notify is
HTTP_E_TLS, not a short body`), while a body with no length ends cleanly at
the server's `close_notify` (`a body with no length ends at the server's
close_notify`, `and read again, it answers 0 with no error`).

A pooled TLS connection the server dropped, ended with a fatal alert, or ended
with a `close_notify` while idle, is retried on a new one (`a pooled TLS
connection the server dropped is retried on a new one`, `a pooled TLS
connection the server ends with an alert is retried on a new one`, `a pooled
TLS connection the server ended with a close_notify is retried on a new one`).

A fresh connection the server ends with an alert is `HTTP_E_TLS`, and the error
names the alert (`a fresh TLS connection the server ends with an alert is
HTTP_E_TLS`, `and the error names the alert the server sent`), and a server
silent through the handshake is a read timeout, not a TLS failure (`a server
that never answers the handshake is HTTP_E_READ_TIMEOUT`).

Every https request offers X25519MLKEM768 first and sends its 1,216-byte
share in the first ClientHello, with x25519 and secp256r1 after it, from
`TlsClient`'s default (PQ S4; tests/run.js, "tls-client-groups: fetch's
ClientHello offers and shares X25519MLKEM768 first"); a server that does not
speak the hybrid group asks for x25519 with one HelloRetryRequest
(`docs/security/tls.md`). The 64-byte ML-KEM seed is drawn with the client
random and the other keys, and zeroed on the same paths.

A handshake whose client random or key shares (the ML-KEM seed among them) the operating system cannot
draw is `HTTP_E_TLS`, "the operating system gave no randomness for the TLS
handshake", from `fetchSync` and the async `fetch` alike, rather than the
process exiting (#2559). The TCP connection is made before the draw, so the
server sees a connection, but no ClientHello is written to it: no byte
reaches it. `tests/run.js`, "net_tls_resume: with getrandom refused,
TlsRecordServer.issue answers false with nothing sealed or sent,
TlsTcpClient fails with TLS_TCP_NO_ENTROPY and dials nothing, and fetchSync
and fetch fail with HTTP_E_TLS having sent no byte, exit 0", accepts every
connection its listener holds after both fetches and reads each once: fed,
both fetches' connections carry bytes; starved, neither does. It fails with
the draw's check in `httpClientTlsStart` removed (both fetches then write a
ClientHello).

That check reaches the failure on the client random, the first value drawn;
a draw that fails later, on the 64-byte ML-KEM seed after the random and the
classical keys succeeded, takes the same refusal and zeroes the values
already drawn, but no test reaches it: the starved helper refuses every
`getrandom`, so the 32-byte random fails first and the seed is never drawn.
That path, and its zeroing, are untested, as `postgres.md`'s PG-47 records for
the same draw in the Postgres carrier.

A redirect from https to http is refused even
when cross-origin hops are allowed (`a redirect from https to http is refused
even with crossOriginRedirects`), and https through a proxy is a `CONNECT`
tunnel with TLS to the origin inside it (`https through an http proxy is a
CONNECT tunnel, then TLS to the origin`).

The origin inside the tunnel is sent no `Proxy-Authorization`, the caller's
included, while the `CONNECT` carries the proxy URL's (`through a tunnel the
origin is sent no Proxy-Authorization, not even the caller's`, `and the CONNECT
carries the proxy URL's user and password`). Bytes the proxy sends in the
segment of its `200` belong to the tunnel, so an alert there ends the handshake
at once (`an alert the proxy sends in the same segment as its 200 is read by
TLS, not lost`).

**Client certificates.** `clientCertPemPath` and `clientKeyPemPath` name a
chain and its P-256 key for an https server that asks for one; the handshake is
[tls.md](tls.md)'s. The checks are `tests/link/net_http_fetch_tls_client_cert`,
run as `link/net_http_fetch_tls_client_cert`, and the `fetch-client-cert:` ones
in `tests/suite/net.js`.

- **A pair that cannot be used fails the fetch before any connection.** One path
  without the other, a file that cannot be read, a chain file with no
  certificate in it, an encrypted key, a key on another curve and a key that is not the certificate's are each
  `HTTP_E_CLIENT_CERT` from both clients, and the server sees no connection
  (`a certificate with no key`, `a key with no certificate`, `no certificate
  file`, `no key file`, `an encrypted key`, `a P-384 key`, `another
  certificate's key`, `a chain file with no certificate`, each with `: and neither connected`). So a typing mistake
  is never a fetch made without the certificate.
- **A server that requires one gets it, and one that asks is told there is
  none.** OpenSSL under `-Verify` takes the certificate from both clients
  (`fetch-client-cert: openssl s_server -Verify takes the certificate from
  fetchSync's client and from fetch`), refuses both with none configured (`…
  -Verify refuses both clients with no certificate configured`), and under
  `-verify` answers them (`… -verify answers both clients with no certificate
  configured`).
- **It is for TLS 1.3 only.** A TLS 1.2 server that asks is told there is none
  (`fetch-tls12: openssl s_server -tls1_2 -verify is sent no client certificate,
  though one is configured`), so one that requires it refuses the client
  (`fetch-tls12: openssl s_server -tls1_2 -Verify, which requires one, refuses
  both clients`).
- **A redirect to another origin drops it**, and a later hop back does not
  bring it back (`fetch-client-cert: Node sees the certificate on every hop but
  one a redirect took to another origin`).
- **A kept connection belongs to its pair.** `FetchSyncClient` uses one again
  for the same two paths (`the same pair reuses the connection`) and opens a new
  one for another pair or for none (`another pair opens a connection of its
  own`, `and so does no pair, after one`, `a key changed alone is read, and
  refused`, `and so is a certificate changed alone`), so a request is not sent
  as a client its options no longer name. It compares the paths, not the files: a pair
  replaced under the same names is read again after `close()` (`an open client
  keeps the pair it read`, `a closed one reads the files again`).
- **So does one a `FetchPool` shares.** Async fetches join an HTTP/2 connection
  only when both paths are the ones it was opened with, or when neither names
  one (`fetch-client-cert: fetches with one pool share a connection only when
  they present the same pair`, `… a pair with one file changed or missing is not
  given the connection of the whole one`). A hop to another origin offers none,
  so it joins only a connection opened with none (`… a pooled fetch redirected
  to another origin shares only a connection with no certificate`).
- **A shared connection, too, is matched by path and not by file.** A fetch that
  joins one does not read the files, so a replaced pair is not presented there.
  `pool.close()` keeps later fetches off it (`… a pair replaced under the same
  names is presented once the pool is closed, not before`).
- **An async fetch reads the files for each https connection it opens**, as it
  starts to open it. One in flight across the replacement and the close may open
  another, which the pool then shares. That one presents the new pair (`… a
  fetch in flight as its pair is replaced and its pool closed is redirected onto
  a connection with the new pair`, `… and one the server refused is sent again
  on a connection with the new pair`).
- **An http fetch does not read the files** (`an http fetch does not read the
  pair: FetchSyncClient`, `: fetch`).

The key is held as a `Secret`, and who read it says when it is wiped:

- a `FetchSyncClient` keeps it until `close()`, or until it reads another pair,
  so a client that is never closed never wipes it;
- `fetchSync` wipes it before it answers, with a response or without one, so
  a caller that leaves the body unread leaves no key behind;
- the async `fetch` wipes it before it settles, and before it reads the files
  again for another connection.

A check shows that `close()` lets go of the pair (`a closed one reads the files
again`). The wipes themselves are read from the code and **not pinned**:
no check here looks for them. `tests/wipes/` counts the
volatile stores of the TLS and crypto wipes under `-O2` and has no group for
`nish/net/fetch`. The PEM text a key was parsed from is a string, which nothing
can wipe ([X509-7](crypto-x509.md)).

A server learns the certificate, and so who the
client is, whenever it asks, once it has proved itself: the TLS client sends it
encrypted and only after the server is authenticated. An `outbound` policy does
not change that: a host it allows is offered the certificate like any other.

**TLS 1.2.** `minTlsVersion` is `TLS_VERSION_1_3` unless the caller sets
`TLS_VERSION_1_2`, and any other value allows TLS 1.3 only
(`httpClientTls12`). The checks are in
`tests/link/net_http_fetch_tls12/main.ts`, run as `link/net_http_fetch_tls12:
exits with 0 and stdout matches expected.out`, against loopback servers, and in
`tests/suite/net.js`, against OpenSSL and Node:

- **The default does not move.** A TLS 1.2 server is `HTTP_E_TLS`
  (`fetch-tls12: … from openssl s_server -tls1_2 is refused with minTlsVersion
  at its default`, once for each of the six suites).
- **The opt-in reaches the profile and no more.** Each suite answers both
  clients (`fetch-tls12: … from openssl s_server -tls1_2 answers fetchSync's
  client and fetch`), and a server with both versions is spoken to over TLS 1.3
  (`fetch-tls12: openssl s_server with both versions is spoken to over TLS 1.3
  whatever minTlsVersion says`). CBC, RSA key exchange, P-384 and a server
  without the extended master secret are refused.
- **The server is judged before the request is sent.** The chain, the name and
  the dates are checked as under TLS 1.3, and `authenticate` checks the
  ServerKeyExchange signature. Either refusal is `HTTP_E_CERTIFICATE`.
- **A connection keeps the version rule it was opened under.** A client whose
  `minTlsVersion` changed, and a `FetchPool` fetch with another one, open a
  connection of their own, in both directions, so a fetch that asks for
  TLS 1.3 is never sent over a TLS 1.2 connection another fetch opened
  (`FetchSyncClient.openTls12`, `HttpClientOrigin.tls12`).

**The async fetch's checks** are `link/net_fetch_async`,
`link/net_fetch_async_overlap`, `link/net_fetch_async_policy`,
`link/net_fetch_async_flat`, `link/net_fetch_async_https`,
`link/net_fetch_async_https_flat`, `link/net_fetch_async_coding` and
`link/net_fetch_async_dns_slow`, each `exits with 0 and stdout matches
expected.out`, with a line per property in its `expected.out`; what they
cover, and what is pinned only on the `fetchSync` side, is listed under
[The async fetch](#the-async-fetch).

**What no check reaches.** A failure of the poll loop itself (`pollCreate` or
`pollAdd` failing), a write that fails with an errno other than a reset, the
wiping of a closed connection's TLS keys (`drop` calls `wipe`; nothing a test
can read sees the keys), the freshness of the handshake's random values, and a
TLS record buffer that fills with no room for a read, which the record layer's
sizes keep from happening. Under `decodeContent`, no check reaches
`httpClientDecodeSpan`'s `HTTP_E_IO` for a decoder that takes no bytes, which
its room for input keeps from happening, or for one that takes more than it was
given. Two clamps run under the checks, but no check can tell that they are
there. The clamp of a negative cap in `HttpClientDecoder.begin` changes no
answer, because the parser's limit refuses a body before any of it reaches the
decoder, and an empty body never feeds it. The clamp of a larger cap to
`HTTP_CLIENT_ASYNC_BODY_MAX` in the async client's `httpClientDecoderFor`, taken
by `a maxBodyBytes past what one array holds still decodes`, shows only on a
decoded body near 2 GB. No check reaches the `reader === null`
fallbacks in `HttpClientDecoder.room` and `HttpClientDecoder.read`, because the
first `feed` builds the reader. The answers no input reaches in the reader
itself are listed with [compress.md](compress.md) COMP-28.

**Mutation sweep.** Hand-placed mutants of `std/net/fetch.ts`, each run
against `link/net_http_fetch`, `link/net_http_fetch_f64` and
`link/net_http_fetch_tls`, show which lines the checks above pin. Every
mutant of the retry rule (a dropped `reused`, `lost` or `gotByte` term, POST
made idempotent), of HF-7's `leftover` and `quiet` taken out together, of
HF-8's redaction at each of its seven call sites and in each of its cuts, of
`fill`'s `overdue`, of `maxHeaderBytes`, of the empty read, and of the TLS
read of bytes that arrive with a proxy's `200` (T9) is killed. The sweep
predates the async `fetch`: of the `link/net_fetch_async*` checks, only
`link/net_fetch_async_coding` has had mutants run against it, those of
`decodeContent`. The other helpers the two clients share are swept through
`fetchSync`.

A response the server closes part way through counts as a lost connection, as
one closed before any byte does, so the dropped `gotByte` term is killed on
every run by `a GET whose answer was cut off part way is not sent again`, which
needs no timing. The reset check behind it waits until `/proc/net/tcp` shows
the client has read the bytes before it resets, and when it fails it says on
stderr how the server closed and what the client saw. These survive, and stay:

- `L1`, `L2`, `L12`: HF-7 is closed twice, by `release` dropping a connection
  that holds a byte and by `open` reusing one only when `quiet`. Either alone
  keeps the next response clean, so taking one out is caught by the other;
  both are kept, since `quiet` is also what sees bytes the server sends while
  the connection sits idle, and `release` frees the socket at once.
- `O2`: `writeRaw`'s `overdue`. A write that never waits ends in a moment,
  and one that waits is cut by `wait` at the same deadline, so no loopback
  peer makes the two differ.
- `T10`: the handshake loop's wait for its last flight to leave. The request
  is written behind it in order, so a missing flush is made up by the next.
- `T15`: `conn.abort` on a read error. `drop` wipes and discards the
  connection anyway.
- `T19`: `writeTls`'s final flush. The read that follows flushes first.
- `T16`: `receiveTls`'s `want <= 0` guard, for a TLS connection with no
  room for the server's next record. The record layer opens each record it
  holds before the next read, so its buffer always has room and no peer
  reaches the guard; it stays as the stop for a buffer a later change
  shrinks, where reading 0 bytes would look like a close.
- `T18`: the branch for a failed write in the TLS write path. A peer that is
  gone fails the read that precedes the next write first, so the write's own
  errno is not reached on loopback; a write errno is recorded under "What no
  check reaches".
- `T20`: `drop`'s `conn.wipe` when a TLS connection closes. It clears keys in the
  client's own memory, which no peer can observe; key hygiene, kept.
- `T23`: the client random filled from the system's random source. An
  all-zero random still completes a handshake with a loopback server, since
  nothing checks it there; RFC 8446 §4.1.2 requires it to be fresh, and it
  is kept.

## WP67 S5: a failed fetch keeps its fault

`FetchError` implements `Error` (`name`, `message`, `cause`, then `code`).
A failed async `fetch` answers `new FetchError(fault.code, message, fault)`:
its `cause` is the `HttpClientFault` the failing step recorded, now exported
and itself an `Error` whose `message` is the sentence without the code's
name. Before, the fault's code and sentence were folded into one string and
the fault was dropped. `message` is the same text `text` held, and `text`
stays, set to it by the constructor, so a caller's log line does not change.
`text` is still assignable, as it was, so a caller that writes it can make
the two differ; nothing in std writes it after the constructor; the redaction
of HF-8 applies to the fault's sentence before either is built, so the
cause carries nothing the message did not. A caller that wraps the error in
a `Failure` reaches both links with `findCause`, and `errorChain` prints
them: `tests/link/std_fetch_cause` ("link/std_fetch_cause: exits with 0 and stdout matches expected.out").

`FetchSyncClient` keeps its `error` code and `errorText` string: it answers
no `Result`, so there is no error object to carry a cause, and its callers
read the two fields.

## WP79 S4: the client on Windows

Neither client changes for `x86_64-w64-windows-gnu`: the same `fetch.ts` is
linked, and what differs is below it, each part under its own record.

| Below the client | On Windows | Record |
| --- | --- | --- |
| Sockets and the poll loop `nish:async` waits on | the Winsock port of `runtime/runtime-net.c`, waiting with `WSAPoll` | [`runtime.md`](runtime.md#the-windows-network-runtime-wp79-s4) (RT-W1 to RT-W9), [`async.md`](async.md) (ASYNC-22, ASYNC-23) |
| The system's nameservers and hosts file, read by `httpClientLookupAsync` and `dial` through `dnsLoadSystem` | `std/net/dns-host.windows.ts`: what `GetNetworkParams` reports, and the hosts file under `%SystemRoot%`, never `C:\etc` | [`dns.md`](dns.md) (DNS-8 fixed, DNS-9 open) |
| The system roots `loadTrust` and `httpClientLoadTrust` read when the caller names none | `std/crypto/pki-roots-host.windows.ts`: the `ROOT` store through crypt32, read only when neither `SSL_CERT_FILE` nor `SSL_CERT_DIR` is set | [`crypto-pki.md`](crypto-pki.md) (PKI-R9, PKI-R10 open, PKI-R11) |

So the properties of this record hold on Windows as far as these checks run
them there. The windows section of `tests/run.js` links `net_http_fetch` and
`net_http_fetch_tls` for Windows and runs each under Wine against the servers
the program starts on loopback, one in a child it spawns of itself
("windows: link/net_http_fetch: the .exe under Wine exits with expected.code
and prints expected.out", and the same for `net_http_fetch_tls`); CI's
`windows-native` job runs the same `.exe` on `windows-latest`
(`tests/windows/run-manifest.mjs`). Their checks are the ones this record
already cites for Linux, among them the certificate refusals (expired, wrong
name, untrusted root, distrusted key), "the system roots do not trust the
test's root" and "with no root certificate to trust, https is
HTTP_E_CERTIFICATE".

No finding is new to the client here. One limit is open:

- **HF-W1 (Low, open, untested): which roots "the system roots" check read.**
  Under Wine, `trusting("")` reads `SSL_CERT_FILE` when the environment the
  windows section passes on sets it, and Wine's `ROOT` store otherwise; the
  check passes either way, so it does not show that a Windows fetch with no
  roots of its own reaches the store. That the twin reads the store is
  PKI-R9's check, not this one.
