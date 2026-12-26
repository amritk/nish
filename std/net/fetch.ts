/**
 * `nish/net/fetch` — an HTTP client, over HTTP/1.1 and HTTP/2.
 * `fetchSync(request, options)` is the blocking one for command-line programs:
 * it dials, sends, and answers the response's head with a reader for its body,
 * and a `FetchSyncClient` does the same while keeping one connection alive
 * between fetches. `await fetch(url, init)` is the async one: it parks its task
 * on `nish:async` instead of the thread, so `awaitAll(fetch(a), fetch(b))`
 * overlaps the two.
 *
 *     import { fetch } from "nish/net/fetch";
 *
 *     const r = await fetch("http://127.0.0.1:8080/health");
 *     if (r.isOk()) {
 *       const body: string = r.value.text();
 *     }
 *
 * **The async `fetch`** answers a `Result`: a `FetchResponse` whose body was
 * read whole before it answered (up to `maxBodyBytes`, 256 MiB by default,
 * else `HTTP_E_BODY_TOO_LARGE`), or a `FetchError` with the `HTTP_E_*` code.
 * The name lookup, the connect, the TLS handshake, every write and every
 * read wait on the executor, so a slow resolver or server stalls only its own
 * task. An `https://` URL is checked as `fetchSync` checks it: the caller's
 * roots or the system's, the host name and the wall clock, with no setting
 * that skips it.
 *
 * A `FetchPool` handed in through `RequestInit.pool` keeps idle http
 * connections per route, capped, and runs concurrent https fetches of one
 * origin over one shared HTTP/2 connection; an https connection that speaks
 * HTTP/1.1 is closed after its fetch, never pooled. Policy, proxies, redirects
 * and error codes are the shared code below, so both clients behave alike. It
 * does not run under `--emit-ts`.
 *
 *     import { HttpOptions, HttpRequest, HttpResponse, fetchSync } from "nish/net/fetch";
 *
 *     const req = new HttpRequest("GET", "http://example.com/");
 *     req.header("Accept", "application/json");
 *     const res: HttpResponse | null = fetchSync(req, new HttpOptions());
 *     if (res !== null) {
 *       const body: u8[] | null = res.body.readAll(1048576);
 *     }
 *
 * **It blocks the thread** at every step, the way a CLI wants it to: the
 * lookup, the connect, each write and each read. A server, which must not
 * stall every connection for one slow peer, drives `nish/net/http1-client-codec`'s
 * parser from its own loop instead.
 *
 * Every wait is bounded: `connectTimeoutMs` for the lookup and the connect
 * (one budget across every address the name has), `readTimeoutMs` for each
 * wait on the peer, and `totalTimeoutMs`, when set, for the whole fetch,
 * redirects and body included. Only the last of them ends a fetch whose
 * server drips one byte a second, or answers with HTTP/2 PING frames alone:
 * each byte starts `readTimeoutMs` again. On a connection that several async
 * fetches share, only a fetch's own frames do; one still waiting for a stream
 * of it starts again with every byte that comes while another's request is on
 * it, and when that request ends.
 *
 * **HTTP/2** is offered on every https connection, by ALPN beside `http/1.1`,
 * and spoken when the server picks it (`nish/net/http2-client`): one stream
 * per fetch, the same response, options and error codes. `fetchSync` runs one
 * at a time on its connection, and async fetches share one through a
 * `FetchPool`. Clear
 * `HttpOptions.http2` to offer `http/1.1` alone. An http URL is always
 * fetched over HTTP/1.1. A request the server says it did not process
 * (`REFUSED_STREAM`, or a `GOAWAY` below its stream) is sent once more on a
 * fresh connection, whatever its method (RFC 9113 §8.7).
 *
 * **Framing is the parser's.** An HTTP/1.1 head is written by
 * `http1RequestHead` and every byte read goes through `Http1ResponseParser`, so
 * a value holding a CR or LF is refused rather than sent, and every
 * response-smuggling shape is refused with the parser's own code (see
 * `docs/security/http1-client-codec.md`). A request over HTTP/2 passes the same
 * head check first.
 *
 * **Keep-alive** holds one connection, to the last origin (or proxy) used. A
 * fetch to the same place reuses it once the last body has been read to its
 * end; a fetch while a body is unread closes it, and the old reader answers an
 * error. "The same place" is the origin, the proxy with its credentials, and
 * for https the trust roots and distrusted keys the server was checked against:
 * a fetch that differs in any of them, in its outbound policy or in
 * `maxHeaderBytes` or `maxBodyBytes`, opens its own.
 *
 * A reused connection the server closed while it sat idle is the one failure a
 * client cannot avoid, so a request with an idempotent method that fails on it
 * before any response byte arrives is sent once more on a fresh connection
 * (RFC 9110 §9.2.2). A POST is sent twice only when an HTTP/2 server says it
 * did not process the first.
 *
 * **Redirects** are not followed unless `followRedirects` is set, and then
 * only to the same origin unless `crossOriginRedirects` is set too. A hop to
 * another origin drops `Authorization`, `Proxy-Authorization`, `Cookie` and
 * the caller's `Host`; a hop from https to http is always refused; 303 turns
 * any method but HEAD into a GET without a body, as do 301 and 302 after a
 * POST, and 307 and 308 keep the method and the body (RFC 9110 §15.4). Past
 * `maxRedirects` hops the fetch fails.
 *
 * **Proxies** come from the environment when `useEnvProxy` is set:
 * `http_proxy` (or `HTTP_PROXY`), `https_proxy` (or `HTTPS_PROXY`) and
 * `no_proxy` (or `NO_PROXY`), the lower-case name first. `HTTP_PROXY` is
 * ignored when `REQUEST_METHOD` is set, since a CGI program finds a request's
 * `Proxy:` header there under that name (the "httpoxy" hole). Only an
 * `http://` proxy is accepted. An http request goes to it in absolute form; an
 * https one goes through a `CONNECT` tunnel.
 *
 * **Content codings** are left alone unless `decodeContent` is set: the body
 * is then the bytes the server sent, whatever `Content-Encoding` says. With it
 * set a request asks for gzip and deflate, unless the caller sent its own
 * `Accept-Encoding`, and a body in either is decoded as it is read. The body
 * cap bounds the decoded bytes as well as the ones on the wire, so a few
 * kilobytes that decode to gigabytes are refused at the cap; a corrupt or
 * cut-short stream is an error and never a short body; and any other coding,
 * or two stacked, is refused rather than handed over undecoded. The header
 * fields stay as they came, so `Content-Length` counts the encoded bytes.
 *
 * Every failure answers null with a distinct `HTTP_E_*` code in the client's
 * `error` and a sentence in `errorText`; a body reader answers the code
 * negated.
 *
 * Private helpers share the importing program's flat symbol namespace
 * (`docs/wp26-stdlib.md` §3e), which is why each one carries the module's name.
 *
 * Written from RFC 9110, RFC 9112 and RFC 9113, not ported from another implementation.
 */
import { base64EncodeIfFits } from "nish/base64"
import { equalBytes, tryCopyBytes } from "nish/bytes"
import { adler32Range, Crc32 } from "nish/compress/checksum"
import {
  DEFLATE_ERR_OUTPUT_LIMIT,
  DEFLATE_ERR_TRAILING,
  DEFLATE_ERR_TRUNCATED,
  DEFLATE_ERR_WINDOW,
  INFLATE_DONE,
  INFLATE_NEED_INPUT,
  INFLATE_NEED_OUTPUT,
  Inflater,
} from "nish/compress/deflate"
import { GZIP_END, GZIP_ERR_CRC, GZIP_ERR_HEADER, GZIP_ERR_SIZE, GZIP_NEED_INPUT } from "nish/compress/gzip"
import { ZLIB_ERR_ADLER, ZLIB_ERR_DICTIONARY } from "nish/compress/zlib"
import {
  HTTP1_BODY,
  HTTP1_CLOSED,
  HTTP1_END,
  HTTP1_ERROR,
  HTTP1_HEAD,
  HTTP1_NEED_MORE,
  HTTP1_UPGRADE,
  http1Text,
} from "nish/net/http1-codec"
import {
  HTTP1_E_BODY_LIMIT,
  HTTP1_E_TRUNCATED,
  HTTP1_INFORMATIONAL,
  HTTP1_MAX_INFORMATIONAL,
  Http1ResponseParser,
  http1RequestHead,
} from "nish/net/http1-client-codec"
import {
  H2_CLIENT_AGAIN,
  H2_CLIENT_CLOSED,
  H2_CLIENT_DATA,
  H2_CLIENT_ERROR,
  H2_CLIENT_GOAWAY,
  H2_CLIENT_NEED_MORE,
  H2_CLIENT_RESET,
  H2_CLIENT_RESPONSE,
  H2_CLIENT_TRAILERS,
  H2_CLIENT_WINDOW,
  Http2ClientConfig,
  Http2ClientConnection,
} from "nish/net/http2-client"
import { H2_CANCEL, H2_NO_ERROR } from "nish/net/http2-frame"
import {
  HTTP_CODING_DEFLATE,
  HTTP_CODING_GZIP,
  HTTP_CODING_IDENTITY,
  httpTryContentEncoding,
} from "nish/net/http-compress"
import { HttpFields, httpFieldBytes } from "nish/net/http-fields"
import { Url, urlDecode, urlDefaultPort, urlOrigin, urlParse, urlResolve } from "nish/net/url"
import { DnsClient, dnsLoadSystem, dnsLookupWith, resolveHost } from "nish/net/dns"
import { DnsConfig, DnsHosts, dnsParseAddress } from "nish/net/dns-config"
import { DNS_ADDRESS_BYTES } from "nish/net/dns-message"
import {
  DNS_RESOLVE_MAX_ADDRESSES,
  DNS_RESOLVE_PENDING,
  DNS_RESOLVE_TIMEOUT,
  DnsResolver,
} from "nish/net/dns-resolver"
import { OutboundPolicy, outboundAddressText, outboundFilter, outboundHostAllowed } from "nish/net/outbound"
import {
  connectResult,
  NET_UNIX_STREAM,
  netClose,
  netRead,
  netShutdown,
  netWrite,
  pollAdd,
  pollCreate,
  pollModify,
  pollRemove,
  pollWait,
  tcpConnect,
  unixSocketPair,
} from "nish:net"
import { cancelled, readable, readableWithin, sleep, writable, writableWithin } from "nish:async"
import { wrappingAdd } from "nish:unsafe"
import { getenv, monotonicNanos, wallClockNanos } from "nish:process"
import { MLKEM768_SEED_SIZE } from "nish/crypto/mlkem"
import { PkiRoots, pkiLoadRoots, pkiLoadSystemRoots } from "nish/crypto/pki-roots"
import { TlsClient, TlsClientConfig, tlsClientIsIpLiteral } from "nish/net/tls/client"
import { TLS_RECORD_AUTH, TlsRecordClient } from "nish/net/tls/record-client"
import { TLS_RECORD_AGAIN, TLS_RECORD_STATE_FAILED, TLS_RECORD_STATE_OPEN } from "nish/net/tls/record-server"
import { TlsClientTrust, tlsClientDistrustSpki, tlsClientTrust, tlsClientVerdict } from "nish/net/tls/verify"

/** No error. */
export const HTTP_E_NONE: i32 = 0
/** The request's URL is not an absolute http or https URL. */
export const HTTP_E_URL: i32 = 1
/** The host's name could not be looked up, or has no address. */
export const HTTP_E_DNS: i32 = 2
/** Every address of the host refused the connection, or could not be reached. */
export const HTTP_E_REFUSED: i32 = 3
/** No address of the host answered within `connectTimeoutMs`. */
export const HTTP_E_CONNECT_TIMEOUT: i32 = 4
/** The server sent nothing, or took nothing, for `readTimeoutMs`. */
export const HTTP_E_READ_TIMEOUT: i32 = 5
/** The fetch ran past `totalTimeoutMs`. */
export const HTTP_E_TOTAL_TIMEOUT: i32 = 6
/**
 * The response broke HTTP/1.1 or HTTP/2, or, with `decodeContent`, its gzip or deflate
 * body is corrupt or cut short; `errorText` names the parser's or decoder's code.
 */
export const HTTP_E_PROTOCOL: i32 = 7
/** A redirect past `maxRedirects`. */
export const HTTP_E_TOO_MANY_REDIRECTS: i32 = 8
/** A redirect to another origin, from https to http, or to a URL that is not http or https. */
export const HTTP_E_REDIRECT_REFUSED: i32 = 9
/** A body over `maxBodyBytes`, as sent or as decoded, or over the limit given to `readAll`. */
export const HTTP_E_BODY_TOO_LARGE: i32 = 10
/** The proxy answered its CONNECT with something other than 2xx. */
export const HTTP_E_PROXY_REFUSED: i32 = 11
/** The TLS handshake or a TLS record failed. */
export const HTTP_E_TLS: i32 = 12
/** The server's certificate chain was not accepted for its host. */
export const HTTP_E_CERTIFICATE: i32 = 13
/** The request itself was refused before a byte was sent: a bad method, header or target. */
export const HTTP_E_REQUEST: i32 = 14
/** A socket call failed, or the server closed the connection before it answered. */
export const HTTP_E_IO: i32 = 15
/** A proxy setting that is not an `http://` URL with a host. */
export const HTTP_E_PROXY: i32 = 16
/** The outbound policy refused the URL's host or every address it resolved to. */
export const HTTP_E_BLOCKED: i32 = 17
/** The async fetch's task was cancelled (`nish:async`'s `cancel`, or a deadline set with `cancelAfter`). */
export const HTTP_E_CANCELLED: i32 = 18
/** With `decodeContent`, a body in a coding other than gzip or deflate, or in more than one. */
export const HTTP_E_CONTENT_CODING: i32 = 19
/** A fetch that would have waited for a stream of its pool's HTTP/2 connection, with `maxParked` already waiting. */
export const HTTP_E_POOL_FULL: i32 = 20

/** A typed zero: a bare literal is an `f64` under `--number-mode f64`. */
const HTTP_CLIENT_ZERO: i32 = 0
/** The read size `drain` asks a body for. */
const HTTP_CLIENT_DRAIN_CHUNK: i32 = 4096

/** The size of the client's read buffer: one netRead fills at most this. */
const HTTP_CLIENT_READ_BYTES: i32 = 16384
/** The most header fields a response may carry. */
const HTTP_CLIENT_MAX_HEADERS: i32 = 256
/** What HTTP/2's size of a header section has over HTTP/1.1's: 32 bytes for each field, `:status` and one to spare. */
const HTTP_CLIENT_H2_OVERHEAD: i64 = toI64(8256)
/** The most reads a kept HTTP/2 connection is given to say what it said while idle. */
const HTTP_CLIENT_IDLE_READS: i32 = 16
/** The most body bytes a redirect may carry and still leave its connection kept. */
const HTTP_CLIENT_DRAIN_BYTES: i32 = 65536
/** The port a proxy URL without one is dialled on, as curl does. */
const HTTP_CLIENT_PROXY_PORT: i32 = 1080
/** The bytes a lookup's answer array holds: every address it may give, `DNS_ADDRESS_BYTES` each. */
const HTTP_CLIENT_ADDRESS_ROOM: i32 = DNS_RESOLVE_MAX_ADDRESSES * DNS_ADDRESS_BYTES
/** The longest single poll wait, so a deadline far away never overflows an `i32` of milliseconds. */
const HTTP_CLIENT_MAX_WAIT_MS: i64 = 3600000
/** Nanoseconds in a millisecond. */
const HTTP_CLIENT_NS_PER_MS: i64 = 1000000
/** The largest body the async fetch can hold in one array, whatever `maxBodyBytes` says. */
const HTTP_CLIENT_ASYNC_BODY_MAX: i64 = 2147483647
/** A deadline that never comes: 146 years of monotonic nanoseconds, far below the overflow of a sum with a timeout. */
const HTTP_CLIENT_NEVER: i64 = 4611686018 * 1000000000
/** 2^62 - 1, over `HTTP_CLIENT_NEVER` and so over any deadline: so that adding a timeout to one cannot overflow. */
const HTTP_CLIENT_LOW62: i64 = 2147483648 * 2147483648 - 1
/** netRead's and netWrite's answer when the socket has nothing ready. */
const HTTP_CLIENT_WOULD_BLOCK: i32 = -11
/** pollAdd's events: readable, writable. */
const HTTP_CLIENT_READABLE: i32 = 1
const HTTP_CLIENT_WRITABLE: i32 = 2
/** The size of the client random and of each ephemeral private key a TLS handshake draws. */
const HTTP_CLIENT_TLS_KEY_BYTES: i32 = 32
/** The longest an async lookup sleeps between checks of its sockets, in milliseconds. */
const HTTP_CLIENT_DNS_SLICE_MS: i32 = 16
/**
 * The async lookup's answer when it cannot wait on its own sockets (its poll
 * loop could not be made or polled, or its task's sleep failed): below every
 * `DNS_*` code, so it never reads as one of the resolver's.
 */
const HTTP_CLIENT_LOOKUP_WAIT: i32 = -1000

/**
 * A short name for an `HTTP_E_*` code, for messages: "dns", "read timeout",
 * ... A fetch's `errorText` starts with it.
 *
 * @param code An `HTTP_E_*` code, such as a client's `error`.
 * @returns The code's name, "none" for `HTTP_E_NONE`, or "unknown" for a number that is no code.
 */
export const httpErrorName = (code: i32): string => {
  // Indexed by code: the order of the HTTP_E_* constants above.
  const names: string[] = [
    "none",
    "url",
    "dns",
    "refused",
    "connect timeout",
    "read timeout",
    "total timeout",
    "protocol",
    "too many redirects",
    "redirect refused",
    "body too large",
    "proxy refused",
    "tls",
    "certificate",
    "request",
    "io",
    "proxy",
    "blocked",
    "cancelled",
    "content coding",
    "pool full",
  ]
  return code >= 0 && code < toI32(names.length) ? names[code] : "unknown"
}

/**
 * One request: a method, an absolute `http://` or `https://` URL, header
 * fields in the order they are sent, and an optional body. A `Host` field is
 * added from the URL unless the caller gives one, and `Content-Length` from
 * the body, so a caller never frames the body itself. Userinfo in the URL is
 * not sent anywhere: a program that means to authenticate sets its own
 * `Authorization` field, so a password is never sent by accident.
 */
export class HttpRequest {
  /** The request method, sent as given, such as `GET` or `POST`. */
  method: string
  /** The absolute URL the request is sent to. */
  url: string
  /** The header field names, in the order they are sent. */
  names: string[]
  /** The header field values, each beside its name in `names`. */
  values: string[]
  /** Null for no body at all; an empty array sends `Content-Length: 0`. */
  body: u8[] | null = null

  /**
   * A request with no header fields and no body.
   * @param method The request method, such as `GET`.
   * @param url The absolute `http://` or `https://` URL to send it to.
   */
  constructor(method: string, url: string) {
    this.method = method
    this.url = url
    this.names = []
    this.values = []
  }

  /**
   * Appends one header field; nothing is checked until the request is written.
   * @param name The field name.
   * @param value The field value; one holding a CR or LF makes the fetch fail.
   */
  header(name: string, value: string): void {
    this.names.push(name)
    this.values.push(value)
  }
}

/**
 * How a client behaves. Every field has a default meant for a CLI talking to
 * an API; raise `maxBodyBytes` to download something large, and set
 * `readTimeoutMs` to 0 for an event stream that may be quiet for a long time.
 */
export class HttpOptions {
  // Declared widest first, so no byte of a value is padding.
  /**
   * 256 MiB by default; a body past it fails with `HTTP_E_BODY_TOO_LARGE`.
   * With `decodeContent` it bounds the decoded bytes too.
   */
  maxBodyBytes: i64 = 268435456
  /** A PEM file of the roots an https server's chain must end at; null for the system's. */
  rootsPemPath: string | null = null
  /**
   * Keys no https server's chain may hold, each the SHA-256 of a
   * certificate's subjectPublicKeyInfo DER, 32 bytes: a chain with a leaf,
   * intermediate or root whose key is listed fails with `HTTP_E_CERTIFICATE`
   * (`tlsClientDistrustSpki`). Null, the default, for none; a hash of
   * another length fails every https fetch rather than being skipped.
   */
  distrustSpkiSha256: u8[][] | null = null
  /**
   * For a URL the program did not choose: only the addresses and hosts the
   * policy allows are reached, no proxy is used, and its caps apply (see
   * `nish/net/outbound`). Null for none.
   */
  outbound: OutboundPolicy | null = null
  /**
   * The resolver settings a name is looked up with, as `dnsParseResolvConf`
   * fills them; null reads `/etc/resolv.conf`. `/etc/hosts` is consulted
   * either way. Only read, so one config can serve many fetches.
   */
  dns: DnsConfig | null = null
  /** The budget for the lookup and the connect together; 0 or less for none but the total. */
  connectTimeoutMs: i32 = 10000
  /** The longest wait for the server to send or take a byte, started again by each one; 0 or less for none. */
  readTimeoutMs: i32 = 30000
  /** The budget for a whole fetch, its body included; 0 or less for none. */
  totalTimeoutMs: i32 = 0
  /** The most redirect hops one fetch follows; past them the fetch fails. */
  maxRedirects: i32 = 5
  /** The status line and the header section, each at most this, counted as HTTP/1.1 writes them. */
  maxHeaderBytes: i32 = 65536
  /** Follow a redirect rather than answer it; only to the same origin unless `crossOriginRedirects` is set. */
  followRedirects: boolean = false
  /** Let a followed redirect go to another origin (see the module comment). */
  crossOriginRedirects: boolean = false
  /** Read the proxy settings from the environment (see the module comment). */
  useEnvProxy: boolean = true
  /**
   * Ask for gzip and deflate and decode the answer's body (see the module
   * comment). A caller's own `Accept-Encoding` is sent as it is: an answer in
   * gzip or deflate is still decoded, and one in any other coding fails with
   * `HTTP_E_CONTENT_CODING`.
   */
  decodeContent: boolean = false
  /**
   * Offer HTTP/2 to an https server beside HTTP/1.1, and speak it when the
   * server picks it in the TLS handshake (see the module comment). Clear it to
   * stay on HTTP/1.1. Plain http is HTTP/1.1 either way.
   */
  http2: boolean = true
}

/**
 * A response's head, as the server sent it, and a reader for its body. `url`
 * is the URL that answered, which differs from the request's after a redirect.
 * `names` are lower-cased and in the order they arrived, beside `values`.
 */
export class HttpResponse {
  /** The status code, such as 200. */
  status: i32 = 0
  /** The reason phrase the server sent beside the status. */
  reason: string = ""
  /** The URL that answered, which differs from the request's after a redirect. */
  url: string = ""
  /** The header field names, lower-cased, in the order they arrived. */
  names: string[]
  /** The header field values, each beside its name in `names`. */
  values: string[]
  /** The reader for the response's body. */
  body: HttpBodyReader

  /**
   * A response with no status and no fields yet; the client fills them in.
   * @param body The reader for the body that follows the head.
   */
  constructor(body: HttpBodyReader) {
    this.names = []
    this.values = []
    this.body = body
  }

  /**
   * The first value of the field `name`, in any case.
   * @param name The field name to look for.
   * @returns The value, or null when the response has no such field.
   */
  header(name: string): string | null {
    return httpClientField(this.names, this.values, name)
  }
}

/**
 * A response's body, read as it arrives: de-chunked, bounded by
 * `maxBodyBytes`, and ending where the framing says it ends, so a cut-short
 * body is an error and never taken for a whole one. It reads through the
 * client that made it, and only until that client starts its next fetch.
 */
export class HttpBodyReader {
  /** The client that made the response; it carries the connection the body arrives on. */
  client: FetchSyncClient
  private generation: i32

  /**
   * A reader for the body of one response.
   * @param client The client that made the response.
   * @param generation The client's response number, so a reader stops reading once the client moves on.
   */
  constructor(client: FetchSyncClient, generation: i32) {
    this.client = client
    this.generation = generation
  }

  /**
   * Up to `n` body bytes into `buf[off ..]`: how many (at least one), 0 at
   * the end of the body, or a negated `HTTP_E_*` code, the client's
   * `errorText` saying why. It waits for at least one byte, no more, so an
   * event stream is read event by event. A window outside `buf` panics; an
   * empty one answers 0 at once, reading nothing, so 0 means the end only
   * when `n` is positive.
   * @param buf Where the body bytes are written.
   * @param off Where in `buf` the first byte goes.
   * @param n The most bytes to read.
   * @returns How many bytes were read, 0 at the end of the body, or a negated `HTTP_E_*` code.
   */
  read(buf: u8[], off: i32, n: i32): i32 {
    if (off < 0 || n < 0 || toI64(off) + toI64(n) > toI64(buf.length)) {
      panic("HttpBodyReader.read: the window is outside the buffer")
    }
    if (n === 0) {
      return 0
    }
    return this.client.readContent(this.generation, buf, off, n)
  }

  /**
   * The rest of the body in one array, or null on an error or once it passes
   * `limit` bytes (`HTTP_E_BODY_TOO_LARGE`, and the connection is closed).
   * @param limit The most body bytes to accept.
   * @returns The body, or null on an error or a body past `limit`.
   */
  readAll(limit: i32): u8[] | null {
    // Built by `push`, so no length is computed for `new Array`.
    const out: u8[] = []
    const chunk: u8[] = new Array<u8>(HTTP_CLIENT_READ_BYTES)
    let n: i32 = this.client.readContent(this.generation, chunk, HTTP_CLIENT_ZERO, HTTP_CLIENT_READ_BYTES)
    while (n > 0) {
      // In i64, where two i32 values cannot wrap.
      if (toI64(n) > toI64(limit) - toI64(out.length)) {
        this.client.refuseBody(limit)
        return null
      }
      for (let i: i32 = 0; i < n && i < toI32(chunk.length); i += 1) {
        out.push(chunk[i])
      }
      n = this.client.readContent(this.generation, chunk, HTTP_CLIENT_ZERO, HTTP_CLIENT_READ_BYTES)
    }
    if (n < 0) {
      return null
    }
    return out
  }
}

/**
 * A client: the options, the proxy settings, and at most one open
 * connection, kept between fetches. Not for two threads at once.
 */
export class FetchSyncClient {
  // Declared widest first, so no byte of a client is padding.
  /** The options every fetch through this client follows. */
  options: HttpOptions
  /** A sentence saying why the last failure happened, for a log; "" after a fetch that answered. */
  errorText: string = ""
  /** The proxy settings in use; "" for none. `setProxies` replaces them. */
  private httpProxy: string = ""
  private httpsProxy: string = ""
  private noProxy: string = ""
  /** Where `fd` leads: an origin, or the proxy an http request went through. */
  private route: string = ""
  /** The outbound policy `fd` was dialled under; a connection is reused only under the same one. */
  private routePolicy: OutboundPolicy | null = null
  /** `maxBodyBytes`, or the policy's where lower, as it was when the connection opened. */
  private openBodyBytes: i64 = 0
  private parser: Http1ResponseParser
  /** The TLS connection over `fd` to an https origin; null over plain http. */
  private tls: TlsRecordClient | null = null
  /** The HTTP/2 connection inside `tls` when the server picked h2; null for HTTP/1.1. */
  private h2: HttpClientH2 | null = null
  /** The roots an https server's chain must end at, read on the client's first https fetch. */
  private trust: TlsClientTrust | null = null
  /** The `rootsPemPath` that `trust` was read from, and a copy of the hashes it distrusts. */
  private trustPath: string | null = null
  private trustHashes: u8[][] = []
  private ready: i32[]
  private rbuf: u8[]
  /** Where TLS application data is read before the parser takes it; empty until the first https connection. */
  private plain: u8[]
  /** What holds the latest response's unread body bytes: the parser's own array or the HTTP/2 connection's. */
  private pend: u8[]
  /** Where a redirect's body is thrown away and a coded one is staged; empty until the first of either. */
  private sink: u8[]
  /** What the latest response's body is decoded with; null until the first fetch with `decodeContent`. */
  private decoder: HttpClientDecoder | null = null
  /** The fetch's end in monotonic nanoseconds; `HTTP_CLIENT_NEVER` for none. */
  private deadline: i64 = 0
  /** The last failure's `HTTP_E_*` code; `HTTP_E_NONE` after a fetch that answered. */
  error: i32 = 0
  /** `maxHeaderBytes` as it was when the connection opened. */
  private openHeaderBytes: i32 = 0
  private fd: i32 = -1
  /** The fd registered in `loop`, and for what. */
  private loop: i32 = -1
  private watched: i32 = -1
  private watchedEvents: i32 = 0
  /** Counts responses; a reader reads only while its own is the open one. */
  private generation: i32 = 0
  /** How the latest response's body failed, `HTTP_E_NONE` while it has not; its reader answers it again. */
  private bodyError: i32 = 0
  /** Where the latest response's unread body bytes start in `pend`, and how many. */
  private pendOff: i32 = 0
  private pendLen: i32 = 0
  /** Whether `fd` has carried a response before the one in flight. */
  reused: boolean = false
  /** Whether any byte of the response in flight has arrived. */
  private gotByte: boolean = false
  /** Whether the failure in hand was the connection going away, which a retry may cure. */
  private lost: boolean = false
  /** Whether an HTTP/2 server left the request unprocessed, so that sending any method again is safe. */
  private unprocessed: boolean = false
  /** Whether the latest response's body is unread. */
  private bodyOpen: boolean = false
  /** Whether the latest response's body is read through `decoder`. */
  private coded: boolean = false
  /** Whether this is `fetchSync`'s client, closed whole once its one body is done with. @internal */
  once: boolean = false

  /**
   * A client with no connection open yet, its proxy settings read from the
   * environment when `useEnvProxy` is set.
   * @param options How every fetch through the client behaves.
   */
  constructor(options: HttpOptions) {
    this.options = options
    this.parser = httpClientParser(options)
    this.ready = new Array<i32>(8)
    this.rbuf = new Array<u8>(HTTP_CLIENT_READ_BYTES)
    this.plain = []
    this.pend = []
    this.sink = []
    const proxies: string[] = httpClientEnvProxies(options)
    this.httpProxy = proxies[0]
    this.httpsProxy = proxies[1]
    this.noProxy = proxies[2]
  }

