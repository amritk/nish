# One server for HTTP/1.1, 2 and 3

`nish/net/http-server` answers HTTP/1.1 and HTTP/2 (each over TLS or
cleartext) and HTTP/3 from one loop and one routing switch. You configure a listener for
each version you serve; every request, whichever version carried it, comes out of the same
`take` with the same fields, and one route body answers all three. Once an
HTTP/3 listener is configured, every HTTP/1.1 and HTTP/2 response carries an
`Alt-Svc` field naming its port, so a browser moves to HTTP/3 on its own.

It is the pull loop of [an API server](api-server.md) over several carriers:
`wait` runs one turn, `ready` and `take` hand out the requests it made whole,
and you `switch` on `r.route`, the number [`Router.add`](http-router.md)
answered. Reach for `nish/net/handler` when you serve HTTP/1.1 alone and want
its chunked request bodies, or [an async server](async-server.md) when each
request should run in a task of its own. Like `nish:net`, this module is
native only.

## A first server

The examples on this page build without a flag: nothing the server does can
panic on a misuse. A call it cannot serve changes nothing and says so in its
result, and `server.whyRefused()` names the reason. `routerChecked` gives `Err`
for a limit outside its range, where a `new Router` takes no route.
`openHttpServer(limits, router)` does the same for the server: it gives `Err`
for a limit outside its range, or for a poll set the system would not create,
where a `new HttpServer` listens on nothing and its `wait` answers
`HANDLER_REFUSED`.

<!-- nish:ok -->
```ts
import { HttpServer, HttpServerLimits } from "nish/net/http-server";
import { Http1Config } from "nish/net/http1-server";
import { RouterLimits, routerChecked } from "nish/net/router";
import { tcpListen } from "nish:net";

// The routes, in the order they are added: `add` answers 0, 1.
const HELLO: i32 = 0;
const USER: i32 = 1;

const bytesOf = (text: string): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < toI32(text.length); i++) {
    out.push(toU8(text.charCodeAt(i)));
  }
  return out;
};

export const main = (): i32 => {
  const table = routerChecked(new RouterLimits());
  if (table.isErr()) {
    console.error(table.error);
    return 1;
  }
  const router = table.value;
  router.add("GET", "/");
  router.add("GET", "/users/:id");
  const listener: i32 = tcpListen("127.0.0.1", 8080, 1024);
  if (listener < 0) {
    console.error(`cannot listen: ${listener}`);
    return 1;
  }
  const server = new HttpServer(new HttpServerLimits(), router);
  if (!server.listenHttp1(listener, new Http1Config(), 256)) {
    console.error(server.whyRefused());
    return 1;
  }
  const text = bytesOf("text/plain");
  const hello = bytesOf("hello\n");
  while (true) {
    server.wait(1000);
    while (server.ready()) {
      const r = server.take();
      if (r === null) {
        break;
      }
      switch (r.route) {
        case HELLO:
          server.send(r, 200, text, hello, 0, toI32(hello.length));
          break;
        case USER: {
          const id: i32 = r.paramDecimal(0);
          if (id < 0) {
            server.problem(r, 400, "Bad Request", "the id is a number");
            break;
          }
          const w = server.json();
          w.beginObject();
          w.key("id");
          w.i32(id);
          w.endObject();
          server.sendJson(r, 200);
          break;
        }
        default:
          server.refuse(r); // 404, or 405 with its Allow
      }
    }
  }
};
```

`curl localhost:8080/users/7` answers `{"id":7}`; a path no route has
answers 404 and a known path with another method 405, both as
[RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) problems.

## Adding HTTP/2 and HTTP/3

HTTP/2 is served over TLS (ALPN `h2`) on a TCP socket, and HTTP/3 over QUIC on
a UDP socket. Each listener takes the socket you made, which stays yours to
close, and answers `false` when the server refuses it, as in the program above:

```ts
server.listenHttp1(tcpFd, new Http1Config(), 256);
server.listenHttp2Tls(tlsFd, tls, new Http2Config(), 64);
server.listenHttp3(udpFd, quic, new Http3Config(), 64, entropy);
for (;;) {
  server.waitSigned(1000, key); // signs each handshake with the certificate's key
  while (server.ready()) {
    const r = server.take();
    if (r === null) {
      break;
    }
    answer(server, r);
  }
}
```

- `tls` is a `TlsServerConfig` (`nish/net/tls`): the certificate chain, leaf
  first, ALPN `["h2"]` and the signature scheme of your key.
