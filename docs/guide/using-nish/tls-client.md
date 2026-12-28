# TLS client

`nish/net/tls/client` speaks the client side of TLS 1.3 (RFC 8446), and of
[TLS 1.2](#tls-12) when you ask for it: it builds
the ClientHello, reads the server's flight, derives the keys and writes the
Finished. `nish/net/tls/record-client` wraps it in the record layer, so bytes
from a TCP socket go in and bytes to send come out, and once the handshake is
done application data flows both ways. Both are *sans-IO*: they never read a
socket or a clock, so you drive them from your own loop over
[`nish:net`](networking.md). They are written in Nish and imported like any
other library module
([`export` and `import`](../../reference/language/declarations.md#export-and-import)).

Most programs want neither directly: `nish/net/tls-tcp`'s `tlsConnect` opens
a TCP connection, runs the handshake, checks the server and hands you a
connected client (below). The rest of the page is for a program that drives
TLS from its own loop or over another transport.

## Connecting: `tlsConnect`

`tlsConnect(addr, serverName, alpn, timeoutMs)` blocks until the handshake
has ended or the time has run out. `addr` is the 18-byte address
[`nish:net`](networking.md) writes with `netAddress`; it is never looked up,
so resolve a name first with [`nish/net/dns`](networking.md#names-nishnetdns).
`serverName` is what the server is checked against and is sent as SNI unless
it is an IP literal; it is always yours, never taken from the address.

The first example on this page builds under the default, with no
opt-out: it tests each byte count against the room it gave the read, and
its total against a limit, before it adds them up.

<!-- nish:ok -->
```ts
import { netAddress } from "nish:net";
import { tlsConnect } from "nish/net/tls-tcp";

export const main = (): number => {
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", 8443);
  const client = tlsConnect(addr, "localhost", ["http/1.1"], 5000);
  if (!client.open()) {
    console.log(`no connection: ${client.failure()}`);
    return 1;
  }
  const text = "GET / HTTP/1.0\r\nHost: localhost\r\n\r\n";
  const request: u8[] = [];
  for (let i = 0; i < text.length; i++) {
    request.push(toU8(text.charCodeAt(i)));
  }
  if (client.writeAll(request, 0, request.length, 5000) < 0) {
    client.close();
    return 1;
  }
  const buf: u8[] = new Array<u8>(4096);
  let total = 0;
  let n = client.readWait(buf, 0, buf.length, 5000);
  while (n > 0) {
    // `readWait` answers at most the 4096 bytes of room it was given, so
    // these tests bound the sum.
    if (n > 4096 || total > 1000000000) {
      console.log("the response is larger than this example reads");
      client.close();
      return 1;
    }
    total = total + n;
    n = client.readWait(buf, 0, buf.length, 5000);
  }
  console.log(`read ${total} bytes, ended with ${n}`);
  client.close();
  return n === 0 ? 0 : 1;
};
```

The client it answers is a `TlsTcpClient`. `open()` says whether the
handshake finished; if not, `failure()` says why, and the socket is already
closed:

| `failure()` | Meaning |
| --- | --- |
| `-110` | the time ran out |
| `-111`, `-22`, other negatives | `nish:net`'s error from connecting or reading |
| `42` `bad_certificate` | no certificate, a leaf whose key is not P-256, P-384 or RSA of 2048 bits or more, a leaf that does not name the server you asked for, or a chain broken another way |
| `45` `certificate_expired` | a certificate in the chain is outside its validity |
| `48` `unknown_ca` | the chain does not reach a root you trust |
| `51` `decrypt_error` | the server's signature does not verify under its certificate's key |
| another alert | the server's own, such as `120` when it speaks none of your ALPN protocols |

`tlsConnect` returns only once the handshake's last flight is sent, so the
client is ready to write. A program with no loop of its own uses the two
waiting calls, each bounded by its own `timeoutMs`:

| Call | Answers |
| --- | --- |
| `writeAll(data, off, len, timeoutMs)` | `len` once the socket has taken every byte; `-110` if the time ran out (some may be sent, so close the client: writing the same bytes again would send them twice), `-104` if the connection failed during the call, `-32` once it is closed or had failed, `-22` for a window outside `data` |
| `readWait(buf, off, len, timeoutMs)` | the bytes read; `0` at the end of the server's stream (its close_notify); `-110` if nothing came in time (the connection stays usable); `-104` if it failed, which includes the TCP connection ending with no close_notify; `-32` once it is closed |

Both handle a KeyUpdate from the server on the way. Once open, `read`,
`write`, `keyUpdate`, `shutdown` and `close` answer as the `nish:net` calls
do without waiting (`read` and `write` answer `-11` when they would block,
and `read` answers `-32` after `close`; after `shutdown` the client does
not wait for the server's close_notify, and `readWait` answers `-32` once
its own is sent), and `interest()`, `readable()` and `writable()` let the
client join your own loop (`fd()` is its socket).

`tlsConnectWith(addr, config, trust, timeoutMs)` takes a whole
`TlsClientConfig` (to offer P-256, say) and the roots to trust; `tlsConnect`
reads the system's roots on every call, within its timeout, so a program that
connects often reads them once and passes them here. `new TlsTcpClient(addr,
config, trust)` starts the same connection without blocking, for a loop you
already run.

**The server is always checked.** Its signature must verify under its
certificate's key, and its chain must lead to a root you trust, with every
certificate on it valid now and the name you passed in the leaf's
subjectAltName (an IP address against its IP entries; the certificate's
common name is never read). `tlsConnect` trusts the system's roots
(`tlsClientSystemTrust()`, which honours `SSL_CERT_FILE` and
`SSL_CERT_DIR`).

To trust others, such as your own CA for a test server,
build the trust from their certificates with `new TlsClientTrust(roots)`
(each an `X509Certificate` from `nish/crypto/x509`), or from a
`nish/crypto/pki-roots` bundle with `tlsClientTrust(roots)`, and pass it to
`tlsConnectWith`. There is no option to skip the check: a server you cannot
authenticate is reached by trusting its root, never around it.

To stop trusting a key the roots still lead to, a CA's or a server's,
`tlsClientDistrustSpki(trust, hash)` adds the SHA-256 of its
subjectPublicKeyInfo: every connection made with that trust then refuses a
chain whose path holds a certificate with that key, with `bad_certificate`
([Distrusting a key](tls-certificates.md#distrusting-a-key)).

## Starting a handshake

A `TlsClientConfig` names the server (sent as SNI) and the ALPN protocols to
offer, in order of preference. A `TlsClient` takes the config and its
randomness: 32 random bytes for the ClientHello, a 32-byte private key for
each of x25519 and secp256r1, and a 64-byte ML-KEM-768 seed for the
X25519MLKEM768 share it offers first. Use fresh bytes from a secure random
source for every connection; the fixed bytes below are only for the example:

<!-- nish:ok -->
```ts
import { TLS_LEVEL_INITIAL } from "nish/net/tls";
import { TLS_CLIENT_STATE_WAIT_SERVER_HELLO, TlsClient, TlsClientConfig } from "nish/net/tls/client";

// `count` bytes counting up from `start`: at most 64 of them, from at most 192.
const bytes = (start: i32, count: i32): u8[] => {
  const out: u8[] = [];
  if (start < 0 || start > 192 || count < 0 || count > 64) {
    return out;
  }
  for (let k: i32 = 0; k < count; k++) {
    out.push(toU8(start + k));
  }
  return out;
};

export const main = (): number => {
  const config = new TlsClientConfig("example.com", ["h2", "http/1.1"]);
  const client = new TlsClient(config, bytes(1, 32), bytes(0x40, 32), bytes(0x60, 32), bytes(0x80, 64));
  if (client.start() !== 0) {
    return 1;
  }
  const hello: u8[] = client.takeOutput(TLS_LEVEL_INITIAL);
  console.log(`ClientHello: ${hello.length} bytes`);
  return client.state === TLS_CLIENT_STATE_WAIT_SERVER_HELLO ? 0 : 1;
};
```

`start` answers 0 or a TLS alert number; so does every `receive`. After the
ServerHello the client reads the server's encrypted flight at
`TLS_LEVEL_HANDSHAKE`, and `alpn()` gives the protocol the server picked.

## Over a socket

`TlsRecordClient` takes a started or fresh `TlsClient` and does the rest: the
records, the keys at the right record boundaries, alerts, KeyUpdate and
`close_notify`. Your loop asks it what it wants with `interest()`, whose bits
come from `nish/net/tls/record-server` (the server uses the same ones), except
`TLS_RECORD_AUTH`, which `nish/net/tls/record-client` exports:

- `TLS_RECORD_WANT_WRITE`: send `output[outputStart .. outputEnd)` and call
  `consume(sent)`.
- `TLS_RECORD_WANT_READ`: read the socket and hand the bytes to
  `receive(data, off, len)`.
- `TLS_RECORD_DATA`: `read(buf, off, len)` has application data, or the
  server's end of stream.
- `TLS_RECORD_AUTH`: the server's certificate and signature are waiting for
  your verdict (below).
- `TLS_RECORD_DONE`: the connection is over. If it failed (`state` is
  `TLS_RECORD_STATE_FAILED`), `failure()` says why: the alert the client sent,
  else the server's, else `internal_error` for a failure with no alert, such
  as the connection cut short. `alert` holds only the one the client sent.

`write(data, off, len)` sends application data once the handshake is done,
`keyUpdate(requestPeer)` rolls the keys, and `close()` sends `close_notify`.
A `close()` before the handshake is done also stops reading: the server's
records are dropped and the handshake's secrets are wiped. Once the connection
has failed, data you have not read is gone: `read` answers
`TLS_RECORD_RESET`.

## Checking the server

The handshake stops after the server's CertificateVerify, in
`TLS_CLIENT_STATE_WAIT_AUTH`, and nothing more is read until you decide.
`nish/net/tls/verify`'s `tlsClientAuthenticate(conn, trust, nowMs)` makes
that decision the way `TlsTcpClient` does: the signature under the leaf's
key, then the chain to a root in `trust` for the server's name at `nowMs`,
and the verdict sent. Use it unless you have your own check.

<!-- nish:ok -->
```ts
import { TLS_RECORD_AUTH, TlsRecordClient } from "nish/net/tls/record-client";
import { TlsClientTrust, tlsClientAuthenticate } from "nish/net/tls/verify";

export const decide = (conn: TlsRecordClient, trust: TlsClientTrust): i32 => {
  if ((conn.interest() & TLS_RECORD_AUTH) === 0) {
    return 0;
  }
  return tlsClientAuthenticate(conn, trust, toI64(Date.now()));
};

export const main = (): number => 0;
```

A check of your own has to do all of it: that the certificate chain leads
to a root you trust, that the leaf names the server, and that
`verifySignature()` is a valid signature of `verifyScheme()` over
`verifyContent()` under the leaf's key; `peerCertificates()` hands you the
chain, leaf first. Then call `authenticate(true)`, or `reject(alert)` to
fail the connection with that alert sent:

<!-- nish:ok -->
```ts
import { TLS_RECORD_AUTH, TlsRecordClient } from "nish/net/tls/record-client";

const BAD_CERTIFICATE: i32 = 42;

// Your chain and signature check goes here.
const trusted = (chain: u8[][]): boolean => chain.length > 0;

export const decide = (conn: TlsRecordClient): void => {
  if ((conn.interest() & TLS_RECORD_AUTH) !== 0) {
    if (trusted(conn.tls.peerCertificates())) {
      conn.authenticate(true);
    } else {
      conn.reject(BAD_CERTIFICATE);
    }
  }
};

export const main = (): number => 0;
```

`authenticate` answers 0 and `reject` the alert it sent; once the connection
has failed, both answer the alert that says why, never 0. A client that calls `authenticate(true)` without checking talks to
whoever answered, so never skip it.

## Client certificates

Some servers ask the client to prove who it is as well, which is often called
mutual TLS. It works over TLS 1.3 only. Give the client a certificate chain and its key, and it answers
such a server with them:

<!-- nish:ok -->
```ts
import { readFileSync } from "nish:fs";
import { netAddress } from "nish:net";
import { tlsConnectWith } from "nish/net/tls-tcp";
import { TlsClientConfig } from "nish/net/tls/client";
import { tlsClientCertificateFromPem } from "nish/net/tls/client-auth";
import { tlsClientSystemTrust } from "nish/net/tls/verify";

export const main = (): number => {
  const chainPem = readFileSync("client.pem");
  const keyPem = readFileSync("client.key");
  if (chainPem.isErr() || keyPem.isErr()) {
    console.log("client.pem or client.key cannot be read");
    return 1;
  }
  const own = tlsClientCertificateFromPem(chainPem.value, keyPem.value);
  if (own === null) {
    console.log("not a certificate and its unencrypted P-256 key");
    return 1;
  }
  const config = new TlsClientConfig("localhost", ["http/1.1"]);
  config.clientCertificate = own;
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", 8443);
  const client = tlsConnectWith(addr, config, tlsClientSystemTrust(), 5000);
  own.wipe();
  console.log(client.open() ? "connected" : `no connection: ${client.failure()}`);
  client.close();
  return 0;
};
```

`tlsClientCertificateFromPem` takes your certificate first and each issuer
after it, and an unencrypted P-256 key. It answers `null` when the chain
holds no certificate, a malformed one, or too many for one TLS message (65,536
bytes), or when the key is encrypted, is another kind of key or is not the first certificate's. It does
not check the certificate's dates or issuer, which the server judges. The
certificate is yours: one can serve many connections, and you call `wipe()`
after the last handshake that may send it.

A client with no certificate, or whose server accepts no signature it can make
(`ecdsa_secp256r1_sha256` is the only one), says so, and the server decides
whether to go on. The certificate is sent encrypted, and only after the server
itself has been checked.

**A refusal comes after the connection opens.** In TLS 1.3 the client is
finished before the server has read its certificate, so `open()` can be true
for a server that then refuses you. The next `readWait` answers `-104` and
`failure()` is the server's alert: `116` (`certificate_required`) when you sent
none and it insists.

With [`nish/net/fetch`](http-client.md), set the two paths instead, always
both. A file that cannot be read or a pair that does not match fails the fetch
with `HTTP_E_CLIENT_CERT` before it connects. An `http://` URL never reads the
two files, so a mistake in them shows on the first `https://` one. A redirect
to another origin is followed only with both `followRedirects` and
`crossOriginRedirects` set, and then without the certificate:

<!-- nish:ok -->
```ts
import { FetchSyncClient, HttpOptions, HttpRequest } from "nish/net/fetch";

export const main = (): number => {
  const options = new HttpOptions();
  options.clientCertPemPath = "client.pem";
  options.clientKeyPemPath = "client.key";
  const client = new FetchSyncClient(options);
  const res = client.fetch(new HttpRequest("GET", "https://localhost:8443/"));
  console.log(res === null ? client.errorText : `status ${res.status}`);
  client.close();
  return 0;
};
```

A `FetchSyncClient` reads the files once: after you replace them, `close()` it
and the next fetch reads them again. An async `fetch` reads them each time it
opens an https connection. With a `FetchPool`, async fetches share an HTTP/2
connection only when they name the same two files, and one that joins a shared
connection does not read them. After you replace both files, call
`pool.close()`: no later fetch joins a connection opened with the old pair.

## What it offers and refuses

The client offers the three TLS 1.3 cipher suites (AES-128-GCM, AES-256-GCM
and ChaCha20-Poly1305) and, by default, three groups: X25519MLKEM768 (the
post-quantum hybrid of ML-KEM-768 and X25519) first, with its share in the
first ClientHello, then X25519 and P-256 (`secp256r1`). A server that does not
speak X25519MLKEM768 asks for one of the others with a HelloRetryRequest,
which the client answers once; that costs one round trip. To skip it against
a server you know is classical, set the config's `groups` to
`[TLS_GROUP_X25519]` and its `shareGroup` to `TLS_GROUP_X25519` (`shareGroup`
must be one of `groups`). The client's fourth argument is the P-256 private
key and its fifth the ML-KEM seed. It refuses, with an
alert:

- **TLS 1.2 and older.** A server that cannot speak 1.3 fails the handshake,
  unless you turn [TLS 1.2](#tls-12) on. TLS 1.1 and older are always refused.
- **A bad key share.** An X25519 share that gives an all-zero secret, or a
  P-256 share that is not an uncompressed point on the curve, is
  `illegal_parameter`.
- **Resumption.** A NewSessionTicket is checked and dropped; every connection
  is a full handshake.

<a id="tls-12" style="scroll-margin-top: 65px"></a>

## TLS 1.2

Some servers have not moved to TLS 1.3. For those, the client can offer TLS 1.2
beside it. It is off by default, and a server that has both versions still
gives you TLS 1.3. Turn it on for the servers that need it, not for every
connection your program makes.

With [`nish/net/fetch`](http-client.md), set `minTlsVersion`:

<!-- nish:ok -->
```ts
import { FetchSyncClient, HttpOptions, HttpRequest, TLS_VERSION_1_2 } from "nish/net/fetch";

export const main = (): number => {
  const options = new HttpOptions();
  options.minTlsVersion = TLS_VERSION_1_2;
  const client = new FetchSyncClient(options);
  const res = client.fetch(new HttpRequest("GET", "https://localhost:8443/"));
  console.log(res === null ? client.errorText : `status ${res.status}`);
  client.close();
  return 0;
};
```

An async `fetch` takes the same options in its `RequestInit`. `minTlsVersion`
is `TLS_VERSION_1_3` by default, and a value that is neither of the two
constants means TLS 1.3 only.

On a client of your own, set `allowTls12` on the `TlsClientConfig`, for
`TlsTcpClient` or `TlsRecordClient`. After the handshake,
`client.conn.tls.version()` on a `TlsTcpClient`, or `conn.tls.version()` on a
`TlsRecordClient`, is the version the server picked: 0x0303 is TLS 1.2 and
0x0304 is TLS 1.3.

**What the server must have.** Only the safe part of TLS 1.2 is spoken:

- **Key exchange:** ECDHE over X25519 or P-256. A server with only RSA key
  exchange, finite-field DHE or P-384 is refused.
- **Cipher suites:** AES-128-GCM, AES-256-GCM or ChaCha20-Poly1305, under an
  ECDSA P-256 or an RSA certificate. A server with only CBC suites is refused.
- **Extensions:** the extended master secret (RFC 7627) and secure
  renegotiation (RFC 5746). A server that answers without either is refused.

There is no compression and no resumption, and the client never renegotiates. A
client certificate is never sent under TLS 1.2: a
server that asks is told there is none. The certificate is checked as it is under TLS
1.3: the chain, the name, the dates and the keys you distrust.

**Checking a TLS 1.2 server yourself.** The exchange differs in one way. The
server signs its key exchange, not a CertificateVerify, and the client checks
that signature itself when you accept the certificate. So under TLS 1.2, check
the chain with `nish/net/tls/verify`'s `tlsClientChain`, then call
`authenticate(true)`, whose answer is 0 or the alert that refused the
signature. Do not use `tlsClientAuthenticate` there: it refuses a server that
signs with RSA PKCS#1 v1.5, which TLS 1.2 allows. `TlsTcpClient` does this for
you.