  /**
   * Replaces the proxy settings, as the three variables would set them; "" for none.
   * @param httpProxy The proxy for http URLs, as `http_proxy` would give it.
   * @param httpsProxy The proxy for https URLs, as `https_proxy` would give it.
   * @param noProxy The hosts reached without a proxy, as `no_proxy` would list them.
   */
  setProxies(httpProxy: string, httpsProxy: string, noProxy: string): void {
    if (httpsProxy !== this.httpsProxy) {
      // A tunnel was opened with the old setting's credentials, which its route leaves out.
      this.route = ""
    }
    this.httpProxy = httpProxy
    this.httpsProxy = httpsProxy
    this.noProxy = noProxy
  }

  /**
   * Sends `req` and answers the response once its head is in, following
   * redirects as the options say; null on a failure, with `error` and
   * `errorText` set. The body is read through the response's `body` before
   * the next fetch.
   * @param req The request to send.
   * @returns The response, its body still to be read, or null on a failure.
   */
  fetch(req: HttpRequest): HttpResponse | null {
    this.error = HTTP_E_NONE
    this.errorText = ""
    if (this.bodyOpen) {
      // An unread body is still on the wire ahead of the next response.
      this.drop()
    }
    // A generation is only compared for equality, so it counts mod 2^32: a
    // wrap after 2^32 responses is the counter's answer, not an overflow.
    this.generation = wrappingAdd(this.generation, 1)
    this.deadline = httpClientDeadline(this.options)
    const fault: HttpClientFault = new HttpClientFault()
    let url: Url | null = httpClientTarget(req.url, this.options, fault)
    if (url === null) {
      this.fail(fault.code, fault.message)
      return null
    }
    const hop: HttpClientHop = new HttpClientHop(req.method, req.body, req.names, req.values)
    while (url !== null) {
      const res: HttpResponse | null = this.exchange(url, hop.method, hop.names, hop.values, hop.body)
      if (res === null) {
        return null
      }
      const location: string | null = res.header("location")
      if (!this.options.followRedirects || location === null || !httpClientIsRedirect(res.status)) {
        return res
      }
      const next: Url | null = httpClientRedirect(hop, this.options, url, res.status, location, fault)
      if (next === null) {
        return this.refuse(fault.code, fault.message)
      }
      this.drain()
      url = next
    }
    return null
  }

  /** Closes the connection; the client can still fetch, on a new one. */
  close(): void {
    this.drop()
    if (this.loop >= 0) {
      netClose(this.loop)
      this.loop = -1
    }
  }

  /**
   * One request and its response's head, on the kept connection when it
   * leads to the same place, once more on a fresh one when a kept connection
   * turns out to be gone (see the module comment).
   */
  private exchange(
    url: Url,
    method: string,
    names: string[],
    values: string[],
    body: u8[] | null
  ): HttpResponse | null {
    for (let attempt: i32 = 0; attempt < 2; attempt += 1) {
      if (!this.open(url)) {
        return null
      }
      const res: HttpResponse | null = this.send(url, method, names, values, body)
      if (res !== null) {
        return res
      }
      const retry: boolean =
        attempt === 0 &&
        (this.unprocessed || (this.reused && this.lost && !this.gotByte && httpClientIdempotent(method)))
      this.drop()
      if (!retry) {
        return null
      }
      this.error = HTTP_E_NONE
      this.errorText = ""
    }
    return null
  }

  /**
   * Makes `fd` a connection to where `url` goes: the kept one when it leads
   * there, else a new one, through a proxy when the settings say so. False on
   * a failure, with the error set.
   */
  private open(url: Url): boolean {
    const fault: HttpClientFault = new HttpClientFault()
    const way: HttpClientRoute | null = httpClientRoute(
      url,
      this.options,
      this.httpProxy,
      this.httpsProxy,
      this.noProxy,
      fault
    )
    if (way === null) {
      this.fail(fault.code, fault.message)
      return false
    }
    const proxy: Url | null = way.proxy
    const port: i32 = way.port
    const route: string = way.route
    if (
      this.fd >= 0 &&
      this.route === route &&
      httpClientSamePolicy(this.routePolicy, this.options.outbound) &&
      this.sameLimits() &&
      (this.h2 === null || this.options.http2) &&
      (this.tls === null || this.trusted()) &&
      this.quiet()
    ) {
      this.reused = true
      return true
    }
    this.drop()
    this.reused = false
    // The roots come first, so a client with none never reaches the network.
    if (url.scheme === "https" && !this.loadTrust()) {
      return false
    }
    const fd: i32 = this.dial(way.dialHost, way.dialPort)
    if (fd < 0) {
      return false
    }
    this.fd = fd
    this.route = route
    this.routePolicy = this.options.outbound
    this.openHeaderBytes = this.options.maxHeaderBytes
    this.openBodyBytes = httpClientBodyCap(this.options)
    this.parser = httpClientParser(this.options)
    if (url.scheme === "https") {
      let early: u8[] = []
      if (proxy !== null) {
        if (!this.tunnel(url.host, port, proxy)) {
          this.drop()
          return false
        }
        early = this.parser.tunnelBytes()
        this.parser = httpClientParser(this.options)
      }
      if (!this.secure(url.host, early)) {
        this.drop()
        return false
      }
    }
    return true
  }

  /** Whether the open connection reads responses under the limits the options have now. */
  private sameLimits(): boolean {
    return (
      this.openHeaderBytes === this.options.maxHeaderBytes &&
      this.openBodyBytes === httpClientBodyCap(this.options)
    )
  }

  /**
   * Whether `trust` is what the options ask for now. They are the caller's to
   * change between fetches, and a connection checked under other roots, or
   * before a key was distrusted, says nothing about these.
   */
  private trusted(): boolean {
    const path: string | null = this.options.rootsPemPath
    const last: string | null = this.trustPath
    const samePath: boolean = path === null || last === null ? path === null && last === null : path === last
    return (
      this.trust !== null &&
      samePath &&
      httpClientSameHashes(this.options.distrustSpkiSha256 ?? [], this.trustHashes)
    )
  }

  /**
   * Reads the roots an https server's chain must end at, once until the
   * options name others: the PEM file `rootsPemPath` names, else the
   * system's. False, with the error set, when none could be read, since no
   * server could then be trusted.
   */
  private loadTrust(): boolean {
    if (this.trusted()) {
      return true
    }
    const fault: HttpClientFault = new HttpClientFault()
    this.trust = httpClientLoadTrust(this.options, fault)
    if (this.trust === null) {
      this.fail(fault.code, fault.message)
      return false
    }
    this.trustPath = this.options.rootsPemPath
    // Copies, so a list the caller changes in place is seen to differ.
    this.trustHashes = (this.options.distrustSpkiSha256 ?? []).map((hash) => hash.slice())
    return true
  }

  /**
   * Runs a TLS 1.3 handshake for `host` over the fresh `fd`, `early` being
   * what the proxy sent past its CONNECT answer. The server's chain and
   * CertificateVerify are checked under the client's roots at the wall
   * clock's time before its Finished is read. True once the connection is
   * open and the client's last flight sent; false with the error set.
   */
  private secure(host: string, early: u8[]): boolean {
    const trust: TlsClientTrust | null = this.trust
    if (trust === null) {
      this.fail(HTTP_E_CERTIFICATE, "no trusted root certificates are loaded")
      return false
    }
    const fault: HttpClientFault = new HttpClientFault()
    const conn: TlsRecordClient | null = httpClientTlsStart(host, early, this.options.http2, fault)
    if (conn === null) {
      this.fail(fault.code, fault.message)
      return false
    }
    this.tls = conn
    if (toI32(this.plain.length) === 0) {
      this.plain = new Array<u8>(HTTP_CLIENT_READ_BYTES)
    }
    // The connection opens on the server's Finished, with the client's own
    // perhaps still queued: it is sent before the request is.
    while (httpClientTlsOpening(conn)) {
      if (!httpClientTlsVerify(conn, trust, host, fault)) {
        this.fail(fault.code, fault.message)
        return false
      }
      const moved: boolean = conn.outputEnd > conn.outputStart ? this.flushTls(conn) : this.receiveTls(conn)
      if (!moved) {
        return false
      }
    }
    if (conn.tls.alpn() === "h2") {
      this.h2 = new HttpClientH2(this.options, false)
    }
    return true
  }

  /**
   * Asks `proxy`, on the fresh `fd`, for a tunnel to `host:port`. True once
   * the proxy answers 2xx, every byte after its head belonging to the tunnel.
   */
  private tunnel(host: string, port: i32, proxy: Url): boolean {
    const fault: HttpClientFault = new HttpClientFault()
    const head: u8[] | null = httpClientConnectHead(host, port, proxy, fault)
    if (head === null) {
      this.fail(fault.code, fault.message)
      return false
    }
    this.gotByte = false
    this.parser.expect(false, true)
    if (!this.writeAll(head, HTTP_CLIENT_ZERO, toI32(head.length))) {
      return false
    }
    let event: i32 = this.head()
    if (event !== HTTP1_HEAD) {
      return false
    }
    const status: i32 = this.parser.status
    if (status < 200 || status > 299) {
      this.fail(
        HTTP_E_PROXY_REFUSED,
        `the proxy answered CONNECT ${httpClientHostText(host)}:${port} with ${status}`
      )
      return false
    }
    // A 2xx has no body: the parser ends it, then reports the tunnel.
    event = this.pump()
    while (event >= 0 && event !== HTTP1_UPGRADE) {
      event = this.pump()
    }
    return event === HTTP1_UPGRADE
  }

  /** Writes the request on `fd` and reads its response's head. */
  private send(
    url: Url,
    method: string,
    names: string[],
    values: string[],
    body: u8[] | null
  ): HttpResponse | null {
    this.gotByte = false
    this.lost = false
    this.unprocessed = false
    const fault: HttpClientFault = new HttpClientFault()
    const head: u8[] | null = httpClientRequestHead(
      url,
      method,
      names,
      values,
      body,
      this.route.startsWith("proxy ") ? this.httpProxy : "",
      this.options.decodeContent,
      fault
    )
    if (head === null) {
      this.fail(fault.code, fault.message)
      return null
    }
    const h2: HttpClientH2 | null = this.h2
    if (h2 !== null) {
      if (!this.sendH2(h2, url, method, names, values, body)) {
        return null
      }
    } else {
      this.parser.expect(method === "HEAD", false)
      if (!this.writeAll(head, HTTP_CLIENT_ZERO, toI32(head.length))) {
        return null
      }
      if (body !== null && !this.writeAll(body, HTTP_CLIENT_ZERO, toI32(body.length))) {
        return null
      }
    }
    const event: i32 = this.head()
    if (event !== HTTP1_HEAD) {
      return null
    }
    const res: HttpResponse = new HttpResponse(new HttpBodyReader(this, this.generation))
    res.status = h2 !== null ? h2.only.status : this.parser.status
    res.reason = h2 !== null ? "" : this.parser.reason
    res.url = httpClientUrlText(url)
    const heads: string[] = h2 !== null ? h2.only.names : this.parser.names
    const vals: string[] = h2 !== null ? h2.only.values : this.parser.values
    for (let i: i32 = 0; i < toI32(heads.length) && i < toI32(vals.length); i += 1) {
      // Both read before either push, which the prover takes as a write to any array.
      const name: string = heads[i]
      const value: string = vals[i]
      res.names.push(name)
      res.values.push(value)
    }
    this.bodyOpen = true
    this.bodyError = HTTP_E_NONE
    this.pendLen = 0
    this.coded = false
    const coding: i32 = httpClientCoding(this.options, res.names, res.values)
    if (coding !== HTTP_CODING_IDENTITY) {
      const decoder: HttpClientDecoder = this.decoder ?? new HttpClientDecoder()
      this.decoder = decoder
      decoder.begin(coding, httpClientBodyCap(this.options))
      this.coded = true
    }
    return res
  }

  /** Starts the request on `h2`, waiting for room when it has none; false with the error set. */
  private sendH2(
    h2: HttpClientH2,
    url: Url,
    method: string,
    names: string[],
    values: string[],
    body: u8[] | null
  ): boolean {
    const request: HttpClientH2Request = httpClientH2Request(url, method, names, values, body, this.options)
    let id: i32 = h2.begin(h2.only, request)
    while (id === H2_CLIENT_AGAIN) {
      if (!(h2.conn.wantsWrite() ? this.flushH2(h2) : this.fill())) {
        return false
      }
      id = h2.settle() ? h2.begin(h2.only, request) : H2_CLIENT_CLOSED
    }
    if (id > 0) {
      return true
    }
    const fault: HttpClientFault = new HttpClientFault()
    this.unprocessed = httpClientH2Unsent(id, url, method, fault)
    this.fail(fault.code, fault.message)
    return false
  }

  /** Sends what `h2` has to send; false with the error set. */
  private flushH2(h2: HttpClientH2): boolean {
    const conn: Http2ClientConnection = h2.conn
    while (conn.wantsWrite()) {
      const size: i32 = httpClientH2Pending(conn)
      if (!this.writeAll(conn.output, conn.outputStart, size)) {
        return false
      }
      conn.consume(size)
    }
    return true
  }

  /** `pump` over HTTP/2: what `h2` has to send goes out before the socket is read. */
  private pumpH2(h2: HttpClientH2): i32 {
    let event: i32 = h2.next(h2.only)
    this.gotByte = h2.only.answered
    while (event === HTTP1_NEED_MORE) {
      if (!(h2.conn.wantsWrite() ? this.flushH2(h2) : this.fill())) {
        return -1
      }
      event = h2.next(h2.only)
      // What the server says of the connection is no answer to the request.
      this.gotByte = h2.only.answered
    }
    if (event === HTTP1_ERROR || event === HTTP1_CLOSED) {
      const fault: HttpClientFault = new HttpClientFault()
      this.lost = httpClientH2Fault(h2.only, event, this.options, fault)
      this.unprocessed = h2.only.notProcessed
      this.fail(fault.code, fault.message)
      return -1
    }
    return event
  }

  /** Reads up to the final response's head: `HTTP1_HEAD`, `HTTP1_UPGRADE`, or -1 with the error set. */
  private head(): i32 {
    let event: i32 = this.pump()
    while (event === HTTP1_INFORMATIONAL) {
      event = this.pump()
    }
    if (event !== HTTP1_HEAD && event !== HTTP1_UPGRADE && event >= 0) {
      this.fail(HTTP_E_PROTOCOL, `the response ended before its head (event ${event})`)
      return -1
    }
    return event
  }

  /** The response's next event, reading from the socket as it needs; -1 with the error set. */
  private pump(): i32 {
    const h2: HttpClientH2 | null = this.h2
    if (h2 !== null) {
      return this.pumpH2(h2)
    }
    let event: i32 = this.parser.next()
    while (event === HTTP1_NEED_MORE) {
      if (!this.fill()) {
        return -1
      }
      event = this.parser.next()
    }
    if (event === HTTP1_ERROR || event === HTTP1_CLOSED) {
      const fault: HttpClientFault = new HttpClientFault()
      this.lost = httpClientParserFault(this.parser, event, this.options, fault)
      this.fail(fault.code, fault.message)
      return -1
    }
    return event
  }

  /** One read of the response into the parser, waiting up to `readTimeoutMs`; false with the error set. */
  private fill(): boolean {
    if (this.overdue()) {
      return false
    }
    const conn: TlsRecordClient | null = this.tls
    if (conn === null) {
      const n: i32 = this.readRaw(HTTP_CLIENT_READ_BYTES)
      if (n > 0) {
        this.gotByte = true
        this.parser.feed(this.rbuf, HTTP_CLIENT_ZERO, n)
      } else if (n === 0) {
        this.parser.finish()
      }
      return n >= 0
    }
    let got: i32 = conn.read(this.plain, HTTP_CLIENT_ZERO, toI32(this.plain.length))
    while (got === TLS_RECORD_AGAIN) {
      if (!this.flushTls(conn) || !this.receiveTls(conn)) {
        return false
      }
      got = conn.read(this.plain, HTTP_CLIENT_ZERO, toI32(this.plain.length))
    }
    const h2: HttpClientH2 | null = this.h2
    if (got > 0) {
      this.gotByte = true
      if (h2 !== null) {
        h2.feed(this.plain, got)
      } else {
        this.parser.feed(this.plain, HTTP_CLIENT_ZERO, got)
      }
      return true
    }
    if (got === 0) {
      // The server's close_notify: the orderly end of its stream.
      if (h2 !== null) {
        h2.finish()
      } else {
        this.parser.finish()
      }
      return true
    }
    this.lost = true
    this.failTls(conn)
    return false
  }

  /**
   * One read of up to `want` bytes from `fd` into `rbuf`, waiting up to
   * `readTimeoutMs`: the count, 0 at the end of the stream, or -1 with the
   * error set.
   */
  private readRaw(want: i32): i32 {
    const until: i64 = this.readDeadline()
    const rbuf: u8[] = this.rbuf
    // Every caller asks for at most `HTTP_CLIENT_READ_BYTES`, the buffer's
    // size; tested before each read, since a call between takes what the
    // prover knew of the length.
    if (want < 0 || want > toI32(rbuf.length)) {
      this.fail(HTTP_E_IO, "a read asked for more than the read buffer holds")
      return -1
    }
    let n: i32 = netRead(this.fd, rbuf, 0, want)
    while (n === HTTP_CLIENT_WOULD_BLOCK) {
      const waited: i32 = this.wait(this.fd, HTTP_CLIENT_READABLE, until, HTTP_E_READ_TIMEOUT)
      if (waited !== HTTP_E_NONE) {
        this.failWait(waited, `the server sent nothing for ${this.options.readTimeoutMs} ms`)
        return -1
      }
      if (want < 0 || want > toI32(rbuf.length)) {
        this.fail(HTTP_E_IO, "a read asked for more than the read buffer holds")
        return -1
      }
      n = netRead(this.fd, rbuf, 0, want)
    }
    if (n >= 0) {
      return n
    }
    this.lost = true
    this.fail(HTTP_E_IO, `reading from the server failed (errno ${-toI64(n)})`)
    return -1
  }

  /** One read of the socket into the TLS connection `conn`, waiting up to `readTimeoutMs`; false with the error set. */
  private receiveTls(conn: TlsRecordClient): boolean {
    const room: i32 = conn.space()
    const want: i32 = room < HTTP_CLIENT_READ_BYTES ? room : HTTP_CLIENT_READ_BYTES
    if (want <= 0) {
      this.fail(HTTP_E_TLS, "the TLS connection has no room for the server's next record")
      return false
    }
    const n: i32 = this.readRaw(want)
    if (n < 0) {
      conn.abort()
      return false
    }
    if (n === 0) {
      // Before the server's close_notify this is truncation, which fails `conn`.
      conn.end()
    } else {
      conn.receive(this.rbuf, HTTP_CLIENT_ZERO, n)
    }
    return true
  }

  /** Sends everything `conn` has sealed, waiting as `writeRaw` does; false with the error set. */
  private flushTls(conn: TlsRecordClient): boolean {
    let len: i32 = httpClientTlsPending(conn)
    while (len > 0) {
      if (!this.writeRaw(conn.output, conn.outputStart, len)) {
        conn.abort()
        return false
      }
      conn.consume(len)
      len = httpClientTlsPending(conn)
    }
    if (len < 0) {
      conn.abort()
      this.lost = true
      this.fail(HTTP_E_TLS, "the TLS connection's sealed output lies outside its buffer")
      return false
    }
    return true
  }

  /** Sets the error for the failed TLS connection `conn`, saying how it failed. */
  private failTls(conn: TlsRecordClient): void {
    const fault: HttpClientFault = new HttpClientFault()
    httpClientTlsFault(conn, fault)
    this.fail(fault.code, fault.message)
  }

  /** Writes `bytes[off, off + len)` on the connection, through TLS for an https origin; false with the error set. */
  private writeAll(bytes: u8[], off: i32, len: i32): boolean {
    const conn: TlsRecordClient | null = this.tls
    if (conn === null) {
      return this.writeRaw(bytes, off, len)
    }
    if (off < 0 || len < 0 || len > toI32(bytes.length) - off) {
      this.fail(HTTP_E_IO, "the bytes to write lie outside their buffer")
      return false
    }
    let at: i32 = off
    let left: i32 = len
    // `at >= 0` is the loop's own, since the prover does not carry it round.
    while (left > 0 && at >= 0) {
      const n: i32 = conn.write(bytes, at, left)
      if (n > 0 && n <= left) {
        // At most `off + len`, inside `bytes`, so the window always has an
        // end; the helper measures it so that the sum is proven to fit.
        at = httpClientWindowEnd(bytes, at, n)
        if (at < 0) {
          this.fail(HTTP_E_IO, "the bytes to write lie outside their buffer")
          return false
        }
        left -= n
      } else if (n > 0 || n !== TLS_RECORD_AGAIN || conn.outputEnd === conn.outputStart) {
        this.lost = true
        this.failTls(conn)
        return false
      }
      if (!this.flushTls(conn)) {
        return false
      }
    }
    return this.flushTls(conn)
  }

  /** Writes `bytes[off, off + len)` to `fd`, waiting up to `readTimeoutMs` each time it is full. */
  private writeRaw(bytes: u8[], off: i32, len: i32): boolean {
    // Where the window ends, or -1 when it does not lie inside `bytes`.
    const end: i32 = httpClientWindowEnd(bytes, off, len)
    if (end < 0) {
      this.fail(HTTP_E_IO, "the bytes to write lie outside their buffer")
      return false
    }
    let at: i32 = off
    // `at >= 0` is the loop's own, since the prover does not carry it round.
    while (at < end && at >= 0) {
      if (this.overdue()) {
        return false
      }
      // The window's test again, after the calls that took what the prover
      // knew of it; it passes wherever the first one did.
      if (at < 0 || at > end || end > toI32(bytes.length)) {
        this.fail(HTTP_E_IO, "the bytes to write lie outside their buffer")
        return false
      }
      const n: i32 = netWrite(this.fd, bytes, at, end - at)
      if (n > 0 && n <= end - at) {
        // Short of `end`, inside `bytes`; the helper measures it so that the
        // sum is proven to fit.
        at = httpClientWindowEnd(bytes, at, n)
        if (at < 0) {
          this.fail(HTTP_E_IO, "the bytes to write lie outside their buffer")
          return false
        }
      } else if (n === HTTP_CLIENT_WOULD_BLOCK || n === 0) {
        const waited: i32 = this.wait(this.fd, HTTP_CLIENT_WRITABLE, this.readDeadline(), HTTP_E_READ_TIMEOUT)
        if (waited !== HTTP_E_NONE) {
          this.failWait(waited, `the server took nothing for ${this.options.readTimeoutMs} ms`)
          return false
        }
      } else {
        this.lost = true
        this.fail(HTTP_E_IO, `writing to the server failed (errno ${-toI64(n)})`)
        return false
      }
    }
    return true
  }

  /**
   * Looks `host` up and connects to its addresses in turn, every step within
   * `connectTimeoutMs` together: the connected fd, or -1 with the error set.
   */
  private dial(host: string, port: i32): i32 {
    const start: i64 = monotonicNanos()
    const budget: i32 = this.options.connectTimeoutMs
    let until: i64 = budget > 0 ? httpClientAfter(start, budget) : HTTP_CLIENT_NEVER
    let code: i32 = HTTP_E_CONNECT_TIMEOUT
    if (this.deadline < HTTP_CLIENT_NEVER && this.deadline <= until) {
      until = this.deadline
      code = HTTP_E_TOTAL_TIMEOUT
    }
    if (until <= start) {
      this.fail(code, `no time was left to connect to ${host}`)
      return -1
    }
    const addresses: u8[] = new Array<u8>(HTTP_CLIENT_ADDRESS_ROOM)
    const fault: HttpClientFault = new HttpClientFault()
    const usable: i32 = httpClientResolve(host, port, this.options, start, until, code, addresses, fault)
    if (usable < 0) {
      this.fail(fault.code, fault.message)
      return -1
    }
    const one: u8[] = new Array<u8>(DNS_ADDRESS_BYTES)
    let last: i32 = 0
    for (let i: i32 = 0; i < usable && i < DNS_RESOLVE_MAX_ADDRESSES; i += 1) {
      // `i` is below `DNS_RESOLVE_MAX_ADDRESSES` (16), so the product stays
      // inside `addresses`; the test restates that with the literal the
      // bounds proof reads.
      if (i > 15) {
        break
      }
      // An address the list does not hold all of is one past its end.
      if (!tryCopyBytes(one, 0, addresses, i * DNS_ADDRESS_BYTES, DNS_ADDRESS_BYTES)) {
        break
      }
      const fd: i32 = tcpConnect(one)
      if (fd < 0) {
        last = fd
        continue
      }
      const waited: i32 = this.wait(fd, HTTP_CLIENT_WRITABLE, until, code)
      if (waited !== HTTP_E_NONE) {
        this.unwatch(fd)
        netClose(fd)
        this.failWait(waited, `no address of ${host} answered on port ${port} within ${budget} ms`)
        return -1
      }
      const result: i32 = connectResult(fd)
      if (result === 0) {
        return fd
      }
      this.unwatch(fd)
      netClose(fd)
      last = result
    }
    this.fail(HTTP_E_REFUSED, `could not connect to ${host} port ${port} (errno ${-toI64(last)})`)
    return -1
  }

  /**
   * Waits for `events` on `fd` until `until`, or the fetch's deadline if that
   * comes first: `HTTP_E_NONE` when it is ready, `code` or
   * `HTTP_E_TOTAL_TIMEOUT` for whichever deadline passed, `HTTP_E_IO` when
   * the poll loop cannot be made.
   */
  private wait(fd: i32, events: i32, until: i64, code: i32): i32 {
    if (!this.watch(fd, events)) {
      return HTTP_E_IO
    }
    let end: i64 = until
    let which: i32 = code
    if (this.deadline <= end) {
      end = this.deadline
      which = HTTP_E_TOTAL_TIMEOUT
    }
    let now: i64 = monotonicNanos()
    while (now < end) {
      const ms: i64 = httpClientWaitMs(end, now)
      const count: i32 = pollWait(this.loop, this.ready, toI32(ms))
      if (count > 0) {
        return HTTP_E_NONE
      }
      if (count < 0) {
        return HTTP_E_IO
      }
      now = monotonicNanos()
    }
    return which
  }

  /** Puts `fd` in the poll loop, waiting for `events`: false when the loop cannot be made. */
  private watch(fd: i32, events: i32): boolean {
    if (this.loop < 0) {
      this.loop = pollCreate()
      if (this.loop < 0) {
        return false
      }
    }
    if (this.watched !== fd) {
      if (this.watched >= 0) {
        pollRemove(this.loop, this.watched)
      }
      if (pollAdd(this.loop, fd, events, 0) < 0) {
        this.watched = -1
        return false
      }
      this.watched = fd
      this.watchedEvents = events
    } else if (this.watchedEvents !== events) {
      pollModify(this.loop, fd, events, 0)
      this.watchedEvents = events
    }
    return true
  }

  /**
   * Whether the kept connection has said nothing since its last response
   * ended: no byte and no close waiting on the socket, none held unread. A
   * server that spoke while idle answered nothing yet asked, and is closing
   * or out of step, so the connection is not reused. An HTTP/2 server may
   * speak of the connection at any time, which `quietH2` hears.
   */
  private quiet(): boolean {
    const h2: HttpClientH2 | null = this.h2
    const conn: TlsRecordClient | null = this.tls
    if (h2 !== null && conn !== null) {
      const live: boolean = this.quietH2(h2, conn)
      this.error = HTTP_E_NONE
      this.errorText = ""
      return live
    }
    return (
      !this.leftover() &&
      this.watch(this.fd, HTTP_CLIENT_READABLE) &&
      pollWait(this.loop, this.ready, 0) === 0
    )
  }

  /**
   * Takes in what an HTTP/2 server sent while the connection was idle, a
   * PING or new SETTINGS, answers it, and says whether the connection still
   * takes a request. One that has more to say than `HTTP_CLIENT_IDLE_READS`
   * reads is not waited for.
   */
  private quietH2(h2: HttpClientH2, conn: TlsRecordClient): boolean {
    for (let turn: i32 = 0; turn < HTTP_CLIENT_IDLE_READS; turn += 1) {
      if (!h2.settle() || !this.flushH2(h2)) {
        return false
      }
      const got: i32 = conn.read(this.plain, HTTP_CLIENT_ZERO, toI32(this.plain.length))
      if (got > 0) {
        h2.feed(this.plain, got)
      } else if (
        got !== TLS_RECORD_AGAIN ||
        !this.flushTls(conn) ||
        !this.watch(this.fd, HTTP_CLIENT_READABLE)
      ) {
        return false
      } else if (pollWait(this.loop, this.ready, 0) === 0) {
        return true
      } else if (!this.receiveTls(conn)) {
        return false
      }
    }
    return false
  }

  /** Whether bytes past the last response are held, in the parser or the TLS layer. */
  private leftover(): boolean {
    const conn: TlsRecordClient | null = this.tls
    if (conn !== null && (conn.plainEnd > conn.plainStart || conn.reader.end > conn.reader.start)) {
      return true
    }
    return this.parser.buffered() > 0
  }

  /** Takes `fd` out of the poll loop before it is closed. */
  private unwatch(fd: i32): void {
    if (this.watched === fd && this.watched >= 0) {
      pollRemove(this.loop, fd)
      this.watched = -1
    }
  }

  /** When the wait for the server's next byte ends: `readTimeoutMs` from now. */
  private readDeadline(): i64 {
    const ms: i32 = this.options.readTimeoutMs
    return ms > 0 ? httpClientAfter(monotonicNanos(), ms) : HTTP_CLIENT_NEVER
  }

  /** Closes the connection, if any, and forgets the open body. */
  private drop(): void {
    const conn: TlsRecordClient | null = this.tls
    if (conn !== null) {
      const h2: HttpClientH2 | null = this.h2
      if (h2 !== null) {
        httpClientH2Close(h2, conn)
        this.h2 = null
      }
      httpClientTlsClose(conn, this.fd)
      this.tls = null
    }
    if (this.fd >= 0) {
      this.unwatch(this.fd)
      netClose(this.fd)
      this.fd = -1
    }
    this.route = ""
    if (this.bodyOpen) {
      // Closed before its end, the body was cut short: never a whole one.
      this.bodyError = HTTP_E_IO
    }
    this.bodyOpen = false
    this.pendLen = 0
  }

