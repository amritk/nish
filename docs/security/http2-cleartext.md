# Security record: HTTP/2 over cleartext TCP (h2c)

The record of `nish/net/http2-cleartext`, HTTP/2 over plain TCP
with prior knowledge (RFC 9113 §3.3). It is `nish/net/http2-tls`'s carrier
with a TCP socket in place of TLS and the connection preface checked by the
carrier before HTTP/2 sees a byte. It says what the carrier refuses and how,
what it holds before and after the preface, and the test that pins each
property. Written with the code, from RFC 9113 §3, at commit `7d7fdd8e`, and
revised when its panic sites were cleared (functions are cited by name).

**Result.** Two findings. H2C-1 (Low) is accepted by design: cleartext has no
confidentiality and no integrity. H2C-2 (Medium) is open: a graceful stop can
cut short the last answer of a client that is still sending. A peer that does not send the preface is
closed at the first byte that differs, having been sent nothing; one that
sends part of it holds one slot and 24 bytes until `prefaceTimeout`, and no
frame buffer. Past the preface the slot is `Http2Connection`'s, whose record
is [http2.md](http2.md).

## Scope

| File | Functions |
| --- | --- |
| `std/net/http2-cleartext.ts` | `Http2CleartextServer`: the constructor, `whyRefused`, `accept`, `admit`, `readable`, `writable`, `next`, `flush`, `expire`, `close`, `rest`, `holds`, `prefaced`, `live`, `adopt` |

Out of scope: `Http2Connection`, `Http2Pools`, HPACK and the frames
([http2.md](http2.md), whose H2-2 and H2-3 this carrier inherits once the
preface is whole), and `nish:net`'s sockets. The carrier calls the
connection's `@internal` `inputTail`, `received` and `endInput` exactly as
`http2-tls.ts` does; a change to their contract is a change to both carriers.

## Threat model

The attacker is anyone who can open a TCP connection to the listening port,
and, since nothing is encrypted, anyone on the path between client and
server. Every byte is theirs, split anywhere; they may open connections and
leave them idle, send part of the preface, send HTTP/1.1, or send garbage.

