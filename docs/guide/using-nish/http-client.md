# HTTP client

Two modules speak HTTP as a client. `nish/net/fetch` is the one a program
wants, over HTTP/2 or HTTP/1.1 as [the server picks](#http2): `fetchSync`
takes a URL and blocks until the response is in, with a timeout on every wait
and a cap on every body, and `await fetch(url)` does the same without blocking
the process, so other tasks run while it waits ([Fetching without
blocking](#fetching-without-blocking)). `nish/net/http1-client-codec`, below
it, is HTTP/1.1 alone: it writes a request's head and reads the response,
bytes in and events out, and opens no socket, for a program that runs its own
loop. Both are imported like any other library module ([`export` and
`import`](../../reference/language/declarations.md#export-and-import)).

## Fetching a URL

The `fetch` examples on this page build under the default, with no
[`--allow-panics`](cli.md#asking-what-a-program-can-do): the code around the
calls narrows each `null` answer to a plain array before slicing it, and
tests a window and its sum before it reads one.

<!-- nish:ok -->
```ts
import { HttpOptions, HttpRequest, HttpResponse, fetchSync } from "nish/net/fetch";

export const main = (): i32 => {
  const req = new HttpRequest("GET", "http://example.com/");
  req.header("Accept", "text/html");
  const options = new HttpOptions();
  options.totalTimeoutMs = 20000;
  const res: HttpResponse | null = fetchSync(req, options);
  if (res === null) {
    console.error("the fetch failed");
    return 1;
  }
  const type = res.header("content-type");
  console.log(`${res.status} ${res.reason}, ${type === null ? "no type" : type}`);
  const read: u8[] | null = res.body.readAll(1048576);
  if (read === null) {
    console.error("the body failed or was larger than 1 MiB");
    return 1;
  }
  const body: u8[] = read;
  console.log(String.fromBytes(body, 0, toI32(body.length)));
  return 0;
};
```

`fetchSync` looks the host up, connects, sends the request and answers once
the response's head is in: `status`, `reason`, the `url` that answered and
`header(name)`, in any case. The body is read through `res.body`:
`readAll(limit)` answers it whole, or null past `limit` or on a failure, and
`read(buf, off, n)` answers the next bytes as they arrive, 0 at the end and a
negative code on a failure, for a stream you want as it comes; a read of 0
bytes answers 0 at once.

Once the body ends or fails, `fetchSync` closes its connection; read it to the
end, or, when you only want the status, close it with
`res.body.client.close()`, since an unread body holds its socket open until the
program exits. A request carries a body when you set `req.body`, with its
`Content-Length` sent for you. A header value holding a line break, or a method
that is not a token, is refused before a byte is sent.

## Knowing why it failed

`fetchSync` answers null with no reason. An `FetchSyncClient` does the same work,
says why in `error` (an `HTTP_E_*` code; `httpErrorName` names it) and
`errorText` (a sentence, such as `could not connect to example.com port 80
(errno 111)`), and keeps the connection alive between fetches to the same
place.

A URL that `errorText` names is only its scheme, host, port and path,
with `?...` where a query or fragment was left out, and a URL that does not
parse is not echoed at all. The URL is named as it parses: in
`http://admin:8080/s3cret@example.com/` the `8080` is a port and the rest a
path, which is echoed, so put credentials in a header, not in a URL:

<!-- nish:ok -->
```ts
import { FetchSyncClient, HttpOptions, HttpRequest, HttpResponse, httpErrorName } from "nish/net/fetch";

export const main = (): i32 => {
  const client = new FetchSyncClient(new HttpOptions());
  const res: HttpResponse | null = client.fetch(new HttpRequest("GET", "http://example.com/"));
  if (res === null) {
    console.error(`${httpErrorName(client.error)}: ${client.errorText}`);
    client.close();
    return 1;
  }
  console.log(`${res.status}`);
  res.body.readAll(1048576);
  client.close();
  return 0;
};
```

Read each body to its end before the next fetch: the next fetch on a
connection with an unread body closes it, and the old body's reader then
answers an error rather than the next response's bytes. A connection is kept
only when nothing is left on it past the response: a server that sends more
than was asked for, or speaks while the connection sits idle, has it closed,
and the next fetch opens a new one.

A kept connection the server has closed is seen before the request is sent,
and the request goes on a fresh one. If the server closes it under the
request, before a byte of the answer, the request is sent once more on a fresh
one for a GET, HEAD, OPTIONS, TRACE, PUT or DELETE, and for any other method,
POST included, only when an [HTTP/2](#http2) server says it did not process
it; a request whose answer was cut off part way, or that was never answered,
is not sent again.

## Fetching without blocking

In an `async` function, `await fetch(url, init)` fetches without holding up
the process: while it looks the name up, connects, runs the TLS handshake of
an https URL, writes and waits for the answer, the program's other tasks run
([Async functions](../language/async.md)).

A program that imports `nish/net/serve` or `nish/net/handler` cannot import
`nish/net/fetch` as well (`NL3028`): a server uses
[`nish/net/upstream`](calling-services.md).

Two fetches under `awaitAll` are in flight together:

<!-- nish:ok -->
```ts
import { awaitAll } from "nish:async";
import { FetchPool, RequestInit, fetch } from "nish/net/fetch";

const title = async (url: string, pool: FetchPool): Promise<string> => {
  const init = new RequestInit();
  init.header("Accept", "text/plain");
  init.pool = pool;
  const r = await fetch(url, init);
  if (r.isErr()) {
    return r.error.message;
  }
  return `${r.value.status}: ${r.value.text()}`;
};

export const main = async (): Promise<i32> => {
  const pool = new FetchPool();
  const [a, b] = await awaitAll(
    title("http://127.0.0.1:8080/a", pool),
    title("http://127.0.0.1:8080/b", pool)
  );
  console.log(a);
  console.log(b);
  pool.close();
  return 0;
};
```

`title` answers a `string`, so both run to their end. When every call answers a
`Result`, as `awaitAll(fetch(a), fetch(b))` does, the first fetch to fail
[cancels the other](../language/async.md#when-one-call-fails), and a fetch
cancelled while it waits answers `HTTP_E_CANCELLED`. A response with an error
status, such as 404, is not a failure: that fetch answers `Ok`.

`fetch` answers a `Result`: a `FetchResponse` or a `FetchError`, whose `code`
is the `HTTP_E_*` code `fetchSync`'s client would have set and whose `message`
is its name and sentence, such as `refused: could not connect to 127.0.0.1
port 8080 (errno 111)` (`text` holds the same, for older code). A
`FetchError` implements `Error`: its `cause` is the `HttpClientFault` the
failing step recorded, with the sentence alone, so a caller that wraps the
error in a `Failure` keeps both, and `findCause` reaches either. It never
answers null and never panics. A 404 or a
500 is a response, not an error: read `status`.

**The body is read whole before `fetch` answers**, up to the options'
`maxBodyBytes` (256 MiB unless you lower it; past it the fetch fails with
`HTTP_E_BODY_TOO_LARGE`), so `text()` and `bytes()` are plain calls, not
awaited. Set `maxBodyBytes` to what you expect from a server you do not run.
A body is held in one array, so even a raised `maxBodyBytes` stops just under
2 GiB.

What a fetch allocates is freed when the `async` function that awaited it
returns. A program that fetches in a long loop should await each fetch in a
function of its own, as `title` above is, so each response goes when that
function ends. A loop that awaits `fetch` directly in `main` keeps every
response until `main` returns. A fetch with a `FetchPool` keeps a little more,
as the pool's section below says.
`header(name)` reads a field in any case, `url` is the URL that answered.

`RequestInit` holds the request: `method` (`GET` unless set), fields added
with `header(name, value)`, `body` (a `u8[]`, with its `Content-Length` sent
for you), `options` (an `HttpOptions`) and `pool`. Pass null, or nothing, for a
plain `GET`. The options mean what they mean to `fetchSync`, redirects,
proxies and the [outbound policy](#fetching-a-url-someone-else-chose)
included, except for the limits on the waits:

- **Each wait on the socket is bounded** by `readTimeoutMs`, and by what is
  left of `totalTimeoutMs`, whichever ends first: a server that never sends
  another byte, or never answers the TLS handshake, fails the fetch with
  `HTTP_E_READ_TIMEOUT` or `HTTP_E_TOTAL_TIMEOUT`.
- **A cancelled task's fetch fails** with `HTTP_E_CANCELLED` at its next
  wait, whether `cancel`, `cancelAfter` or the server running the task
  (`std/net/serve`) cancelled it.
- `connectTimeoutMs` bounds the name lookup, which parks only its own task:
  the query goes out on a non-blocking socket, with the servers, tries and
  timeouts of `/etc/resolv.conf` (or of `options.dns`), and the other tasks
  run until it answers. An address literal, `localhost` and a name in
  `/etc/hosts` need no query. A lookup still unanswered at `connectTimeoutMs`
  fails with `HTTP_E_CONNECT_TIMEOUT`.

**https** is the same TLS as `fetchSync`'s, with the same certificate
checks, the same roots (`rootsPemPath`) and the same errors: a certificate
that is expired, for another name or from a root you do not trust is
`HTTP_E_CERTIFICATE` with the sentence `fetchSync` gives. Through a proxy it
is a `CONNECT` tunnel.

A **`FetchPool`** keeps connections open between fetches: hand the same pool
to each `RequestInit`. Without a pool, each fetch opens and closes its own.

**Over HTTP/2**, https fetches with one pool run at the same time on one
connection, so `awaitAll` of eight fetches makes one TLS handshake. They share
it when these are the same: origin, `rootsPemPath`, `distrustSpkiSha256`,
`clientCertPemPath` and `clientKeyPemPath`, whether `minTlsVersion` allows TLS
1.2, `outbound` (the same object), `maxHeaderBytes` and proxy. A fetch that differs
opens a connection of its own.

- A connection runs up to 100 fetches at once, or fewer when the server says
  so. The rest wait their turn, up to `pool.maxParked` of them (1,024); one
  more fails with `HTTP_E_POOL_FULL` and is not sent. The first fetches to a
  server wait this way while the connection opens, so the limit can also be met
  with a server that turns out to speak only HTTP/1.1.
- When the server closes the connection or refuses a request without having
  processed it, that request is sent once more on a fresh connection, a POST
  included. If the connection is simply lost, its fetches fail.
- `dns` is not compared: a fetch with other resolver settings uses the
  connection already open.
- A fetch that waits uses one file descriptor of its process until it is
  answered, and each shared connection uses five, so with `ulimit -n` at 1024
  fewer than 1,024 can wait: the rest fail with `HTTP_E_IO`.
- A fetch that waits while another opens the connection has its own
  `connectTimeoutMs` for that whole wait.
- When a fetch on the connection times out or is cancelled and the server has
  been silent for that fetch's `readTimeoutMs` with a request to answer, the
  connection takes no more fetches. The next opens a new one. With
  `readTimeoutMs` at 0 the silence is half of `totalTimeoutMs` or of the
  outbound policy's own `totalTimeoutMs` (30,000 by default), whichever is
  shorter, and 30 seconds when neither sets one. A shorter `totalTimeoutMs` ends its own fetch and leaves the
  connection in use.

An https server that picks HTTP/1.1 gets one connection for each fetch, closed
once the body is read.

**Over plain http**, a fetch takes an idle connection the pool holds rather than
dialling. A connection is kept only when its response was read to the end and nothing is
left on it, at most `maxIdlePerOrigin` (4 unless given to the constructor) for
one origin or proxy and 64 in all. A kept connection the server closed, or wrote
to unasked, is closed when it is next looked at, and a GET whose kept connection
drops before a byte of the answer is sent once more on a fresh one, as
`fetchSync` does. A fetch under an outbound policy neither keeps nor takes one.

`pool.idle()` counts the idle connections of both kinds and `pool.close()`
closes them. A shared connection still in use, or still being opened, takes no
new fetches and closes after its last.

Each fetch made with a pool keeps some memory (about 6 KB over HTTP/2 and 21 KB
over plain http) until the function that made the pool returns. In a program
that runs for a long time, make the pool in the function that runs one batch of
fetches, not once in `main`, and call `pool.close()` before it returns: a pool
that is dropped without it leaves its idle connections open.

`fetch` does not run under `--emit-ts`: it waits on its socket with
`nish:async`'s `readable` and `writable`, which `nish --emit-ts` refuses with
NL4017 ([Async functions](../language/async.md)). A program that must also run as
TypeScript uses `fetchSync`.

## Options

`HttpOptions` holds every limit, set before the fetch:

| Field | Default | What it bounds |
| --- | --- | --- |
| `connectTimeoutMs` | 10,000 | The lookup and the connect, across every address the name has |
| `readTimeoutMs` | 30,000 | Each wait for the server to send or take a byte |
| `totalTimeoutMs` | 0 (none) | The whole fetch, redirects and body included |
| `maxHeaderBytes` | 65,536 | The status line, and the header section, counted the same over HTTP/1.1 and HTTP/2; trailers have as much again. A response may have 256 fields, trailers included |
| `maxBodyBytes` | 256 MiB | Any body, however it is framed |
| `followRedirects` | false | Whether a 3xx with a `Location` is followed |
| `maxRedirects` | 5 | How many hops |
| `crossOriginRedirects` | false | Whether a hop may go to another origin |
| `useEnvProxy` | true | Whether the proxy variables are read |
| `rootsPemPath` | null | A PEM file of the roots an https server must chain to, in place of the system's |
| `distrustSpkiSha256` | null | Keys no certificate of an https server's chain may hold, each the SHA-256 of a subjectPublicKeyInfo |
| `clientCertPemPath`, `clientKeyPemPath` | null | The PEM files of a [client certificate](tls-client.md#client-certificates) and its key, for an https server that asks for one over TLS 1.3 |
| `minTlsVersion` | `TLS_VERSION_1_3` | The oldest TLS version an https server may pick; `TLS_VERSION_1_2` [allows TLS 1.2](tls-client.md#tls-12) |
| `http2` | true | Whether an https server is [offered HTTP/2](#http2) beside HTTP/1.1 |
| `decodeContent` | false | Whether a gzip or deflate body is asked for and [decoded](#compressed-responses) |
| `outbound` | null | The [outbound policy](#fetching-a-url-someone-else-chose) for URLs your program did not choose |
| `dns` | null | The resolver settings a name is looked up with, a `DnsConfig` as `dnsParseResolvConf` fills it, in place of `/etc/resolv.conf`; `/etc/hosts` is read either way |

A server that sends its body a byte at a time, each inside `readTimeoutMs`,
holds a fetch until `totalTimeoutMs`, and so does one that sends HTTP/2 PING
frames and no answer, unless other fetches share its connection. `totalTimeoutMs` is off by default: set it when the
server is not yours.
The addresses a name has are tried one after another inside
`connectTimeoutMs`: an address that drops the connection attempt without an
answer uses up the whole budget, so the addresses after it are not tried and
the fetch fails with `HTTP_E_CONNECT_TIMEOUT`.

**Redirects** are followed only when you set `followRedirects`, and only
within the origin unless you set `crossOriginRedirects` too. A hop to another
origin drops `Authorization`, `Proxy-Authorization` and `Cookie`, but not a
credential you send in a field of your own (`X-Api-Key`): leave
`crossOriginRedirects` off for such a request. A hop from https to http is
always refused. 303 turns the request into a GET without its body, as do 301
and 302 after a POST; 307 and 308 keep both.

**Proxies** come from `http_proxy`, `https_proxy` and `no_proxy` (or their
upper-case names), unless `useEnvProxy` is off; `client.setProxies` sets them
directly. `HTTP_PROXY` is ignored when the program runs as a CGI script,
where a request's `Proxy:` header arrives under that name. Only an `http://`
proxy is used; an https request goes through it in a `CONNECT` tunnel. The
proxy's user name and password come from its URL; a `Proxy-Authorization`
you set yourself goes only to an http proxy, in place of the one from its URL,
and never to the server.

**https** is TLS 1.3, or TLS 1.2 for a server that has nothing newer when you set
`minTlsVersion` to `TLS_VERSION_1_2` ([what such a server must
have](tls-client.md#tls-12)). The server's certificate is always checked: its
chain must end at a root you trust, it must be valid now by the wall clock,
and it must name the URL's host (or its IP address, for an IP literal). The
roots are read once per `FetchSyncClient`, and each time the async `fetch` opens
an https connection, from `rootsPemPath` when you set it, else
from the files `SSL_CERT_FILE` and `SSL_CERT_DIR` name, else from the system's
bundle.

A certificate that is expired, for another name, or from a root you
do not trust is `HTTP_E_CERTIFICATE`, and so is a fetch when no root can be
read at all, refused before any connection is opened. There is no switch that
turns the check off: to talk to a server with its own certificate authority,
point `rootsPemPath` at that authority's root. A chain through a key you
list in `distrustSpkiSha256` is `HTTP_E_CERTIFICATE` too, and a hash there
that is not 32 bytes fails every https fetch rather than being skipped
([Distrusting a key](tls-certificates.md#distrusting-a-key)).

A server that does not speak TLS or has only a version you do not accept, and a body cut off without TLS's
`close_notify`, are `HTTP_E_TLS`.
Revocation is not checked.

### HTTP/2

An https fetch offers the server HTTP/2 and HTTP/1.1, and speaks the one the
server picks. The response, the options, the errors and the redirects are the
same over both. Four things you may notice:

- `reason` is `""` over HTTP/2, which has no reason phrase. Decide on `status`.
- Header names are sent in lower case, and the fields that describe an HTTP/1.1
  connection (`Connection`, `Keep-Alive`, `Proxy-Connection`, `Upgrade`, and a
  `TE` other than `trailers`) are left out.
- A request the server says it did not process is sent once more on a fresh
  connection, a POST included.
- A header section, or the trailers, that the server cuts into more than 64
  frames and one more for every 1,024 bytes of it is refused with
  `HTTP_E_PROTOCOL`, even under `maxHeaderBytes`. Each frame is checked against
  the bytes received so far, so small frames first can be refused in a section
  that would end long enough. HTTP/1.1 has no frames, and so no such limit.

A `FetchSyncClient` sends one request after another over the same connection.
`await fetch` opens one for each https fetch, unless you hand it a
[`FetchPool`](#fetching-without-blocking). An http URL is always fetched over HTTP/1.1. To speak HTTP/1.1 to every
server, clear the option:

<!-- nish:ok -->
```ts
import { HttpOptions, HttpRequest, HttpResponse, fetchSync } from "nish/net/fetch";

export const main = (): i32 => {
  const options = new HttpOptions();
  options.http2 = false;
  const res: HttpResponse | null = fetchSync(new HttpRequest("GET", "https://example.com/"), options);
  if (res === null) {
    return 1;
  }
  console.log(`${res.status} ${res.reason}`);
  res.body.readAll(1048576);
  return 0;
};
```

## Uploading a file

A server that takes uploads from an HTML form takes them from your program too,
as a `multipart/form-data` body. `multipartWriter` starts one, `field` and
`file` add its parts, and `multipartFinish` answers the bytes to send:

<!-- nish:ok -->
```ts
import { HttpOptions, HttpRequest, HttpResponse, fetchSync } from "nish/net/fetch";
import { multipartFinish, multipartWriter } from "nish/net/multipart-random";

export const main = (): i32 => {
  const drawn = multipartWriter();
  if (drawn.isErr()) {
    console.error("no random boundary");
    return 1;
  }
  const form = drawn.value;
  form.field("title", "Prices");
  const file: u8[] = [105, 100, 44, 112, 114, 105, 99, 101, 10]; // "id,price" and a newline
  if (form.file("sheet", "prices.csv", "text/csv", file) !== 0) {
    console.error("the content type holds a line break");
    return 1;
  }
  const body = multipartFinish(form);
  if (body.isErr()) {
    console.error(`the form could not be written: ${body.error}`);
    return 1;
  }

  const req = new HttpRequest("POST", "http://example.com/upload");
  req.header("Content-Type", form.contentType());
  req.body = body.value;
  const res: HttpResponse | null = fetchSync(req, new HttpOptions());
  if (res === null) {
    console.error("the upload failed");
    return 1;
  }
  console.log(`${res.status}`);
  return 0;
};
```

Ask for `contentType()` after `multipartFinish`, not before. The two must name
the same **boundary**, the line that separates the parts, and `multipartFinish`
draws a new one if a part happens to hold it.

What you pass is safe to take from someone else:

- A `"`, CR or LF in a field's name or a filename is written `%22`, `%0D` or
  `%0A`, as browsers write it, so it cannot add a header line or a parameter.
- A content type with a CR or LF is refused: `file` answers
  `MULTIPART_ERR_CONTENT_TYPE` and adds no part. Pass `""` for
  `application/octet-stream`.
- A field's value and a file's bytes are sent as they are.

The body is built whole in memory, beside the files you added, so it suits a
file you can hold twice. `file` does not copy the array you pass: leave it
alone until `multipartFinish` returns.

`nish/net/multipart-random` is native only, because WebAssembly has no source
of random bytes here. A program that builds for WebAssembly uses
`MultipartWriter` from `nish/net/multipart` with a boundary of its own, and its
`finish` answers `MULTIPART_ERR_COLLISION` when a part holds that boundary. Do
not use a fixed boundary for a file someone else chose: they could always make
that upload fail.

[Reading a file upload](http-server.md#reading-a-file-upload) is the other end.

## Compressed responses

A response is given to you as the server sent it. Set `decodeContent` and the
client asks for `gzip, deflate` and decodes the answer as you read it, in
`fetchSync`, `FetchSyncClient` and the async `fetch` alike:

<!-- nish:ok -->
```ts
import { HttpOptions, HttpRequest, HttpResponse, fetchSync } from "nish/net/fetch";

export const main = (): i32 => {
  const options = new HttpOptions();
  options.decodeContent = true;
  options.maxBodyBytes = 4194304;
  const res: HttpResponse | null = fetchSync(new HttpRequest("GET", "http://example.com/"), options);
  if (res === null) {
    console.error("the fetch failed");
    return 1;
  }
  const body: u8[] | null = res.body.readAll(4194304);
  if (body === null) {
    console.error("the body failed or was larger than 4 MiB");
    return 1;
  }
  console.log(`${body.length} bytes`);
  return 0;
};
```

- **`maxBodyBytes` caps the decoded size**, and so does an outbound policy's
  body cap. A small response that unpacks to a huge one fails with
  `HTTP_E_BODY_TOO_LARGE` when it passes the cap.
- **A coding the client cannot decode fails** with `HTTP_E_CONTENT_CODING`:
  Brotli, Zstandard, or two codings one on the other. A corrupt or cut-off
  stream is `HTTP_E_PROTOCOL`, and so is a gzip header longer than 16,384 bytes,
  such as one with a very long file name. When you read in pieces, the bytes
  before the fault have already been given to you: use them only once `read`
  answers 0.
- **Where a decoding error arrives depends on the client.** `fetchSync` answers
  with the response, and the first read of its body that meets the fault fails.
  The async `fetch` reads the body before it answers, so the `fetch` itself
  fails.
- **The response's fields are left as they came**, so `Content-Encoding` is
  still there and `Content-Length` counts the encoded bytes.
- **Your own `Accept-Encoding` is sent instead** when the request has one. Send
  `Accept-Encoding: identity` with a `Range` request: part of a compressed file
  does not decode.

## Fetching a URL someone else chose

A program that fetches a URL a user typed, a webhook a customer registered, or
an image a page links to is a way into its own network for whoever wrote that
URL. `http://169.254.169.254/` reaches a cloud host's metadata service and the
credentials in it; `http://127.0.0.1:6379/` reaches a database that trusts
local callers; a name that resolves to either does the same. Give such a
client an `OutboundPolicy`, from `nish/net/outbound`:

<!-- nish:ok -->
```ts
import { HTTP_E_BLOCKED, FetchSyncClient, HttpOptions, HttpRequest, HttpResponse } from "nish/net/fetch";
import { OutboundPolicy } from "nish/net/outbound";

export const main = (): i32 => {
  const policy = new OutboundPolicy();
  const options = new HttpOptions();
  options.outbound = policy;
  options.followRedirects = true;
  options.crossOriginRedirects = true;
  const client = new FetchSyncClient(options);
  const res: HttpResponse | null = client.fetch(new HttpRequest("GET", "http://127.0.0.1/"));
  if (res === null && client.error === HTTP_E_BLOCKED) {
    console.log(client.errorText);
  }
  client.close();
  return 0;
};
```

It prints `blocked: 127.0.0.1 resolves to 127.0.0.1, which the outbound policy does
not allow`, and no connection was opened. That text names the address a name
resolved to, so log it, but do not hand it back to whoever supplied the URL:
it would tell them your internal addresses. Answer them with a fixed message.
Under a policy:

- **Only public addresses are reached.** The name is looked up first, every
  address that is loopback, private (`10/8`, `172.16/12`, `192.168/16`,
  `fc00::/7`), link-local (`169.254/16`, `fe80::/10`), shared (`100.64/10`),
  multicast, documentation or otherwise reserved is dropped, and the client
  connects only to the addresses it kept, without looking the name up again.
  A name whose answer changes between the check and the connect cannot move
  the connection. An IPv4 address written inside IPv6 (`::ffff:127.0.0.1`,
  `64:ff9b::7f00:1`, `2002:7f00:1::`) is judged as the IPv4 address it holds;
  a NAT64 prefix of your network's own choosing is not recognised.
  A name with no public address is `HTTP_E_BLOCKED`.
- **Every redirect hop is checked the same way**, so a public URL that answers
  with a redirect to `http://localhost/` fails at the hop.
- **No proxy is used.** A proxy looks the name up itself, past the check, so
  the proxy variables and `setProxies` are ignored.
- **A fetch is capped** at 5 redirects, 30 seconds and an 8 MiB body, or your
  options' limits where they are lower. Change them on the policy:
  `maxRedirects`, `totalTimeoutMs` (0 for your options' alone) and
  `maxBodyBytes`.

Two methods change what gets through. `policy.permit("10.20.0.0/16")` lets
a prefix you trust through anyway, such as an internal API the program is
meant to reach (its IPv4-mapped, NAT64 and 6to4 forms too); it answers false for text that is not an address and a prefix
length.

`policy.allowHost("api.example.com")` limits the names a URL, or any
hop, may carry: once one is added, a host that is not on the list is
`HTTP_E_BLOCKED` before it is looked up. A name is matched exactly, in any
case and with or without its trailing dot; an entry with a leading dot,
`.example.com`, also allows every name under it. An allowed host must still
resolve to an allowed address.

Only this client takes a policy: a connection opened another way, with
`tcpConnect` or another protocol's client, has no address check. A name you
did not choose is still looked up, so its nameserver sees the query; an
allowlist is the way to refuse a name before that. Set the policy before the
client's first fetch: a connection the client keeps from a fetch made under
another policy is closed rather than reused, so changing it costs a new
connection.

The policy decides where a fetch may go; it does not make the response safe to
trust. Read the body under your own limits, as for any server you do not run.

## Building a query or a form body

`FormWriter`, from `nish/net/url`, writes name and value pairs as an HTML form
sends them, `name=value` joined by `&`. It escapes what would end a value early,
so a value can hold any text. The bytes are the ones `URLSearchParams` writes.

<!-- nish:ok -->
```ts
import { HttpRequest } from "nish/net/fetch";
import { FormWriter, percentEncode, percentEncodedLength, URL_ENCODE_PATH_SEGMENT } from "nish/net/url";

/** `text` as one segment of a path. */
const segment = (text: string): string => {
  const src: u8[] = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(src.length) && i < toI32(text.length); i++) {
    src[i] = toU8(text.charCodeAt(i));
  }
  const need: i32 = percentEncodedLength(src, 0, toI32(src.length), URL_ENCODE_PATH_SEGMENT);
  if (need < 0) {
    return "";
  }
  const out: u8[] = new Array<u8>(need);
  const wrote: i32 = percentEncode(src, 0, toI32(src.length), out, 0, URL_ENCODE_PATH_SEGMENT);
  return wrote >= 0 && wrote <= toI32(out.length) ? String.fromBytes(out, 0, wrote) : "";
};

export const main = (): i32 => {
  const query: FormWriter = new FormWriter();
  query.add("q", "salt & pepper");
  query.add("page", "2");
  const bytes: u8[] = query.finish();
  const search: string = String.fromBytes(bytes, 0, toI32(bytes.length));
  console.log(`https://example.com/shops/${segment("Tom's 50/50")}?${search}`);

  const form: FormWriter = new FormWriter();
  form.add("name", "Zoë");
  form.add("note", "a=b&c");
  const body: u8[] = form.finish();
  const req: HttpRequest = new HttpRequest("POST", "https://example.com/orders");
  req.header("content-type", "application/x-www-form-urlencoded");
  req.body = body;
  console.log(String.fromBytes(body, 0, toI32(body.length)));
  return 0;
};
```

```console
$ nish run form.ts
https://example.com/shops/Tom's%2050%2F50?q=salt+%26+pepper&page=2
name=Zo%C3%AB&note=a%3Db%26c
```

Hand `req` to `fetchSync` or to a client, as in
[Fetching a URL](#fetching-a-url). Set the `content-type` yourself: the server
needs it to know the body is a form. `finish` keeps the pairs, so one writer can
be added to and finished again.

For one value on its own, `percentEncode` with `URL_ENCODE_COMPONENT` does what
`encodeURIComponent` does. Encode each value, never a whole URL: the `/` and `?`
that hold a URL together are escaped too.

A path segment keeps a `\`, and `.` and `..` keep their meaning however they are
encoded. Refuse all three in a segment you did not choose, or the server may
read a different path from the one you built.

## Reading an event stream

A server that sends events as they happen answers with
`Content-Type: text/event-stream`, the format a browser's `EventSource`
reads: a chat model's reply token by token, a build's log, a price feed.
`nish/net/sse` turns the bytes `body.read` answers into events, wherever the
reads cut them:

<!-- nish:ok -->
```ts
import { HttpOptions, HttpRequest, HttpResponse, fetchSync } from "nish/net/fetch";
import { httpFieldBytes, mediaTypeParse } from "nish/net/http-fields";
import { SSE_EVENT, SseLimits, SseParser } from "nish/net/sse";

/** Whether a `Content-Type` value names an event stream. */
const isEventStream = (value: string | null): boolean => {
  const bytes = httpFieldBytes(value ?? "");
  const type = mediaTypeParse(bytes, 0, toI32(bytes.length));
  return type !== null && type.type === "text" && type.subtype === "event-stream";
};

/** The data of the event `next` just answered, as text. */
const dataOf = (events: SseParser): string => {
  const held = events.buffer();
  const start = events.dataStart;
  const end = toI32(Math.min(toI64(start) + toI64(events.dataLength), toI64(held.length)));
  return start >= 0 && start <= end && end <= held.length ? String.fromBytes(held, start, end) : "";
};

export const main = (): i32 => {
  const req = new HttpRequest("GET", "http://127.0.0.1:8080/events");
  req.header("Accept", "text/event-stream");
  const options = new HttpOptions();
  options.readTimeoutMs = 0;
  options.maxBodyBytes = 1099511627776;
  const res: HttpResponse | null = fetchSync(req, options);
  if (res === null) {
    console.error("the fetch failed");
    return 1;
  }
  if (res.status !== 200 || !isEventStream(res.header("content-type"))) {
    console.error("not an event stream");
    res.body.client.close();
    return 1;
  }
  const events = new SseParser(new SseLimits());
  const buf: u8[] = new Array<u8>(16384);
  let n = res.body.read(buf, 0, toI32(buf.length));
  while (n > 0) {
    let off: i32 = 0;
    while (off >= 0 && off < n) {
      const next = toI64(off) + toI64(events.feed(buf, off, n - off));
      off = next < toI64(n) ? toI32(next) : n;
      const got = events.next();
      if (got === SSE_EVENT) {
        console.log(dataOf(events));
      } else if (got < 0) {
        console.error("a line or an event is over the limit");
        res.body.client.close();
        return 1;
      }
    }
    n = res.body.read(buf, 0, toI32(buf.length));
  }
  return n < 0 ? 1 : 0;
};
```

`feed` takes bytes up to the end of one event and says how many it took, and
`next` answers `SSE_EVENT` once for that event, so each is handled as soon as
its last line has arrived, while the stream is still open. The event is not
copied out: its data is `events.dataLength` bytes of `events.buffer()` from
`events.dataStart`, and its type is `eventLength` bytes from `eventStart`,
none for an event that names no type. Both are overwritten by the next `feed`. The
bytes are as the server sent them, so check that they are UTF-8 if it matters
to you. An event the stream ends inside is not answered.

Two fetch options are about streams:

- `readTimeoutMs` ends a fetch whose server says nothing for 30 seconds, which
  a quiet stream does; 0 waits for ever. A server that sends a comment line
  every so often lets you keep a timeout longer than that.
- `maxBodyBytes` counts the whole stream, so the default ends it after
  256 MiB.

`SseLimits` is what one line (64 KiB by default) and one event (1 MiB) may
hold. Past either, `next` answers `SSE_ERR_LINE_TOO_LONG` or
`SSE_ERR_EVENT_TOO_LARGE` from then on. The parser allocates its buffers once,
at those sizes, so a stream that never ends does not grow it.

A stream does end: a server restarts, a network drops. The format has two
fields for that. `id` names the last event you saw, which you send back as
`Last-Event-ID`, and `retry` is how long the server asks you to wait. Making
the new connection is your loop's work:

<!-- nish:ok -->
```ts
import { HttpOptions, HttpRequest, HttpResponse, fetchSync } from "nish/net/fetch";
import { SSE_EVENT, SseLimits, SseParser } from "nish/net/sse";
import { netClose, pollCreate, pollWait } from "nish:net";

/** Under this a server that says `retry: 0` would be asked again at once, for ever. */
const LEAST_WAIT_MS: i32 = 1000;

/** Over this a large `retry` would leave the program waiting for days. */
const MOST_WAIT_MS: i32 = 60000;

/** What a new connection needs from the one before it. */
class Resume {
  lastId: string = "";
  retryMs: i32 = 3000;
}

const pause = (ms: i32): void => {
  const loop = pollCreate();
  pollWait(loop, new Array<i32>(2), ms);
  netClose(loop);
};

/** Reads one connection until it ends. False when the server says to stop, or sends too much. */
const follow = (url: string, resume: Resume): boolean => {
  const req = new HttpRequest("GET", url);
  req.header("Accept", "text/event-stream");
  if (resume.lastId.length > 0) {
    req.header("Last-Event-ID", resume.lastId);
  }
  const options = new HttpOptions();
  options.readTimeoutMs = 0;
  const res: HttpResponse | null = fetchSync(req, options);
  if (res === null) {
    return true;
  }
  if (res.status !== 200) {
    res.body.client.close();
    return false;
  }
  const limits = new SseLimits();
  limits.maxLineBytes = 8192;
  limits.maxEventBytes = 65536;
  const events = new SseParser(limits);
  const buf: u8[] = new Array<u8>(16384);
  let n = res.body.read(buf, 0, toI32(buf.length));
  while (n > 0) {
    let off: i32 = 0;
    while (off >= 0 && off < n) {
      const next = toI64(off) + toI64(events.feed(buf, off, n - off));
      off = next < toI64(n) ? toI32(next) : n;
      const got = events.next();
      if (got === SSE_EVENT) {
        console.log(`${events.dataLength} bytes`);
      } else if (got < 0) {
        res.body.client.close();
        return false;
      }
    }
    n = res.body.read(buf, 0, toI32(buf.length));
  }
  resume.lastId = events.lastEventId() ?? resume.lastId;
  if (events.retry >= 0) {
    resume.retryMs = events.retry;
  }
  return true;
};

export const main = (): i32 => {
  const resume = new Resume();
  while (follow("http://127.0.0.1:8080/events", resume)) {
    pause(Math.min(Math.max(resume.retryMs, LEAST_WAIT_MS), MOST_WAIT_MS));
  }
  return 0;
};
```

`lastEventId()` is `null` while a stream has given no id, and the id from the
connection before then still stands; `""` is an id the server cleared. A status
that is not 200 ends the loop: 204 is how a server says not to come back.
Check the `Content-Type` here too, as the first program does. Each connection
needs a new `SseParser`, and its buffers stay allocated until the arena they
are in is released: about 96 KiB with these limits, and 1.25 MiB with the
default ones. A program that reconnects for days should keep the limits small,
or read each connection in a [region](../language/regions.md).

## The protocol alone

`nish/net/http1-client-codec` is the client side of HTTP/1.1 without the socket: it
writes a request's head and reads the response, bytes in and events out. It
opens no socket and knows no TLS: your program sends the bytes the writer
answers, and feeds the parser whatever it receives, cut anywhere. The event
constants are shared with the server side and come from `nish/net/http1-codec`.

### A first request

<!-- nish:ok -->
```ts
import { HTTP1_BODY, HTTP1_END, HTTP1_ERROR, HTTP1_HEAD, HTTP1_NEED_MORE, HTTP1_NO_BODY } from "nish/net/http1-codec";
import { Http1ResponseParser, http1RequestHead } from "nish/net/http1-client-codec";

const bytesOf = (text: string): u8[] => {
  const out: u8[] = [];
  const n: i32 = toI32(text.length);
  for (let i: i32 = 0; i < n; i++) {
    out.push(toU8(text.charCodeAt(i)));
  }
  return out;
};

// Hands the parser every event its input holds, and answers whether the response ended.
const drain = (p: Http1ResponseParser): boolean => {
  let event: i32 = p.next();
  while (event !== HTTP1_NEED_MORE) {
    if (event === HTTP1_HEAD) {
      const type = p.header("content-type");
      console.log(`status ${p.status}, ${type === null ? "no type" : type}`);
    } else if (event === HTTP1_BODY) {
      // The event's bytes are `p.body[p.bodyOff .. p.bodyOff + p.bodyLen)`:
      // the tests bound the sum and keep the window inside the array.
      const body: u8[] = p.body;
      const start: i32 = p.bodyOff;
      const len: i32 = p.bodyLen;
      if (start >= 0 && start <= 1000000000 && len >= 0 && len <= 1000000000) {
        const end: i32 = start + len;
        if (start <= end && end <= body.length) {
          console.log(`body: ${String.fromBytes(body, start, end)}`);
        }
      }
    } else if (event === HTTP1_END) {
      console.log(`end, keep-alive ${p.keepAlive()}`);
      return true;
    } else if (event === HTTP1_ERROR) {
      console.log(`refused with ${p.error}: ${p.errorText}`);
      return true;
    }
    event = p.next();
  }
  return false;
};

export const main = (): i32 => {
  const written = http1RequestHead("GET", "/hello", ["Host", "Accept"], ["example.com", "text/plain"], toI64(HTTP1_NO_BODY));
  if (written === null) {
    return 1;
  }
  const head: u8[] = written;
  console.log(String.fromBytes(head, 0, toI32(head.length)));

  // What a server might answer, arriving in two pieces.
  const reply = bytesOf("HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\nContent-Length: 5\r\n\r\nhello");
  const p = new Http1ResponseParser(1024, 16384, 64, toI64(1048576), 4096);
  p.expect(false, false);
  p.feed(reply, 0, 20);
  drain(p);
  p.feed(reply, 20, toI32(reply.length) - 20);
  drain(p);
  return 0;
};
```

`http1RequestHead` answers the request line and the header section, `Host`
first and your fields after it in their order, or `null` for anything it
refuses. The parser is made once for a connection with its limits, told what
the request was with `expect`, and fed; `next()` answers one event at a time
until it answers `HTTP1_NEED_MORE`, which asks for more input. The events and
the body are the same however the response is cut: the first `drain` above
sees nothing, since the header section is not whole yet.

### The request head

The last argument says how the body is framed, and the writer adds the field
for it, after yours:

| `bodyLength` | The head ends with |
| --- | --- |
| `n`, 0 or more | `Content-Length: n` |
| `HTTP1_CHUNKED` (-1) | `Transfer-Encoding: chunked`; write each piece with `http1Chunk` and the end with `http1LastChunk`, from `nish/net/http1-codec` |
| `HTTP1_NO_BODY` (-2) | neither, for a request without a body, such as a `GET` |

`http1WriteRequestHead(out, at, method, target, names, values, bodyLength)`
writes the same head into your own `u8[]` at `at` and answers the offset just
past it. It answers `HTTP1_NO_ROOM` when the head does not fit and
`HTTP1_REFUSED` for what `http1RequestHead` answers `null` for; either way it
writes nothing.

The writer refuses whatever would let one of your strings end a line or frame
the body on its own:

- a method that is not a token;
- a target that is not a form the method may send: a path starting with `/`
  or an absolute URL, `host:port` for `CONNECT`, `*` for `OPTIONS`; a target
  holding a space, a control byte, a non-ASCII byte or a `#` (a `host:port`
  sent with `GET` is not refused: it is a well-formed absolute URL whose
  scheme is the host);
- a field name that is not a token, or a value holding CR, LF or another
  control byte;
- anything but exactly one `Host` field;
- your own `Content-Length` or `Transfer-Encoding`, which `bodyLength` writes;
- a `Connection` field that lists `upgrade`;
- `names` and `values` of different lengths, or a `bodyLength` below -2.

### The events

| Event | What it means |
| --- | --- |
| `HTTP1_INFORMATIONAL` | an interim 1xx response was read; `status` and the fields are its, and the final response follows. It comes from `nish/net/http1-client-codec` |
| `HTTP1_HEAD` | the final response's status line and fields are in: `status`, `reason`, `minor` (the HTTP minor version), `names` and `values` (names in lowercase), `header(name)` (any case), `contentLength` (the body's length, or -1 when the response is not framed by one; it is always -1 for a response to HEAD, a 204, a 304 and a 2xx to CONNECT, which have no body, so read `header("content-length")` there) |
| `HTTP1_BODY` | some body bytes, de-chunked: `body[bodyOff .. bodyOff + bodyLen)`, valid until the next call |
| `HTTP1_END` | the response is complete, trailers included |
| `HTTP1_UPGRADE` | a `CONNECT` was answered with 2xx, or a request `expectUpgrade` named with 101, and the connection is a tunnel: `tunnelBytes()` answers what was fed past the head |
| `HTTP1_CLOSED` | the connection is done: the server closed it between responses, or the response before was not kept alive (`keepAlive()` false) and nothing more can follow it |
| `HTTP1_ERROR` | the response is refused: `error` holds the code and `errorText` says why |

`HTTP1_UPGRADE`, `HTTP1_CLOSED` and `HTTP1_ERROR` are final: every later call
answers them again. What is fed after `HTTP1_CLOSED` or `HTTP1_ERROR` is
dropped; what is fed after `HTTP1_UPGRADE` is kept for `tunnelBytes()`.

### How a response ends

- A response to `HEAD`, an interim 1xx, a 204 and a 304 have no body,
  whatever their fields say. Call `p.expect(true, false)` before a response to `HEAD`.
- A 2xx to `CONNECT` is a tunnel; call `p.expect(false, true)` first. It
  answers `HTTP1_HEAD`, then `HTTP1_END` with no body, then `HTTP1_UPGRADE`
  on the next call; `tunnelBytes()` means something only after
  `HTTP1_UPGRADE`, and answers what was fed past the head. Any other answer
  to `CONNECT` has a body like any response.
- `Transfer-Encoding: chunked` is de-chunked; `Content-Length` is that many
  bytes.
- Anything else is read until the server closes. Call `p.finish()` when the
  socket reports the close, then `next()` again.

A close anywhere else, inside a status line, the fields or a body, is the
error `HTTP1_E_TRUNCATED`, so a body cut short is never taken for a whole one.
`expect` holds for one response and is forgotten after its `HTTP1_END`, so a
program sending a second request on the connection calls it again.

`keepAlive()` answers whether the connection may carry the next request once
`HTTP1_END` has come: an HTTP/1.1 response unless `Connection` lists `close`,
an HTTP/1.0 response only when it lists `keep-alive`, and never a response
read until close, a tunnel or an error. On a kept-alive connection, keep
feeding the same parser; the next response follows the last.

### What the parser refuses

A response the parser cannot read in exactly one way is refused, never
repaired, since a client that repairs it differently from a proxy on the path
disagrees with it about where the next response starts. Each code is a
constant of `nish/net/http1-client-codec`:

| `error` | Code | Refused |
| --- | --- | --- |
| 1 | `HTTP1_E_STATUS_LINE` | a malformed status line, or a status outside 100 to 599 |
| 2 | `HTTP1_E_VERSION` | an HTTP major version other than 1 |
| 3 | `HTTP1_E_BARE_LF` | a line ended by LF without CR |
| 4 | `HTTP1_E_FIELD` | a malformed field line: a folded line, whitespace before the colon, a control byte in a value |
| 5 | `HTTP1_E_SWITCH` | a 101 to a request that did not ask to switch protocols (`expectUpgrade`, below) |
| 6 | `HTTP1_E_FRAMING` | `Transfer-Encoding` together with `Content-Length` |
| 7 | `HTTP1_E_CODING` | a transfer coding other than one `chunked`, last, or one in an HTTP/1.0 response |
| 8 | `HTTP1_E_LENGTH` | a `Content-Length` that is not one run of digits, or two that differ |
| 9 | `HTTP1_E_CHUNK` | a malformed chunk size, extension or chunk ending |
| 10 | `HTTP1_E_TRUNCATED` | the connection closed before the response ended |
| 11 | `HTTP1_E_STATUS_LINE_LIMIT` | a status line over `maxStatusLine` |
| 12 | `HTTP1_E_HEADER_LIMIT` | a header section over `maxHeaderBytes` |
| 13 | `HTTP1_E_COUNT_LIMIT` | more fields than `maxHeaders`, trailers included |
| 14 | `HTTP1_E_BODY_LIMIT` | a body over `maxBody`, refused before a byte of it is read when its length is declared |
| 15 | `HTTP1_E_TRAILER_LIMIT` | a trailer section over `maxTrailerBytes` |
| 16 | `HTTP1_E_CHUNK_LINE_LIMIT` | a chunk-size line over `HTTP1_MAX_CHUNK_LINE` (4,096 bytes) |
| 17 | `HTTP1_E_INFORMATIONAL_LIMIT` | more than `HTTP1_MAX_INFORMATIONAL` (32) interim responses to one request |
| 18 | `HTTP1_E_MEMORY_LIMIT` | more than 2^30 bytes fed and not read, or of one head kept |
| 19 | `HTTP1_E_WINDOW` | a `feed` window outside its buffer: the program's mistake, not the server's |

After an error the connection cannot be trusted: close it.

### Switching protocols

A request that asks the server to switch protocols, such as a WebSocket's
opening handshake, is written with `http1UpgradeRequestHead(method, target,
names, values, upgrade)`, which adds `Upgrade` and `Connection: Upgrade`
itself. Tell the parser before you feed it the answer: call `expectUpgrade()`
after `expect`. A 101 then answers `HTTP1_HEAD`, `HTTP1_END` and
`HTTP1_UPGRADE`, and `tunnelBytes()` answers whatever was fed past its head,
which is the new protocol's, not HTTP's. Any other answer reads as it would
without the call. It lasts one request: the next `expect` clears it, and it
does nothing once a response has begun. [WebSocket](websocket.md) shows the
whole handshake.

### Limits

`new Http1ResponseParser(maxStatusLine, maxHeaderBytes, maxHeaders, maxBody,
maxTrailerBytes)` takes every limit a server could push against. `maxBody` is
an `i64`; the rest are `i32`. A negative limit is taken as 0. What the parser
holds is what you fed and it has not handed out yet, which `buffered()`
answers: feed what the socket gave you, then drain `next()`, and the parser
never holds more than a line in progress.

Each response's reason phrase and fields are kept as strings in the arena
until your program resets it, at most `maxStatusLine + maxHeaderBytes` for
each response.

## Where next

- [Networking](networking.md) opens the sockets these bytes travel over.
- [The standard library](standard-library.md) lists every module.