- `quic` is a `QuicServerConfig` (`nish/net/quic`), and `entropy` the random
  bytes the QUIC listener keys its own secrets with
  (`QUIC_LISTENER_ENTROPY_SIZE` of them).
- `key` is the certificate's private key, P-256 or RSA as the configuration's
  `signatureScheme` says ([TLS certificates](tls-certificates.md#on-the-server-side)), a
  [`Secret`](standard-library.md#nishsecret). `waitSigned` borrows it for the
  call; it stays yours to wipe. A server with only HTTP/1.1 and h2c
  listeners calls `wait`, which takes no key; `wait` answers
  `HANDLER_REFUSED` once a TLS or QUIC listener is configured.

The `Alt-Svc` field reads `h3=":<port>"; ma=86400`: the UDP socket's own
port, or `HttpServerLimits.altSvcPort` when a proxy in front of you
publishes another. With `altSvcMaxAge` 0 every HTTP/1.1 and HTTP/2
over TLS response says `alt-svc: clear` instead, so clients forget an
earlier advertisement. A
response whose fields, or a step's, already name an `alt-svc` keeps yours. An HTTP/3
response carries none.

### Cleartext HTTP/2

`server.listenH2c(fd, new Http2Config(), slots)` serves HTTP/2 without TLS on a
TCP listener, to clients that already know it speaks HTTP/2 (prior
knowledge: the client opens with the 24-byte preface). There is no
`Upgrade: h2c` from HTTP/1.1. Its requests come out of `take` like the rest,
with `r.version` 2 and `r.secure` false, and carry no `alt-svc`. A
connection that has not sent its preface within `prefaceTimeout` is closed,
and after the preface `idleTimeout` applies as on HTTP/2 over TLS.

Nothing on an h2c connection is encrypted or authenticated. Serve it only
behind a proxy that ends TLS for you, or on a network you trust.

#### HTTP/1.1 and h2c on one port

A `listenH2c` port serves HTTP/2 alone. To serve both HTTP/1.1 and
prior-knowledge h2c on one cleartext port, pass `listenHttp1` the HTTP/2
caps as a fourth argument instead of calling `listenH2c`:

```ts
server.listenHttp1(tcpFd, new Http1Config(), 256, new Http2Config());
```

- The server reads each new connection's first bytes, up to 24, against
  the HTTP/2 preface. All 24 matching makes it an h2c connection, with
  `r.version` 2; anything else, from the first byte that differs, is served
  as HTTP/1.1, with nothing lost of what was read.
- A request whose method is `PRI` is answered as on any HTTP/1.1 port.
- A client that sends part of the preface and then nothing is closed
  `prefaceTimeout` after it connected.
- Up to `slots` h2c connections are held beside the `slots` HTTP/1.1 ones.
  The call gives `false`, and listens on nothing, on an `Http2Config`
  `listenH2c` would refuse, and when the server already has an h2c listener.
- Without the fourth argument nothing is read ahead, and an h2c client
  gets `505 HTTP Version Not Supported`.
- There is still no `Upgrade: h2c`, and the h2c warning above applies.

### HTTP/1.1 over TLS

`server.listenHttp1Tls(fd, tls, new Http1Config(), slots)` serves HTTP/1.1
over TLS on a TCP listener of its own, for clients that do not speak HTTP/2:

```ts
server.listenHttp1Tls(httpsFd, tls1, new Http1Config(), 256);
server.listenHttp2Tls(h2Fd, tls, new Http2Config(), 64);
```

- `tls1` is a `TlsServerConfig` with ALPN `["http/1.1"]`. A client that
  offers no ALPN is served too.
- One port serves one protocol. A client that offers only `h2` is never
  handed to the HTTP/2 listener: it gets a fatal `no_application_protocol`
  alert when `tls1` offers `http/1.1` alone, and a `close_notify` right
  after the handshake when `tls1` offers `h2` too. To offer both, give each
  its own port; there is no ALPN fallback on one port.
- Its requests say `r.version` 1 and `r.secure` true, and its responses
  carry `Alt-Svc` as HTTP/2 over TLS ones do.
- It gives `false` as `listenHttp1` does, on a second call, or when its `slots`,
  with `listenHttp1`'s if there is one, pass 1048576: a server holds at most
  1048576 HTTP/1.1 connections over both listeners. Serve it with
  `waitSigned`.

## Reading a request

A request holds the same fields on every version. `r.head` holds its method,
target and fields, copied once out of the connection; `r.body` holds
`r.bodyLength` bytes of body. Both stay valid until you answer it.
`r.version` is 1, 2 or 3, and `r.secure` says whether it came over TLS or
QUIC: false on cleartext HTTP/1.1 and h2c.

| You want | Call |
| --- | --- |
| the method or path, compared | `r.methodIs("POST")`, `r.pathIs("/health")` |
| route parameter `k` | `r.paramStart(k)`, `r.paramEnd(k)` into `r.head`, -1 when the route has no parameter `k`; `r.paramIs(k, "me")`; `r.param(k, out)` percent-decodes into `out`, or answers `HANDLER_ABSENT`; `r.paramDecimal(k)` is the number, or -1 |
| a query value | `r.query("name", out)` form-decodes into `out`; `r.hasQuery("name")`; `r.queryIndex("name")` sets `r.queryValueStart` and `r.queryValueEnd` |
| a field | `r.header("content-type")` answers its index, or `HANDLER_ABSENT`; `r.valueStart(i)`, `r.valueEnd(i)`; `r.headerIs("accept", "application/json")` |

A field name is matched without regard to case on every version. A decoded
parameter or query value can hold any byte, `/`, `..` and NUL among them;
check it before you use it as a file name.

### Reading a file upload

An HTML form with a file input sends a `multipart/form-data` body.
`nish/net/multipart` reads it part by part from `r.body`, without copying any
part's data. Take the boundary from the request's `Content-Type` with
`mediaTypeParse` and `mediaTypeParam` from `nish/net/http-fields`:

```ts
const i = r.header("content-type");
const type = i === HANDLER_ABSENT ? null : mediaTypeParse(r.head, r.valueStart(i), r.valueEnd(i));
const boundary = type === null ? null : mediaTypeParam(type, "boundary");
if (boundary === null) {
  server.problem(r, 400, "Bad Request", "the body is not a form");
} else {
  const parts = new MultipartReader(r.body, r.bodyLength, boundary, new MultipartLimits());
  let code: i32 = parts.next();
  while (code === MULTIPART_PART) {
    // parts.name, parts.filename, parts.contentType, and the data at
    // r.body[parts.dataStart] for parts.dataLength bytes
    code = parts.next();
  }
  // MULTIPART_END once the body closes; a negative MULTIPART_ERR_* code if
  // it is malformed, cut short or past a limit
}
```

The reader answers a negative code for a body it refuses, and every later
`next()` answers the same code. It refuses:

- a header line split by a CR or LF alone;
- a part with two `Content-Disposition` or two `Content-Type` fields;
- a parameter given twice;
- a body cut short anywhere before its close delimiter.

`MultipartLimits` caps the parts (64), the header lines in one part (16) and
their bytes (8,192). The body's own size is `maxBody`'s.

For a small form held as an array of its own, three calls stand in for the
loop, each with the default limits. `multipartPartCount(body, boundary)` is the
number of parts, or the negative code the reader refuses the body with.
`multipartFieldData(body, boundary, name)` is a copy of the first part named
`name`, and `multipartFieldFilename(body, boundary, name)` is that part's
`filename`. Both answer `null` when no part has that name. They stop at the
part they find, so check `multipartPartCount` first when a body cut short after
that part must be refused too.

`parts.filename` is what the sender wrote, not a safe path: `../../etc/passwd`
and `C:\x.txt` arrive as written. Name the file you store yourself, and keep
the sender's name only as text.

## Answering

Every request you take is answered exactly once, through the server you took
it from:

- `server.send(r, status, contentType, body, off, len)` sends a body you hold.
- `server.sendFields(r, status, names, values, body, off, len)` adds your own
  fields.
- `server.empty(r, status)` sends no body.
- `server.json()` gives the server's JSON writer, cleared; write one value,
  then `server.sendJson(r, status)`.
- `server.problem(r, status, title, detail)` sends an RFC 9457 problem.
- `server.refuse(r)` answers a request no route took: 404, or 405 with
  `Allow`.
- `server.start(r, status, names, values, length)`, then
  `server.write(r, buf, off, len)` as often as you like, then
  `server.end(r)`, streams a body. A length of `HTTP1_CHUNKED` sends one of
  unknown length: chunked on HTTP/1.1, plain DATA frames on HTTP/2 and
  HTTP/3.

Each returns `HANDLER_SENT`, `HANDLER_REFUSED` when a field cannot be sent
([below](#a-field-the-server-refuses)), or `HANDLER_DROPPED` when the client
has gone: its connection closed, or its HTTP/2 or HTTP/3 stream was reset.
Each way the request goes back to the server's pool, so do not keep it after
answering. `server.hungUp(r)` asks the same question before you answer, for
a request you hold while another service works. On HTTP/1.1 and HTTP/2 it
is true once the client's side of the connection has ended, which includes a
client that half-closed TCP after sending its request and may still read
the answer; `send`'s result says whether it did.

Answers made for one connection in the same turn leave together. When a client
has several requests waiting, on one HTTP/2 connection or pipelined on
HTTP/1.1, the server keeps small answers until the last of them is made, or
until the output is more than half full, and sends them with one write. What is
still kept leaves at the start of the next `server.wait` or
`server.waitSigned`, before it sleeps. An HTTP/1.1 answer with no other request
waiting on its connection leaves as it ends, and so does an HTTP/2 answer when
no other stream is open on its connection. A stream whose request body is still
arriving counts as open. Until then, what `server.start` and `server.write`
gave it can wait for the next `server.wait` too, and on HTTP/2 so can the
window that `server.consume` gives back. On HTTP/1.1 a head from
`server.start` with nothing written after it can stay through that wait, until
the first `server.write` or `server.end`. Every HTTP/3 answer leaves with the
next `server.waitSigned`.

A loop that calls `wait` needs to do nothing. Before a long computation, or
before it stops calling `wait`, a program should call `server.wait(0)` once
(`server.waitSigned(0, key)` when it has a TLS or QUIC listener), or an answer,
a streamed chunk or a WebSocket frame it made earlier in that turn can stay
unsent until it does.

### A field the server refuses

A response field may hold bytes a client chose: a redirect that puts a query
parameter in `location`, a download that names its file. A value holding a
line break would let that client write fields of its own, so the server never
sends one. The client is answered an empty 500 instead, the connection stays
open, and the call returns `HANDLER_REFUSED`; `server.whyRefused()` says what
is refused. After a `start` that returns it, `write` does nothing and `end` is
still yours to call.

The same goes for a field name that is not a token, a name the server writes
itself, such as `connection`, and, on HTTP/1.1 and HTTP/2, a head too large
for the connection's output buffer. Check a value yourself to answer something better
than a 500, such as a 400, and check where a redirect leads: the server
refuses a value that breaks the head, not a link to another site.

### Trailers on HTTP/2

An HTTP/2 answer you started with `server.start` can end with a trailer
section instead of `server.end`. A gRPC-style service does this to send its
status after the body:

```ts
const names: u8[][] = [ascii("grpc-status"), ascii("grpc-message")]
const values: u8[][] = [ascii("0"), ascii("ok")]
server.start(r, 200, contentNames, contentValues, HTTP1_CHUNKED)
server.write(r, body, 0, toI32(body.length))
server.trailers(r, names, values)
```

`server.trailers(r, names, values)` sends the fields as one HEADERS
frame that ends the stream, after the last byte of the body, on HTTP/2
over TLS and on h2c alike. It returns `HANDLER_REFUSED` when a field
cannot be sent. Otherwise it returns `HANDLER_SENT`, or `HANDLER_DROPPED`
when the client has gone or when there are more fields than
`maxResponseFields`. A refused field, or too many, resets a stream whose
body has not ended. A section too large for the connection's output buffer returns
`HANDLER_SENT`, and the stream is reset when the server comes to send
it.

The server keeps the `names` and `values` arrays you pass, not a copy, and
reads them when it sends the section, which can be after `trailers`
returns while the body waits for the client's window. Give each answer
arrays you do not change or reuse for another request.

Start with `HTTP1_CHUNKED` or a length you then write in full. A body
short of its declared length is a bug in your program, and `trailers`
answers `HANDLER_REFUSED` on it, as `end` does. An answer to a HEAD request, or a
204 or 304, ends with its head, needs no body written and sends no trailers.

On HTTP/2, a declared length of 0 ends the response with its head, so there is
nowhere left to send trailers. The client still gets the whole response,
`trailers` returns `HANDLER_REFUSED`, and `server.whyRefused()` says why. An
answer that echoes a request's body declares 0 whenever the client sends an
empty one, so start with `HTTP1_CHUNKED` when the body may be empty and the
trailers matter.

Only HTTP/2 sends trailers here. On a request from an HTTP/1.1 or HTTP/3
listener, `trailers` does what `server.end` does: the client gets the body
without them, or a bare 500 if `start` was refused, and the server goes on.
The call returns `HANDLER_REFUSED`, `server.whyRefused()` says why, and `r`
is no longer yours. If the client has gone, it returns `HANDLER_DROPPED`.

The client chooses the version, so when a response is wrong without its
trailers, as a gRPC status is, check before you start it:

```ts
if (r.version !== 2) {
  server.problem(r, 505, "HTTP Version Not Supported", "This call needs HTTP/2.")
  return
}
```

On HTTP/2 and HTTP/3, field names are lowercase. The server writes the
length and connection fields itself. A status outside 200 to 599, more or
less body than the length said, a request answered twice, or one answered
through another server, is a bug in your program: the call answers
`HANDLER_REFUSED`, sends nothing and leaves the request as it was, and
`server.whyRefused()` names the mistake.

### Reading a body in pieces on HTTP/2

A body longer than `maxBody`, such as an upload or a gRPC client stream,
can be read as it arrives on the HTTP/2 listeners. Mark its route once,
before the first `wait`:

```ts
import { RouteHandle } from "nish/net/router"

const upload: RouteHandle = router.addRoute("POST", "/upload")
server.streamBody(upload)
```

An HTTP/2 request to that route comes out of `take` at its head, with
`r.streaming` true, and comes out again each time more of its body, its
end or a reset arrives. Its unread body is always `r.body[0 ..
r.bodyLength)`. Call `server.consume(r, n)` when you are done with the
first `n` bytes: the rest moves to the front, and the client is given room
for them again, once half a stream window has been consumed and not yet
credited. `r.bodyEnded` turns true once the body is complete. Keep the
request between turns, and answer it once.

Here `total` is an `i32`, `digits` is a `u8[]` of 11 bytes made before the
loop, and `putDecimalI32` is from `nish/bytes`: a string made per request
would stay in memory after it. 11 bytes hold any `i32`. For an `i64` total,
use 20 bytes and `putDecimalI64`.

```ts
while (server.ready()) {
  const r = server.take()
  if (r === null) {
    break
  }
  if (server.hungUp(r)) {
    server.refuse(r)
  } else if (r.route === upload.id) {
    total = total + r.bodyLength
    server.consume(r, r.bodyLength)
    if (r.bodyEnded) {
      server.send(r, 200, text, digits, 0, putDecimalI32(digits, 0, total))
    }
  }
}
```

A streamed request holds at most one stream window of unread body, 64 KiB
by default (`Http2Config.initialWindowSize`), however long the body; a
client that sends past it has its stream reset. `maxBody` and
`bodyTimeout` do not apply to it. If the client resets the stream or the
connection is lost, the request comes back once more with
`server.hungUp(r)` true. The same happens while you are still writing your
answer, if the client takes nothing of it for `idleTimeout` and the server
resets the stream: finish that request with `end`, since its answer has
started. If you answer before the body ends, the server
resets the stream with `NO_ERROR` after your answer, so the client stops
sending. Since `bodyTimeout` does not apply, keep a deadline of your own
for each streamed request: a client that sends its head and then nothing
holds the request for as long as you wait, so answer one that misses its
deadline (a 408, say) and the server resets the rest of its stream.

`consume` works on every request, so one loop serves every version: on
HTTP/1.1 and HTTP/3, and on routes you did not mark, the request comes out
once with its whole body, `r.streaming` false and `r.bodyEnded` true, and a
body past `maxBody` is still answered 413.

## WebSockets

A request on an HTTP/1.1 listener, over TLS or cleartext, can become a
WebSocket ([RFC 6455](https://www.rfc-editor.org/rfc/rfc6455)) without leaving
the loop. `server.acceptWebSocket(r, protocol)` checks the opening handshake
and queues the 101 (`protocol` is a subprotocol the client offered, or `""`).
From then on `r.socket` is true and `r` stays yours until
`server.closeWebSocket(r, code)`. It comes out of `take` again whenever one of
three things holds:

- `r.message`: a whole message arrived. `r.opcode` is `WS_OP_TEXT` or
  `WS_OP_BINARY`, and the payload is `r.messageLength` bytes of
  `r.messageData` from `r.messageStart`, read in place in the connection's
  input. Call `server.received(r)` when you are done with it: nothing more is
  read until then, so the bytes do not change under you.
- `r.writable`: an earlier `sendFrame` answered `H1_AGAIN` and the output has
  room again.
- `r.closed`: the WebSocket is over. `r.closeCode` is the peer's close code,
  1002, 1007 or 1009 when it broke the protocol, sent text that is not UTF-8
  or sent a message too large, or 1006 when the connection ended without a
  close. Hand `r` back with `closeWebSocket`.

`server.sendFrame(r, fin, opcode, buf, off, len)` sends one frame; its payload
is copied once, into the connection's output. Pings are answered by the
connection and never reach you. A small frame does not leave at
once: one sent before `server.received(r)` can go with it, so that an echo of
several messages is one write, and any other, such as a push no message asked
for, leaves with the next `server.wait`.

<!-- nish:ok -->
```ts
import { HttpServer, HttpServerLimits, HttpServerRequest } from "nish/net/http-server";
import { Http1Config } from "nish/net/http1-server";
import { RouterLimits, routerChecked } from "nish/net/router";
import { WS_CLOSE_INTERNAL_ERROR, WS_CLOSE_NORMAL } from "nish/net/websocket";
import { tcpListen } from "nish:net";

// Each message goes back as one frame; a message that does not fit the output
// closes the WebSocket instead of waiting for `writable`.
const echo = (server: HttpServer, r: HttpServerRequest): void => {
  if (r.closed) {
    server.closeWebSocket(r, WS_CLOSE_NORMAL); // hands it back
    return;
  }
  if (!r.message) {
    return;
  }
  const sent = server.sendFrame(r, true, r.opcode, r.messageData, r.messageStart, r.messageLength);
  if (sent !== 0) {
    server.closeWebSocket(r, WS_CLOSE_INTERNAL_ERROR);
    return;
  }
  server.received(r);
};

export const main = (): i32 => {
  const table = routerChecked(new RouterLimits());
  if (table.isErr()) {
    return 1;
  }
  const router = table.value;
  router.add("GET", "/ws");
  const listener: i32 = tcpListen("127.0.0.1", 8080, 1024);
  if (listener < 0) {
    return 1;
  }
  const server = new HttpServer(new HttpServerLimits(), router);
  if (!server.listenHttp1(listener, new Http1Config(), 256)) {
    console.error(server.whyRefused());
    return 1;
  }
  while (true) {
    server.wait(1000);
    while (server.ready()) {
      const r = server.take();
      if (r === null) {
        break;
      }
      if (r.socket) {
        echo(server, r);
      } else if (r.route !== 0) {
        server.refuse(r);
      } else if (server.acceptWebSocket(r, "") !== 0) {
        server.empty(r, 400); // not an opening handshake
      }
    }
  }
};
```

A request that arrived over HTTP/2 or HTTP/3 does not upgrade:
`acceptWebSocket` answers `H1_INVALID` and you answer it as any other.
`sendFrame` and `closeWebSocket` answer `H1_INVALID`, and `received` does
nothing, on a request that is not a WebSocket you hold: one never upgraded, or
one you handed back. `sendFrame` answers it too for a window outside its buffer.
Extended CONNECT ([RFC 8441](https://www.rfc-editor.org/rfc/rfc8441)) is not
served. `bodyTimeout` does not apply to a WebSocket; the HTTP/1.1 listener's
`Http1Config.idleTimeout` closes one nothing moves on, and it comes out
`closed` with 1006. Each WebSocket holds a request from the pool until you
hand it back, so a listener's `slots` bound how many there are. To speak
WebSocket on a connection you drive yourself, see [WebSocket](websocket.md).

## Steps before and after a route

A [`Router`](http-router.md#steps-before-and-after-a-route) can bind *steps*
to its routes: work such as checking a token or tagging an answer that many
routes share. The server hands them out the same way on every version, so one
loop serves HTTP/1.1, HTTP/2 and HTTP/3:

```ts
let s: i32 = server.before(r);
while (s >= 0) {
  if (s === AUTH && r.header("authorization") === HANDLER_ABSENT) {
    server.problem(r, 401, "Unauthorized", "send a token");
  }
  s = server.before(r);
}
if (s === HANDLER_NEXT) {
  // the route body chooses its answer here, without sending it
  let a: i32 = server.after(r);
  while (a >= 0) {
    if (a === SERVED) {
      server.field(r, servedBy, name);
    }
    a = server.after(r);
  }
  if (a === HANDLER_NEXT) {
    // send the body's answer: switch (r.route) { ... }
  }
}
```

`server.before(r)` answers the next step bound to `r.route`, lowest id
first, then `HANDLER_NEXT`, or `HANDLER_ANSWERED` once a step has answered.
`server.after(r)` hands out the steps that ran, highest id first, while the
answer is still to send. A step answers the request, and then no route body
and no later step runs (an after-step answers in the body's place, so `after`
answers `HANDLER_ANSWERED` and the body's answer is not sent), or it adds a field with `server.field(r, name,
value)`. Added fields follow the answer's own on every version, count against
`maxResponseFields`, and are kept by reference until the answer starts; more
than `HANDLER_MAX_ADDED` (16) are not added, and `field` gives `false`. A route bound to no step gets
`HANDLER_NEXT` at once. Only a request `take` hands over runs steps, never an
answer the server sends itself. [An API server](api-server.md#steps-before-and-after-a-route)
has a whole program that uses them.

## Limits

`HttpServerLimits` holds what the server refuses past. Each listener checks
its carrier's own caps against them when you configure it. On one that would
let in more it gives `false`, listens on nothing, and `server.whyRefused()`
names the two limits:

| Field | Default | Past it |
| --- | --- | --- |
| `requests` | 1024 | the pool every version shares is full: see below |
| `maxBody` | 1 MiB | the request is answered 413 |
| `maxHead` | 32 KiB | the request is answered 431 |
| `maxFields` | 100 | the request is answered 431 |
| `maxResponseFields` | 32 | the response is not sent; the request answers `HANDLER_DROPPED` |
| `bodyTimeout` | 30 000 ms | a body still arriving that long after its head ends its request |
| `idleTimeout` | 60 000 ms | an HTTP/2 connection, over TLS or h2c, with no open stream closes, and an HTTP/2 response whose client takes nothing of it that long has its stream reset |
| `prefaceTimeout` | 10 000 ms | an h2c connection that has not sent its preface closes |
| `jsonBytes` | 64 KiB | `sendJson` answers 500 |
| `minEvents` | 1 | a ring server's `wait` gathers this many events before it serves them, with `maxWaitUs` |
| `maxWaitUs` | 0 µs | the longest a `wait` holds a short batch open; 0 never waits |

An HTTP/1.1 connection is held to its own `Http1Config` caps as well, which
may be tighter: a target past its `maxTarget` is answered 414.

With the pool full, an HTTP/1.1 connection stops being read until a request
is free, an HTTP/2 stream is refused with `REFUSED_STREAM` and an HTTP/3 one
with `H3_REQUEST_REJECTED`, both of which a client may retry. No one
connection holds more than a quarter of the pool, and never fewer than
one request (so at `requests` 1 to 3, one each), so one connection cannot
starve the rest. A client with many connections can: the server does not
count them by address, so cap connections per address in the proxy or
firewall in front of it. Each request keeps a head buffer of `maxHead` bytes, made
the first time it is used, and holds its body whole. A body grows in steps:
up to `T`, the smaller of 64 KiB and `maxBody`, it doubles; past `T` it moves
once into an array of exactly `maxBody`. So the bodies a server holds stay
below `requests` times `maxBody + 3T`, beside the heads.

An answer waits in memory until its client has taken it. For the files
[`nish/net/static`](static-files.md#files-waiting-for-their-clients) sends,
`StaticLimits.maxWaitingBytes` bounds how much of that a server holds at once.
The memory comes in blocks of 16 KiB, at least one for each answer that waits,
and serves later answers: a server keeps as many blocks as were ever in use at
one time, and does not return them to the operating system while the program
runs. An array your program builds a body in is the program's own: the server
copies what has to wait into its blocks, so that array is memory on top of them.

`minEvents` and `maxWaitUs` trade latency for CPU on a server whose
listener takes io_uring slots (`tcpListenFlags` flag 8). With both set,
`minEvents` above 1 and `maxWaitUs` above 0, a `wait` that has to sleep
holds the first ready event for up to `maxWaitUs` microseconds while more
arrive, then serves them all in one turn
([`pollWaitBatchUs`](networking.md#taking-events-in-batches-pollwaitbatch-and-pollwaitbatchus)).
A `wait` with requests already queued, and a server on plain descriptors,
never holds. `minEvents` is 1 to 65536, and one wait takes at most 256;
`maxWaitUs` is 0 to 1,000,000. Leave them at their defaults unless the
server is busy: a window that the load does not fill only adds latency. On
`bench/http-server-ring` at 100,000 requests a second, 32 and 200 cut the
server's sleeps a request by about four in five and its CPU a request by
about a fifth, and raised the median latency from 0.04 ms to 0.33 ms; at
10,000 a second the same window about doubled the CPU a request
([the benchmarks](../../BENCHMARKS.md#batch-windows-in-microseconds-pollwaitbatchus)).

## Stopping gracefully

`server.watch(fd, id)` and `server.fired(id)` add your own descriptors to the
loop, as the [API server](api-server.md#stopping-gracefully) shows with
`signalFd()`. Call `readSignal` on that descriptor before the loop below:
while the signal is unread, every wait returns at once. Then:

```ts
server.drain();
const until: i64 = monotonicNanos() + 10000000000; // ten seconds at most
while (server.connections() > 0 && monotonicNanos() < until) {
  turn(server, 100); // waitSigned, take, answer
}
```

`drain` stops accepting, ends each idle HTTP/1.1 connection at once and each
busy one after its answer, and sends `GOAWAY` on each HTTP/2 and HTTP/3
connection, which closes once its streams are done. A request already read is
still handed over, so answer what `take` gives you until `connections()` is
0.

An HTTP/1.1 connection that `drain` ends stays counted for a moment. The
server shuts its write side behind the last answer, then reads and throws
away what the client still sends until the client closes, because a socket
closed while its client is still sending is reset, and a reset can destroy
the end of an answer.

The wait ends at `lingerBytes` (64 KiB by default) or
`lingerTimeout` (2 s by default) of the listener's `Http1Config`, which the
server checks once a second, so it lasts at most `lingerTimeout` plus one
second. A connection that is between requests and has been quiet for longer
than `lingerTimeout`, with nothing of its own waiting to be read, closes without
the wait, and `lingerBytes: 0` turns the wait off. A client closed that way that
has not read its answer, and sends another request before it does, can lose the
end of it. A client that stays connected past the wait, or sends more than
`lingerBytes`, can lose what it has not read.

HTTP/2 over TLS waits for its client to close too, but `lingerTimeout` does
not limit that wait. The `idleTimeout` of `HttpServerLimits` does, 60 seconds
by default, and so does the client sending 65,536 bytes more: whichever comes
first closes the connection, and the client can lose what it has not read.

HTTP/2 over cleartext (`listenH2c`) does not wait: a client that is still
sending frames as it reads, which most are, can be reset and lose the end of
its last answer.

A request the client sends after the drain began is not answered and not
handed over: after the last answer the client reads the end of the stream
(`close_notify` over TLS), and sends the request again on a new connection.

The deadline on the loop is the hard stop: nothing in the server outlasts it,
because your program stops turning. Set below `lingerTimeout`, it is the
limit that applies, and a connection still waiting then is cut short.

Without a deadline, some connections outlast `lingerTimeout`:

- A client that does not read its answer is waited for until `idleTimeout`.
- So is a TLS connection that was already closing, after a
  `Connection: close` answer, when the drain began.
- So is an HTTP/2 connection over TLS whose client stays connected, even one
  with nothing left to read, unless it sends more than 65,536 bytes.
- A request you hold is waited for until you answer it.

A WebSocket stays open through a drain until you close it, so close each one
you hold with `closeWebSocket` once you drain. A draining server upgrades no
new request: `acceptWebSocket` answers `H1_INVALID`, and you answer the
request with a status, after which its connection closes.

`HttpServer` decides this for its own connections. A program that carries
its own HTTP/1.1 bytes drives an `Http1Connection` from
`nish/net/http1-server` itself, and its own drain asks each connection
before closing it:

```ts
conn.feed(buf, 0, n);
conn.headArrived(monotonicNanos()); // after every feed, so a begun head counts
// ... turn and flush the connection as usual ...
if (draining && conn.betweenRequests()) {
  close(fd); // nothing read is unanswered, nothing owed is unsent
}
```

`betweenRequests()` is true while the connection speaks HTTP (not upgraded to
a WebSocket, not closing), no request is open, no next head has begun to
arrive, and every byte of the last response has been sent. A head has begun
only once `headArrived` has seen its bytes, so a program that feeds the
connection itself calls `headArrived` after each `feed`; skip it and
`betweenRequests()` can answer true while a head waits unread. When it is
false, keep turning the connection and ask again after the next flush; one
that is closing is yours to close once `isDone()` says everything is sent.

`close(fd)` on a socket whose client is still sending resets it, and the
client can lose the end of the last answer. To avoid that, shut the write side
first and read until the client closes, for as long as you choose to wait;
`HttpServer` does this for its own connections.

The library reference lists every declaration:
[`nish/net/http-server`](../../reference/net/http-server.md). What the
module was reviewed for is its
[security record](../../security/http-server.md).