A win is a panic, memory or a slot a peer can hold without bound, a byte the
server sends to a peer that never proved it speaks HTTP/2, or a frame buffer
borrowed before the preface. The program driving the loop is trusted: its
mistakes (a pool of no slots, a preface timeout below one millisecond, a cap
RFC 9113 does not allow) make a server that is refused: it has no slot, and
closes every client.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| H2C-1 | Low | `std/net/http2-cleartext.ts` | h2c is plain TCP: anyone on the path reads every request and response, cookies and `authorization` included, and may change, inject or drop frames. Nothing in the carrier can detect it. | **Accepted, by design.** The module's doc comment and the user guide say it first: serve h2c only behind a TLS-terminating proxy, on loopback or on a private network; `nish/net/http2-tls` is the carrier for an open network. |
| H2C-2 | Medium | `std/net/http2-cleartext.ts` | A graceful stop must not cut short an answer the program finished. After the last DATA frame and GOAWAY the carrier closes its socket at once, with no half-close and no linger, so a frame the client sends from then on, or one not read yet, is answered with a TCP reset. A client that reads an answer sends such frames as it goes. A 300,000-byte answer across `HttpServer.drain`, in 10 tries of each: a client that returns a WINDOW_UPDATE for each DATA frame got 240,000 to 260,000 bytes and a reset every time; one that sent only its SETTINGS acknowledgement after the stop got about 80,000; one that sent nothing after the stop got all of it, GOAWAY and a clean end. The same clients over TLS lost nothing in 15 tries of each, because `TlsTcpServer` lingers after every close it starts (TLS-6 in [tls.md](tls.md)). | **Open.** (#4673) Until then, a program that must not lose an answer at a stop serves HTTP/2 over TLS, or has its proxy stop sending it requests and lets the last answers arrive before it calls `drain`. |

## Properties verified

Each property below is pinned by a test that fails if it stops holding.

| Property | How | Test |
| --- | --- | --- |
| A peer that sends anything but the preface is closed at the first byte that differs, and is sent nothing: not `Http2Connection`'s SETTINGS and GOAWAY, which it would queue on a bad preface | `admit` compares each byte as it is read with `H2C_PREFACE` and calls `close` at the first mismatch; `flush` writes nothing while the preface is not whole (`live`) | `link/net_http2_cleartext: exits with 0 and stdout matches expected.out` ("an HTTP/1.1 request line is closed at its first byte, with nothing written", "an Upgrade: h2c request is closed, with nothing written", "and an eleventh that differs closes it, with nothing written") |
| No `Upgrade: h2c` (RFC 9113 §3.1 deprecates it) and no HTTP/1.1 fallback on an h2c port (`listenH2c`'s); one port for both is the façade's opted-in `listenHttp1`, which reads the preface itself and hands a match over with `adopt` | as above: `GET` differs from `PRI` at its first byte | as above |
| A socket `adopt` takes from `nish/net/http-server`'s opted-in HTTP/1.1 listener starts past its preface: the 24 bytes the façade matched are fed to the connection once, so its SETTINGS is the first thing written, and `expire` never closes the slot | `adopt` takes a slot as `accept` does, sets its `got` to 24 and feeds the bytes it was given; a pool with every slot held closes the socket and answers `H2C_POOL_FULL`, and a preface short of 24 bytes closes it and answers `H2_INVALID` (`link/net_http2_cleartext_bad_config`). The façade calls it only once all 24 bytes matched (http-server.md, HTTPSRV-24) | `link/net_http_server_h2c_preface: exits with 0 and stdout matches expected.out` ("first frame type 4", the SETTINGS); `link/net_http_server_h2c_preface_late` (with `prefaceTimeout` 200, a slot adopted and then silent for 600 ms is "ended false" and serves "version 2" after; fails when `adopt` leaves `got` short of 24); `link/net_http_server_h2c_preface_full` (a second peer on a one-slot pool: "0 bytes back, ended true"; fails when `adopt` keeps the socket) |
| A slow preface holds one slot and its 24-byte array, and only until `prefaceTimeout` milliseconds after accept | `accept` stamps the slot's `since`; `expire(now)` closes every slot past its deadline whose preface is not whole, and walks nothing while none is waiting (`waiting` is 0) | `link/net_http2_cleartext: exits with 0 and stdout matches expected.out` ("ten bytes of the preface and silence wait no more than prefaceTimeout", "and are closed, with nothing written") |
| A preface split across reads is held in the slot and fed to the connection once, whole, wherever it is split | `admit` reads into the slot's own array until the slot's `got` reaches 24, then feeds the 24 bytes and reads the rest into the connection | `link/net_http2_cleartext: exits with 0 and stdout matches expected.out` ("a preface split after its byte 1 is held and answered as one", and after bytes 10 and 23) |
| `expire` closes only slots whose preface is incomplete: a prefaced connection, even one in a slot freed and reused, is never closed by the preface clock | the `s.got < H2C_PREFACE_SIZE` clause of `expire`'s test; dropping it fails the check | `link/net_http2_cleartext: exits with 0 and stdout matches expected.out` ("and expire a minute past the deadline closes the slot mid-preface beside it (1) and spares slot 1", "which still answers") |
| Before the preface no frame buffer is borrowed, so a pool filled mid-preface costs at most `size` × 24 bytes | the preface is read into the slot's own 24-byte array, made at the first accept into that slot; `accept` calls `restart`, which gives every buffer back, and nothing is fed to the connection until the preface is whole | `link/net_http2_cleartext: exits with 0 and stdout matches expected.out` ("and none of it has made a frame buffer (0 made)", "a server of 1024 slots and no connection has made no frame buffer (0) and one connection, slot 0's (1)") |
| Slot exhaustion sheds new connections at once rather than queueing them | `accept` closes the socket it took and answers `H2C_POOL_FULL` when every slot is held | `link/net_http2_cleartext: exits with 0 and stdout matches expected.out` ("two clients mid-preface fill the pool and a third is shed (1 shed)") |
| A peer that hangs up mid-preface frees its slot | `admit` closes the slot when `netRead` answers 0 or an error | `link/net_http2_cleartext: exits with 0 and stdout matches expected.out` ("ten bytes of the preface and a hang-up free the slot") |
| The data path allocates nothing, and an idle slot holds no frame buffer | the socket is read straight into the connection's input and written from its output; `rest` after each call | `link/net_http2_cleartext: exits with 0 and stdout matches expected.out` ("and the server's serve calls moved the arena not at all (0 bytes)", "and with every frame sent, the idle slot holds none of its frame buffers (0 lent)") |
| A socket is not asked for more once a read came back short, and nothing that arrives later is lost, the peer's hang-up included | `next` sets the slot's `drained` when `netRead` answers less than its room, and reads again only after it has answered `H2_NEED_MORE` or `readable` was called; the poller is level-triggered, so what is left in the socket is reported by the next `pollWait` | `link/net_http2_end_stream_h2c: exits with 0 and stdout matches expected.out` ("the round ends without reading it", "the socket still reports it", "the next round reads it", "a round begun with readable reads it", "the loop then closes the slot") |
| A pool of no slots, or a preface timeout below 1 ms, or a cap RFC 9113 does not allow, is the program's mistake: the server is refused, `whyRefused` names it, and `accept` and `adopt` close the socket and answer `H2C_POOL_FULL` | the checks at the top of the constructor, which leave the server no slot | `link/net_http2_cleartext_bad_slots: exits with 0 and stdout matches expected.out`, `link/net_http2_cleartext_bad_timeout: exits with 0 and stdout matches expected.out` (a real client on each reads the end, "0 bytes"), `link/net_http2_cleartext_bad_config: exits with 0 and stdout matches expected.out` |
| The carrier has no panic site: the socket windows `admit`, `next` and `flush` hand `netRead` and `netWrite` are proven by a test after the last call before each | every index, overflow and divide site is proven by a guard, an unsigned span or a held slot object (`H2cSlot`); `node tests/run.js std-panics` counts what is left | `std-panics: no std/ module has more panic sites of a kind than tests/std-panics.json allows (…)`, `std-panics: every kept panic in tests/std-panics.json (…) still has its site, and says why` |
| A third-party client and load generator interoperate | curl with `--http2-prior-knowledge`, and h2load, over loopback | `net_http2_cleartext: curl --http2-prior-knowledge GETs the page over HTTP/2, 200 with the short body`, `net_http2_cleartext: h2load -n 1000 -c 4 over prior knowledge: every request succeeds with a 2xx`, `` net_http2_cleartext: the server closes all ${connections} connections, each with no error, and exits 0 `` |

## What it does not bound

Past the preface there is no clock in the carrier: a client that has sent
the preface and then goes quiet keeps its slot (H2-3, as TLS-4 for the TLS
carrier). The program owns `pollWait`'s timeout and may `close` a slot it
judges idle. `expire` walks every slot while any preface is pending, which is
in proportion to `size`.