  /**
   * Reads past a redirect's body so the connection can carry the next
   * request; a body too long to be worth reading, or any failure, closes it.
   * The sink is the client's, kept for the next hop: one built per call would
   * stay in the caller's memory for every redirect the fetch follows.
   */
  private drain(): void {
    const sink: u8[] = this.scratch()
    let left: i32 = HTTP_CLIENT_DRAIN_BYTES
    while (this.bodyOpen && left > 0) {
      const n: i32 = this.readBody(this.generation, sink, HTTP_CLIENT_ZERO, HTTP_CLIENT_DRAIN_CHUNK)
      if (n <= 0) {
        break
      }
      left -= n
    }
    if (this.bodyOpen) {
      this.drop()
    }
    this.error = HTTP_E_NONE
    this.errorText = ""
  }

  /** `sink`, built on its first use. */
  private scratch(): u8[] {
    if (toI32(this.sink.length) === 0) {
      this.sink = new Array<u8>(HTTP_CLIENT_DRAIN_CHUNK)
    }
    return this.sink
  }

  /**
   * `HttpBodyReader.read` for the response numbered `generation`: the body's
   * bytes, decoded when `decodeContent` is set and the server coded them. It
   * answers as soon as one decoded byte is ready, as `readBody` does. `n` is
   * positive. @internal
   */
  readContent(generation: i32, buf: u8[], off: i32, n: i32): i32 {
    const decoder: HttpClientDecoder | null = this.decoder
    if (generation !== this.generation || !this.coded || decoder === null) {
      return this.readBody(generation, buf, off, n)
    }
    if (this.bodyError !== HTTP_E_NONE) {
      return httpClientNegate(this.bodyError)
    }
    // Decoded bytes may outlast the connection: the last read of the body
    // closes it while the decoder still holds output to hand over.
    let got: i32 = decoder.read(buf, off, n)
    while (got === GZIP_NEED_INPUT) {
      const sink: u8[] = this.scratch()
      const room: i32 = decoder.room()
      const want: i32 = room < HTTP_CLIENT_DRAIN_CHUNK ? room : HTTP_CLIENT_DRAIN_CHUNK
      const raw: i32 = this.readBody(generation, sink, HTTP_CLIENT_ZERO, want)
      if (raw < 0) {
        return raw
      }
      if (raw === 0) {
        decoder.endInput()
      } else {
        // `want` was the decoder's own room, so it takes every byte.
        decoder.feed(sink, HTTP_CLIENT_ZERO, raw)
      }
      got = decoder.read(buf, off, n)
    }
    if (got === GZIP_END) {
      return 0
    }
    if (got < 0) {
      this.failBody(httpClientDecodeCode(got), httpClientDecodeText(got, decoder.limit))
      return httpClientNegate(this.bodyError)
    }
    return got
  }

  /** The next bytes of the body as the server sent them, for the response numbered `generation`. */
  private readBody(generation: i32, buf: u8[], off: i32, n: i32): i32 {
    if (generation !== this.generation) {
      // The client's error is the later fetch's; a stale reader leaves it be.
      return -HTTP_E_IO
    }
    if (!this.bodyOpen) {
      return httpClientNegate(this.bodyError)
    }
    while (this.pendLen === 0) {
      const event: i32 = this.pump()
      if (event < 0) {
        this.release()
        this.bodyError = this.error
        return httpClientNegate(this.error)
      }
      if (event === HTTP1_END) {
        this.bodyOpen = false
        if (this.once || !this.kept()) {
          this.release()
        }
        return 0
      }
      if (event === HTTP1_BODY) {
        const h2: HttpClientH2 | null = this.h2
        this.pend = h2 !== null ? h2.only.body(h2.conn) : this.parser.body
        this.pendOff = h2 !== null ? h2.only.bodyOff(h2.conn) : this.parser.bodyOff
        this.pendLen = h2 !== null ? h2.only.bodyLen(h2.conn) : this.parser.bodyLen
      }
    }
    const take: i32 = n < this.pendLen ? n : this.pendLen
    // `read` checked the caller's window and the parser keeps its body
    // window inside its buffer, so the copy fits; one that did not would be
    // a client out of step with its parser, answered as the test below is.
    if (!tryCopyBytes(buf, off, this.pend, this.pendOff, take)) {
      return -HTTP_E_IO
    }
    // The copy above fit `take` bytes at `pendOff` inside the body's array,
    // so the window has an end, and `take` is at most `pendLen`. The helper
    // and the test restate both for the bounds proof.
    const pendEnd: i32 = httpClientWindowEnd(this.pend, this.pendOff, take)
    const pendLen: i32 = this.pendLen
    if (pendEnd < 0 || take < 0 || take > pendLen) {
      return -HTTP_E_IO
    }
    this.pendOff = pendEnd
    this.pendLen = pendLen - take
    return take
  }

  /** Whether the connection a whole body came over may carry the next request. */
  private kept(): boolean {
    const h2: HttpClientH2 | null = this.h2
    if (h2 === null) {
      // Bytes past the end are no answer to anything yet asked: a server
      // that sends them cannot be trusted with the next request.
      return this.parser.keepAlive() && !this.leftover()
    }
    // The server waits for some of what is still to send, such as the
    // answer to its SETTINGS, and the next fetch may be long in coming.
    const live: boolean = h2.reusable() && this.flushH2(h2)
    this.error = HTTP_E_NONE
    this.errorText = ""
    return live
  }

  /** Closes the connection a body is done with, and `fetchSync`'s whole client with it. */
  private release(): void {
    if (this.once) {
      this.close()
    } else {
      this.drop()
    }
  }

  /** `readAll`'s refusal: the body passed the caller's limit. @internal */
  refuseBody(limit: i32): void {
    this.failBody(HTTP_E_BODY_TOO_LARGE, `the body is larger than the ${limit} bytes asked for`)
  }

  /** Gives up on the latest response's body: closes its connection, and its reader answers `code` from here on. */
  private failBody(code: i32, text: string): void {
    this.release()
    this.fail(code, text)
    this.bodyError = code
  }

  /**
   * Fails with `HTTP_E_TOTAL_TIMEOUT` once the fetch's deadline has passed:
   * a server that always has the next byte ready never lets a wait see it.
   */
  private overdue(): boolean {
    if (this.deadline < HTTP_CLIENT_NEVER && monotonicNanos() >= this.deadline) {
      this.failWait(HTTP_E_TOTAL_TIMEOUT, "")
      return true
    }
    return false
  }

  /** Sets the error for a wait that ended with `code`, `text` saying what timed out. */
  private failWait(code: i32, text: string): void {
    this.fail(code, httpClientWaitText(code, this.options, text))
  }

  /** Refuses a redirect: closes the connection, whose response is left unread, and fails. */
  private refuse(code: i32, text: string): HttpResponse | null {
    this.drop()
    this.fail(code, text)
    return null
  }

  private fail(code: i32, text: string): void {
    this.error = code
    this.errorText = `${httpErrorName(code)}: ${text}`
  }
}

/**
 * One fetch on a client of its own, closed once the body has been read or
 * the fetch failed. Null on a failure, with no way to say why: a program
 * that reports its errors fetches through a `FetchSyncClient`.
 *
 * @param req The request to send, as a `FetchSyncClient` takes it.
 * @param options The client's limits, timeouts, TLS trust and proxies for this one fetch.
 * @returns The response, the last one when redirects were followed, or null on any failure.
 */
export const fetchSync = (req: HttpRequest, options: HttpOptions): HttpResponse | null => {
  const client: FetchSyncClient = new FetchSyncClient(options)
  client.once = true
  const res: HttpResponse | null = client.fetch(req)
  if (res === null) {
    client.close()
  }
  return res
}

/**
 * A proxy variable's value: `lower` when it is set and not empty, else
 * `upper` when `upperAllowed`, else "". `HTTP_PROXY` is not allowed under CGI.
 *
 * @param lower The lower-case variable's value, such as `http_proxy`'s, or null when it is unset.
 * @param upper The upper-case variable's value, such as `HTTP_PROXY`'s, or null when it is unset.
 * @param upperAllowed Whether the upper-case variable may be read: false for `HTTP_PROXY` under CGI, where a request's `Proxy` header sets it.
 * @returns The chosen variable's value, a proxy URL or for `no_proxy` a comma-separated host list, or "" when neither applies.
 */
export const httpChooseProxy = (
  lower: string | null,
  upper: string | null,
  upperAllowed: boolean
): string => {
  if (lower !== null && lower !== "") {
    return lower
  }
  if (upperAllowed && upper !== null) {
    return upper
  }
  return ""
}

/**
 * The proxy a request to `scheme://host:port` goes through, given the three
 * settings: `httpsProxy` for https, `httpProxy` for http, and "" for none or
 * when `noProxy` names the host.
 *
 * @param scheme The request URL's scheme, lower-cased; one other than `http` or `https` gets no proxy.
 * @param host The request URL's host, matched against `noProxy`.
 * @param port The port the request goes to, matched against an entry's `:port`.
 * @param httpProxy The proxy URL for `http` requests, or "" for none.
 * @param httpsProxy The proxy URL for `https` requests, or "" for none.
 * @param noProxy The comma-separated hosts that go direct, as `httpNoProxyMatch` reads them.
 * @returns The proxy URL the request goes through, or "" when it goes direct.
 */
export const httpProxyFor = (
  scheme: string,
  host: string,
  port: i32,
  httpProxy: string,
  httpsProxy: string,
  noProxy: string
): string => {
  let proxy: string = ""
  if (scheme === "https") {
    proxy = httpsProxy
  } else if (scheme === "http") {
    proxy = httpProxy
  }
  if (proxy === "" || httpNoProxyMatch(noProxy, host, port)) {
    return ""
  }
  return proxy
}

/**
 * Whether `noProxy`, a comma-separated list, names `host` on `port`: an entry
 * is `*` (every host), a name that matches the host or any domain under it
 * (with or without a leading dot), or an IP address that matches only itself;
 * any of them may end in `:port`, and an IPv6 address with a port is written
 * in brackets. Case does not matter. Address ranges are not understood.
 *
 * @param noProxy The list, as `NO_PROXY` holds it; an entry that does not parse is skipped.
 * @param host The request's host name or IP address; trailing dots do not matter.
 * @param port The port the request goes to.
 * @returns True when an entry names the host (and its port, if it has one), so the request goes direct.
 */
export const httpNoProxyMatch = (noProxy: string, host: string, port: i32): boolean => {
  const name: string = httpClientTrimDots(httpClientLower(host))
  const literal: boolean = tlsClientIsIpLiteral(name)
  let start: i32 = 0
  const n: i32 = toI32(noProxy.length)
  let more: boolean = true
  while (more && start <= n) {
    let end: i32 = toI32(noProxy.indexOf(",", start))
    if (end < 0 || end > n) {
      end = n
    }
    // Never true (`indexOf` answers at or after `start`); it bounds `substring`.
    if (start < 0 || start > end || start > toI32(noProxy.length) || end > toI32(noProxy.length)) {
      return false
    }
    const entry: string = httpClientLower(httpClientTrim(noProxy.substring(start, end)))
    if (end < n) {
      start = end + 1
    } else {
      more = false
    }
    if (entry === "*") {
      return true
    }
    let entryHost: string = entry
    let entryPort: i32 = -1
    const colon: i32 = toI32(entry.indexOf(":"))
    if (entry.startsWith("[")) {
      const close: i32 = toI32(entry.indexOf("]"))
      if (close < 1 || close > toI32(entry.length)) {
        continue
      }
      entryHost = entry.substring(1, close)
      if (close < toI32(entry.length) - 1) {
        if (entry.charCodeAt(close + 1) !== 58) {
          continue
        }
        entryPort = httpClientPort(entry.substring(close + 2, toI32(entry.length)))
        if (entryPort < 0) {
          continue
        }
      }
    } else if (
      colon >= 0 &&
      colon < toI32(entry.length) /* indexOf's own bound, so colon + 1 fits */ &&
      entry.indexOf(":", colon + 1) < 0
    ) {
      entryHost = entry.substring(0, colon)
      entryPort = httpClientPort(entry.substring(colon + 1, toI32(entry.length)))
      if (entryPort < 0) {
        continue
      }
    }
    entryHost = httpClientTrimDots(entryHost)
    if (entryHost === "" || (entryPort >= 0 && entryPort !== port)) {
      continue
    }
    if (entryHost === name) {
      return true
    }
    if (!literal && !tlsClientIsIpLiteral(entryHost) && name.endsWith("." + entryHost)) {
      return true
    }
  }
  return false
}

// --- helpers -----------------------------------------------------------------

/**
 * `off + len` when `bytes[off, off + len)` lies inside `bytes`, else -1. Each
 * step subtracts a value that is not negative from one that is no larger than
 * `bytes.length`, so the bounds proof sees no sum that can overflow.
 */
const httpClientWindowEnd = (bytes: u8[], off: i32, len: i32): i32 => {
  if (off < 0 || len < 0) {
    return -1
  }
  const size: i32 = toI32(bytes.length)
  const room: i32 = size - off
  if (room < 0) {
    return -1
  }
  const gap: i32 = room - len
  let end: i32 = -1
  if (gap >= 0) {
    end = size - gap
  }
  return end
}

/**
 * `ms` milliseconds after `start` on the monotonic clock, or
 * `HTTP_CLIENT_NEVER` for a `start` outside [0, 2^62] or a negative `ms`,
 * which the clock and the options never give.
 */
const httpClientAfter = (start: i64, ms: i32): i64 => {
  if (start < 0 || start > HTTP_CLIENT_NEVER || ms < 0) {
    return HTTP_CLIENT_NEVER
  }
  // `start` is at most `HTTP_CLIENT_NEVER`, under 2^62, so the mask changes
  // nothing: it is how the bounds proof learns that top, which it keeps from
  // no comparison past 2^31. The product is under 2^51, so the sum fits.
  return (start & HTTP_CLIENT_LOW62) + toI64(ms) * toI64(1000000)
}

/**
 * The whole milliseconds, rounded up, from `now` until `end`, at most
 * `HTTP_CLIENT_MAX_WAIT_MS`: 0 when `end` has passed.
 */
const httpClientWaitMs = (end: i64, now: i64): i64 => {
  if (end <= now) {
    return toI64(0)
  }
  if (now < 0 || end > HTTP_CLIENT_NEVER) {
    return HTTP_CLIENT_MAX_WAIT_MS
  }
  // 0 <= now < end, so the difference fits.
  const left: i64 = end - now
  let ms: i64 = left / toI64(1000000)
  // A wait of `HTTP_CLIENT_MAX_WAIT_MS` (3600000) or more is cut to that
  // below whether it is rounded up or not, so only a shorter one is, and the
  // literal bound proves the step fits.
  if (left % toI64(1000000) > toI64(0) && ms < 3600000) {
    ms = ms + toI64(1)
  }
  return ms > HTTP_CLIENT_MAX_WAIT_MS ? HTTP_CLIENT_MAX_WAIT_MS : ms
}

/**
 * The negated `HTTP_E_*` code a read answers for failure `code`: 0 for
 * `HTTP_E_NONE`. Codes are never negative; one that were would be `HTTP_E_IO`.
 */
const httpClientNegate = (code: i32): i32 => (code >= 0 ? -code : -HTTP_E_IO)

/**
 * How many bytes `conn` has sealed and not yet sent: 0 for none, or -1 when
 * `[outputStart, outputEnd)` does not lie inside `output`, which a working
 * TLS connection never lets happen.
 */
const httpClientTlsPending = (conn: TlsRecordClient): i32 => {
  const start: i32 = conn.outputStart
  const end: i32 = conn.outputEnd
  if (start < 0 || end < 0 || end > toI32(conn.output.length)) {
    return -1
  }
  return end > start ? end - start : 0
}

/** A parser with the options' limits. */
const httpClientParser = (options: HttpOptions): Http1ResponseParser =>
  new Http1ResponseParser(
    options.maxHeaderBytes,
    options.maxHeaderBytes,
    HTTP_CLIENT_MAX_HEADERS,
    httpClientBodyCap(options),
    options.maxHeaderBytes
  )

/** Whether two settings that may be unset are the same. */
const httpClientSameText = (a: string | null, b: string | null): boolean => {
  if (a === null || b === null) {
    return a === null && b === null
  }
  return a === b
}

/** Whether `a` and `b` are the same outbound policy, or both none. */
const httpClientSamePolicy = (a: OutboundPolicy | null, b: OutboundPolicy | null): boolean => {
  if (a === null || b === null) {
    return a === null && b === null
  }
  return a === b
}

/** `maxBodyBytes`, or the outbound policy's cap when it is lower. */
const httpClientBodyCap = (options: HttpOptions): i64 => {
  const policy: OutboundPolicy | null = options.outbound
  return policy !== null && policy.maxBodyBytes < options.maxBodyBytes
    ? policy.maxBodyBytes
    : options.maxBodyBytes
}

/** `totalTimeoutMs`, or the outbound policy's budget when it is set and the options' is not, or is longer. */
const httpClientTotalMs = (options: HttpOptions): i32 => {
  const policy: OutboundPolicy | null = options.outbound
  const own: i32 = options.totalTimeoutMs
  if (policy === null || policy.totalTimeoutMs <= 0) {
    return own
  }
  return own > 0 && own < policy.totalTimeoutMs ? own : policy.totalTimeoutMs
}

/** A copy that later changes to `options` do not reach; the policy and the DNS settings stay the same objects. */
const httpClientOptionsCopy = (options: HttpOptions): HttpOptions => {
  const copy: HttpOptions = new HttpOptions()
  const distrusted: u8[][] | null = options.distrustSpkiSha256
  copy.maxBodyBytes = options.maxBodyBytes
  copy.rootsPemPath = options.rootsPemPath
  if (distrusted !== null) {
    copy.distrustSpkiSha256 = distrusted.map((hash) => hash.slice())
  }
  copy.outbound = options.outbound
  copy.dns = options.dns
  copy.connectTimeoutMs = options.connectTimeoutMs
  copy.readTimeoutMs = options.readTimeoutMs
  copy.totalTimeoutMs = options.totalTimeoutMs
  copy.maxRedirects = options.maxRedirects
  copy.maxHeaderBytes = options.maxHeaderBytes
  copy.followRedirects = options.followRedirects
  copy.crossOriginRedirects = options.crossOriginRedirects
  copy.useEnvProxy = options.useEnvProxy
  copy.decodeContent = options.decodeContent
  copy.http2 = options.http2
  return copy
}

/** `maxRedirects`, or the outbound policy's limit when it is lower. */
const httpClientMaxRedirects = (options: HttpOptions): i32 => {
  const policy: OutboundPolicy | null = options.outbound
  return policy !== null && policy.maxRedirects < options.maxRedirects
    ? policy.maxRedirects
    : options.maxRedirects
}

/** The statuses a redirect is followed for: 301, 302, 303, 307 and 308. */
const httpClientIsRedirect = (status: i32): boolean =>
  status === 301 || status === 302 || status === 303 || status === 307 || status === 308

/** RFC 9110 §9.2.2's idempotent methods, the ones a retry cannot do twice. */
const httpClientIdempotent = (method: string): boolean =>
  method === "GET" ||
  method === "HEAD" ||
  method === "OPTIONS" ||
  method === "TRACE" ||
  method === "PUT" ||
  method === "DELETE"

/** Removes every field named `lower`, in any case. */
const httpClientDropField = (names: string[], values: string[], lower: string): void => {
  // Every kept field moves down to `keep`, in order, then the tail goes.
  let keep: i32 = 0
  for (let i: i32 = 0; i < toI32(names.length) && i < toI32(values.length); i += 1) {
    const name: string = names[i]
    const value: string = values[i]
    if (!httpClientNameIs(name, lower)) {
      if (keep < i && keep >= 0) {
        names[keep] = name
        values[keep] = value
      }
      // `keep` is at most `i`, below the length, so the step fits. Where
      // they are equal it is written `i + 1`, the form the bounds proof
      // reads from the loop test.
      if (keep < i) {
        keep = keep + 1
      } else {
        keep = i + 1
      }
    }
  }
  while (toI32(names.length) > keep && toI32(names.length) > 0) {
    names.pop()
  }
  while (toI32(values.length) > keep && toI32(values.length) > 0) {
    values.pop()
  }
}

/** The coding a response was refused for, beside the decoders' own negative codes. */
const HTTP_CLIENT_ERR_CODING: i32 = -200

/**
 * The one coding a response's `Content-Encoding` names, every such line read
 * as one list: `HTTP_CODING_IDENTITY` when it has none or `options` does not
 * ask for decoding, and `HTTP_CODING_NONE` for a coding `HttpClientDecoder`
 * does not undo, or for more than one.
 */
const httpClientCoding = (options: HttpOptions, names: string[], values: string[]): i32 => {
  if (!options.decodeContent) {
    return HTTP_CODING_IDENTITY
  }
  let list: string = ""
  for (let i: i32 = 0; i < toI32(names.length) && i < toI32(values.length); i += 1) {
    // Read before the call, which is where the bounds proof forgets a length.
    const name: string = names[i]
    const value: string = values[i]
    if (httpClientNameIs(name, "content-encoding")) {
      list = list === "" ? value : `${list},${value}`
    }
  }
  if (list === "") {
    return HTTP_CODING_IDENTITY
  }
  const bytes: u8[] = httpFieldBytes(list)
  return httpTryContentEncoding(bytes, HTTP_CLIENT_ZERO, toI32(bytes.length))
}

/** The `HTTP_E_*` code for a decoder's negative answer. */
const httpClientDecodeCode = (code: i32): i32 => {
  if (code === DEFLATE_ERR_OUTPUT_LIMIT) {
    return HTTP_E_BODY_TOO_LARGE
  }
  return code === HTTP_CLIENT_ERR_CODING ? HTTP_E_CONTENT_CODING : HTTP_E_PROTOCOL
}

/** The sentence for a decoder's negative answer under `limit`; it never quotes the server's own field. */
const httpClientDecodeText = (code: i32, limit: i64): string => {
  if (code === DEFLATE_ERR_OUTPUT_LIMIT) {
    return `the decoded body is larger than the ${limit} bytes allowed (maxBodyBytes, or the outbound policy's cap)`
  }
  if (code === HTTP_CLIENT_ERR_CODING) {
    return "the body's Content-Encoding is not one gzip or deflate coding"
  }
  return `the body's gzip or deflate stream is corrupt or cut short (decode error ${code})`
}

/** The byte at `buf[at]`, or -1 when `at` is outside `buf`. */
const httpClientByteAt = (buf: u8[], at: i64): i32 => {
  if (at < 0 || at >= toI64(buf.length)) {
    return -1
  }
  const i: i32 = toI32(at)
  return i >= 0 && i < toI32(buf.length) ? toI32(buf[i]) : -1
}

/** The 32-bit number at `buf[at]`, least significant byte first when `little`; negative outside `buf`. */
const httpClientWord = (buf: u8[], at: i32, little: boolean): i64 => {
  let value: i64 = 0
  for (let i: i32 = 0; i < 4; i += 1) {
    const step: i64 = little ? 3 - toI64(i) : toI64(i)
    const byte: i32 = httpClientByteAt(buf, toI64(at) + step)
    if (byte < 0) {
      return toI64(-1)
    }
    value = (value << 8) | toI64(byte)
  }
  return value
}

/** The 16-bit number at `buf[at]`, least significant byte first. */
const httpClientShort = (buf: u8[], at: i32): i32 => {
  const low: i32 = httpClientByteAt(buf, toI64(at))
  const high: i32 = httpClientByteAt(buf, toI64(at) + 1)
  return (high << 8) | low
}

/** XORs the four bytes of `word`, low byte first, into `buf[off .. end)`, or as much of it as they reach. */
const httpClientMix = (buf: u8[], off: i32, end: i32, word: u32): void => {
  let w: u32 = word
  for (let p: i32 = off; w !== 0 && p >= 0 && p < end && p < toI32(buf.length); p += 1) {
    buf[p] = toU8(toU32(buf[p]) ^ (w & 255))
    w = w >>> 8
  }
}

/**
 * The CRC-32 `sum` carried over `buf[off .. end)`. `Crc32.update` does the
 * same and panics on a bad window, which no caller in a program that also
 * holds `nish/compress/gzip` can prove away, so this uses `ofRange`, which
 * always starts afresh. A running CRC enters a checksum only by its first four
 * bytes, so it is mixed into them and out again; a shorter range leaves the
 * bytes of it that were not reached. A range outside `buf`, which `inflate`
 * never writes, answers a sum the trailer cannot be relied on to match.
 */
const httpClientCrc = (crc: Crc32, sum: u32, buf: u8[], off: i32, end: i32): u32 => {
  httpClientMix(buf, off, end, sum)
  const fresh: u32 = toU32(crc.ofRange(buf, off, end))
  httpClientMix(buf, off, end, sum)
  const len: i64 = toI64(end) - toI64(off)
  return len >= 0 && len < 4 ? fresh ^ (sum >>> toU32(len * 8)) : fresh
}

/**
 * The Adler-32 `sum` carried over `buf[off .. end)`, from the range's own
 * Adler-32 for the reason `httpClientCrc` gives. Its two halves are sums
 * modulo 65521, so the running ones are added in, the low half once for each
 * byte; the low half of a fresh one starts at 1, which is taken off.
 */
const httpClientAdler = (sum: u32, buf: u8[], off: i32, end: i32): u32 => {
  const fresh: u32 = toU32(adler32Range(buf, off, end))
  const len: u32 = toU32(toI64(end) - toI64(off)) % 65521
  const before: u32 = ((sum & 0xffff) + 65520) % 65521
  const low: u32 = (before + (fresh & 0xffff)) % 65521
  const high: u32 = ((sum >>> 16) + (fresh >>> 16) + ((len * before) % 65521)) % 65521
  return (high << 16) | low
}

/**
 * How far `httpClientGzipHeader` got through the file name and comment of a
 * header that ran past its input, so that reading it again with more input
 * looks at each of their bytes once.
 */
class HttpClientGzipScan {
  /** The flag of the last of the two fields to have ended: 0, 8 or 16. */
  field: i32 = 0
  /**
   * The first byte not yet looked at, counted from the header's first byte so
   * that it holds when the input is moved in its buffer; 0 before the fields.
   */
  at: i32 = 0

  /** Forgets the header read, for the next member's. */
  reset(): void {
    this.field = 0
    this.at = 0
  }
}

/**
 * The index just past the gzip member header (RFC 1952, section 2.3) at
 * `buf[from .. end]`, `DEFLATE_ERR_TRUNCATED` when it runs past `end`, or
 * `GZIP_ERR_HEADER`. The optional extra field, file name and comment are
 * skipped, and a header checksum is checked. After `DEFLATE_ERR_TRUNCATED` the
 * same header may be read again with more input and the same `scan`, which
 * starts fresh for each member.
 */
const httpClientGzipHeader = (crc: Crc32, buf: u8[], from: i32, end: i32, scan: HttpClientGzipScan): i32 => {
  const have: i64 = toI64(end) - toI64(from)
  // The magic number is judged as soon as it is there, so a body that is not
  // gzip is called corrupt rather than cut short.
  if (have >= 2 && httpClientShort(buf, from) !== 0x8b1f) {
    return GZIP_ERR_HEADER
  }
  if (have < 10) {
    return DEFLATE_ERR_TRUNCATED
  }
  const flags: i32 = httpClientByteAt(buf, toI64(from) + 3)
  if (httpClientByteAt(buf, toI64(from) + 2) !== 8 || (flags & 0xe0) !== 0) {
    return GZIP_ERR_HEADER
  }
  let at: i32 = toI32(toI64(from) + 10)
  if ((flags & 4) !== 0) {
    if (toI64(at) + 2 > toI64(end)) {
      return DEFLATE_ERR_TRUNCATED
    }
    at = toI32(toI64(at) + 2 + toI64(httpClientShort(buf, at)))
  }
  // The file name (8), then the comment (16), each ended by a zero byte.
  if (scan.at > 0) {
    at = toI32(toI64(from) + toI64(scan.at))
  }
  for (let field: i32 = 8; field <= 16; field += 8) {
    if ((flags & field) !== 0 && field > scan.field) {
      if (at > end) {
        // The extra field runs past the input: neither has begun.
        return DEFLATE_ERR_TRUNCATED
      }
      while (at < end && httpClientByteAt(buf, toI64(at)) > 0) {
        at += 1
      }
      if (at >= end) {
        scan.at = toI32(toI64(at) - toI64(from))
        return DEFLATE_ERR_TRUNCATED
      }
      at = toI32(toI64(at) + 1)
      scan.field = field
      scan.at = toI32(toI64(at) - toI64(from))
    }
  }
  if ((flags & 2) !== 0) {
    if (toI64(at) + 2 > toI64(end)) {
      return DEFLATE_ERR_TRUNCATED
    }
    if ((crc.ofRange(buf, from, at) & 0xffff) !== toI64(httpClientShort(buf, at))) {
      return GZIP_ERR_HEADER
    }
    at = toI32(toI64(at) + 2)
  }
  return at > end ? DEFLATE_ERR_TRUNCATED : at
}

/**
 * Reads a gzip or `deflate` body as it arrives. It answers as
 * `nish/compress/gzip`'s `GzipReader` does and is not built on it: that class
 * panics on a window its caller got wrong, which the compiler refuses in a
 * package that may not panic, and this one answers a code.
 *
 * A gzip body is one or more members, each with its own header, window,
 * CRC-32 and length. `deflate` is the zlib format, a two-byte header and an
 * Adler-32 trailer around a DEFLATE stream, but some servers send the bare
 * stream, so a body that does not open with a zlib header is read as one. The
 * two cannot be confused: read as a bare stream, a zlib header opens a stored
 * block whose padding bits are not zero, which no encoder writes.
 */
class HttpClientInflater {
  // Declared widest first, so no byte of it is padding.
  private readonly inflater: Inflater
  /** How far the gzip member header being read has been looked at. */
  private readonly scan: HttpClientGzipScan
  /** Input not yet decoded, from `inStart` to `inEnd`. */
  private readonly input: u8[]
  /** The decoded window: history, then unread output from `readPos` to `writePos`. */
  private readonly output: u8[]
  /** The gzip checksum's tables, built on the first gzip body. */
  private crc: Crc32 | null = null
  /** The most decoded bytes `read` hands out in all, and how many of them are left. */
  private readonly limit: i64
  private left: i64
  private inStart: i32 = 0
  private inEnd: i32 = 0
  private readPos: i32 = 0
  private writePos: i32 = 0
  /** The earliest byte of `output` a match may copy: a gzip member may not reach into the one before. */
  private histStart: i32 = 0
  /** 0: a header next; 1: inside the stream; 2: the trailer; 3: done; < 0: failed. */
  private phase: i32 = 0
  /** The running checksum of the stream's output: a gzip member's CRC-32 or a zlib stream's Adler-32. */
  private sum: u32 = 1
  /** A gzip member's decoded length mod 2^32, as its trailer states it. */
  private size: u32 = 0
  /** Whether more input may come. */
  private more: boolean = true
  /** Whether the body is gzip rather than `deflate`, and whether a member of it has ended. */
  private gzip: boolean = false
  private member: boolean = false
  /** Whether a `deflate` body opened with a zlib header, so a trailer follows the stream. */
  private zlib: boolean = false

  /** `limit` is not negative. */
  constructor(limit: i64) {
    this.inflater = new Inflater()
    this.scan = new HttpClientGzipScan()
    this.input = new Array<u8>(16384)
    // The 32 KB window and 64 KB of output to hand out after it.
    this.output = new Array<u8>(98304)
    this.limit = limit
    this.left = limit
  }

  /** Begins a new body, gzip or `deflate`, dropping any input and output left over. */
  start(gzip: boolean): void {
    if (gzip && this.crc === null) {
      this.crc = new Crc32()
    }
    this.inflater.reset()
    this.scan.reset()
    this.left = this.limit
    this.inStart = 0
    this.inEnd = 0
    this.readPos = 0
    this.writePos = 0
    this.histStart = 0
    this.phase = 0
    this.sum = 1
    this.size = 0
    this.more = true
    this.gzip = gzip
    this.member = false
    this.zlib = false
  }

  /** How many input bytes `feed` can take now; positive whenever `read` asked for input. */
  room(): i32 {
    if (this.inStart > 0) {
      const n: i32 = toI32(toI64(this.inEnd) - toI64(this.inStart))
      if (!tryCopyBytes(this.input, HTTP_CLIENT_ZERO, this.input, this.inStart, n)) {
        return 0
      }
      this.inStart = 0
      this.inEnd = n
    }
    return toI32(toI64(this.input.length) - toI64(this.inEnd))
  }

  /** Takes up to `len` bytes of `src[off ..]`, as many as fit: how many, or a negative code for a bad window. */
  feed(src: u8[], off: i32, len: i32): i32 {
    const room: i32 = this.room()
    const take: i32 = len < room ? len : room
    if (!tryCopyBytes(this.input, this.inEnd, src, off, take)) {
      return DEFLATE_ERR_WINDOW
    }
    this.inEnd = toI32(toI64(this.inEnd) + toI64(take))
    return take
  }

  /** Says that no input follows what has been given. */
  endInput(): void {
    this.more = false
  }

  /** Up to `max` decoded bytes into `out[at ..]`: how many, `GZIP_NEED_INPUT`, `GZIP_END` or a negative code. */
  read(out: u8[], at: i32, max: i32): i32 {
    if (this.phase >= 0 && this.readPos === this.writePos) {
      const code: i32 = this.advance()
      if (code < 0) {
        this.phase = code
      }
    }
    if (this.phase < 0) {
      return this.phase
    }
    const ready: i32 = toI32(toI64(this.writePos) - toI64(this.readPos))
    if (ready === 0) {
      return this.phase === 3 && !this.more ? GZIP_END : GZIP_NEED_INPUT
    }
    const take: i32 = ready < max ? ready : max
    if (!tryCopyBytes(out, at, this.output, this.readPos, take)) {
      return DEFLATE_ERR_WINDOW
    }
    this.readPos = toI32(toI64(this.readPos) + toI64(take))
    return take
  }

  /** Decodes as far as the input and the output buffer allow; answers 0 or a negative code. */
  private advance(): i32 {
    while (true) {
      const avail: i64 = toI64(this.inEnd) - toI64(this.inStart)
      if (this.phase === 0) {
        if (this.readPos !== this.writePos) {
          // The next member would slide this output away before it is read.
          return 0
        }
        if (avail === 0 && !this.more && this.member) {
          this.phase = 3
          return 0
        }
        const code: i32 = this.gzip ? this.gzipHeader() : this.zlibHeader()
        if (code !== INFLATE_DONE) {
          return code
        }
        this.phase = 1
      } else if (this.phase === 1) {
        const code: i32 = this.stream()
        if (code !== INFLATE_DONE) {
          return code
        }
        this.phase = this.gzip || this.zlib ? 2 : 3
      } else if (this.phase === 2) {
        if (avail < (this.gzip ? 8 : 4)) {
          return this.more ? 0 : DEFLATE_ERR_TRUNCATED
        }
        if (httpClientWord(this.input, this.inStart, this.gzip) !== toI64(this.sum)) {
          return this.gzip ? GZIP_ERR_CRC : ZLIB_ERR_ADLER
        }
        this.inStart = toI32(toI64(this.inStart) + 4)
        this.phase = 3
        if (this.gzip) {
          if (httpClientWord(this.input, this.inStart, true) !== toI64(this.size)) {
            return GZIP_ERR_SIZE
          }
          this.inStart = toI32(toI64(this.inStart) + 4)
          this.member = true
          this.phase = 0
        }
      } else {
        return avail > 0 ? DEFLATE_ERR_TRAILING : 0
      }
    }
  }

  /** Takes a gzip member's header off the input: `INFLATE_DONE`, 0 when it is not all there yet, or a negative code. */
  private gzipHeader(): i32 {
    const crc: Crc32 | null = this.crc
    const next: i32 =
      crc === null
        ? GZIP_ERR_HEADER
        : httpClientGzipHeader(crc, this.input, this.inStart, this.inEnd, this.scan)
    if (next === DEFLATE_ERR_TRUNCATED && this.more) {
      // A header that fills the whole buffer can never be read.
      return this.inStart === 0 && toI64(this.inEnd) >= toI64(this.input.length) ? GZIP_ERR_HEADER : 0
    }
    if (next < 0) {
      return next
    }
    this.inStart = next
    this.scan.reset()
    this.inflater.reset()
    this.histStart = this.writePos
    this.sum = 0
    this.size = 0
    return INFLATE_DONE
  }

  /** Takes a zlib header off the input, or leaves a bare stream as it is; answers as `gzipHeader` does. */
  private zlibHeader(): i32 {
    if (this.inEnd < 2 && this.more) {
      return 0
    }
    // A body's first bytes are the buffer's: nothing has been taken from it.
    const cmf: i32 = httpClientByteAt(this.input, toI64(0))
    const flg: i32 = httpClientByteAt(this.input, toI64(1))
    this.zlib = this.inEnd >= 2 && (cmf & 15) === 8 && cmf >> 4 <= 7 && ((cmf << 8) | flg) % 31 === 0
    if (!this.zlib) {
      return INFLATE_DONE
    }
    if ((flg & 32) !== 0) {
      // It needs a dictionary no HTTP response can name.
      return ZLIB_ERR_DICTIONARY
    }
    this.inStart = 2
    return INFLATE_DONE
  }

  /** Decodes more of the stream: `INFLATE_DONE` at its end, 0 when it can go no further, or a negative code. */
  private stream(): i32 {
    let from: i32 = this.writePos
    if (from > 32768) {
      // Everything decoded has been read, so only the window is kept.
      const shift: i32 = toI32(toI64(from) - 32768)
      if (!tryCopyBytes(this.output, HTTP_CLIENT_ZERO, this.output, shift, toI32(32768))) {
        return DEFLATE_ERR_WINDOW
      }
      this.readPos = 32768
      this.writePos = 32768
      this.histStart = this.histStart > shift ? toI32(toI64(this.histStart) - toI64(shift)) : 0
      from = 32768
    }
    const inf: Inflater = this.inflater
    const code: i32 = inf.inflate(
      this.input,
      this.inStart,
      this.inEnd,
      this.more,
      this.output,
      from,
      toI32(this.output.length),
      this.histStart
    )
    this.inStart = inf.inPos
    this.writePos = inf.outPos
    // `left` never goes below 0 and `inflate` never moves `outPos` back; the
    // first two tests say so to the prover.
    const made: i64 = toI64(inf.outPos) - toI64(from)
    const left: i64 = this.left
    if (left < 0 || made < 0 || made > left) {
      return DEFLATE_ERR_OUTPUT_LIMIT
    }
    this.left = left - made
    const crc: Crc32 | null = this.crc
    if (this.gzip && crc !== null) {
      this.sum = httpClientCrc(crc, this.sum, this.output, from, inf.outPos)
      this.size = this.size + toU32(made)
    } else if (this.zlib) {
      this.sum = httpClientAdler(this.sum, this.output, from, inf.outPos)
    }
    return code === INFLATE_NEED_INPUT || code === INFLATE_NEED_OUTPUT ? 0 : code
  }
}

/**
 * Undoes one response's content coding for either client: fed the body as it
 * came off the wire, it hands back the decoded bytes, at most `limit` of
 * them. A body with no bytes is empty in any coding, as the answer to a HEAD
 * and a 304 are, so a coding it cannot undo is refused at the first byte
 * rather than at the head. Its buffers are built on a coding's first body and
 * kept for the next.
 */
class HttpClientDecoder {
  /** The most decoded bytes a body may have. */
  limit: i64 = 0
  private reader: HttpClientInflater | null = null
  /** The body's `HTTP_CODING_*`; anything but gzip and deflate is refused. */
  private coding: i32 = 0
  /** Whether the body has had a byte, and whether it has had its last. */
  private fed: boolean = false
  private ended: boolean = false

  /** Begins a body in `coding` that may decode to `cap` bytes; a negative cap allows none. */
  begin(coding: i32, cap: i64): void {
    const limit: i64 = cap < 0 ? toI64(0) : cap
    if (limit !== this.limit) {
      // A reader's limit is fixed when it is built.
      this.reader = null
      this.limit = limit
    }
    this.coding = coding
    this.fed = false
    this.ended = false
  }

  /** How many bytes `feed` takes now; positive whenever `read` asked for input. */
  room(): i32 {
    const reader: HttpClientInflater | null = this.reader
    return this.fed && this.decodes() && reader !== null ? reader.room() : HTTP_CLIENT_DRAIN_CHUNK
  }

  /** Takes up to `len` (at least one) of the body's bytes at `src[off ..]`: how many, or a negative code. */
  feed(src: u8[], off: i32, len: i32): i32 {
    const first: boolean = !this.fed
    this.fed = true
    if (!this.decodes()) {
      return len
    }
    const reader: HttpClientInflater = this.reader ?? new HttpClientInflater(this.limit)
    this.reader = reader
    if (first) {
      reader.start(this.coding === HTTP_CODING_GZIP)
    }
    return reader.feed(src, off, len)
  }

  /** Says that the body has had its last byte. */
  endInput(): void {
    this.ended = true
    const reader: HttpClientInflater | null = this.reader
    if (reader !== null) {
      reader.endInput()
    }
  }

  /** Up to `max` decoded bytes into `out[at ..]`: how many, `GZIP_NEED_INPUT`, `GZIP_END` or a negative code. */
  read(out: u8[], at: i32, max: i32): i32 {
    if (!this.fed) {
      return this.ended ? GZIP_END : GZIP_NEED_INPUT
    }
    const reader: HttpClientInflater | null = this.reader
    return this.decodes() && reader !== null ? reader.read(out, at, max) : HTTP_CLIENT_ERR_CODING
  }

  private decodes(): boolean {
    return this.coding === HTTP_CODING_GZIP || this.coding === HTTP_CODING_DEFLATE
  }
}

/** Whether the field name `name` is `lower`, a lower-case name, in any case; it allocates nothing. */
const httpClientNameIs = (name: string, lower: string): boolean => {
  const n: i32 = toI32(name.length)
  if (n !== toI32(lower.length)) {
    return false
  }
  for (let i: i32 = 0; i < n && i < toI32(lower.length); i += 1) {
    let c: i32 = toI32(name.charCodeAt(i))
    if (c >= 65 && c <= 90) {
      c += 32
    }
    if (c !== toI32(lower.charCodeAt(i))) {
      return false
    }
  }
  return true
}

/** `s` with A to Z lower-cased. */
const httpClientLower = (s: string): string => {
  const n: i32 = toI32(s.length)
  let upper: boolean = false
  for (let i: i32 = 0; i < n; i += 1) {
    const c: i32 = toI32(s.charCodeAt(i))
    upper = upper || (c >= 65 && c <= 90)
  }
  if (!upper) {
    return s
  }
  // A byte at a time: `String.fromBytes` keeps a range check no proof removes.
  const parts: string[] = []
  for (let i: i32 = 0; i < toI32(s.length); i += 1) {
    const c: i32 = toI32(s.charCodeAt(i))
    parts.push(String.fromCharCode(c >= 65 && c <= 90 ? c + 32 : c))
  }
  return parts.join("")
}

/** `s` without spaces and tabs at either end. */
const httpClientTrim = (s: string): string => {
  let a: i32 = 0
  let b: i32 = toI32(s.length)
  // The bounds against s.length restate what a <= b <= s.length already holds.
  while (a < b && a >= 0 && a < toI32(s.length) && (s.charCodeAt(a) === 32 || s.charCodeAt(a) === 9)) {
    a += 1
  }
  while (
    b > a &&
    b > 0 &&
    b <= toI32(s.length) &&
    (s.charCodeAt(b - 1) === 32 || s.charCodeAt(b - 1) === 9)
  ) {
    b -= 1
  }
  return s.substring(a, b)
}

/** `s` without one leading dot and one trailing dot, so `.a.com.` compares as `a.com`. */
const httpClientTrimDots = (s: string): string => {
  let a: i32 = 0
  let b: i32 = toI32(s.length)
  if (a < b && s.charCodeAt(a) === 46) {
    a += 1
  }
  if (b > a && b > 0 && b <= toI32(s.length) && s.charCodeAt(b - 1) === 46) {
    b -= 1
  }
  return s.substring(a, b)
}

/** `s` as a port, 0 to 65535, or -1 when it is not one. */
const httpClientPort = (s: string): i32 => {
  const n: i32 = toI32(s.length)
  if (n === 0 || n > 5) {
    return -1
  }
  let v: i32 = 0
  for (let i: i32 = 0; i < n; i += 1) {
    const c: i32 = toI32(s.charCodeAt(i))
    // Past 6553 the port can only end above 65535; the test keeps v * 10 in range.
    if (c < 48 || c > 57 || v < 0 || v > 6553) {
      return -1
    }
    v = v * 10 + c - 48
  }
  return v > 65535 ? -1 : v
}

/** A host as an authority writes it: an IPv6 address in brackets. */
const httpClientHostText = (host: string): string => (host.indexOf(":") >= 0 ? "[" + host + "]" : host)

/** The host and port a request to `url` names. */
const httpClientAuthority = (url: Url): string => {
  const host: string = httpClientHostText(url.host)
  return url.port >= 0 ? `${host}:${url.port}` : host
}

/** The path and query a request to `url` asks for. */
const httpClientPathQuery = (url: Url): string => {
  const path: string = url.path === "" ? "/" : url.path
  const query: string | null = url.query
  return query !== null ? path + "?" + query : path
}

/** `url` without its userinfo and fragment, as a response names it. */
const httpClientUrlText = (url: Url): string =>
  `${url.scheme}://${httpClientAuthority(url)}${httpClientPathQuery(url)}`

/**
 * A URL as an error may name it, built from its parsed scheme, host, port and
 * path alone, so no userinfo, query or fragment reaches `errorText` whatever
 * the text holds; `?...` marks a query or fragment left out. A URL that does
 * not parse, or has no host, is not echoed at all: a scan of the raw text
 * cannot tell a password's `@`, `?` or `/` from a query's.
 */
const httpClientRedact = (u: Url | null): string => {
  if (u === null) {
    return "(a URL that does not parse)"
  }
  if (!u.hasAuthority || u.host === "") {
    return "(a URL without a host)"
  }
  const port: string = u.port >= 0 ? `:${u.port}` : ""
  const cut: string = u.query !== null || u.fragment !== null ? "?..." : ""
  return `${u.scheme}://${httpClientHostText(u.host)}${port}${u.path}${cut}`
}

/**
 * A proxy setting as a URL: `http://` is assumed when no scheme is written,
 * the port is 1080 when none is, and anything but `http` with a host is null.
 */
const httpClientProxyUrl = (text: string): Url | null => {
  const u: Url | null = urlParse(text.indexOf("://") >= 0 ? text : "http://" + text)
  if (u === null || u.scheme !== "http" || u.host === "") {
    return null
  }
  if (u.port < 0) {
    u.port = HTTP_CLIENT_PROXY_PORT
  }
  return u
}

/**
 * The `Proxy-Authorization` value for a proxy URL's userinfo, `Basic` and
 * the decoded `user:password` in base64; "" when it has none; null when
 * either half is not valid percent-encoding or the pair is too long to encode.
 */
const httpClientProxyAuth = (proxy: Url): string | null => {
  if (proxy.username === "" && proxy.password === "") {
    return ""
  }
  const user: string | null = urlDecode(proxy.username, 0)
  const password: string | null = urlDecode(proxy.password, 0)
  if (user === null || password === null) {
    return null
  }
  // Encoded here, not by `base64Encode`, so that a credential too long to
  // encode, past 1,610,612,733 bytes, answers null instead of panicking.
  const field: u8[] = httpFieldBytes(user + ":" + password)
  if (field.length > 1610612733) {
    return null
  }
  const n: i32 = toI32(field.length)
  if (n < 0 || n > 1610612733) {
    return null
  }
  // Not negative for that `n`; the test is what lets the compiler see it.
  const length: i32 = toI32((n + 2) / 3) * 4
  if (length < 0) {
    return null
  }
  const out: u8[] = new Array<u8>(length)
  if (base64EncodeIfFits(field, 0, n, out, 0) < 0) {
    return null
  }
  return "Basic " + String.fromBytes(out, 0, toI32(out.length))
}

/** The first value of the field `name`, in any case, from parallel name and value lists; null when there is none. */
const httpClientField = (names: string[], values: string[], name: string): string | null => {
  const lower: string = httpClientLower(name)
  for (let i: i32 = 0; i < toI32(names.length) && i < toI32(values.length); i += 1) {
    if (names[i] === lower) {
      return values[i]
    }
  }
  return null
}

/**
 * The proxy settings the environment gives, as [http, https, no-proxy]; ""
 * for each when `useEnvProxy` is off. A CGI program (`REQUEST_METHOD` set)
 * ignores `HTTP_PROXY`, which a request's `Proxy:` header could have set.
 */
const httpClientEnvProxies = (options: HttpOptions): string[] => {
  if (!options.useEnvProxy) {
    return ["", "", ""]
  }
  const cgi: boolean = getenv("REQUEST_METHOD") !== null
  return [
    httpChooseProxy(getenv("http_proxy"), getenv("HTTP_PROXY"), !cgi),
    httpChooseProxy(getenv("https_proxy"), getenv("HTTPS_PROXY"), true),
    httpChooseProxy(getenv("no_proxy"), getenv("NO_PROXY"), true),
  ]
}

/** When a fetch starting now must be done by, on the monotonic clock; `HTTP_CLIENT_NEVER` with no total timeout. */
const httpClientDeadline = (options: HttpOptions): i64 => {
  const total: i32 = httpClientTotalMs(options)
  return total > 0 ? httpClientAfter(monotonicNanos(), total) : HTTP_CLIENT_NEVER
}

/**
 * A failure a shared step of the HTTP client found: an `HTTP_E_*` code and
 * its sentence, before the code's name is put in front. A failed async
 * `fetch` keeps it as its `FetchError`'s `cause`, so `findCause` reaches it.
 */
export class HttpClientFault implements Error {
  /** The class's name, `HttpClientFault`. */
  readonly name: string = "HttpClientFault"
  /** What went wrong, such as `example.invalid could not be looked up`; empty until `fail`. */
  message: string = ""
  /** Always null: the fault is where the failure starts. */
  readonly cause: Error | null = null
  /** The `HTTP_E_*` code; 0 until `fail`. */
  code: i32 = 0

  /**
   * Records the failure, replacing any earlier one.
   * @param code The `HTTP_E_*` code.
   * @param text What went wrong, without the code's name.
   */
  fail(code: i32, text: string): void {
    this.code = code
    this.message = text
  }
}

/**
 * The roots an https fetch verifies against: the caller's `rootsPemPath`, or
 * the system's bundle without one, distrusting the keys of
 * `distrustSpkiSha256`; null with `fault` set when no root could be read,
 * which fails the fetch rather than trusting nothing, or when a hash to
 * distrust is not one, which fails it rather than trusting the key.
 */
const httpClientLoadTrust = (options: HttpOptions, fault: HttpClientFault): TlsClientTrust | null => {
  const path: string | null = options.rootsPemPath
  const roots: PkiRoots = path !== null ? pkiLoadRoots(path, [], []) : pkiLoadSystemRoots()
  if (toI32(roots.roots.length) === 0) {
    const where: string = path ?? "SSL_CERT_FILE, SSL_CERT_DIR or the system's bundle"
    fault.fail(HTTP_E_CERTIFICATE, `no trusted root certificate could be read from ${where}`)
    return null
  }
  const trust: TlsClientTrust = tlsClientTrust(roots)
  const distrusted: u8[][] = options.distrustSpkiSha256 ?? []
  for (const hash of distrusted) {
    if (!tlsClientDistrustSpki(trust, hash)) {
      fault.fail(HTTP_E_CERTIFICATE, `a key to distrust is ${hash.length} bytes, not a SHA-256 of 32`)
      return null
    }
  }
  return trust
}

/** Whether `a` and `b` list the same hashes in the same order. */
const httpClientSameHashes = (a: u8[][], b: u8[][]): boolean => {
  if (a.length !== b.length) {
    return false
  }
  for (let i: i32 = 0; i < toI32(a.length) && i < toI32(b.length); i += 1) {
    const size: i32 = toI32(a[i].length)
    if (size !== toI32(b[i].length) || !equalBytes(a[i], 0, b[i], 0, size)) {
      return false
    }
  }
  return true
}

/**
 * A fresh TLS client for `host`, offering http/1.1 and, with `http2`, h2
 * before it, its random and key shares drawn from
 * `crypto.getRandomValues`; `early`, bytes read past a proxy's CONNECT answer,
 * are fed to it first. Null with `fault` set to
 * `HTTP_E_TLS` when the operating system gave no randomness: no ClientHello
 * is made.
 */
const httpClientTlsStart = (
  host: string,
  early: u8[],
  http2: boolean,
  fault: HttpClientFault
): TlsRecordClient | null => {
  const random: u8[] = new Array<u8>(HTTP_CLIENT_TLS_KEY_BYTES)
  const x25519: u8[] = new Array<u8>(HTTP_CLIENT_TLS_KEY_BYTES)
  const p256: u8[] = new Array<u8>(HTTP_CLIENT_TLS_KEY_BYTES)
  const mlkem: u8[] = new Array<u8>(MLKEM768_SEED_SIZE)
  if (
    crypto.getRandomValues(random).isErr() ||
    crypto.getRandomValues(x25519).isErr() ||
    crypto.getRandomValues(p256).isErr() ||
    crypto.getRandomValues(mlkem).isErr()
  ) {
    secureZero(x25519)
    secureZero(p256)
    secureZero(mlkem)
    fault.fail(HTTP_E_TLS, "the operating system gave no randomness for the TLS handshake")
    return null
  }
  // `TlsClient` copies the keys and the seed and zeroes these arrays.
  const alpn: string[] = http2 ? ["h2", "http/1.1"] : ["http/1.1"]
  const conn: TlsRecordClient = new TlsRecordClient(
    new TlsClient(new TlsClientConfig(host, alpn), random, x25519, p256, mlkem)
  )
  if (toI32(early.length) > 0) {
    conn.receive(early, HTTP_CLIENT_ZERO, toI32(early.length))
  }
  return conn
}

/** Whether the handshake on `conn` still has a step to take: it is not open, or its last flight is unsent. */
const httpClientTlsOpening = (conn: TlsRecordClient): boolean =>
  conn.state !== TLS_RECORD_STATE_OPEN || conn.outputEnd > conn.outputStart

/** Sets `fault` for the failed TLS connection `conn`, saying how it failed. */
const httpClientTlsFault = (conn: TlsRecordClient, fault: HttpClientFault): void => {
  if (conn.ended && !conn.peerClosed) {
    fault.fail(HTTP_E_TLS, "the server closed the connection without a TLS close_notify")
  } else if (conn.peerAlert > 0) {
    fault.fail(HTTP_E_TLS, `the server sent TLS alert ${conn.peerAlert}`)
  } else {
    fault.fail(HTTP_E_TLS, `the TLS connection failed (alert ${conn.failure()})`)
  }
}

/**
 * One verification step of a handshake: when `conn` waits on the server's
 * chain, checks it against `trust`, the name `host` and the wall clock, and
 * refuses it with its alert or accepts it. False with `fault` set when the
 * chain was refused or `conn` has failed. There is no setting that skips it.
 */
const httpClientTlsVerify = (
  conn: TlsRecordClient,
  trust: TlsClientTrust,
  host: string,
  fault: HttpClientFault
): boolean => {
  if ((conn.interest() & TLS_RECORD_AUTH) !== 0) {
    const verdict: i32 = tlsClientVerdict(conn.tls, trust, wallClockNanos() / HTTP_CLIENT_NS_PER_MS)
    if (verdict !== 0) {
      conn.reject(verdict)
      fault.fail(HTTP_E_CERTIFICATE, `the certificate ${host} presented was refused (TLS alert ${verdict})`)
      return false
    }
    conn.authenticate(true)
  }
  if (conn.state === TLS_RECORD_STATE_FAILED) {
    httpClientTlsFault(conn, fault)
    return false
  }
  return true
}

/**
 * Closes the TLS layer of a connection on `fd`: seals a close_notify, tries
 * one write of what is pending without waiting, so the server sees it or the
 * alert a refusal sealed when the socket has room, and wipes the keys.
 */
const httpClientTlsClose = (conn: TlsRecordClient, fd: i32): void => {
  conn.close()
  const output: u8[] = conn.output
  const start: i32 = conn.outputStart
  const end: i32 = conn.outputEnd
  // The pending window, tested as `httpClientTlsPending` does; one outside
  // the buffer is nothing to send.
  if (fd >= 0 && start >= 0 && start < end && end <= toI32(output.length)) {
    netWrite(fd, output, start, end - start)
  }
  conn.wipe()
}

/** How many bytes `http2` has to send, which start at its `outputStart`. */
const httpClientH2Pending = (http2: Http2ClientConnection): i32 =>
  toI32(toI64(http2.outputEnd) - toI64(http2.outputStart))

/**
 * Says goodbye on an HTTP/2 connection about to close: a GOAWAY sealed into
 * `conn`, which `httpClientTlsClose` then tries to send.
 */
const httpClientH2Close = (h2: HttpClientH2, conn: TlsRecordClient): void => {
  const http2: Http2ClientConnection = h2.conn
  http2.goaway(H2_NO_ERROR)
  if (http2.wantsWrite()) {
    conn.write(http2.output, http2.outputStart, httpClientH2Pending(http2))
  }
}

/** The head of a CONNECT asking `proxy` for a tunnel to `host:port`, with its credentials; null with `fault` set. */
const httpClientConnectHead = (host: string, port: i32, proxy: Url, fault: HttpClientFault): u8[] | null => {
  const authority: string = `${httpClientHostText(host)}:${port}`
  const names: string[] = ["Host"]
  const values: string[] = [authority]
  const auth: string | null = httpClientProxyAuth(proxy)
  if (auth === null) {
    fault.fail(
      HTTP_E_PROXY,
      "the proxy's user name or password is not valid percent-encoding, or too long to encode"
    )
    return null
  }
  if (auth !== "") {
    names.push("Proxy-Authorization")
    values.push(auth)
  }
  const head: u8[] | null = http1RequestHead("CONNECT", authority, names, values, toI64(-2))
  if (head === null) {
    fault.fail(HTTP_E_REQUEST, `a CONNECT to ${authority} could not be written`)
  }
  return head
}

/** Why the outbound policy refuses to let a URL name `url`'s host; "" when there is no policy or it allows the host. */
const httpClientHostRefusal = (options: HttpOptions, url: Url): string => {
  const policy: OutboundPolicy | null = options.outbound
  if (policy === null || outboundHostAllowed(policy, url.host)) {
    return ""
  }
  return `${httpClientRedact(url)} names a host the outbound policy does not allow`
}

/** The request's URL, parsed and checked against the scheme and the policy; null with `fault` set. */
const httpClientTarget = (text: string, options: HttpOptions, fault: HttpClientFault): Url | null => {
  const url: Url | null = urlParse(text)
  if (url === null || (url.scheme !== "http" && url.scheme !== "https")) {
    fault.fail(HTTP_E_URL, `not an absolute http or https URL: ${httpClientRedact(url)}`)
    return null
  }
  const refusal: string = httpClientHostRefusal(options, url)
  if (refusal !== "") {
    fault.fail(HTTP_E_BLOCKED, refusal)
    return null
  }
  return url
}

/** What the next hop of a fetch sends: the method, body and fields a redirect may rewrite, and the hops taken. */
class HttpClientHop {
  method: string
  body: u8[] | null
  names: string[]
  values: string[]
  hops: i32 = 0

  constructor(method: string, body: u8[] | null, names: string[], values: string[]) {
    this.method = method
    this.body = body
    this.names = []
    this.values = []
    for (let i: i32 = 0; i < toI32(names.length) && i < toI32(values.length); i += 1) {
      // Read before any call, which is where the bounds proof forgets a length.
      const name: string = names[i]
      const value: string = values[i]
      this.names.push(name)
      this.values.push(value)
    }
  }
}

/**
 * Where a redirect from `url` to `location` goes, with `hop` rewritten for
 * it: credentials dropped across origins, a 303 (or a 301/302 after POST)
 * turned into GET. Null with `fault` set when the redirect is refused.
 */
const httpClientRedirect = (
  hop: HttpClientHop,
  options: HttpOptions,
  url: Url,
  status: i32,
  location: string,
  fault: HttpClientFault
): Url | null => {
  const next: Url | null = urlResolve(url, location)
  const maxRedirects: i32 = httpClientMaxRedirects(options)
  // A local, so `hops < maxRedirects` still holds where it is stepped.
  const hops: i32 = hop.hops
  if (hops >= maxRedirects) {
    fault.fail(
      HTTP_E_TOO_MANY_REDIRECTS,
      `more than ${maxRedirects} redirects, the last to ${httpClientRedact(next)}`
    )
    return null
  }
  if (next === null || (next.scheme !== "http" && next.scheme !== "https")) {
    fault.fail(
      HTTP_E_REDIRECT_REFUSED,
      `a redirect to ${httpClientRedact(next)}, which is not an http or https URL`
    )
    return null
  }
  if (url.scheme === "https" && next.scheme === "http") {
    fault.fail(HTTP_E_REDIRECT_REFUSED, `a redirect from https to http (${httpClientRedact(next)})`)
    return null
  }
  const refusal: string = httpClientHostRefusal(options, next)
  if (refusal !== "") {
    fault.fail(HTTP_E_BLOCKED, refusal)
    return null
  }
  const from: string | null = urlOrigin(url)
  const to: string | null = urlOrigin(next)
  if (from === null || to === null || from !== to) {
    if (!options.crossOriginRedirects) {
      fault.fail(HTTP_E_REDIRECT_REFUSED, `a redirect to another origin (${httpClientRedact(next)})`)
      return null
    }
    // Credentials were meant for the first origin, not for wherever it points.
    httpClientDropField(hop.names, hop.values, "authorization")
    httpClientDropField(hop.names, hop.values, "proxy-authorization")
    httpClientDropField(hop.names, hop.values, "cookie")
    httpClientDropField(hop.names, hop.values, "host")
  }
  if (
    (status === 303 && hop.method !== "HEAD") ||
    ((status === 301 || status === 302) && hop.method === "POST")
  ) {
    hop.method = "GET"
    hop.body = null
    httpClientDropField(hop.names, hop.values, "content-type")
  }
  hop.hops = hops + 1
  return next
}

/** Where a connection for one URL goes: the address to dial, the proxy if any, and the route a kept connection must match. */
class HttpClientRoute {
  proxy: Url | null = null
  dialHost: string = ""
  route: string = ""
  port: i32 = 0
  dialPort: i32 = 0
}

/**
 * The route to `url` under the proxy settings: none under an outbound
 * policy, since a proxy would look the name up past the policy's address
 * check. Null with `fault` set when the proxy setting is malformed.
 */
const httpClientRoute = (
  url: Url,
  options: HttpOptions,
  httpProxy: string,
  httpsProxy: string,
  noProxy: string,
  fault: HttpClientFault
): HttpClientRoute | null => {
  const way: HttpClientRoute = new HttpClientRoute()
  const port: i32 = url.port >= 0 ? url.port : urlDefaultPort(url.scheme)
  way.port = port
  const proxyText: string =
    options.outbound !== null ? "" : httpProxyFor(url.scheme, url.host, port, httpProxy, httpsProxy, noProxy)
  let proxy: Url | null = null
  if (proxyText !== "") {
    proxy = httpClientProxyUrl(proxyText)
    if (proxy === null) {
      fault.fail(
        HTTP_E_PROXY,
        `the proxy setting is not an http:// URL with a host: ${httpClientRedact(
          urlParse(proxyText.indexOf("://") >= 0 ? proxyText : "http://" + proxyText)
        )}`
      )
      return null
    }
  }
  const origin: string = `${url.scheme}://${httpClientHostText(url.host)}:${port}`
  way.route = origin
  way.dialHost = url.host
  way.dialPort = port
  if (proxy !== null) {
    way.proxy = proxy
    way.dialHost = proxy.host
    way.dialPort = proxy.port
    way.route =
      url.scheme === "http"
        ? `proxy ${httpClientHostText(proxy.host)}:${proxy.port}`
        : `${origin} via ${httpClientHostText(proxy.host)}:${proxy.port}`
  }
  return way
}

/**
 * The bytes of a request's head: `Host` added when the fields lack it, the
 * absolute-form target and the proxy's credentials when `httpProxy` is the
 * http proxy the request goes through ("" for none), a `Proxy-Authorization`
 * field dropped when it is not, and an `Accept-Encoding` of the codings
 * `decode` undoes when the fields lack one. Null with `fault` set.
 */
const httpClientRequestHead = (
  url: Url,
  method: string,
  names: string[],
  values: string[],
  body: u8[] | null,
  httpProxy: string,
  decode: boolean,
  fault: HttpClientFault
): u8[] | null => {
  const viaProxy: boolean = httpProxy !== ""
  const sendNames: string[] = []
  const sendValues: string[] = []
  let hasHost: boolean = false
  let hasProxyAuth: boolean = false
  let hasAccept: boolean = !decode
  for (let i: i32 = 0; i < toI32(names.length) && i < toI32(values.length); i += 1) {
    // Read before any call, which is where the bounds proof forgets a length.
    const name: string = names[i]
    const value: string = values[i]
    hasHost = hasHost || httpClientNameIs(name, "host")
    hasAccept = hasAccept || httpClientNameIs(name, "accept-encoding")
    const proxyAuth: boolean = httpClientNameIs(name, "proxy-authorization")
    if (proxyAuth && !viaProxy) {
      // Only an http proxy reads it: sent direct or through a tunnel, it
      // would hand the proxy's credentials to the origin.
      continue
    }
    hasProxyAuth = hasProxyAuth || proxyAuth
    sendNames.push(name)
    sendValues.push(value)
  }
  const authority: string = httpClientAuthority(url)
  if (!hasHost) {
    sendNames.push("Host")
    sendValues.push(authority)
  }
  if (!hasAccept) {
    sendNames.push("Accept-Encoding")
    sendValues.push("gzip, deflate")
  }
  let target: string = httpClientPathQuery(url)
  if (viaProxy) {
    target = `${url.scheme}://${authority}${target}`
    const proxy: Url | null = httpClientProxyUrl(httpProxy)
    const auth: string | null = proxy !== null ? httpClientProxyAuth(proxy) : ""
    if (auth === null) {
      fault.fail(
        HTTP_E_PROXY,
        "the proxy's user name or password is not valid percent-encoding, or too long to encode"
      )
      return null
    }
    if (auth !== "" && !hasProxyAuth) {
      sendNames.push("Proxy-Authorization")
      sendValues.push(auth)
    }
  }
  const bodyLength: i64 = body !== null ? toI64(body.length) : toI64(-2)
  const head: u8[] | null = http1RequestHead(method, target, sendNames, sendValues, bodyLength)
  if (head === null) {
    httpClientRefuse(url, method, fault)
  }
  return head
}

/** Sets `fault` for a request that may not be sent as it is. */
const httpClientRefuse = (url: Url, method: string, fault: HttpClientFault): void => {
  fault.fail(
    HTTP_E_REQUEST,
    `the request ${method} ${httpClientRedact(url)} was refused: a bad method, target or header field`
  )
}

/**
 * The failure behind a parser's `HTTP1_ERROR` or `HTTP1_CLOSED` `event`, in
 * `fault`: true when the connection was lost (closed before or part way
 * through the response), which is what lets a kept connection be retried.
 */
const httpClientParserFault = (
  parser: Http1ResponseParser,
  event: i32,
  options: HttpOptions,
  fault: HttpClientFault
): boolean => {
  if (event === HTTP1_CLOSED) {
    fault.fail(HTTP_E_IO, "the server closed the connection before it answered")
    return true
  }
  const code: i32 = parser.error
  if (code === HTTP1_E_BODY_LIMIT) {
    fault.fail(HTTP_E_BODY_TOO_LARGE, `the body is larger than maxBodyBytes (${httpClientBodyCap(options)})`)
    return false
  }
  fault.fail(HTTP_E_PROTOCOL, `the response broke HTTP/1.1: ${parser.errorText} (http1 error ${code})`)
  // A response the server closed part way through is a connection lost, as
  // one closed before any byte is; it is never sent again, because a byte of
  // it came.
  return code === HTTP1_E_TRUNCATED
}

/** `maxHeaderBytes` as a limit that lets something through, and at most the 1 GiB `Http1ResponseParser` allows. */
const httpClientHeaderCap = (options: HttpOptions): i32 =>
  toI32(Math.max(toI64(1), Math.min(toI64(options.maxHeaderBytes), toI64(1073741824))))

/**
 * The HTTP/2 settings of a connection for `options`. HTTP/2 counts 32 bytes
 * more for every field than are in it (RFC 9113 §6.5.2), so its limits have
 * that room on top of `maxHeaderBytes`, and `HttpClientH2Stream` counts the section
 * itself as HTTP/1.1 does.
 */
const httpClientH2Config = (options: HttpOptions, pooled: boolean): Http2ClientConfig => {
  const config: Http2ClientConfig = new Http2ClientConfig()
  if (!pooled) {
    config.maxConcurrentStreams = 1
  }
  // Every fetch takes in what comes for the others, so none holds a window
  // back and one stream may have all of the connection's.
  config.initialWindow = config.connectionWindowSize
  const header: i32 = toI32(toI64(httpClientHeaderCap(options)) + HTTP_CLIENT_H2_OVERHEAD)
  config.maxHeaderListSize = header
  config.maxHeaderBlock = header
  return config
}

/**
 * One request and its response over an HTTP/2 connection, which may carry
 * others at the same time. `HttpClientH2.next` answers its events, and it has
 * the `status`, `names`, `values` and body window `Http1ResponseParser` has, so
 * the fetch above it is the same over either version.
 *
 * What the server sends for it while another request's fetch has the
 * connection waits here: the head as `names` and `values`, the body in `inbox`,
 * at most the body bytes the response may carry.
 */
class HttpClientH2Stream {
  /** The final response's fields, lowercase as HTTP/2 sends them. */
  names: string[] = []
  values: string[] = []
  /** What is left to send of the request's body, from `outAt`; null once it is sent or given up. */
  outBody: u8[] | null = null
  /** Why the response failed. */
  errorText: string = ""
  /** The body bytes that came while nobody asked: `inbox[start, have)`, the first `given` of them given out. */
  private inbox: u8[] = []
  /** How many more body bytes the response may carry. */
  private left: i64 = 0
  /** The request's stream; 0 when it has none. */
  id: i32 = 0
  outAt: i32 = 0
  /** `maxHeaderBytes`, the most a header section or a trailer section may be. */
  private headerCap: i32
  private interims: i32 = 0
  /** How many fields the final response's head had. */
  private headFields: i32 = 0
  /** The final response's status. */
  status: i32 = 0
  private start: i32 = 0
  private have: i32 = 0
  private given: i32 = 0
  /** Whether the server has sent anything for this request. */
  answered: boolean = false
  /** Whether the response is whole. */
  private ended: boolean = false
  failed: boolean = false
  /** Whether the final head came while nobody asked. */
  private headReady: boolean = false
  /** Whether the response failed for a body over the limit. */
  tooLarge: boolean = false
  /** Whether the server closed part way through the response. */
  truncated: boolean = false
  /** Whether the server said that it did nothing with the request, which makes sending it again safe. */
  notProcessed: boolean = false
  /** Whether bytes of this exchange moved, either way, since its fetch last cleared it. */
  moved: boolean = false
  /** Whether some of the request may be in the connection's output still. */
  sending: boolean = false

  constructor(options: HttpOptions) {
    this.headerCap = httpClientHeaderCap(options)
  }

  /** Takes `request`, now on stream `id`, forgetting the exchange before it. */
  begin(id: i32, request: HttpClientH2Request): void {
    const body: u8[] | null = request.body
    this.id = id
    this.outBody = body !== null && toI32(body.length) > 0 ? body : null
    this.outAt = 0
    this.left = request.limit
    this.interims = 0
    this.status = 0
    this.names = []
    this.values = []
    this.start = 0
    this.have = 0
    this.given = 0
    this.answered = false
    this.ended = false
    this.headReady = false
    this.notProcessed = false
    this.moved = true
    this.sending = true
  }

  /** The array the body event's bytes are in, `bodyOff` and `bodyLen` their window. */
  body(conn: Http2ClientConnection): u8[] {
    return this.given > 0 ? this.inbox : conn.data
  }

  bodyOff(conn: Http2ClientConnection): i32 {
    return this.given > 0 ? this.start : conn.dataStart
  }

  bodyLen(conn: Http2ClientConnection): i32 {
    return this.given > 0 ? this.given : conn.dataLength
  }

  /** The next event of what waits here, `HTTP1_NEED_MORE` when nothing does. */
  stored(): i32 {
    if (this.given > 0) {
      // All of what was kept is given at once.
      this.given = 0
      this.start = 0
      this.have = 0
    }
    if (this.headReady) {
      this.headReady = false
      return HTTP1_HEAD
    }
    if (this.have > this.start) {
      this.given = this.have
      return HTTP1_BODY
    }
    if (this.failed) {
      return HTTP1_ERROR
    }
    return this.ended ? HTTP1_END : HTTP1_NEED_MORE
  }

  /** Takes `event` while the fetch it is for does something else. */
  keep(conn: Http2ClientConnection, event: i32): void {
    if (event === HTTP1_HEAD) {
      this.headReady = true
    }
    if (event !== HTTP1_BODY) {
      return
    }
    const need: i64 = toI64(this.have) + toI64(conn.dataLength)
    if (need > toI64(2147483647)) {
      this.overLimit()
      return
    }
    if (need > toI64(this.inbox.length)) {
      const size: i32 = toI32(Math.min(Math.max(need, toI64(this.have) * toI64(2)), toI64(2147483647)))
      const grown: u8[] = size > 0 ? new Array<u8>(size) : []
      tryCopyBytes(grown, 0, this.inbox, 0, this.have)
      this.inbox = grown
    }
    if (tryCopyBytes(this.inbox, this.have, conn.data, conn.dataStart, conn.dataLength)) {
      this.have = toI32(need)
    }
  }

  /** Fails the exchange, not the connection. */
  fail(text: string): i32 {
    this.failed = true
    this.outBody = null
    this.errorText = text
    return HTTP1_ERROR
  }

  private overLimit(): i32 {
    this.tooLarge = true
    return this.fail("the body is too large")
  }

  /** Fails for a header or trailer section over `maxHeaderBytes` or `HTTP_CLIENT_MAX_HEADERS`. */
  private overHeaders(): i32 {
    return this.fail(this.headersText())
  }

  /** What a section over the limits is refused with. */
  headersText(): string {
    return `a header section over maxHeaderBytes (${this.headerCap}) or ${HTTP_CLIENT_MAX_HEADERS} fields`
  }

  /** The connection failed for `text`, and with it a response that is not whole. */
  breakOff(text: string): void {
    if (!this.ended && !this.failed) {
      this.fail(text)
    }
  }

  /**
   * Whether the section just read is within the limits, each field counted as
   * the line HTTP/1.1 has for it. `before` is how many fields count with its
   * own: the head's, for trailers, as they do over HTTP/1.1.
   */
  private headersFit(conn: Http2ClientConnection, before: i32): boolean {
    const fields: HttpFields = conn.fields
    if (toI64(before) + toI64(toI32(fields.names.length)) > toI64(HTTP_CLIENT_MAX_HEADERS)) {
      return false
    }
    // Unsigned: it counts bytes the connection holds, far below 2^64. The empty line ends the section.
    let size: u64 = toU64(2)
    for (let i: i32 = 0; i < toI32(fields.names.length) && i < toI32(fields.values.length); i += 1) {
      size = size + toU64(toI64(fields.names[i].length)) + toU64(toI64(fields.values[i].length)) + toU64(4)
    }
    return size <= toU64(toI64(this.headerCap))
  }

  /** The response is whole: a body it did not wait for is given up. */
  private complete(conn: Http2ClientConnection): void {
    this.ended = true
    if (this.outBody !== null) {
      this.outBody = null
      conn.reset(this.id, H2_CANCEL)
    }
  }

  /** A response's header section: `HTTP1_HEAD` for the final one, `HTTP1_NEED_MORE` for an interim one. */
  private head(conn: Http2ClientConnection): i32 {
    if (!this.headersFit(conn, 0)) {
      return this.overHeaders()
    }
    if (conn.status < 200) {
      this.interims = toI32(toI64(this.interims) + toI64(1))
      return this.interims > HTTP1_MAX_INFORMATIONAL
        ? this.fail("too many interim responses")
        : HTTP1_NEED_MORE
    }
    const fields: HttpFields = conn.fields
    const names: string[] = []
    const values: string[] = []
    for (let i: i32 = 0; i < toI32(fields.names.length) && i < toI32(fields.values.length); i += 1) {
      const name: u8[] = fields.names[i]
      const value: u8[] = fields.values[i]
      names.push(http1Text(name, HTTP_CLIENT_ZERO, toI32(name.length), false))
      values.push(http1Text(value, HTTP_CLIENT_ZERO, toI32(value.length), false))
    }
    this.status = conn.status
    this.headFields = toI32(names.length)
    this.names = names
    this.values = values
    if (conn.endStream) {
      this.complete(conn)
    } else if (conn.bodyLength > this.left) {
      return this.overLimit()
    }
    return HTTP1_HEAD
  }

  /** The next event of this request's stream, `HTTP1_NEED_MORE` for one that says nothing to the fetch. */
  event(conn: Http2ClientConnection, kind: i32): i32 {
    if (this.ended || this.failed) {
      return HTTP1_NEED_MORE
    }
    this.answered = true
    this.moved = true
    if (kind === H2_CLIENT_RESPONSE) {
      return this.head(conn)
    }
    if (kind === H2_CLIENT_DATA) {
      const left: i64 = this.left
      const length: i64 = toI64(conn.dataLength)
      if (length < toI64(0) || left < toI64(0) || length > left) {
        return this.overLimit()
      }
      this.left = left - length
      if (conn.endStream) {
        this.complete(conn)
      }
      if (conn.dataLength > 0) {
        return HTTP1_BODY
      }
      return this.ended ? HTTP1_END : HTTP1_NEED_MORE
    }
    if (kind === H2_CLIENT_TRAILERS) {
      if (!this.headersFit(conn, this.headFields)) {
        return this.overHeaders()
      }
      this.complete(conn)
      return HTTP1_END
    }
    if (kind === H2_CLIENT_RESET) {
      this.notProcessed = conn.notProcessed
      if (conn.headersTooLarge) {
        return this.overHeaders()
      }
      return this.fail(
        conn.resetByPeer
          ? `the server reset the stream (http2 error ${conn.errorCode})`
          : `a malformed response (http2 error ${conn.errorCode})`
      )
    }
    return HTTP1_NEED_MORE
  }

  /** The end of the connection, once everything fed is used: what it means for the request. */
  closed(): i32 {
    if (!this.answered) {
      return HTTP1_CLOSED
    }
    this.truncated = true
    return this.fail("the server closed the connection part way through the response")
  }
}

/**
 * The exchanges of an HTTP/2 connection. It does no I/O: the blocking and the
 * async client both feed it what TLS decrypted and send what `conn` puts in
 * its output.
 *
 * Any exchange's `next` works the whole connection: it writes every request's
 * body as the server's flow control windows open, so a server that answers
 * before it has read the whole body is heard at once, and what came for
 * another exchange is kept in that one.
 */
class HttpClientH2 {
  /** The connection; its pending output is the caller's to send. */
  conn: Http2ClientConnection
  /** The one exchange of a client that has no more than one at a time. */
  only: HttpClientH2Stream
  /** The exchanges `begin` opened and `leave` has not closed. */
  private streams: HttpClientH2Stream[] = []
  /** The streams left while the output had no room for their RST_STREAM. */
  private dropped: i32[] = []
  /** The bytes given to `feed` and not taken by `conn` yet: `input[inOff, inOff + inLen)`. */
  private input: u8[] = []
  private inOff: i32 = 0
  private inLen: i32 = 0
  /** Which exchange's body is written first, a different one each time. */
  private turn: i32 = 0
  /** Whether an exchange may have some of its body still to write. */
  private bodies: boolean = false
  /** Whether the server closed its side. */
  private finished: boolean = false
  /** Whether a GOAWAY said that the server takes no more requests here. */
  private going: boolean = false
  private failed: boolean = false
  /** Whether an exchange other than the asking one was given something since this was cleared. */
  routed: boolean = false

  constructor(options: HttpOptions, pooled: boolean) {
    this.conn = new Http2ClientConnection(httpClientH2Config(options, pooled))
    this.only = new HttpClientH2Stream(options)
    this.conn.start()
  }

  /** Takes the window `buf[0, len)`, read when the last one was used up; it must stay as it is until the next. */
  feed(buf: u8[], len: i32): void {
    this.input = buf
    this.inOff = 0
    this.inLen = len
  }

  /** The server closed its side: nothing more will be fed. */
  finish(): void {
    this.finished = true
  }

  /** Whether another request may be sent on this connection. */
  reusable(): boolean {
    return (
      !this.going &&
      !this.finished &&
      !this.failed &&
      !this.only.failed &&
      // Past the last stream id there is, no request can be sent.
      this.conn.lastOpened < HTTP_CLIENT_LAST_STREAM
    )
  }

  /** Whether some of what was fed is not used yet, so `feed` must wait. */
  pending(): boolean {
    return this.inLen > 0
  }

  /** How many exchanges the connection has. */
  count(): i32 {
    return toI32(this.streams.length)
  }

  /** Gives `conn` more of the window fed; false when it took none. */
  private take(): boolean {
    if (this.inLen <= 0) {
      return false
    }
    const taken: i32 = this.conn.feed(this.input, this.inOff, this.inLen)
    if (taken <= 0 || taken > this.inLen) {
      return false
    }
    this.inOff = toI32(toI64(this.inOff) + toI64(taken))
    this.inLen = toI32(toI64(this.inLen) - toI64(taken))
    return true
  }

  /** Writes as much of the requests' bodies as the windows and the output have room for. */
  private push(): void {
    for (let i: i32 = 0; i < toI32(this.dropped.length); i += 1) {
      const id: i32 = this.dropped[i]
      if (id > 0 && this.conn.reset(id, H2_CANCEL) === H2_CLIENT_AGAIN) {
        return
      }
      if (i < toI32(this.dropped.length)) {
        this.dropped[i] = 0
      }
    }
    while (this.dropped.length > 0) {
      this.dropped.pop()
    }
    if (!this.bodies) {
      return
    }
    this.bodies = false
    const count: i32 = toI32(this.streams.length)
    const first: i32 = this.turn < count ? this.turn : HTTP_CLIENT_ZERO
    for (let round: i32 = 0; round < 2; round += 1) {
      for (let i: i32 = 0; i < toI32(this.streams.length); i += 1) {
        if (i >= first === (round === 0)) {
          const s: HttpClientH2Stream = this.streams[i]
          this.pushOne(s)
          this.bodies = this.bodies || s.outBody !== null
        }
      }
    }
    this.turn = first < count ? first + 1 : HTTP_CLIENT_ZERO
  }

  private pushOne(s: HttpClientH2Stream): void {
    const body: u8[] | null = s.outBody
    if (body === null) {
      return
    }
    const length: i32 = toI32(body.length)
    while (s.outAt < length) {
      const sent: i32 = this.conn.writeData(s.id, body, s.outAt, toI32(toI64(length) - toI64(s.outAt)), true)
      if (sent === H2_CLIENT_AGAIN || sent === 0) {
        return
      }
      if (sent < 0) {
        // The stream is closed; what the server sent for it says why.
        s.outBody = null
        return
      }
      s.outAt = toI32(toI64(s.outAt) + toI64(sent))
      s.moved = true
      s.sending = true
    }
    s.outBody = null
  }

  /**
   * Some of the output went to the server: progress for every request that
   * may have had bytes in it. `sealed` is whether more of it waits outside
   * this connection.
   */
  wrote(sealed: boolean): void {
    const more: boolean = sealed || this.conn.wantsWrite()
    for (const s of this.streams) {
      s.moved = s.moved || s.sending
      s.sending = s.sending && more
    }
  }

  /**
   * Takes in what the server sent, for whichever exchange it is, and answers
   * whether the connection still serves another. Output it leaves is to be
   * sent.
   */
  settle(): boolean {
    for (;;) {
      const event: i32 = this.conn.next()
      if (event === H2_CLIENT_NEED_MORE) {
        if (!this.take()) {
          return this.reusable()
        }
      } else if (event === H2_CLIENT_GOAWAY) {
        this.going = true
      } else if (event === H2_CLIENT_ERROR) {
        this.broken()
        return false
      } else if (event !== H2_CLIENT_WINDOW) {
        this.route(event, HTTP_CLIENT_ZERO)
      }
    }
  }

  /**
   * Starts `request` as the exchange `s`. Answers what
   * `Http2ClientConnection.request` does: a stream above 0, or why not.
   */
  begin(s: HttpClientH2Stream, request: HttpClientH2Request): i32 {
    this.leave(s)
    const body: u8[] | null = request.body
    // HTTP/1.1 has no limit on a request head, so neither has this.
    this.conn.reserveHead(request.names, request.values)
    const id: i32 = this.conn.request(
      request.names,
      request.values,
      body === null || toI32(body.length) === 0
    )
    if (id > 0) {
      s.begin(id, request)
      this.bodies = this.bodies || s.outBody !== null
      this.streams.push(s)
    }
    return id
  }

  /** The exchange `s` is over, whole or not: the server is told to stop when it is not. */
  leave(s: HttpClientH2Stream): void {
    if (s.id === 0) {
      return
    }
    // Answered `H2_CLIENT_CLOSED`, and nothing sent, for a stream that ended.
    if (this.conn.reset(s.id, H2_CANCEL) === H2_CLIENT_AGAIN) {
      this.dropped.push(s.id)
    }
    s.id = 0
    s.outBody = null
    const streams: HttpClientH2Stream[] = this.streams
    if (streams.length === 0) {
      return
    }
    // The last takes its place: the order of the list means nothing.
    const last: HttpClientH2Stream = streams[streams.length - 1]
    streams.pop()
    if (last === s) {
      return
    }
    for (let i: i32 = 0; i < toI32(streams.length); i += 1) {
      if (streams[i] === s) {
        streams[i] = last
        return
      }
    }
    streams.push(last)
  }

  /** Gives the event `kind` to the exchange it is for, and answers it only when that has the stream `ask`. */
  private route(kind: i32, ask: i32): i32 {
    const conn: Http2ClientConnection = this.conn
    for (const s of this.streams) {
      if (s.id === conn.stream) {
        const event: i32 = s.event(conn, kind)
        if (s.id === ask) {
          return event
        }
        if (event !== HTTP1_NEED_MORE) {
          s.keep(conn, event)
          this.routed = true
        }
        return HTTP1_NEED_MORE
      }
    }
    return HTTP1_NEED_MORE
  }

  /** The connection failed, and every exchange on it, for what `conn` says or for `text`. */
  private broken(text: string = ""): void {
    const conn: Http2ClientConnection = this.conn
    this.failed = true
    for (const s of this.streams) {
      if (text !== "") {
        s.breakOff(text)
      } else if (conn.headersTooLarge) {
        s.breakOff(s.headersText())
      } else {
        s.breakOff(
          conn.headersTooManyFrames
            ? "a header section in more than 64 frames and one more for every 1024 bytes of it"
            : `the connection failed (http2 error ${conn.errorCode})`
        )
      }
    }
    this.routed = true
  }

  /**
   * The next event of `s`, as `Http1ResponseParser.next` answers it. On
   * `HTTP1_NEED_MORE`, send `conn`'s output when it has any, and only
   * otherwise read and `feed`: output that has no room is what stops it.
   */
  next(s: HttpClientH2Stream): i32 {
    const kept: i32 = s.stored()
    if (kept !== HTTP1_NEED_MORE) {
      return kept
    }
    const conn: Http2ClientConnection = this.conn
    for (;;) {
      this.push()
      const kind: i32 = conn.next()
      if (kind === H2_CLIENT_ERROR) {
        this.broken()
        return s.stored()
      }
      if (kind === H2_CLIENT_NEED_MORE) {
        if (this.take()) {
          continue
        }
        if (!this.finished) {
          if (conn.wantsWrite() || this.inLen <= 0) {
            return HTTP1_NEED_MORE
          }
          this.broken("a frame that cannot be read")
          return s.stored()
        }
        if (!conn.wantsWrite()) {
          return s.closed()
        }
        // Nobody is left to send it to; without it the rest can be read.
        for (const other of this.streams) {
          other.outBody = null
        }
        conn.consume(httpClientH2Pending(conn))
      } else if (kind === H2_CLIENT_GOAWAY) {
        this.going = true
      } else if (kind !== H2_CLIENT_WINDOW) {
        const event: i32 = this.route(kind, s.id)
        if (event !== HTTP1_NEED_MORE) {
          return event
        }
      }
    }
  }
}

/**
 * The failure behind a `HttpClientH2Stream`'s `HTTP1_ERROR` or `HTTP1_CLOSED`
 * `event`, in `fault`, as `httpClientParserFault` gives HTTP/1.1's: true when
 * the connection was lost.
 */
const httpClientH2Fault = (
  s: HttpClientH2Stream,
  event: i32,
  options: HttpOptions,
  fault: HttpClientFault
): boolean => {
  if (event === HTTP1_CLOSED) {
    fault.fail(HTTP_E_IO, "the server closed the connection before it answered")
    return true
  }
  if (s.tooLarge) {
    fault.fail(HTTP_E_BODY_TOO_LARGE, `the body is larger than maxBodyBytes (${httpClientBodyCap(options)})`)
    return false
  }
  fault.fail(HTTP_E_PROTOCOL, `the response broke HTTP/2: ${s.errorText}`)
  return s.truncated
}

/**
 * Why `HttpClientH2.begin` answered `id` rather than a stream, in `fault`:
 * true when the connection takes no more requests, so nothing was sent and
 * a new one may carry it.
 */
const httpClientH2Unsent = (id: i32, url: Url, method: string, fault: HttpClientFault): boolean => {
  if (id === H2_CLIENT_CLOSED) {
    fault.fail(HTTP_E_IO, "the server closed the connection before it answered")
    return true
  }
  httpClientRefuse(url, method, fault)
  return false
}

/** A request as `HttpClientH2.begin` takes it, built once however often it has to be tried. */
class HttpClientH2Request {
  names: u8[][]
  values: u8[][]
  body: u8[] | null
  /** The most body bytes the response may carry. */
  limit: i64

  constructor(names: u8[][], values: u8[][], body: u8[] | null, limit: i64) {
    this.names = names
    this.values = values
    this.body = body
    this.limit = limit
  }
}

/** Whether HTTP/2 has no place for the field `name`, which speaks of an HTTP/1.1 connection (RFC 9113 §8.2.2). */
const httpClientH2Drops = (name: string, value: string): boolean =>
  httpClientNameIs(name, "connection") ||
  httpClientNameIs(name, "keep-alive") ||
  httpClientNameIs(name, "proxy-connection") ||
  httpClientNameIs(name, "upgrade") ||
  (httpClientNameIs(name, "te") && value !== "trailers")

/** `value` as an HTTP/2 field value: without the spaces and tabs around it, which an HTTP/1.1 server drops. */
const httpClientH2Value = (value: string): u8[] => httpFieldBytes(httpClientTrim(value))

/** `name` as an HTTP/2 field name: with A to Z lower-cased (RFC 9113 §8.2). */
const httpClientH2Name = (name: string): u8[] => {
  const field: u8[] = httpFieldBytes(name)
  for (let i: i32 = 0; i < toI32(field.length); i += 1) {
    const c: i32 = toI32(field[i])
    if (c >= 65 && c <= 90) {
      field[i] = toU8(c + 32)
    }
  }
  return field
}

/**
 * The request with the fields `httpClientRequestHead` would send, which has
 * already accepted them: `Host` becomes `:authority`, and what speaks of an
 * HTTP/1.1 connection is left out.
 */
const httpClientH2Request = (
  url: Url,
  method: string,
  names: string[],
  values: string[],
  body: u8[] | null,
  options: HttpOptions
): HttpClientH2Request => {
  let authority: string = httpClientAuthority(url)
  for (let i: i32 = 0; i < toI32(names.length) && i < toI32(values.length); i += 1) {
    if (httpClientNameIs(names[i], "host")) {
      authority = values[i]
    }
  }
  const sendNames: u8[][] = [
    httpFieldBytes(":method"),
    httpFieldBytes(":scheme"),
    httpFieldBytes(":authority"),
    httpFieldBytes(":path"),
  ]
  const sendValues: u8[][] = [
    httpFieldBytes(method),
    httpFieldBytes(url.scheme),
    httpClientH2Value(authority),
    httpFieldBytes(httpClientPathQuery(url)),
  ]
  let hasAccept: boolean = !options.decodeContent
  for (let i: i32 = 0; i < toI32(names.length) && i < toI32(values.length); i += 1) {
    const name: string = names[i]
    const value: string = values[i]
    if (
      !httpClientNameIs(name, "host") &&
      !httpClientNameIs(name, "proxy-authorization") &&
      !httpClientH2Drops(name, value)
    ) {
      hasAccept = hasAccept || httpClientNameIs(name, "accept-encoding")
      sendNames.push(httpClientH2Name(name))
      sendValues.push(httpClientH2Value(value))
    }
  }
  if (!hasAccept) {
    sendNames.push(httpFieldBytes("accept-encoding"))
    sendValues.push(httpFieldBytes("gzip, deflate"))
  }
  if (body !== null) {
    sendNames.push(httpFieldBytes("content-length"))
    sendValues.push(httpFieldBytes(`${body.length}`))
  }
  return new HttpClientH2Request(sendNames, sendValues, body, httpClientBodyCap(options))
}

/** The sentence for a failed wait: the total timeout and a broken poll loop have fixed ones, anything else `text`. */
const httpClientWaitText = (code: i32, options: HttpOptions, text: string): string => {
  if (code === HTTP_E_TOTAL_TIMEOUT) {
    return `the fetch ran past ${httpClientTotalMs(options)} ms`
  }
  if (code === HTTP_E_IO) {
    return "the poll loop failed"
  }
  return text
}

/**
 * Looks `host` up within `start`..`until` into `addresses` and keeps those
 * the outbound policy allows: how many to try, or -1 with `fault` set (`code`
 * names the deadline a lookup that timed out ran past), with `options.dns`
 * when it is set. The lookup blocks: this is `fetchSync`'s.
 */
const httpClientResolve = (
  host: string,
  port: i32,
  options: HttpOptions,
  start: i64,
  until: i64,
  code: i32,
  addresses: u8[],
  fault: HttpClientFault
): i32 => {
  let lookupMs: i64 = toI64(0)
  if (start >= 0 && start < until && until <= HTTP_CLIENT_NEVER) {
    // 0 <= start < until, so the difference fits.
    lookupMs = (until - start) / HTTP_CLIENT_NS_PER_MS
  }
  if (lookupMs < toI64(1)) {
    lookupMs = toI64(1)
  } else if (lookupMs > toI64(2147483647)) {
    lookupMs = toI64(2147483647)
  }
  const ttls: i32[] = new Array<i32>(DNS_RESOLVE_MAX_ADDRESSES)
  const dns: DnsConfig | null = options.dns
  let count: i32 = 0
  if (dns === null) {
    count = resolveHost(host, toI32(lookupMs), port, addresses, ttls)
  } else {
    const hosts: DnsHosts = new DnsHosts()
    dnsLoadSystem(null, hosts)
    count = dnsLookupWith(dns, hosts, host, toI32(lookupMs), port, addresses, ttls)
  }
  return httpClientAnswers(host, count, options, until, code, addresses, fault)
}

/**
 * What a lookup of `host` that answered `count` leaves to try: the addresses
 * the outbound policy allows, kept at the front of `addresses`, or -1 with
 * `fault` set (`code` names the deadline a lookup that timed out ran past).
 * The blocking and the async lookup share it, so both refuse alike.
 */
const httpClientAnswers = (
  host: string,
  count: i32,
  options: HttpOptions,
  until: i64,
  code: i32,
  addresses: u8[],
  fault: HttpClientFault
): i32 => {
  if (count === DNS_RESOLVE_TIMEOUT && until < HTTP_CLIENT_NEVER) {
    fault.fail(
      code,
      httpClientWaitText(code, options, `${host} was not looked up within ${options.connectTimeoutMs} ms`)
    )
    return -1
  }
  if (count === HTTP_CLIENT_LOOKUP_WAIT && cancelled()) {
    fault.fail(HTTP_E_CANCELLED, `the lookup of ${host} was cancelled with its task`)
    return -1
  }
  if (count === HTTP_CLIENT_LOOKUP_WAIT) {
    fault.fail(HTTP_E_DNS, `${host} could not be looked up (the lookup could not wait on its sockets)`)
    return -1
  }
  if (count <= 0) {
    fault.fail(
      HTTP_E_DNS,
      `${host} could not be looked up (${count === 0 ? "no address" : `resolver code ${count}`})`
    )
    return -1
  }
  let usable: i32 = count < DNS_RESOLVE_MAX_ADDRESSES ? count : DNS_RESOLVE_MAX_ADDRESSES
  const policy: OutboundPolicy | null = options.outbound
  if (policy !== null) {
    // Only the bytes checked here are connected to: no second lookup a rebinding answer could change.
    usable = outboundFilter(policy, addresses, usable)
    if (usable === 0) {
      fault.fail(
        HTTP_E_BLOCKED,
        `${host} resolves to ${outboundAddressText(addresses, 0)}, which the outbound policy does not allow`
      )
      return -1
    }
  }
  return usable
}

// ---- The async fetch ---------------------------------------------------------

/** How many idle connections a `FetchPool` holds at most, over every route. */
const FETCH_POOL_SLOTS: i32 = 64

/**
 * Why an async `fetch` failed: an `HTTP_E_*` code and its sentence, the
 * code's name first, as `FetchSyncClient.errorText` reads. The message never
 * holds a URL's credentials or query. Its `cause` is the `HttpClientFault`
 * the client's step recorded, which `findCause` reaches.
 */
export class FetchError implements Error {
  /** The class's name, `FetchError`. */
  readonly name: string = "FetchError"
  /** The code's name, a colon and what went wrong, such as `dns: example.invalid could not be looked up`. */
  readonly message: string
  /** The `HttpClientFault` the failing step recorded, or null for a failure made by hand. */
  readonly cause: Error | null
  /** The `HTTP_E_*` code. */
  code: i32
  /** The same text as `message`, kept for code written before `FetchError` implemented `Error`. */
  text: string

  /**
   * A failure with its code, message and cause.
   * @param code The `HTTP_E_*` code.
   * @param message The code's name, a colon and the sentence.
   * @param cause The fault the failing step recorded; null, the default, for none.
   */
  constructor(code: i32, message: string, cause: Error | null = null) {
    this.message = message
    this.cause = cause
    this.code = code
    this.text = message
  }
}

/**
 * A response `fetch` answered, its body already read whole: the body is
 * read before `fetch` answers, up to `maxBodyBytes`, so `text()` and
 * `bytes()` are plain calls. `names` are lower-cased and in the order they
 * arrived, beside `values`; `url` is the URL that answered.
 */
export class FetchResponse {
  /** The status code, such as 200. */
  status: i32 = 0
  /** The reason phrase the server sent beside the status. */
  reason: string = ""
  /** The URL that answered, which differs from the request's after a redirect. */
  url: string = ""
  /** The header field names, lower-cased, in the order they arrived. */
  names: string[]
  /** The header field values, each beside its name in `names`. */
  values: string[]
  /** The body, de-chunked; empty for a `HEAD` or a status that has none. */
  body: u8[]

  /** A response with no status, fields or body yet; `fetch` fills them in. */
  constructor() {
    this.names = []
    this.values = []
    this.body = []
  }

  /**
   * The first value of the field `name`, in any case.
   * @param name The field name to look for.
   * @returns The value, or null when the response has no such field.
   */
  header(name: string): string | null {
    return httpClientField(this.names, this.values, name)
  }

  /**
   * The body as a string, its bytes unchanged: nothing checks that they are UTF-8.
   * @returns The body's text.
   */
  text(): string {
    // A byte at a time: `String.fromBytes` keeps a range check no proof removes.
    const parts: string[] = []
    for (const b of this.body) {
      parts.push(String.fromCharCode(b))
    }
    return parts.join("")
  }

  /**
   * The body's bytes.
   * @returns The body, the same array as `body`.
   */
  bytes(): u8[] {
    return this.body
  }
}

/** The highest stream id HTTP/2 has. */
const HTTP_CLIENT_LAST_STREAM: i32 = 2147483647

/** Which way `netShutdown` ends a socket: both. */
const HTTP_CLIENT_SHUT_BOTH: i32 = 2

/** How long a server may be silent on a shared connection when the options set no limit at all. */
const HTTP_CLIENT_SILENCE_MS: i32 = 30000

/** How many may wait in line for a shared connection when `maxParked` does not count: any number. */
const HTTP_CLIENT_ANY_PARKED: i32 = 2147483647

/** How often one task feeds or drains a shared connection before the other tasks run. */
const HTTP_CLIENT_TURN_ROUNDS: i32 = 16

/**
 * What the tasks waiting for something in this process park on: a socket
 * pair whose read end is readable while a ring waits to be seen. Every
 * waiter parks on its own copy of that descriptor, so a ring wakes them all,
 * and the last to see it takes the byte out again.
 */
class HttpClientBell {
  private scratch: u8[]
  private readEnd: i32 = -1
  private writeEnd: i32 = -1
  /** How many tasks are parked. */
  waiters: i32 = 0
  private rings: i32 = 0
  /** How many of them have yet to see the last ring. */
  private unseen: i32 = 0
  private pending: boolean = false

  constructor() {
    this.scratch = new Array<u8>(8)
  }

  /** Makes the pair, unless it is there; false when the process has no descriptors left. */
  open(): boolean {
    if (this.readEnd >= 0) {
      return true
    }
    const pair: i32[] = [toI32(-1), toI32(-1)]
    if (unixSocketPair(NET_UNIX_STREAM, pair) < 0) {
      return false
    }
    // The call keeps the length; the test restates it for the bounds proof.
    if (toI32(pair.length) < 2) {
      return false
    }
    this.readEnd = pair[0]
    this.writeEnd = pair[1]
    return true
  }

  /** The descriptor a waiter parks on. */
  end(): i32 {
    return this.readEnd
  }

  /** Wakes every parked task. */
  ring(): void {
    if (this.waiters <= 0) {
      return
    }
    if (!this.pending) {
      const { scratch } = this
      if (toI32(scratch.length) < 1 || netWrite(this.writeEnd, scratch, 0, 1) !== 1) {
        return
      }
    }
    this.pending = true
    this.unseen = this.waiters
    const { rings } = this
    this.rings = rings >= 0 && rings < 1000000000 ? rings + 1 : HTTP_CLIENT_ZERO
  }

  /** Counts a task in before it parks, and answers what it hands to `left`. */
  enter(): i32 {
    this.waiters = toI32(toI64(this.waiters) + toI64(1))
    return this.rings
  }

  /** Counts a task out, whether a ring, a timeout or a cancellation woke it. */
  left(rings: i32): void {
    const { waiters, unseen, scratch } = this
    this.waiters = waiters > 0 ? waiters - 1 : HTTP_CLIENT_ZERO
    if (this.rings === rings) {
      return
    }
    this.unseen = unseen > 0 ? unseen - 1 : HTTP_CLIENT_ZERO
    if (this.unseen === 0 && this.pending && toI32(scratch.length) >= 8) {
      this.pending = false
      netRead(this.readEnd, scratch, 0, 8)
    }
  }

  /** Closes the pair. A task still parked reads the end of the stream, which wakes it. */
  close(): void {
    if (this.readEnd >= 0) {
      netClose(this.readEnd)
      netClose(this.writeEnd)
    }
    this.readEnd = -1
    this.writeEnd = -1
    this.pending = false
  }
}

/**
 * One HTTP/2 connection and the fetches that run on it. No task of its own
 * drives it: the tasks waiting for their streams do, one of them parked on
 * the socket to read (`reading`), one to write when the socket is full
 * (`writing`), and the rest on `bell`. Whoever reads hands every frame to the
 * stream it belongs to, then rings; whoever leaves a role passes it on.
 */
class HttpClientMux {
  /** When the server was last heard from. */
  heard: i64
  /** When it was opened, or a fetch last left it. */
  private moved: i64
  /** When the first request since `heard` was sent, or 0 if none was. */
  asked: i64 = 0
  tls: TlsRecordClient
  h2: HttpClientH2
  bell: HttpClientBell
  /** Why the connection died, for every stream still on it. */
  fault: HttpClientFault
  /** Where the pool keeps it; null when one fetch has it to itself. */
  origin: HttpClientOrigin | null = null
  private rbuf: u8[]
  private plain: u8[]
  fd: i32
  /** Whether a task is parked on the socket until it is readable. */
  reading: boolean = false
  /** Whether a task is parked on the socket until it is writable. */
  writing: boolean = false
  /** Whether the socket took no more at the last write. */
  blocked: boolean = false
  /** Whether writing failed. Reading goes on: the server's GOAWAY may be there already. */
  private deaf: boolean = false
  /** Whether the server ended the connection. */
  eof: boolean = false
  /** Whether nothing more can come of it, with `fault` set. */
  dead: boolean = false
  /** Whether no new stream may be opened, and the last to leave closes it. */
  private retired: boolean = false

  constructor(tls: TlsRecordClient, h2: HttpClientH2, fd: i32, rbuf: u8[], plain: u8[]) {
    this.tls = tls
    this.h2 = h2
    this.fd = fd
    this.rbuf = rbuf
    this.plain = plain
    this.bell = new HttpClientBell()
    this.fault = new HttpClientFault()
    this.heard = monotonicNanos()
    this.moved = this.heard
  }

  /**
   * When it last did something for the fetches in line. With no request on
   * it, what the server sends, a PING say, brings none of them nearer.
   */
  alive(): i64 {
    return this.h2.count() > 0 ? this.heard : this.moved
  }

  /** `HttpClientH2.leave`: `s` is over. */
  leave(s: HttpClientH2Stream): void {
    this.h2.leave(s)
    this.moved = monotonicNanos()
  }

  /** Seals and sends what waits, until the socket is full; true when anything moved. */
  flush(): boolean {
    let any = false
    while (this.fd >= 0 && !this.dead) {
      const sealed: i32 = httpClientTlsPending(this.tls)
      if (sealed < 0) {
        this.die(HTTP_E_TLS, "the TLS connection's sealed output lies outside its buffer")
        return any
      }
      if (sealed > 0) {
        if (this.deaf) {
          this.tls.consume(sealed)
          any = true
          continue
        }
        const { output, outputStart: start, outputEnd: end } = this.tls
        // Measured by `httpClientTlsPending` already; said again for the prover.
        if (start < 0 || start >= end || end > toI32(output.length)) {
          return any
        }
        const n: i32 = netWrite(this.fd, output, start, end - start)
        if (n > 0 && n <= sealed) {
          this.tls.consume(n)
          this.h2.wrote(n < sealed)
          any = true
        } else if (n === HTTP_CLIENT_WOULD_BLOCK || n === 0) {
          this.blocked = true
          return any
        } else {
          this.deaf = true
        }
        continue
      }
      this.blocked = false
      const size: i32 = httpClientH2Pending(this.h2.conn)
      if (size <= 0) {
        return any
      }
      const n: i32 = this.tls.write(this.h2.conn.output, this.h2.conn.outputStart, size)
      if (n > 0 && n <= size) {
        this.h2.conn.consume(n)
        any = true
      } else if (n !== TLS_RECORD_AGAIN || httpClientTlsPending(this.tls) <= 0) {
        this.dieOfTls()
        return any
      }
    }
    return any
  }

  /** Reads what the socket has, up to one piece for HTTP/2; true when anything came. */
  refill(): boolean {
    // A task parked on the socket reads it itself: taking its bytes here could leave it asleep.
    if (this.reading || this.h2.pending() || this.eof || this.dead || this.fd < 0) {
      return false
    }
    for (let round: i32 = 0; round < HTTP_CLIENT_TURN_ROUNDS; round += 1) {
      const got: i32 = this.tls.read(this.plain, 0, toI32(this.plain.length))
      if (got > 0) {
        this.h2.feed(this.plain, got)
        return true
      }
      if (got === 0) {
        this.h2.finish()
        this.eof = true
        this.bell.ring()
        return true
      }
      if (got !== TLS_RECORD_AGAIN) {
        this.dieOfTls()
        return false
      }
      const space: i32 = this.tls.space()
      const { rbuf } = this
      const size: i32 = toI32(rbuf.length)
      const room: i32 = space < size ? space : size
      if (room <= 0 || room > toI32(rbuf.length)) {
        this.die(HTTP_E_TLS, "the TLS connection has no room for the server's next record")
        return false
      }
      const n: i32 = netRead(this.fd, rbuf, 0, room)
      if (n === HTTP_CLIENT_WOULD_BLOCK) {
        return false
      }
      if (n < 0) {
        this.die(HTTP_E_IO, `reading from the server failed (errno ${-toI64(n)})`)
        return false
      }
      if (n === 0) {
        this.tls.end()
      } else {
        this.heard = monotonicNanos()
        this.asked = 0
        this.tls.receive(rbuf, 0, n)
      }
    }
    return true
  }

  /** Ends the connection with `text`, and wakes everyone parked on it. */
  die(code: i32, text: string): void {
    this.fault.fail(code, text)
    this.end()
  }

  private dieOfTls(): void {
    httpClientTlsFault(this.tls, this.fault)
    this.end()
  }

  private end(): void {
    this.dead = true
    if (this.fd >= 0) {
      netShutdown(this.fd, HTTP_CLIENT_SHUT_BOTH)
    }
    this.bell.ring()
  }

  /** Wakes those parked on it when what was read is for one of them. */
  wake(): void {
    if (this.h2.routed) {
      this.h2.routed = false
      this.bell.ring()
    }
  }

  /** `HttpClientH2.begin`, noting when the server was first asked for something. */
  begin(s: HttpClientH2Stream, request: HttpClientH2Request): i32 {
    const id: i32 = this.h2.begin(s, request)
    if (id > 0 && this.asked === 0) {
      this.asked = monotonicNanos()
    }
    return id
  }

  /** Whether another stream may be opened on it, now or once one ends. */
  usable(): boolean {
    return !this.dead && !this.eof && !this.deaf && !this.retired && this.h2.reusable()
  }

  /** `usable`, once an idle connection has read what the server said since it was last used. */
  check(): boolean {
    if (this.h2.count() === 0) {
      for (let round: i32 = 0; round < HTTP_CLIENT_TURN_ROUNDS && this.usable(); round += 1) {
        const read: boolean = this.refill()
        this.h2.settle()
        const sent: boolean = this.flush()
        if (!read && !sent) {
          break
        }
      }
    }
    return this.usable()
  }

  /** Whether the socket has a role that nobody has taken. */
  uncovered(): boolean {
    return (this.blocked && !this.writing) || (!this.h2.pending() && !this.reading && !this.eof && !this.dead)
  }

  /** Wakes the tasks that could take a role left open, or what was read and not looked at. */
  pass(): void {
    if (!this.uncovered() && !this.h2.pending()) {
      return
    }
    if (this.bell.waiters > 0) {
      this.bell.ring()
      return
    }
    const origin: HttpClientOrigin | null = this.origin
    if (origin !== null && this.h2.count() === 0) {
      origin.gate.ring()
    }
  }

  /** Wakes the fetches waiting for a stream when one could go now. */
  announce(): void {
    const origin: HttpClientOrigin | null = this.origin
    if (origin !== null && origin.gate.waiters > 0 && (!this.usable() || this.h2.conn.openable() > 0)) {
      origin.gate.ring()
    }
  }

  /** Takes the connection out of use: closed now when idle, else when its last fetch leaves. */
  retire(): void {
    this.retired = true
    this.tidy()
  }

  /** Closes the connection once nobody is on it and no other fetch will come. */
  tidy(): void {
    if (this.fd < 0 || this.h2.count() > 0 || (this.origin !== null && this.usable())) {
      return
    }
    if (this.reading || this.writing) {
      // The task parked on the socket wakes, and closes it on its way out.
      netShutdown(this.fd, HTTP_CLIENT_SHUT_BOTH)
      return
    }
    if (!this.dead) {
      httpClientH2Close(this.h2, this.tls)
    }
    httpClientTlsClose(this.tls, this.fd)
    netClose(this.fd)
    this.fd = -1
    this.dead = true
    this.bell.close()
  }
}

/**
 * The connection a `FetchPool` shares between the fetches that agree on
 * everything it was opened under, and the line of those waiting for a stream
 * of it, or for the first of them to open it.
 */
class HttpClientOrigin {
  private route: string
  private proxy: string
  private roots: string | null
  private distrusted: u8[][]
  private policy: OutboundPolicy | null
  private headerCap: i32
  mux: HttpClientMux | null = null
  /** What those in line park on. */
  gate: HttpClientBell
  /** The line, first come first. */
  private tickets: i64[]
  private lastTicket: i64 = 0
  queued: i32 = 0
  /** Whether a fetch is opening the connection. */
  opening: boolean = false
  /** Whether the server last chose HTTP/1.1, whose connections are not shared. */
  plain: boolean = false
  /** Whether the pool keeps the connection while no fetch uses it. */
  keeps: boolean = true
  /** Why a fetch last failed to open the connection, and when; 0 while none has. */
  private failure: HttpClientFault
  private failedAt: i64 = 0

  constructor(route: string, proxy: string, options: HttpOptions) {
    this.route = route
    this.proxy = proxy
    this.roots = options.rootsPemPath
    this.distrusted = (options.distrustSpkiSha256 ?? []).map((hash) => hash.slice())
    this.policy = options.outbound
    this.headerCap = httpClientHeaderCap(options)
    this.gate = new HttpClientBell()
    this.tickets = []
    this.failure = new HttpClientFault()
  }

  /** Ends the opening of the connection, which `why` stopped if anything did, and wakes the line. */
  opened(why: HttpClientFault | null): void {
    this.opening = false
    // How one fetch ran out of its own time says nothing to another.
    if (why !== null && why.code !== HTTP_E_CANCELLED && why.code !== HTTP_E_TOTAL_TIMEOUT) {
      this.failure.fail(why.code, why.message)
      this.failedAt = monotonicNanos()
    }
    this.gate.ring()
  }

  /** What stopped a fetch from opening the connection since `from`; null when nothing did. */
  failedSince(from: i64): HttpClientFault | null {
    return this.failedAt > from ? this.failure : null
  }

  /** Whether a fetch under these may use the connection. */
  matches(route: string, proxy: string, options: HttpOptions): boolean {
    return (
      this.route === route &&
      this.proxy === proxy &&
      httpClientSameText(this.roots, options.rootsPemPath) &&
      httpClientSameHashes(this.distrusted, options.distrustSpkiSha256 ?? []) &&
      httpClientSamePolicy(this.policy, options.outbound) &&
      this.headerCap === httpClientHeaderCap(options)
    )
  }

  /** Whether no fetch uses or waits for the connection. */
  quiet(): boolean {
    const mux: HttpClientMux | null = this.mux
    return !this.opening && this.queued === 0 && (mux === null || mux.h2.count() === 0)
  }

  /** Whether it holds an open connection that no fetch is using. */
  idle(): boolean {
    const mux: HttpClientMux | null = this.mux
    return mux !== null && mux.usable() && mux.h2.count() === 0
  }

  /** Takes a place at the end of the line; 0 when `max` wait already. */
  enqueue(max: i32): i64 {
    const at: i32 = this.queued
    if (at >= max || at < 0) {
      return toI64(0)
    }
    // The mask is for the bounds proof, as in `httpClientAfter`: no process reaches ticket 2^62.
    this.lastTicket = (this.lastTicket & HTTP_CLIENT_LOW62) + toI64(1)
    if (at < toI32(this.tickets.length)) {
      this.tickets[at] = this.lastTicket
    } else {
      this.tickets.push(this.lastTicket)
    }
    this.queued = at + 1
    return this.lastTicket
  }

  /** How many are ahead of `ticket`: all of them for one that has no place. */
  place(ticket: i64): i32 {
    for (let i: i32 = 0; i < this.queued && i < toI32(this.tickets.length); i += 1) {
      if (this.tickets[i] === ticket) {
        return i
      }
    }
    return this.queued
  }

  /** Whether fewer than `count` are ahead of `ticket`, by `place`, without looking past them. */
  among(ticket: i64, count: i32): boolean {
    for (let i: i32 = 0; i < count && i < this.queued && i < toI32(this.tickets.length); i += 1) {
      if (this.tickets[i] === ticket) {
        return true
      }
    }
    return this.queued < count
  }

  /** Gives up `ticket`'s place, if it has one. */
  leave(ticket: i64): void {
    const at: i32 = this.place(ticket)
    const { queued, tickets } = this
    if (at < 0 || queued <= 0 || at >= queued) {
      return
    }
    const last: i32 = queued - 1
    for (let i: i32 = at + 1; i > 0 && i < queued && i < toI32(tickets.length); i += 1) {
      tickets[i - 1] = tickets[i]
    }
    this.queued = last
    if (last === 0 && this.gate.waiters === 0) {
      this.gate.close()
    }
  }

  /** Takes `mux` out of the pool, and wakes those in line to find or open another. */
  retire(mux: HttpClientMux): void {
    const held: HttpClientMux | null = this.mux
    if (held !== null && held === mux) {
      this.mux = null
    }
    this.gate.ring()
    mux.retire()
  }

  /** Lets go of the connection: those on it or in line finish, and the last to leave closes it. */
  detach(): void {
    this.keeps = false
    const { mux } = this
    if (mux !== null) {
      this.retire(mux)
    }
  }
}

/**
 * Connections an async `fetch` leaves open for others, held by the caller and
 * handed in through `RequestInit.pool`. It keeps two kinds.
 *
 * An idle plain-http connection waits for the next fetch to the same place. At
 * most `maxIdlePerOrigin` wait per route and 64 in all; one the server closed,
 * or sent a byte on unasked, is closed when it is next looked at. A fetch under
 * an outbound policy never keeps or takes one.
 *
 * An https connection on which the server chose HTTP/2 is shared: fetches to
 * one origin run on it at the same time, as many as the server allows and no
 * more than 100. A fetch past that waits until another ends, and so does one
 * that finds the connection still being opened; `maxParked` bounds how many
 * wait. When a fetch on it times out or is cancelled, and the server has left
 * a request unanswered without a word for that fetch's `readTimeoutMs`, the
 * connection takes no more fetches. With `readTimeoutMs` 0 that is half its
 * `totalTimeoutMs`, or 30 seconds when that is 0 too.
 *
 * Fetches share a connection only when their origin, proxy, trust roots,
 * distrusted keys, outbound policy and response header limit are all the same.
 * An https connection that speaks HTTP/1.1 is not kept.
 *
 * What a fetch allocates while it is handed a pool is freed when the function
 * that made the pool returns, not when the fetch ends. A program that fetches
 * for as long as it runs makes a new pool for each batch of work, and calls
 * `close()` on it before the function that made it returns.
 */
export class FetchPool {
  /** The most idle connections kept for one route (origin, or proxy). */
  maxIdlePerOrigin: i32
  /**
   * The most fetches that wait for one shared HTTP/2 connection, 1024 unless
   * set; the next is answered `HTTP_E_POOL_FULL`. A request the server sent
   * back unprocessed is not refused: it waits even when that makes more. The
   * first fetches to an https origin wait for its connection as well, before
   * anyone knows whether the server speaks HTTP/2.
   *
   * Each that waits uses a file descriptor, and each shared connection five,
   * so a process allowed fewer runs out of those first, and the fetch is
   * answered `HTTP_E_IO`.
   */
  maxParked: i32 = 1024
  private origins: HttpClientOrigin[]
  private fds: i32[]
  private routes: string[]
  private probe: u8[]

  /**
   * An empty pool.
   * @param maxIdlePerOrigin The most idle connections kept for one route; 0 keeps none.
   */
  constructor(maxIdlePerOrigin: i32 = 4) {
    this.maxIdlePerOrigin = maxIdlePerOrigin
    this.origins = []
    this.fds = []
    this.routes = []
    this.probe = new Array<u8>(1)
    for (let i: i32 = 0; i < FETCH_POOL_SLOTS; i += 1) {
      this.fds.push(toI32(-1))
      this.routes.push("")
    }
  }

  /**
   * How many idle connections the pool holds, shared ones without a fetch included.
   * @returns The count, over every route.
   */
  idle(): i32 {
    const fds: i32[] = this.fds
    let count: i32 = 0
    for (let i: i32 = 0; i < FETCH_POOL_SLOTS && i < toI32(fds.length); i += 1) {
      if (fds[i] >= 0) {
        // At most `i`, below `FETCH_POOL_SLOTS`, so the step fits; the test
        // restates that for the bounds proof.
        if (count < i + 1) {
          count = count + 1
        }
      }
    }
    for (const origin of this.origins) {
      if (origin.idle()) {
        count = toI32(toI64(count) + toI64(1))
      }
    }
    return count
  }

  /**
   * Closes every idle connection; the pool can still keep new ones. A shared
   * connection in use, or still being opened, takes no further fetch, and
   * closes when its last ends.
   */
  close(): void {
    for (let i: i32 = 0; i < FETCH_POOL_SLOTS; i += 1) {
      this.drop(i)
    }
    for (const origin of this.origins) {
      origin.detach()
    }
    // One whose connection is still being opened is let go of as well.
    this.origins = []
  }

  /**
   * The place of the connection shared by fetches under these, made when it is
   * new; null when the pool's places are all in use.
   * @internal
   */
  origin(route: string, proxy: string, options: HttpOptions): HttpClientOrigin | null {
    const origin: HttpClientOrigin | null = this.placeOf(route, proxy, options)
    if (origin !== null) {
      origin.keeps = this.maxIdlePerOrigin > 0
    }
    return origin
  }

  private placeOf(route: string, proxy: string, options: HttpOptions): HttpClientOrigin | null {
    let quiet: i32 = -1
    for (let i: i32 = 0; i < toI32(this.origins.length); i += 1) {
      const origin: HttpClientOrigin = this.origins[i]
      if (origin.matches(route, proxy, options)) {
        return origin
      }
      quiet = quiet < 0 && origin.quiet() ? i : quiet
    }
    if (toI32(this.origins.length) < FETCH_POOL_SLOTS) {
      const made: HttpClientOrigin = new HttpClientOrigin(route, proxy, options)
      this.origins.push(made)
      return made
    }
    if (quiet < 0 || quiet >= toI32(this.origins.length)) {
      return null
    }
    const old: HttpClientOrigin = this.origins[quiet]
    old.detach()
    const fresh: HttpClientOrigin = new HttpClientOrigin(route, proxy, options)
    if (quiet < toI32(this.origins.length)) {
      this.origins[quiet] = fresh
    }
    return fresh
  }

  /**
   * A quiet idle connection for `route`, taken out of the pool; -1 for none.
   * A connection that reads anything, its end included, is closed instead.
   * @internal
   */
  take(route: string): i32 {
    const fds: i32[] = this.fds
    const routes: string[] = this.routes
    for (let i: i32 = 0; i < FETCH_POOL_SLOTS && i < toI32(fds.length) && i < toI32(routes.length); i += 1) {
      const fd: i32 = fds[i]
      if (fd < 0 || routes[i] !== route) {
        continue
      }
      const probe: u8[] = this.probe
      const quiet: boolean = probe.length > 0 && netRead(fd, probe, 0, 1) === HTTP_CLIENT_WOULD_BLOCK
      // Re-said after the read, which the prover takes as a write to any array.
      if (quiet && i < toI32(fds.length) && i < toI32(routes.length)) {
        fds[i] = -1
        routes[i] = ""
        return fd
      }
      this.drop(i)
    }
    return -1
  }

  /** Keeps `fd` for `route` when there is room, else closes it. @internal */
  put(route: string, fd: i32): void {
    const fds: i32[] = this.fds
    const routes: string[] = this.routes
    let same: i32 = 0
    let free: i32 = -1
    for (let i: i32 = 0; i < FETCH_POOL_SLOTS && i < toI32(fds.length) && i < toI32(routes.length); i += 1) {
      if (fds[i] < 0) {
        free = free < 0 ? i : free
      } else if (routes[i] === route) {
        // At most `i`, below `FETCH_POOL_SLOTS`, so the step fits; the test
        // restates that for the bounds proof.
        if (same < i + 1) {
          same = same + 1
        }
      }
    }
    // free, when found, is an index of both arrays; said again for the prover.
    if (
      same >= this.maxIdlePerOrigin ||
      free < 0 ||
      free >= toI32(fds.length) ||
      free >= toI32(routes.length)
    ) {
      netClose(fd)
      return
    }
    fds[free] = fd
    routes[free] = route
  }

  private drop(i: i32): void {
    const fds: i32[] = this.fds
    const routes: string[] = this.routes
    // Every caller passes a slot index; one past either array names no connection.
    if (i < 0 || i >= toI32(fds.length) || i >= toI32(routes.length)) {
      return
    }
    if (fds[i] >= 0) {
      netClose(fds[i])
    }
    fds[i] = -1
    routes[i] = ""
  }
}

/**
 * What an async `fetch` sends and how it behaves. `options` are
 * `HttpOptions` as `fetchSync` reads them, with the same deadlines:
 * `connectTimeoutMs` bounds the lookup and the connect, `readTimeoutMs`
 * each wait on the server, and `totalTimeoutMs` the whole fetch, each wait
 * parked with `readableWithin` or `writableWithin` until the nearest of
 * them. A fetch whose task is cancelled fails with `HTTP_E_CANCELLED`.
 * `pool` keeps connections for later fetches and lets concurrent ones share
 * an HTTP/2 connection; null opens one per fetch and closes it when that
 * fetch is done.
 */
export class RequestInit {
  /** The request method, sent as given; `GET` by default. */
  method: string = "GET"
  /** The header field names, in the order they are sent. */
  names: string[]
  /** The header field values, each beside its name in `names`. */
  values: string[]
  /** Null for no body at all; an empty array sends `Content-Length: 0`. */
  body: u8[] | null = null
  /** The limits, policy and redirect and proxy settings (see above for the timeouts). */
  options: HttpOptions
  /** The connections this fetch may use and leave behind (see `FetchPool`); null for none. */
  pool: FetchPool | null = null

  /** A `GET` with no fields, no body, default options and no pool. */
  constructor() {
    this.names = []
    this.values = []
    this.options = new HttpOptions()
  }

  /**
   * Appends one header field; nothing is checked until the request is written.
   * @param name The field name.
   * @param value The field value; one holding a CR or LF makes the fetch fail.
   * @returns This init, so calls chain.
   */
  header(name: string, value: string): RequestInit {
    this.names.push(name)
    this.values.push(value)
    return this
  }
}

/**
 * Parks the task until `fd` is ready to read (or, with `write`, to write) or
 * `until` passes: `HTTP_E_NONE` when it is ready, `code` once `until` has
 * passed, `HTTP_E_CANCELLED` when the task was cancelled, or `HTTP_E_IO`
 * when the wait itself failed. A deadline past `HTTP_CLIENT_MAX_WAIT_MS` is
 * waited for in slices of that, so the milliseconds fit an `i32`.
 */
const httpClientWaitAsync = async (fd: i32, write: boolean, until: i64, code: i32): Promise<i32> => {
  while (true) {
    let ready: boolean = false
    let bounded: boolean = false
    let sliceEnd: i64 = 0
    if (until >= HTTP_CLIENT_NEVER) {
      if (write) {
        ready = await writable(fd)
      } else {
        ready = await readable(fd)
      }
    } else {
      const ms: i64 = httpClientWaitMs(until, monotonicNanos())
      if (ms <= toI64(0)) {
        return code
      }
      bounded = true
      // ms is at most HTTP_CLIENT_MAX_WAIT_MS, so it fits an i32.
      sliceEnd = httpClientAfter(monotonicNanos(), toI32(ms))
      if (write) {
        ready = await writableWithin(fd, toI32(ms))
      } else {
        ready = await readableWithin(fd, toI32(ms))
      }
    }
    if (ready) {
      return HTTP_E_NONE
    }
    if (cancelled()) {
      return HTTP_E_CANCELLED
    }
    if (!bounded || monotonicNanos() < sliceEnd) {
      // The wait failed before its time was up (a descriptor the poller
      // refused): waiting again would fail again at once, and spin.
      return HTTP_E_IO
    }
    // The timer fired: the deadline, or one slice of a far one.
  }
}

/** The sentence for an async wait that ended with `code`; `text` says what timed out. */
const httpClientAsyncWaitText = (code: i32, options: HttpOptions, text: string): string => {
  if (code === HTTP_E_CANCELLED) {
    return "the fetch's task was cancelled"
  }
  if (code === HTTP_E_IO) {
    return "the wait for the server failed"
  }
  return httpClientWaitText(code, options, text)
}

/**
 * How long a server may leave a request on a shared connection unanswered
 * before a fetch that gives up takes the connection for dead: `readTimeoutMs`,
 * or, without one, half of `totalTimeoutMs`, as the fetch spent some of that
 * before it sent the request.
 */
const httpClientSilenceMs = (options: HttpOptions): i32 => {
  if (options.readTimeoutMs > 0) {
    return options.readTimeoutMs
  }
  const total: i32 = httpClientTotalMs(options)
  return total > 0 ? total / 2 : HTTP_CLIENT_SILENCE_MS
}

/** One connection an async fetch drives, and the state of the exchange on it. */
class HttpClientConn {
  deadline: i64
  /** When this request last moved over HTTP/2, which its read timeout counts from. */
  heard: i64
  options: HttpOptions
  parser: Http1ResponseParser
  rbuf: u8[]
  fault: HttpClientFault
  route: string = ""
  httpProxy: string
  httpsProxy: string
  noProxy: string
  fd: i32 = -1
  gotByte: boolean = false
  lost: boolean = false
  reused: boolean = false
  /** Whether an HTTP/2 server left the request unprocessed, so that sending any method again is safe. */
  unprocessed: boolean = false
  /** The TLS layer of an https connection; null on a plain one. */
  tls: TlsRecordClient | null = null
  /** The HTTP/2 connection the request runs on, which owns its socket and TLS; null for HTTP/1.1. */
  mux: HttpClientMux | null = null
  /** The request's own stream of `mux`. */
  stream: HttpClientH2Stream | null = null
  /** Where TLS opens records into, before the parser sees them; empty until a handshake starts. */
  plain: u8[]
  /** The roots https servers are checked against, read once per fetch, before its first dial. */
  trust: TlsClientTrust | null = null

  constructor(options: HttpOptions) {
    this.options = options
    this.deadline = httpClientDeadline(options)
    this.parser = httpClientParser(options)
    this.heard = monotonicNanos()
    this.rbuf = []
    this.plain = []
    this.fault = new HttpClientFault()
    const proxies: string[] = httpClientEnvProxies(options)
    this.httpProxy = proxies[0]
    this.httpsProxy = proxies[1]
    this.noProxy = proxies[2]
  }

  /** Fails with `HTTP_E_TOTAL_TIMEOUT` once the fetch's deadline has passed. */
  overdue(): boolean {
    if (this.deadline < HTTP_CLIENT_NEVER && monotonicNanos() >= this.deadline) {
      this.fault.fail(HTTP_E_TOTAL_TIMEOUT, httpClientWaitText(HTTP_E_TOTAL_TIMEOUT, this.options, ""))
      return true
    }
    return false
  }

  /** Makes the read buffer, unless it is there: an HTTP/2 connection takes the last one with it. */
  ready(): void {
    if (toI32(this.rbuf.length) === 0) {
      this.rbuf = new Array<u8>(HTTP_CLIENT_READ_BYTES)
    }
  }

  /** Leaves the HTTP/2 connection, if on one: open for the other fetches of its pool, else closed. */
  private leave(): void {
    const { mux, stream: s } = this
    this.mux = null
    this.stream = null
    if (mux === null) {
      return
    }
    let refused: boolean = false
    if (s !== null) {
      refused = s.notProcessed
      mux.leave(s)
    }
    if (!mux.dead) {
      // What this fetch read and never looked at may hold another's answer.
      mux.h2.settle()
    }
    mux.flush()
    mux.wake()
    mux.pass()
    mux.announce()
    const origin: HttpClientOrigin | null = mux.origin
    if (origin === null) {
      mux.tidy()
      return
    }
    const last: boolean = origin.queued === 0 && mux.h2.count() === 0
    // A server silent for `httpClientSilenceMs` may be gone: no other fetch should find out by waiting.
    // A deadline that ended sooner says nothing of the server, unless earlier fetches got no answer either.
    const { code } = this.fault
    const silent: boolean =
      (code === HTTP_E_READ_TIMEOUT && mux.heard <= this.heard) ||
      ((code === HTTP_E_TOTAL_TIMEOUT || code === HTTP_E_CANCELLED) &&
        mux.asked !== 0 &&
        monotonicNanos() >= httpClientAfter(mux.asked, httpClientSilenceMs(this.options)))
    if (refused || silent || !mux.usable() || (last && !origin.keeps)) {
      origin.retire(mux)
    }
  }

  /**
   * Closes the connection, if one is open: an https one with its
   * close_notify, its keys wiped. A shared one only loses this request.
   */
  close(): void {
    this.leave()
    const conn: TlsRecordClient | null = this.tls
    if (conn !== null) {
      httpClientTlsClose(conn, this.fd)
      this.tls = null
    }
    if (this.fd >= 0) {
      netClose(this.fd)
      this.fd = -1
    }
  }

  /**
   * Hands the connection back to `pool` when the response left it clean to
   * reuse, else closes it. An https connection that speaks HTTP/1.1 is never
   * pooled: the pool keeps fds, and its TLS state lives with this task. One
   * that speaks HTTP/2 is the pool's already, so this request only leaves it.
   */
  release(pool: FetchPool | null): void {
    if (
      pool !== null &&
      this.fd >= 0 &&
      this.tls === null &&
      this.options.outbound === null &&
      this.parser.keepAlive() &&
      this.parser.buffered() === 0
    ) {
      pool.put(this.route, this.fd)
      this.fd = -1
      return
    }
    this.close()
  }
}

/**
 * Parks the task until `conn`'s socket is ready to read (or, with `write`,
 * to write), within `readTimeoutMs` and the fetch's deadline: false with the
 * fault set when the wait timed out, was cancelled or failed.
 */
const httpClientWaitPeerAsync = async (conn: HttpClientConn, write: boolean): Promise<boolean> => {
  const ms: i32 = conn.options.readTimeoutMs
  let until: i64 = ms > 0 ? httpClientAfter(monotonicNanos(), ms) : HTTP_CLIENT_NEVER
  let code: i32 = HTTP_E_READ_TIMEOUT
  if (conn.deadline < until) {
    until = conn.deadline
    code = HTTP_E_TOTAL_TIMEOUT
  }
  const waited = await httpClientWaitAsync(conn.fd, write, until, code)
  if (waited === HTTP_E_NONE) {
    return true
  }
  const what: string = write ? "took" : "sent"
  conn.fault.fail(
    waited,
    httpClientAsyncWaitText(waited, conn.options, `the server ${what} nothing for ${ms} ms`)
  )
  return false
}

/**
 * One read of up to `want` bytes from the socket into `rbuf`, parking the
 * task until it has some: the count, 0 at the end of the stream, or -1 with
 * the fault set.
 */
const httpClientReadRawAsync = async (conn: HttpClientConn, want: i32): Promise<i32> => {
  if (conn.overdue()) {
    return -1
  }
  // Every caller asks for at most `HTTP_CLIENT_READ_BYTES`, the buffer's
  // size; tested before each read, as `readRaw` does, since an `await`
  // takes what the prover knew of the length.
  if (want < 0 || want > toI32(conn.rbuf.length)) {
    conn.fault.fail(HTTP_E_IO, "a read asked for more than the read buffer holds")
    return -1
  }
  let n: i32 = netRead(conn.fd, conn.rbuf, 0, want)
  while (n === HTTP_CLIENT_WOULD_BLOCK) {
    const ready = await httpClientWaitPeerAsync(conn, false)
    if (!ready) {
      return -1
    }
    if (conn.overdue()) {
      return -1
    }
    if (want < 0 || want > toI32(conn.rbuf.length)) {
      conn.fault.fail(HTTP_E_IO, "a read asked for more than the read buffer holds")
      return -1
    }
    n = netRead(conn.fd, conn.rbuf, 0, want)
  }
  if (n < 0) {
    conn.lost = true
    conn.fault.fail(HTTP_E_IO, `reading from the server failed (errno ${-toI64(n)})`)
    return -1
  }
  return n
}

/** Writes `bytes[off, off + len)` to the socket, parking the task while it is full; false with the fault set. */
const httpClientWriteRawAsync = async (
  conn: HttpClientConn,
  bytes: u8[],
  off: i32,
  len: i32
): Promise<boolean> => {
  if (off < 0 || len < 0 || len > toI32(bytes.length) - off) {
    conn.fault.fail(HTTP_E_IO, "the bytes to write lie outside their buffer")
    return false
  }
  let at: i32 = off
  let left: i32 = len
  // `at >= 0` is the loop's own, since the prover does not carry it round.
  while (left > 0 && at >= 0) {
    if (conn.overdue()) {
      return false
    }
    // The window's test again, after the calls that took what the prover
    // knew of it; it passes wherever the first one did.
    const end: i32 = httpClientWindowEnd(bytes, at, left)
    if (end < 0 || at > end || end > toI32(bytes.length)) {
      conn.fault.fail(HTTP_E_IO, "the bytes to write lie outside their buffer")
      return false
    }
    const n: i32 = netWrite(conn.fd, bytes, at, end - at)
    if (n > 0 && n <= left) {
      // At most `off + len`, inside `bytes`, so the window always has an
      // end; the helper measures it so that the sum is proven to fit.
      at = httpClientWindowEnd(bytes, at, n)
      if (at < 0) {
        conn.fault.fail(HTTP_E_IO, "the bytes to write lie outside their buffer")
        return false
      }
      left -= n
    } else if (n === HTTP_CLIENT_WOULD_BLOCK || n === 0) {
      const ready = await httpClientWaitPeerAsync(conn, true)
      if (!ready) {
        return false
      }
    } else {
      conn.lost = true
      conn.fault.fail(HTTP_E_IO, `writing to the server failed (errno ${-toI64(n)})`)
      return false
    }
  }
  return true
}

/** Feeds `tls` the next bytes the server sent, or the end of its stream; false with the fault set. */
const httpClientReceiveTlsAsync = async (conn: HttpClientConn, tls: TlsRecordClient): Promise<boolean> => {
  const room: i32 = tls.space()
  const want: i32 = room < HTTP_CLIENT_READ_BYTES ? room : HTTP_CLIENT_READ_BYTES
  if (want <= 0) {
    conn.fault.fail(HTTP_E_TLS, "the TLS connection has no room for the server's next record")
    return false
  }
  const n = await httpClientReadRawAsync(conn, want)
  if (n < 0) {
    tls.abort()
    return false
  }
  if (n === 0) {
    // Before the server's close_notify this is truncation, which fails `tls`.
    tls.end()
  } else {
    tls.receive(conn.rbuf, HTTP_CLIENT_ZERO, n)
  }
  return true
}

/** Sends everything `tls` has sealed, parking the task while the socket is full; false with the fault set. */
const httpClientFlushTlsAsync = async (conn: HttpClientConn, tls: TlsRecordClient): Promise<boolean> => {
  let len: i32 = httpClientTlsPending(tls)
  while (len > 0) {
    const wrote = await httpClientWriteRawAsync(conn, tls.output, tls.outputStart, len)
    if (!wrote) {
      tls.abort()
      return false
    }
    tls.consume(len)
    len = httpClientTlsPending(tls)
  }
  if (len < 0) {
    tls.abort()
    conn.lost = true
    conn.fault.fail(HTTP_E_TLS, "the TLS connection's sealed output lies outside its buffer")
    return false
  }
  return true
}

/**
 * Runs the TLS handshake for `host` on the connected socket, `early` being
 * bytes already read past a proxy's CONNECT answer: the server's chain is
 * checked as `fetchSync` checks it. False with the fault set.
 */
const httpClientSecureAsync = async (conn: HttpClientConn, host: string, early: u8[]): Promise<boolean> => {
  const trust: TlsClientTrust | null = conn.trust
  if (trust === null) {
    conn.fault.fail(HTTP_E_CERTIFICATE, "no trusted root certificates are loaded")
    return false
  }
  const tls: TlsRecordClient | null = httpClientTlsStart(host, early, conn.options.http2, conn.fault)
  if (tls === null) {
    return false
  }
  conn.tls = tls
  if (toI32(conn.plain.length) === 0) {
    conn.plain = new Array<u8>(HTTP_CLIENT_READ_BYTES)
  }
  while (httpClientTlsOpening(tls)) {
    if (!httpClientTlsVerify(tls, trust, host, conn.fault)) {
      return false
    }
    let moved: boolean = false
    if (tls.outputEnd > tls.outputStart) {
      moved = await httpClientFlushTlsAsync(conn, tls)
    } else {
      moved = await httpClientReceiveTlsAsync(conn, tls)
    }
    if (!moved) {
      return false
    }
  }
  return true
}

/**
 * Asks `proxy`, on the fresh socket, for a tunnel to `host:port`. True once
 * the proxy answers 2xx, every byte after its head belonging to the tunnel.
 */
const httpClientTunnelAsync = async (
  conn: HttpClientConn,
  host: string,
  port: i32,
  proxy: Url
): Promise<boolean> => {
  const head: u8[] | null = httpClientConnectHead(host, port, proxy, conn.fault)
  if (head === null) {
    return false
  }
  conn.gotByte = false
  conn.parser.expect(false, true)
  const wrote = await httpClientWriteRawAsync(conn, head, HTTP_CLIENT_ZERO, toI32(head.length))
  if (!wrote) {
    return false
  }
  let event: i32 = await httpClientPumpAsync(conn)
  while (event === HTTP1_INFORMATIONAL) {
    event = await httpClientPumpAsync(conn)
  }
  if (event < 0) {
    return false
  }
  if (event !== HTTP1_HEAD) {
    conn.fault.fail(HTTP_E_PROTOCOL, `the response ended before its head (event ${event})`)
    return false
  }
  const status: i32 = conn.parser.status
  if (status < 200 || status > 299) {
    conn.fault.fail(
      HTTP_E_PROXY_REFUSED,
      `the proxy answered CONNECT ${httpClientHostText(host)}:${port} with ${status}`
    )
    return false
  }
  // A 2xx has no body: the parser ends it, then reports the tunnel.
  event = await httpClientPumpAsync(conn)
  while (event >= 0 && event !== HTTP1_UPGRADE) {
    event = await httpClientPumpAsync(conn)
  }
  return event === HTTP1_UPGRADE
}

/**
 * One read of the response into the parser, through TLS on an https
 * connection, parking the task until the socket has bytes; false with the
 * fault set. Over TLS the stream ends only at the server's close_notify.
 */
const httpClientFillAsync = async (conn: HttpClientConn): Promise<boolean> => {
  const tls: TlsRecordClient | null = conn.tls
  if (tls === null) {
    const n = await httpClientReadRawAsync(conn, HTTP_CLIENT_READ_BYTES)
    if (n > 0) {
      conn.gotByte = true
      conn.parser.feed(conn.rbuf, HTTP_CLIENT_ZERO, n)
    } else if (n === 0) {
      conn.parser.finish()
    }
    return n >= 0
  }
  if (conn.overdue()) {
    return false
  }
  let got: i32 = tls.read(conn.plain, HTTP_CLIENT_ZERO, toI32(conn.plain.length))
  while (got === TLS_RECORD_AGAIN) {
    const flushed = await httpClientFlushTlsAsync(conn, tls)
    if (!flushed) {
      return false
    }
    const received = await httpClientReceiveTlsAsync(conn, tls)
    if (!received) {
      return false
    }
    got = tls.read(conn.plain, HTTP_CLIENT_ZERO, toI32(conn.plain.length))
  }
  if (got > 0) {
    conn.gotByte = true
    conn.parser.feed(conn.plain, HTTP_CLIENT_ZERO, got)
    return true
  }
  if (got === 0) {
    // The server's close_notify: the orderly end of its stream.
    conn.parser.finish()
    return true
  }
  conn.lost = true
  httpClientTlsFault(tls, conn.fault)
  return false
}

/** Parks the task until `bell` rings or `until` passes, answering as `httpClientWaitAsync` does. */
const httpClientBellAsync = async (bell: HttpClientBell, until: i64, code: i32): Promise<i32> => {
  if (bell.end() < 0) {
    return HTTP_E_IO
  }
  const rings: i32 = bell.enter()
  const waited: i32 = await httpClientWaitAsync(bell.end(), false, until, code)
  bell.left(rings)
  return waited
}

/**
 * Parks the task until `mux` may have moved, in whichever role nobody has:
 * the one that waits until the socket takes more, the one that waits until it
 * has bytes, or else on the bell those two ring. Answers as
 * `httpClientWaitAsync` does.
 */
const httpClientMuxTurnAsync = async (mux: HttpClientMux, until: i64, code: i32): Promise<i32> => {
  let waited: i32 = HTTP_E_NONE
  if (mux.blocked && !mux.writing) {
    mux.writing = true
    mux.pass()
    waited = await httpClientWaitAsync(mux.fd, true, until, code)
    mux.writing = false
    if (waited === HTTP_E_NONE) {
      mux.blocked = false
    }
  } else if (!mux.h2.pending() && !mux.reading && !mux.eof) {
    mux.reading = true
    mux.pass()
    waited = await httpClientWaitAsync(mux.fd, false, until, code)
    mux.reading = false
  } else {
    waited = await httpClientBellAsync(mux.bell, until, code)
  }
  return waited
}

/** `httpClientMuxTurnAsync` within the request's own read timeout and its deadline. */
const httpClientOwnTurnAsync = async (conn: HttpClientConn, mux: HttpClientMux): Promise<i32> => {
  const ms: i32 = conn.options.readTimeoutMs
  let until: i64 = ms > 0 ? httpClientAfter(conn.heard, ms) : HTTP_CLIENT_NEVER
  let code: i32 = HTTP_E_READ_TIMEOUT
  if (conn.deadline < until) {
    until = conn.deadline
    code = HTTP_E_TOTAL_TIMEOUT
  }
  const waited: i32 = await httpClientMuxTurnAsync(mux, until, code)
  return waited
}

/** Fails the request with `code`, which a wait on its connection answered. */
const httpClientMuxLate = (conn: HttpClientConn, code: i32): void => {
  conn.fault.fail(
    code,
    httpClientAsyncWaitText(
      code,
      conn.options,
      `the server sent nothing for ${conn.options.readTimeoutMs} ms`
    )
  )
}

/**
 * The next event of `s`, driving `mux` for every stream on it meanwhile:
 * `HTTP1_ERROR` or `HTTP1_CLOSED` when the stream failed, -1 with the fault
 * set when the connection or a wait did.
 */
const httpClientPumpMuxAsync = async (
  conn: HttpClientConn,
  mux: HttpClientMux,
  s: HttpClientH2Stream
): Promise<i32> => {
  let rounds: i32 = 0
  let late: i32 = HTTP_E_NONE
  let again: boolean = false
  while (true) {
    const event: i32 = mux.h2.next(s)
    const read: boolean = event === HTTP1_NEED_MORE && mux.refill()
    const sent: boolean = mux.flush()
    mux.wake()
    mux.announce()
    // What the server says of the connection is no answer to the request.
    conn.gotByte = s.answered
    // With others on the connection, only what is this stream's own can hold it
    // open: their answers must not keep one that stalled from timing out.
    if (s.moved || (mux.heard > conn.heard && mux.h2.count() === 1)) {
      s.moved = false
      conn.heard = monotonicNanos()
      late = late === HTTP_E_READ_TIMEOUT ? HTTP_E_NONE : late
      again = false
    }
    if (event !== HTTP1_NEED_MORE) {
      return event
    }
    if (conn.overdue()) {
      return -1
    }
    if (late !== HTTP_E_NONE && (late !== HTTP_E_READ_TIMEOUT || !read || again)) {
      httpClientMuxLate(conn, late)
      return -1
    }
    if (mux.dead) {
      conn.fault.fail(mux.fault.code, mux.fault.message)
      conn.lost = true
      return -1
    }
    // What was read as the time ran out may be the answer: it is looked at once.
    again = late !== HTTP_E_NONE
    if (read || sent) {
      rounds = rounds < HTTP_CLIENT_TURN_ROUNDS ? rounds + 1 : HTTP_CLIENT_TURN_ROUNDS
      if (mux.origin !== null && rounds >= HTTP_CLIENT_TURN_ROUNDS) {
        // A peer that never stops sending must not keep the other fetches from running.
        rounds = 0
        await sleep(0)
        late = cancelled() ? HTTP_E_CANCELLED : late
      }
      continue
    }
    rounds = 0
    late = await httpClientOwnTurnAsync(conn, mux)
  }
}

/** The response's next event, reading as it needs; -1 with the fault set. */
const httpClientPumpAsync = async (conn: HttpClientConn): Promise<i32> => {
  const { mux, stream: s } = conn
  if (mux !== null && s !== null) {
    const answer: i32 = await httpClientPumpMuxAsync(conn, mux, s)
    if (answer === HTTP1_ERROR || answer === HTTP1_CLOSED) {
      conn.lost = httpClientH2Fault(s, answer, conn.options, conn.fault)
      conn.unprocessed = s.notProcessed
      return -1
    }
    return answer
  }
  let event: i32 = conn.parser.next()
  while (event === HTTP1_NEED_MORE) {
    const filled = await httpClientFillAsync(conn)
    if (!filled) {
      return -1
    }
    event = conn.parser.next()
  }
  if (event === HTTP1_ERROR || event === HTTP1_CLOSED) {
    conn.lost = httpClientParserFault(conn.parser, event, conn.options, conn.fault)
    return -1
  }
  return event
}

/**
 * Writes `len` bytes of `bytes` from `off`, through TLS on an https
 * connection, parking the task while the socket is full; false with the
 * fault set.
 */
const httpClientWriteAsync = async (
  conn: HttpClientConn,
  bytes: u8[],
  off: i32,
  len: i32
): Promise<boolean> => {
  const tls: TlsRecordClient | null = conn.tls
  if (tls === null) {
    const wrote = await httpClientWriteRawAsync(conn, bytes, off, len)
    return wrote
  }
  let at: i32 = off
  let left: i32 = len
  // `at >= 0` is the loop's own, since the prover does not carry it round.
  while (left > 0 && at >= 0) {
    const n: i32 = tls.write(bytes, at, left)
    if (n > 0 && n <= left) {
      // At most `bytes.length`, so the window always has an end; the helper
      // measures it so that the sum is proven to fit.
      at = httpClientWindowEnd(bytes, at, n)
      if (at < 0) {
        conn.fault.fail(HTTP_E_IO, "the bytes to write lie outside their buffer")
        return false
      }
      left -= n
    } else if (n > 0 || n !== TLS_RECORD_AGAIN || tls.outputEnd === tls.outputStart) {
      conn.lost = true
      httpClientTlsFault(tls, conn.fault)
      return false
    }
    const flushed = await httpClientFlushTlsAsync(conn, tls)
    if (!flushed) {
      return false
    }
  }
  const done = await httpClientFlushTlsAsync(conn, tls)
  return done
}

/**
 * Looks `host` up without blocking the process: a `DnsClient` on its own
 * poll loop, with `dns` (or the system's resolv.conf) and the hosts file, sends the queries
 * over non-blocking sockets and the task sleeps between non-blocking checks
 * of that loop, a slice that grows from 1 ms to `HTTP_CLIENT_DNS_SLICE_MS`
 * and never passes the resolver's next retry. No network wait blocks; the
 * hosts file (and resolv.conf, when `dns` is null) is read synchronously,
 * once per lookup, as `resolveHost` reads them. An address literal (ASCII
 * only, as the resolver's own check) is parsed here, with no resolver and
 * no file read; localhost or a hosts entry answers without a query. Past `until` the lookup is cancelled
 * and answers `DNS_RESOLVE_TIMEOUT`. `readable` on the loop is not used: it
 * has no deadline, and a lookup must stop at `until` even when nothing comes.
 *
 * @returns The resolver's answer, as `resolveHost`'s, into `addresses` and
 * `ttls`, or `HTTP_CLIENT_LOOKUP_WAIT` when the lookup could not wait.
 */
const httpClientLookupAsync = async (
  host: string,
  port: i32,
  dns: DnsConfig | null,
  until: i64,
  addresses: u8[],
  ttls: i32[]
): Promise<i32> => {
  let high: i32 = 0
  // Built by `push`, so no length is computed for `new Array`.
  const name: u8[] = []
  for (let i: i32 = 0; i < toI32(host.length); i += 1) {
    const c: i32 = toI32(host.charCodeAt(i))
    high = high | c
    name.push(toU8(c & 0x7f))
  }
  if (high <= 127 && dnsParseAddress(name, 0, toI32(name.length), addresses, 0, port)) {
    // Every caller's ttls has DNS_RESOLVE_MAX_ADDRESSES slots.
    if (toI32(ttls.length) > 0) {
      ttls[0] = 0
    }
    return 1
  }
  const hosts: DnsHosts = new DnsHosts()
  let config: DnsConfig = new DnsConfig()
  if (dns !== null) {
    dnsLoadSystem(null, hosts)
    config = dns
  } else {
    dnsLoadSystem(config, hosts)
  }
  const loop: i32 = pollCreate()
  if (loop < 0) {
    return HTTP_CLIENT_LOOKUP_WAIT
  }
  const client: DnsClient = new DnsClient(new DnsResolver(config, hosts, 1), loop, 0)
  const lookup: i32 = client.start(host, port, monotonicNanos())
  if (lookup < 0) {
    netClose(loop)
    return lookup
  }
  const ready: i32[] = new Array<i32>(8)
  let slice: i32 = 1
  let status: i32 = client.result(lookup, addresses, ttls)
  while (status === DNS_RESOLVE_PENDING) {
    const now: i64 = monotonicNanos()
    if (now >= until) {
      client.cancel(lookup, now)
      status = DNS_RESOLVE_TIMEOUT
      break
    }
    let own: i32 = slice
    if (until < HTTP_CLIENT_NEVER) {
      const left: i64 = httpClientWaitMs(until, now)
      if (left < toI64(own)) {
        own = toI32(left)
      }
    }
    const wait: i32 = client.timeoutMs(now, own)
    if (wait > 0) {
      const slept = await sleep(wait)
      if (!slept) {
        client.cancel(lookup, monotonicNanos())
        status = HTTP_CLIENT_LOOKUP_WAIT
        break
      }
    }
    const count: i32 = pollWait(loop, ready, 0)
    const after: i64 = monotonicNanos()
    if (count < 0) {
      client.cancel(lookup, after)
      status = HTTP_CLIENT_LOOKUP_WAIT
      break
    }
    // ready holds 4 pairs; the literal bound keeps 2 * k + 1 from wrapping.
    for (let k: i32 = 0; k < count && k < 4; k += 1) {
      const at: i32 = 2 * k
      // Said in the body, after the calls the prover takes as a write to any array.
      if (at < 0 || at + 1 >= toI32(ready.length)) {
        break
      }
      const fd: i32 = ready[at]
      const events: i32 = ready[at + 1]
      if (client.owns(fd)) {
        client.ready(fd, events, after)
      }
    }
    client.tick(after)
    status = client.result(lookup, addresses, ttls)
    // `slice` stays within 1 to `HTTP_CLIENT_DNS_SLICE_MS` (16), so doubling
    // it fits; the test restates that with the literal the bounds proof reads.
    let twice: i32 = HTTP_CLIENT_DNS_SLICE_MS
    if (slice >= 0 && slice <= 16) {
      twice = slice * 2
    }
    slice = twice < HTTP_CLIENT_DNS_SLICE_MS ? twice : HTTP_CLIENT_DNS_SLICE_MS
  }
  netClose(loop)
  return status
}

/**
 * Looks `host` up within `connectTimeoutMs` and connects to its addresses in
 * turn, parking the task while the lookup and each connect are in flight:
 * the connected fd, or -1 with the fault set.
 */
const httpClientDialAsync = async (conn: HttpClientConn, host: string, port: i32): Promise<i32> => {
  const start: i64 = monotonicNanos()
  const budget: i32 = conn.options.connectTimeoutMs
  let until: i64 = budget > 0 ? httpClientAfter(start, budget) : HTTP_CLIENT_NEVER
  let code: i32 = HTTP_E_CONNECT_TIMEOUT
  if (conn.deadline < HTTP_CLIENT_NEVER && conn.deadline <= until) {
    until = conn.deadline
    code = HTTP_E_TOTAL_TIMEOUT
  }
  if (until <= start) {
    conn.fault.fail(code, httpClientWaitText(code, conn.options, `no time was left to connect to ${host}`))
    return -1
  }
  const addresses: u8[] = new Array<u8>(HTTP_CLIENT_ADDRESS_ROOM)
  const ttls: i32[] = new Array<i32>(DNS_RESOLVE_MAX_ADDRESSES)
  const count = await httpClientLookupAsync(host, port, conn.options.dns, until, addresses, ttls)
  const usable: i32 = httpClientAnswers(host, count, conn.options, until, code, addresses, conn.fault)
  if (usable < 0) {
    return -1
  }
  const one: u8[] = new Array<u8>(DNS_ADDRESS_BYTES)
  let last: i32 = 0
  for (let i: i32 = 0; i < usable && i < DNS_RESOLVE_MAX_ADDRESSES; i += 1) {
    // `i` is below `DNS_RESOLVE_MAX_ADDRESSES` (16), so the product stays
    // inside `addresses`; the test restates that with the literal the bounds
    // proof reads.
    if (i > 15) {
      break
    }
    // An address the list does not hold all of is one past its end.
    if (!tryCopyBytes(one, 0, addresses, i * DNS_ADDRESS_BYTES, DNS_ADDRESS_BYTES)) {
      break
    }
    const fd: i32 = tcpConnect(one)
    if (fd < 0) {
      last = fd
      continue
    }
    const waited = await httpClientWaitAsync(fd, true, until, code)
    if (waited !== HTTP_E_NONE) {
      netClose(fd)
      conn.fault.fail(
        waited,
        httpClientAsyncWaitText(
          waited,
          conn.options,
          `no address of ${host} answered on port ${port} within ${budget} ms`
        )
      )
      return -1
    }
    const result: i32 = connectResult(fd)
    if (result === 0) {
      return fd
    }
    netClose(fd)
    last = result
  }
  conn.fault.fail(HTTP_E_REFUSED, `could not connect to ${host} port ${port} (errno ${-toI64(last)})`)
  return -1
}

/** Starts `request` on the connection this fetch opened, waiting for room when it has none; false with the fault set. */
const httpClientBeginAsync = async (
  conn: HttpClientConn,
  mux: HttpClientMux,
  s: HttpClientH2Stream,
  url: Url,
  hop: HttpClientHop,
  request: HttpClientH2Request
): Promise<boolean> => {
  conn.heard = monotonicNanos()
  let id: i32 = mux.begin(s, request)
  while (id === H2_CLIENT_AGAIN) {
    const read: boolean = mux.refill()
    mux.h2.settle()
    const sent: boolean = mux.flush()
    mux.wake()
    if (conn.overdue()) {
      return false
    }
    if (!read && !sent) {
      const late: i32 = await httpClientOwnTurnAsync(conn, mux)
      if (late !== HTTP_E_NONE) {
        httpClientMuxLate(conn, late)
        return false
      }
    }
    id = mux.usable() ? mux.begin(s, request) : H2_CLIENT_CLOSED
  }
  if (id > 0) {
    mux.flush()
    return true
  }
  conn.unprocessed = httpClientH2Unsent(id, url, hop.method, conn.fault)
  return false
}

/** What `httpClientJoinAsync` answers: `request` runs on the shared connection. */
const HTTP_CLIENT_JOINED: i32 = 1
/** This fetch opens the connection that the others will share. */
const HTTP_CLIENT_OPENS: i32 = 2
/** This fetch opens one for itself. */
const HTTP_CLIENT_ALONE: i32 = 3

/**
 * Starts `request` on the connection `origin` shares, waiting in its line for
 * a stream, or for the fetch that opens the connection: one of
 * `HTTP_CLIENT_JOINED`, `HTTP_CLIENT_OPENS` and `HTTP_CLIENT_ALONE`, or -1
 * with the fault set. A fetch that finds `maxParked` waiting is refused; one
 * sent back unprocessed is passed `HTTP_CLIENT_ANY_PARKED`, and is not.
 */
const httpClientJoinAsync = async (
  conn: HttpClientConn,
  url: Url,
  hop: HttpClientHop,
  origin: HttpClientOrigin,
  maxParked: i32,
  s: HttpClientH2Stream,
  request: HttpClientH2Request
): Promise<i32> => {
  const start: i64 = monotonicNanos()
  // When it began to wait for a fetch that opens the connection; 0 while there is one.
  let opener: i64 = 0
  let ticket: i64 = 0
  let answer: i32 = 0
  while (answer === 0) {
    const mux: HttpClientMux | null = origin.mux
    if (mux === null && origin.plain) {
      answer = HTTP_CLIENT_ALONE
      continue
    }
    if (mux === null && !origin.opening) {
      origin.opening = true
      answer = HTTP_CLIENT_OPENS
      continue
    }
    if (mux !== null) {
      if (!mux.check()) {
        origin.retire(mux)
        continue
      }
      if (origin.among(ticket, mux.h2.conn.openable())) {
        // Its time may have run out as its turn came, and then it is not sent.
        if (conn.overdue()) {
          answer = -1
          continue
        }
        const id: i32 = mux.begin(s, request)
        if (id > 0) {
          conn.mux = mux
          conn.stream = s
          conn.heard = monotonicNanos()
          mux.flush()
          answer = HTTP_CLIENT_JOINED
          continue
        }
        if (id === H2_CLIENT_CLOSED) {
          origin.retire(mux)
          continue
        }
        if (id !== H2_CLIENT_AGAIN) {
          httpClientH2Unsent(id, url, hop.method, conn.fault)
          answer = -1
          continue
        }
        mux.flush()
      }
    }
    if (ticket === toI64(0)) {
      ticket = origin.enqueue(maxParked)
      if (ticket === toI64(0)) {
        conn.fault.fail(
          HTTP_E_POOL_FULL,
          `${maxParked} fetches wait for the connection to ${url.host} already (maxParked)`
        )
        answer = -1
        continue
      }
    }
    // Opened by a fetch that has a place in line: leaving the line closes it.
    if (!origin.gate.open()) {
      answer = HTTP_CLIENT_ALONE
      continue
    }
    // An opener has the connect timeout to come up with the connection; an
    // open one only has to go on answering somebody.
    let ms: i32 = conn.options.connectTimeoutMs
    let code: i32 = HTTP_E_CONNECT_TIMEOUT
    if (mux !== null) {
      opener = 0
    } else if (opener === toI64(0)) {
      opener = monotonicNanos()
    }
    let from: i64 = opener
    if (mux !== null) {
      ms = conn.options.readTimeoutMs
      code = HTTP_E_READ_TIMEOUT
      from = mux.alive() > start ? mux.alive() : start
    }
    let until: i64 = ms > 0 ? httpClientAfter(from, ms) : HTTP_CLIENT_NEVER
    if (conn.deadline < until) {
      until = conn.deadline
      code = HTTP_E_TOTAL_TIMEOUT
    }
    let late: i32 = HTTP_E_NONE
    if (mux !== null && mux.h2.count() === 0 && mux.uncovered()) {
      // Nobody is on the connection to drive it, so the wait is on its socket.
      late = await httpClientMuxTurnAsync(mux, until, code)
      mux.tidy()
      // One that came meanwhile may have started a request, and left the reading to this task.
      mux.pass()
    } else {
      late = await httpClientBellAsync(origin.gate, until, code)
    }
    // The others may have heard from the server since `until` was worked out.
    const heard: boolean =
      late === HTTP_E_READ_TIMEOUT && mux !== null && mux.alive() > from && origin.mux !== null
    const why: HttpClientFault | null = late === HTTP_E_CONNECT_TIMEOUT ? origin.failedSince(from) : null
    if (why !== null) {
      conn.fault.fail(why.code, why.message)
      answer = -1
    } else if (late !== HTTP_E_NONE && !heard) {
      conn.fault.fail(
        late,
        httpClientAsyncWaitText(late, conn.options, `no stream to ${url.host} came free in ${ms} ms`)
      )
      answer = -1
    }
  }
  origin.leave(ticket)
  if (answer !== HTTP_CLIENT_JOINED) {
    // Those behind it may go now, or have to drive the connection.
    const left: HttpClientMux | null = origin.mux
    if (left !== null) {
      left.pass()
      if (!origin.keeps && origin.queued === 0 && left.h2.count() === 0) {
        origin.retire(left)
      }
    }
    if (origin.queued > 0) {
      origin.gate.ring()
    }
  }
  return answer
}

/**
 * Connects `conn` along `way` for `url`, through a TLS handshake for https,
 * tunnelled through an https proxy's CONNECT; false with the fault set.
 */
const httpClientConnectAsync = async (
  conn: HttpClientConn,
  url: Url,
  way: HttpClientRoute
): Promise<boolean> => {
  const secure: boolean = url.scheme === "https"
  // The roots come first, so a fetch with none never reaches the network.
  if (secure && conn.trust === null) {
    conn.trust = httpClientLoadTrust(conn.options, conn.fault)
    if (conn.trust === null) {
      return false
    }
  }
  conn.ready()
  const fd: i32 = await httpClientDialAsync(conn, way.dialHost, way.dialPort)
  if (fd < 0) {
    return false
  }
  conn.fd = fd
  if (!secure) {
    return true
  }
  let early: u8[] = []
  const proxy: Url | null = way.proxy
  if (proxy !== null) {
    const tunnelled = await httpClientTunnelAsync(conn, url.host, way.port, proxy)
    if (!tunnelled) {
      conn.close()
      return false
    }
    early = conn.parser.tunnelBytes()
    conn.parser = httpClientParser(conn.options)
  }
  const secured = await httpClientSecureAsync(conn, url.host, early)
  if (!secured) {
    conn.close()
    return false
  }
  return true
}

/**
 * Makes an HTTP/2 connection of the one `conn` just opened, when the server
 * chose h2: null when it did not. `origin` shares it unless it has one, or
 * another fetch is opening the one it will have.
 */
const httpClientAdoptMux = (conn: HttpClientConn, origin: HttpClientOrigin | null): HttpClientMux | null => {
  const tls: TlsRecordClient | null = conn.tls
  if (tls === null || tls.tls.alpn() !== "h2") {
    if (origin !== null) {
      origin.plain = true
    }
    return null
  }
  const h2: HttpClientH2 = new HttpClientH2(conn.options, origin !== null)
  const mux: HttpClientMux = new HttpClientMux(tls, h2, conn.fd, conn.rbuf, conn.plain)
  conn.tls = null
  conn.fd = -1
  conn.rbuf = []
  conn.plain = []
  if (origin !== null && origin.mux === null && !origin.opening && mux.bell.open()) {
    mux.origin = origin
    origin.mux = mux
    origin.plain = false
  }
  return mux
}

/**
 * Makes `conn` a connection to where `url` goes: one the pool kept when
 * there is one, else a new one, through a proxy when the settings say so.
 * Over HTTP/2 the request is started here too, on the connection the pool
 * shares when there is one. False with the fault set.
 */
const httpClientOpenAsync = async (
  conn: HttpClientConn,
  url: Url,
  hop: HttpClientHop,
  pool: FetchPool | null,
  fresh: boolean
): Promise<boolean> => {
  conn.gotByte = false
  conn.lost = false
  conn.unprocessed = false
  const secure: boolean = url.scheme === "https"
  const way: HttpClientRoute | null = httpClientRoute(
    url,
    conn.options,
    conn.httpProxy,
    conn.httpsProxy,
    conn.noProxy,
    conn.fault
  )
  if (way === null) {
    return false
  }
  conn.route = way.route
  conn.parser = httpClientParser(conn.options)
  conn.reused = false
  if (pool !== null && !fresh && !secure && conn.options.outbound === null) {
    const kept: i32 = pool.take(way.route)
    if (kept >= 0) {
      conn.fd = kept
      conn.reused = true
      conn.ready()
      return true
    }
  }
  if (!secure || !conn.options.http2) {
    const connected = await httpClientConnectAsync(conn, url, way)
    return connected
  }
  // The same refusals as over HTTP/1.1, whose head this is.
  const head: u8[] | null = httpClientRequestHead(
    url,
    hop.method,
    hop.names,
    hop.values,
    hop.body,
    "",
    conn.options.decodeContent,
    conn.fault
  )
  if (head === null) {
    return false
  }
  const request: HttpClientH2Request = httpClientH2Request(
    url,
    hop.method,
    hop.names,
    hop.values,
    hop.body,
    conn.options
  )
  const s: HttpClientH2Stream = new HttpClientH2Stream(conn.options)
  let origin: HttpClientOrigin | null = null
  if (pool !== null) {
    origin = pool.origin(way.route, way.proxy !== null ? conn.httpsProxy : "", conn.options)
  }
  let mine: boolean = false
  if (origin !== null && pool !== null) {
    // A request the server left undone had its place already, and does not lose it to a full line.
    const line: i32 = fresh ? HTTP_CLIENT_ANY_PARKED : pool.maxParked
    const joined: i32 = await httpClientJoinAsync(conn, url, hop, origin, line, s, request)
    if (joined < 0 || joined === HTTP_CLIENT_JOINED) {
      return joined > 0
    }
    mine = joined === HTTP_CLIENT_OPENS
  }
  const opened = await httpClientConnectAsync(conn, url, way)
  if (mine && origin !== null) {
    // Those in line run only once this task parks, so its own request goes first.
    origin.opened(opened ? null : conn.fault)
  }
  const mux: HttpClientMux | null = opened ? httpClientAdoptMux(conn, origin) : null
  if (mux === null) {
    return opened
  }
  conn.mux = mux
  conn.stream = s
  // A proxy's CONNECT answer is no answer to the request.
  conn.gotByte = false
  conn.lost = false
  const begun = await httpClientBeginAsync(conn, mux, s, url, hop, request)
  return begun
}

/** Writes the request on `conn` and reads up to its final response's head; false with the fault set. */
const httpClientSendAsync = async (conn: HttpClientConn, url: Url, hop: HttpClientHop): Promise<boolean> => {
  // Over HTTP/2 the request started as the connection was opened.
  if (conn.stream === null) {
    conn.gotByte = false
    conn.lost = false
    conn.unprocessed = false
    const head: u8[] | null = httpClientRequestHead(
      url,
      hop.method,
      hop.names,
      hop.values,
      hop.body,
      conn.route.startsWith("proxy ") ? conn.httpProxy : "",
      conn.options.decodeContent,
      conn.fault
    )
    if (head === null) {
      return false
    }
    conn.parser.expect(hop.method === "HEAD", false)
    const wrote = await httpClientWriteAsync(conn, head, HTTP_CLIENT_ZERO, toI32(head.length))
    if (!wrote) {
      return false
    }
    const body: u8[] | null = hop.body
    if (body !== null) {
      const sent = await httpClientWriteAsync(conn, body, HTTP_CLIENT_ZERO, toI32(body.length))
      if (!sent) {
        return false
      }
    }
  }
  let event: i32 = await httpClientPumpAsync(conn)
  while (event === HTTP1_INFORMATIONAL) {
    event = await httpClientPumpAsync(conn)
  }
  if (event < 0) {
    return false
  }
  if (event !== HTTP1_HEAD) {
    conn.fault.fail(HTTP_E_PROTOCOL, `the response ended before its head (event ${event})`)
    return false
  }
  return true
}

/** Appends every decoded byte `decoder` has ready to `out`; false with `fault` set. */
const httpClientDecodeReady = (
  decoder: HttpClientDecoder,
  out: u8[],
  chunk: u8[],
  fault: HttpClientFault
): boolean => {
  let n: i32 = decoder.read(chunk, HTTP_CLIENT_ZERO, toI32(chunk.length))
  while (n > 0) {
    for (let i: i32 = 0; i < n && i < toI32(chunk.length); i += 1) {
      out.push(chunk[i])
    }
    n = decoder.read(chunk, HTTP_CLIENT_ZERO, toI32(chunk.length))
  }
  if (n === GZIP_NEED_INPUT || n === GZIP_END) {
    return true
  }
  fault.fail(httpClientDecodeCode(n), httpClientDecodeText(n, decoder.limit))
  return false
}

/** Decodes the `len` body bytes at `src[off ..]` onto the end of `out`; false with `fault` set. */
const httpClientDecodeSpan = (
  decoder: HttpClientDecoder,
  src: u8[],
  off: i32,
  len: i32,
  out: u8[],
  chunk: u8[],
  fault: HttpClientFault
): boolean => {
  let at: i32 = off
  let left: i32 = len
  while (left > 0) {
    const took: i32 = decoder.feed(src, at, left)
    if (took <= 0 || took > left) {
      // The parser lent a span its body does not hold, or the decoder has no
      // room for a byte of it: a fault here, not the peer's.
      fault.fail(HTTP_E_IO, "the body bytes lie outside the parser's buffer")
      return false
    }
    // Both stay inside the span, so they narrow exactly.
    at = toI32(toI64(at) + toI64(took))
    left = toI32(toI64(left) - toI64(took))
    if (!httpClientDecodeReady(decoder, out, chunk, fault)) {
      return false
    }
  }
  return true
}

/** The decoder for `res`'s body, or null when it is to be left as it came. */
const httpClientDecoderFor = (options: HttpOptions, res: FetchResponse): HttpClientDecoder | null => {
  const coding: i32 = httpClientCoding(options, res.names, res.values)
  if (coding === HTTP_CODING_IDENTITY) {
    return null
  }
  const cap: i64 = httpClientBodyCap(options)
  const decoder: HttpClientDecoder = new HttpClientDecoder()
  // A raised maxBodyBytes cannot carry a body past one array's reach.
  decoder.begin(coding, cap < HTTP_CLIENT_ASYNC_BODY_MAX ? cap : HTTP_CLIENT_ASYNC_BODY_MAX)
  return decoder
}

/**
 * Reads the body into `res`, through `decoder` unless it is null, at most
 * `limit` bytes as sent: 1 at its end, 0 when it passed `limit` (the
 * connection is then not reusable), -1 with the fault set.
 */
const httpClientBodyAsync = async (
  conn: HttpClientConn,
  res: FetchResponse,
  limit: i64,
  decoder: HttpClientDecoder | null
): Promise<i32> => {
  const chunk: u8[] = decoder === null ? new Array<u8>(0) : new Array<u8>(HTTP_CLIENT_READ_BYTES)
  const buf: u8[] = new Array<u8>(0)
  const { mux, stream: s } = conn
  let len: i32 = 0
  let event: i32 = await httpClientPumpAsync(conn)
  while (event !== HTTP1_END) {
    if (event < 0) {
      return -1
    }
    const from: u8[] = mux !== null && s !== null ? s.body(mux.h2.conn) : conn.parser.body
    const at: i32 = mux !== null && s !== null ? s.bodyOff(mux.h2.conn) : conn.parser.bodyOff
    const take: i32 = mux !== null && s !== null ? s.bodyLen(mux.h2.conn) : conn.parser.bodyLen
    if (event === HTTP1_BODY && decoder !== null) {
      if (!httpClientDecodeSpan(decoder, from, at, take, buf, chunk, conn.fault)) {
        return -1
      }
    } else if (event === HTTP1_BODY) {
      const need: i64 = toI64(len) + toI64(take)
      if (need > limit) {
        return 0
      }
      if (need > HTTP_CLIENT_ASYNC_BODY_MAX) {
        // A raised maxBodyBytes cannot carry a body past one array's reach.
        conn.fault.fail(
          HTTP_E_BODY_TOO_LARGE,
          `the body is larger than one array holds (${HTTP_CLIENT_ASYNC_BODY_MAX} bytes)`
        )
        return -1
      }
      // need <= HTTP_CLIENT_ASYNC_BODY_MAX, the largest i32, so it narrows exactly.
      const want: i32 = toI32(need)
      // Grown by push, whose own doubling keeps it linear, so no i32 length goes to new Array;
      // buf then holds exactly the body's bytes and needs no trimming copy at the end.
      while (toI32(buf.length) < want) {
        buf.push(0)
      }
      // The parser lent take bytes at `at`; a span its body does not hold is its fault, not the peer's.
      if (!tryCopyBytes(buf, len, from, at, take)) {
        conn.fault.fail(HTTP_E_IO, "the body bytes lie outside the parser's buffer")
        return -1
      }
      len = want
    }
    event = await httpClientPumpAsync(conn)
  }
  if (decoder !== null) {
    decoder.endInput()
    if (!httpClientDecodeReady(decoder, buf, chunk, conn.fault)) {
      return -1
    }
  }
  res.body = buf
  return 1
}

/**
 * One request and its whole response on `conn`, once more on a fresh
 * connection when a kept one turns out to be gone before any byte of an
 * idempotent request's answer came, or when an HTTP/2 server says it did
 * not process the request. Null with the fault set.
 */
const httpClientExchangeAsync = async (
  conn: HttpClientConn,
  url: Url,
  hop: HttpClientHop,
  pool: FetchPool | null,
  redirectable: boolean
): Promise<FetchResponse | null> => {
  for (let attempt: i32 = 0; attempt < 2; attempt += 1) {
    const opened = await httpClientOpenAsync(conn, url, hop, pool, attempt > 0)
    if (!opened && !conn.unprocessed) {
      conn.close()
      return null
    }
    let sent: boolean = false
    if (opened) {
      sent = await httpClientSendAsync(conn, url, hop)
    }
    if (sent) {
      const s: HttpClientH2Stream | null = conn.stream
      const res: FetchResponse = new FetchResponse()
      res.status = s !== null ? s.status : conn.parser.status
      res.reason = s !== null ? "" : conn.parser.reason
      res.url = httpClientUrlText(url)
      const heads: string[] = s !== null ? s.names : conn.parser.names
      const vals: string[] = s !== null ? s.values : conn.parser.values
      for (let i: i32 = 0; i < toI32(heads.length) && i < toI32(vals.length); i += 1) {
        // Both read before either push, which the prover takes as a write to any array.
        const name: string = heads[i]
        const value: string = vals[i]
        res.names.push(name)
        res.values.push(value)
      }
      // A redirect's own body is read only far enough to keep its connection.
      const hopping: boolean =
        redirectable && httpClientIsRedirect(res.status) && res.header("location") !== null
      const limit: i64 = hopping ? toI64(HTTP_CLIENT_DRAIN_BYTES) : httpClientBodyCap(conn.options)
      const decoder: HttpClientDecoder | null = hopping ? null : httpClientDecoderFor(conn.options, res)
      const read: i32 = await httpClientBodyAsync(conn, res, limit, decoder)
      if (read < 0) {
        conn.close()
        if (!hopping) {
          return null
        }
        // As fetchSync's drain: a redirect's body that fails to read costs
        // only its connection, never the fetch.
        conn.fault.fail(HTTP_E_NONE, "")
      } else if (read === 0) {
        conn.close()
      } else {
        conn.release(pool)
      }
      return res
    }
    const retry: boolean =
      conn.unprocessed || (conn.reused && conn.lost && !conn.gotByte && httpClientIdempotent(hop.method))
    conn.close()
    if (!retry) {
      return null
    }
  }
  return null
}

/** `fetch` before its answer is wrapped: the response, or null with `fault` set. */
const httpClientFetchAsync = async (
  text: string,
  init: RequestInit,
  fault: HttpClientFault
): Promise<FetchResponse | null> => {
  // The caller may change its options while the fetch waits. What the fetch
  // checks, and what the connection it opens is shared under, must not follow.
  const options: HttpOptions = httpClientOptionsCopy(init.options)
  const conn: HttpClientConn = new HttpClientConn(options)
  conn.fault = fault
  let url: Url | null = httpClientTarget(text, options, fault)
  if (url === null) {
    return null
  }
  const hop: HttpClientHop = new HttpClientHop(init.method, init.body, init.names, init.values)
  while (url !== null) {
    const res: FetchResponse | null = await httpClientExchangeAsync(
      conn,
      url,
      hop,
      init.pool,
      options.followRedirects
    )
    if (res === null) {
      return null
    }
    const location: string | null = res.header("location")
    if (!options.followRedirects || location === null || !httpClientIsRedirect(res.status)) {
      return res
    }
    url = httpClientRedirect(hop, options, url, res.status, location, fault)
  }
  return null
}

/**
 * Fetches `url` without blocking the process: the task waits on the
 * executor while the connection is made, the request written and the
 * response read, so other tasks run meanwhile and `awaitAll(fetch(a),
 * fetch(b))` overlaps the two. The name lookup does not block either: it
 * runs on non-blocking sockets within `connectTimeoutMs`. An https URL gets
 * the TLS handshake and checks `fetchSync` gives it. The body is read whole,
 * up to `maxBodyBytes`, before the answer comes. Policy, proxy, redirect and
 * error rules are `fetchSync`'s.
 *
 * @param url The absolute `http://` or `https://` URL to fetch.
 * @param init The method, fields, body, options and pool; null for a plain `GET`.
 * @returns The response with its body, or the failure: never a panic.
 */
export const fetch = async (
  url: string,
  init: RequestInit | null = null
): Promise<Result<FetchResponse, FetchError>> => {
  const req: RequestInit = init ?? new RequestInit()
  const fault: HttpClientFault = new HttpClientFault()
  const res: FetchResponse | null = await httpClientFetchAsync(url, req, fault)
  if (res === null) {
    return Err(new FetchError(fault.code, `${httpErrorName(fault.code)}: ${fault.message}`, fault))
  }
  return Ok(res)
}
