// `HttpOptions.decodeContent` through the blocking client: the answers of
// `coded.ts`, read with `read` and with `readAll`. As in `checks.ts` the parent
// serves and a child of the same binary fetches; this server takes one
// connection at a time, since every answer closes its own.
import { FetchSyncClient, HTTP_E_BODY_TOO_LARGE, HTTP_E_CONTENT_CODING, HTTP_E_IO, HTTP_E_PROTOCOL, HttpOptions, HttpRequest, HttpResponse, fetchSync, httpErrorName } from "nish/net/fetch";
import { DNS_RESOLVE_MAX_ADDRESSES, resolveHost } from "nish/net/dns";
import { DNS_ADDRESS_BYTES } from "nish/net/dns-message";
import { OutboundPolicy } from "nish/net/outbound";
import { netClose, netLocalPort, netRead, netWrite, tcpAccept, tcpListen } from "nish:net";
import { spawn, waitPid } from "nish:process";
import { Tally, selfPath, waitMs } from "./checks";
import { SHORT, codedAnswer, gzipBomb, longBody } from "./coded";

const MIB: i64 = 1048576;

/** Milliseconds a connection may wait for its next byte before the server gives it up. */
const PATIENCE: i32 = 10000;

/**
 * Answers one request, and says whether the client may send another on `fd`.
 * `/again` is answered only as that second one, so a client that gave up the
 * redirect's connection gets nothing.
 */
const serveOne = (fd: i32, bomb: u8[], second: boolean): boolean => {
  const buf: u8[] = new Array<u8>(8192);
  let len: i32 = 0;
  let waited: i32 = 0;
  let head: string = "";
  while (head.indexOf("\r\n\r\n") < 0) {
    const n: i32 = netRead(fd, buf, len, toI32(buf.length) - len);
    if (n === -11 && waited < PATIENCE) {
      waitMs(1);
      waited++;
      continue;
    }
    if (n <= 0) {
      return false;
    }
    len += n;
    head = String.fromBytes(buf, 0, len);
  }
  if (head.startsWith("GET /again ") !== second) {
    return false;
  }
  const out: u8[] = codedAnswer(head, bomb);
  let at: i32 = 0;
  waited = 0;
  while (at < toI32(out.length)) {
    const n: i32 = netWrite(fd, out, at, toI32(out.length) - at);
    if (n === -11 && waited < PATIENCE) {
      waitMs(1);
      waited++;
      continue;
    }
    // A client that refused the body has closed the connection.
    if (n <= 0) {
      return false;
    }
    at += n;
  }
  return head.startsWith("GET /hop-again ");
};

const serve = (listen: i32, pid: i32): i32 => {
  const bomb: u8[] = gzipBomb();
  if (toI64(bomb.length) >= MIB) {
    console.log(`FAIL  the bomb is ${toI32(bomb.length)} bytes on the wire, so its Content-Length is refused first`);
    return 1;
  }
  const peer: u8[] = new Array<u8>(18);
  while (true) {
    const fd: i32 = tcpAccept(listen, peer);
    if (fd >= 0) {
      if (serveOne(fd, bomb, false)) {
        serveOne(fd, bomb, true);
      }
      netClose(fd);
      continue;
    }
    const done: i32[] = waitPid(pid, 1);
    if (done[0] !== 0) {
      netClose(listen);
      return done[1];
    }
    waitMs(1);
  }
};

class Checks {
  base: string;
  tally: Tally = new Tally();

  constructor(port: string) {
    this.base = `http://127.0.0.1:${port}`;
  }

  check(ok: boolean, what: string): void {
    this.tally.check(ok, what);
  }
}

const decoding = (): HttpOptions => {
  const options: HttpOptions = new HttpOptions();
  options.useEnvProxy = false;
  options.decodeContent = true;
  return options;
};

/** The body of `path` as `readAll` gives it, or `error N`. */
const whole = (t: Checks, client: FetchSyncClient, method: string, path: string): string => {
  const res: HttpResponse | null = client.fetch(new HttpRequest(method, `${t.base}${path}`));
  if (res === null) {
    return `no response: ${client.errorText}`;
  }
  const body: u8[] | null = res.body.readAll(toI32(1073741824));
  return body === null ? `error ${client.error}` : String.fromBytes(body, 0, toI32(body.length));
};

/** The same through `read`, `step` bytes at a time. */
const pieces = (t: Checks, client: FetchSyncClient, method: string, path: string, step: i32): string => {
  const res: HttpResponse | null = client.fetch(new HttpRequest(method, `${t.base}${path}`));
  if (res === null) {
    return `no response: ${client.errorText}`;
  }
  const out: u8[] = [];
  const buf: u8[] = new Array<u8>(step);
  let n: i32 = res.body.read(buf, toI32(0), step);
  while (n > 0) {
    for (let i: i32 = 0; i < n; i++) {
      out.push(buf[i]);
    }
    n = res.body.read(buf, toI32(0), step);
  }
  return n < 0 ? `error ${-n}` : String.fromBytes(out, 0, toI32(out.length));
};

/** `path` through both readers, with one client, answers `want`. */
const both = (t: Checks, client: FetchSyncClient, path: string, want: string, what: string): void => {
  const a: string = whole(t, client, "GET", path);
  const b: string = pieces(t, client, "GET", path, toI32(7));
  if (a !== want || b !== want) {
    console.log(`  ${path}: readAll ${a.substring(0, 60)}, read ${b.substring(0, 60)}`);
  }
  t.check(a === want && b === want, what);
};

/**
 * The bytes one lookup of the server's address adds to the arena. `fetch` does
 * the same lookup for each connection, and it reads the host's own DNS settings
 * and hosts file even for an address literal, so the figure moves with them.
 */
const lookupGrowth = (): i64 => {
  const addresses: u8[] = new Array<u8>(DNS_RESOLVE_MAX_ADDRESSES * DNS_ADDRESS_BYTES);
  const ttls: i32[] = new Array<i32>(DNS_RESOLVE_MAX_ADDRESSES);
  const before: i64 = Arena.used();
  resolveHost("127.0.0.1", toI32(1000), toI32(80), addresses, ttls);
  return Arena.used() - before;
};

/** More than the refusals of all the `bombChecks` allocate between them, their lookups aside. */
const ARENA_ROOM: i32 = 67108864;

/** The refusals of the three `bombChecks`, each of which looks the server up once. */
const REFUSALS: i64 = 12;

/**
 * Leaves an empty arena with one chunk of `bytes`, so that nothing that fits in
 * it starts another. `Arena.used()` counts within the current chunk alone, so
 * across the usual 64 KiB chunks it can stand still while the arena grows.
 */
const reserveArena = (bytes: i32): i32 => toI32(new Array<u8>(bytes).length);

/**
 * The bytes the arena gained while `path` was fetched and read to its refusal,
 * the request and `read`'s own buffer among them, or -1 when it was not refused
 * as too large. The lookup is taken off, and what was given back on the way is
 * not in it.
 */
const refusedGrowth = (t: Checks, client: FetchSyncClient, path: string, all: boolean): i64 => {
  const lookup: i64 = lookupGrowth();
  const before: i64 = Arena.used();
  const res: HttpResponse | null = client.fetch(new HttpRequest("GET", `${t.base}${path}`));
  if (res === null) {
    return -1;
  }
  if (all) {
    if (res.body.readAll(toI32(1073741824)) !== null || client.error !== HTTP_E_BODY_TOO_LARGE) {
      return -1;
    }
    return Arena.used() - before - lookup;
  }
  const buf: u8[] = new Array<u8>(65536);
  let total: i64 = 0;
  let n: i32 = res.body.read(buf, toI32(0), toI32(65536));
  while (n > 0) {
    total += toI64(n);
    n = res.body.read(buf, toI32(0), toI32(65536));
  }
  return n === -HTTP_E_BODY_TOO_LARGE && total <= MIB ? Arena.used() - before - lookup : -1;
};

/**
 * `readKeeps` and `allKeeps` are what one refusal added on Linux x64 with its
 * lookup taken off, whatever the hosts file and resolv.conf held, so one that
 * keeps even 8 bytes more goes over them. With 4 KiB receive buffers a refusal
 * adds 6 to 14 KiB less, and that much more can go unseen.
 */
const bombChecks = (t: Checks, client: FetchSyncClient, path: string, readKeeps: i64, allKeeps: i64, what: string): void => {
  // The first refusals pay for the client's decoder and buffers.
  refusedGrowth(t, client, path, false);
  refusedGrowth(t, client, path, true);
  const chunk: i64 = Arena.mark() - Arena.used();
  const read: i64 = refusedGrowth(t, client, path, false);
  const all: i64 = refusedGrowth(t, client, path, true);
  const oneChunk: boolean = Arena.mark() - Arena.used() === chunk;
  const within: boolean = oneChunk && read <= readKeeps && all <= allKeeps;
  if (!within) {
    console.log(`  ${path}: read grew the arena by ${read}, readAll by ${all}, ${oneChunk ? "in one chunk" : "past ARENA_ROOM"}`);
  }
  t.check(read >= 0 && all >= 0, `${what} is HTTP_E_BODY_TOO_LARGE through read and readAll`);
  t.check(within, `${what}: a refusal grows the arena by no more than was measured`);
};

/**
 * Runs `codingClient` in a process of its own, with a chunk every one of the
 * `bombChecks` fits in however long the hosts file is; its exit status. The
 * process that measures a lookup cannot be the one that uses the room: its arena
 * keeps the chunk the lookup was measured in, and drops a larger one.
 */
export const codingMeasure = (port: string): i32 => {
  reserveArena(ARENA_ROOM);
  const room: i64 = toI64(ARENA_ROOM) + lookupGrowth() * REFUSALS;
  const pid: i32 = spawn([selfPath(), "coding-client", port, `${room}`]);
  if (pid <= 0) {
    console.log("FAIL  the coding client could not be started");
    return 1;
  }
  return waitPid(pid, 0)[1];
};

/** `room` is what `codingMeasure` found the arena needs. */
export const codingClient = (port: string, room: string): i32 => {
  // First, while the arena is empty: only then does the chunk stay.
  reserveArena(parseInt(room));
  const t: Checks = new Checks(port);

  // --- what a refused bomb leaves, before the other fetches use up the chunk
  const small: HttpOptions = decoding();
  small.maxBodyBytes = 8 * MIB;
  const policy: OutboundPolicy = new OutboundPolicy();
  policy.maxBodyBytes = MIB;
  policy.permit("127.0.0.1");
  small.outbound = policy;
  bombChecks(t, new FetchSyncClient(small), "/bomb", 84704, 1084152, "256 MiB of gzipped zeros past an OutboundPolicy's 1 MiB");
  const capped: HttpOptions = decoding();
  capped.maxBodyBytes = MIB;
  bombChecks(t, new FetchSyncClient(capped), "/bomb", 84704, 1084152, "256 MiB of gzipped zeros past a 1 MiB maxBodyBytes");
  bombChecks(t, new FetchSyncClient(capped), "/zlib-bomb", 76560, 1076008, "4 MiB of deflated zeros past a 1 MiB maxBodyBytes");

  const client: FetchSyncClient = new FetchSyncClient(decoding());

  // --- what is asked for
  t.check(whole(t, client, "GET", "/accept") === "gzip, deflate", "decodeContent sends Accept-Encoding: gzip, deflate");
  const own: HttpRequest = new HttpRequest("GET", `${t.base}/accept`);
  own.header("accept-encoding", "identity");
  const asked: HttpResponse | null = client.fetch(own);
  const askedBody: u8[] | null = asked !== null ? asked.body.readAll(toI32(100)) : null;
  t.check(askedBody !== null && String.fromBytes(askedBody, 0, toI32(askedBody.length)) === "identity", "the caller's own Accept-Encoding is sent alone");
  const plainOptions: HttpOptions = new HttpOptions();
  plainOptions.useEnvProxy = false;
  const off: FetchSyncClient = new FetchSyncClient(plainOptions);
  t.check(whole(t, off, "GET", "/accept") === "none", "without decodeContent no Accept-Encoding is sent");
  const rawGzip: HttpResponse | null = off.fetch(new HttpRequest("GET", `${t.base}/gzip`));
  const rawBytes: u8[] | null = rawGzip !== null ? rawGzip.body.readAll(toI32(1000)) : null;
  t.check(rawBytes !== null && toI32(rawBytes.length) > 2 && rawBytes[0] === 31 && rawBytes[1] === 139, "without decodeContent a gzip body is given as it was sent");
  t.check(whole(t, off, "GET", "/br") === SHORT, "without decodeContent no coding is refused");

  // --- what is decoded
  both(t, client, "/gzip", SHORT, "gzip is decoded");
  both(t, client, "/x-gzip", SHORT, "x-gzip is decoded");
  both(t, client, "/GZip", SHORT, "the coding's name has no case");
  both(t, client, "/zlib", SHORT, "deflate in the zlib format is decoded");
  both(t, client, "/raw", SHORT, "deflate with no zlib header is decoded");
  both(t, client, "/raw-stored", SHORT, "a raw deflate body whose first byte could open a zlib header is decoded");
  both(t, client, "/identity", SHORT, "identity is given as it was sent");
  both(t, client, "/plain", SHORT, "a body with no Content-Encoding is given as it was sent");
  both(t, client, "/chunked-gzip", SHORT, "gzip split into one-byte chunks is decoded");
  both(t, client, "/chunked-zlib", SHORT, "deflate split into one-byte chunks is decoded");
  both(t, client, "/until-close", SHORT, "gzip that ends with the connection is decoded");
  both(t, client, "/members", SHORT + SHORT, "every member of a gzip body is decoded");
  both(t, client, "/chunked-members", SHORT + SHORT, "two gzip members split into one-byte chunks are decoded");
  both(t, client, "/named", SHORT, "a gzip header with every optional field is read");
  both(t, client, "/chunked-named", SHORT, "and so is one split into one-byte chunks");
  both(t, client, "/chunked-name", SHORT, "and one with a file name alone, split the same way");
  both(t, client, "/full-name", SHORT, "a gzip header as long as the decoder's input is read");
  const long: u8[] = longBody();
  const longText: string = String.fromBytes(long, 0, toI32(long.length));
  both(t, client, "/long-gzip", longText, "a gzip body longer than the decoder's window is decoded");
  both(t, client, "/long-zlib", longText, "a zlib body longer than the decoder's window is decoded");
  both(t, client, "/long-raw", longText, "a raw deflate body longer than the decoder's window is decoded");
  both(t, client, "/long-members", longText + SHORT, "a gzip member after one longer than the decoder's window is decoded");
  const once: HttpResponse | null = fetchSync(new HttpRequest("GET", `${t.base}/gzip`), decoding());
  const onceBody: u8[] | null = once !== null ? once.body.readAll(toI32(1000)) : null;
  t.check(onceBody !== null && String.fromBytes(onceBody, 0, toI32(onceBody.length)) === SHORT, "fetchSync decodes too");
  const field: string | null = once !== null ? once.header("content-encoding") : null;
  t.check(field !== null && field === "gzip", "the response's fields are left as they were sent");
  // The later response's decoder holds output when the earlier one is read again.
  const first: HttpResponse | null = client.fetch(new HttpRequest("GET", `${t.base}/gzip`));
  const second: HttpResponse | null = client.fetch(new HttpRequest("GET", `${t.base}/long-gzip`));
  const held: u8[] = new Array<u8>(7);
  const opened: i32 = second !== null ? second.body.read(held, toI32(0), toI32(7)) : -1;
  const stale: i32 = first !== null ? first.body.read(held, toI32(0), toI32(7)) : 0;
  const rest: u8[] | null = second !== null ? second.body.readAll(toI32(1073741824)) : null;
  t.check(stale === -HTTP_E_IO, "a body read after the client's next fetch is HTTP_E_IO");
  t.check(opened === 7 && rest !== null && String.fromBytes(rest, 0, toI32(rest.length)) === longText.substring(7), "and takes nothing from the later response's body");

  // --- what has no body
  t.check(whole(t, client, "HEAD", "/gzip") === "", "the answer to a HEAD is empty whatever its Content-Encoding");
  t.check(whole(t, client, "HEAD", "/br") === "", "and is not refused for a coding that was not offered");
  t.check(pieces(t, client, "HEAD", "/gzip", toI32(7)) === "", "the answer to a HEAD is empty read in pieces too");
  t.check(pieces(t, client, "HEAD", "/br", toI32(7)) === "", "and not refused then either for a coding that was not offered");
  both(t, client, "/204", "", "a 204 labelled gzip is empty");
  both(t, client, "/304", "", "a 304 labelled gzip is empty");
  both(t, client, "/empty-gzip", "", "a zero-length body labelled gzip is empty");
  both(t, client, "/empty-br", "", "a zero-length body labelled br is empty");

  // --- what is refused
  const refused: string = `error ${HTTP_E_CONTENT_CODING}`;
  both(t, client, "/br", refused, "a coding that was not offered is HTTP_E_CONTENT_CODING");
  both(t, client, "/stacked", refused, "two codings in one field are HTTP_E_CONTENT_CODING");
  both(t, client, "/two-fields", refused, "two codings in two fields are HTTP_E_CONTENT_CODING");
  t.check(httpErrorName(HTTP_E_CONTENT_CODING) === "content coding", "httpErrorName names HTTP_E_CONTENT_CODING");
  const corrupt: string = `error ${HTTP_E_PROTOCOL}`;
  both(t, client, "/bad-crc", corrupt, "a gzip body with a wrong CRC-32 is HTTP_E_PROTOCOL");
  both(t, client, "/bad-size", corrupt, "a gzip body with a wrong length is HTTP_E_PROTOCOL");
  both(t, client, "/bad-adler", corrupt, "a zlib body with a wrong Adler-32 is HTTP_E_PROTOCOL");
  both(t, client, "/not-gzip", corrupt, "a body that is not gzip though it says so is HTTP_E_PROTOCOL");
  both(t, client, "/dictionary", corrupt, "a zlib body that needs a dictionary is HTTP_E_PROTOCOL");
  both(t, client, "/trailing-zlib", corrupt, "bytes after a zlib stream are HTTP_E_PROTOCOL");
  both(t, client, "/trailing-raw", corrupt, "bytes after a raw deflate stream are HTTP_E_PROTOCOL");
  both(t, client, "/cut-gzip", corrupt, "a gzip stream cut short is HTTP_E_PROTOCOL");
  both(t, client, "/cut-gzip-trailer", corrupt, "a gzip trailer cut short is HTTP_E_PROTOCOL");
  both(t, client, "/cut-zlib", corrupt, "a zlib stream cut short is HTTP_E_PROTOCOL");
  both(t, client, "/cut-zlib-trailer", corrupt, "a zlib trailer cut short is HTTP_E_PROTOCOL");
  both(t, client, "/cut-raw", corrupt, "a raw deflate stream cut short is HTTP_E_PROTOCOL");
  both(t, client, "/bad-header-crc", corrupt, "a gzip header with a wrong checksum is HTTP_E_PROTOCOL");
  both(t, client, "/reserved-flag", corrupt, "a gzip header with a reserved flag set is HTTP_E_PROTOCOL");
  both(t, client, "/other-method", corrupt, "a gzip header with another method is HTTP_E_PROTOCOL");
  both(t, client, "/other-magic", corrupt, "a gzip member with only its first byte wrong is HTTP_E_PROTOCOL");
  both(t, client, "/cut-extra", corrupt, "a gzip header cut short in its extra field is HTTP_E_PROTOCOL");
  both(t, client, "/cut-name", corrupt, "a gzip header cut short in its file name is HTTP_E_PROTOCOL");
  both(t, client, "/long-name", corrupt, "a gzip header longer than the decoder's input is HTTP_E_PROTOCOL");
  both(t, client, "/reaching", corrupt, "a gzip member that copies from the one before it is HTTP_E_PROTOCOL");
  both(t, client, "/long-reaching", corrupt, "and so is one that copies from a member longer than the decoder's window");
  both(t, client, "/trailing-gzip", corrupt, "bytes after a gzip member that open no other are HTTP_E_PROTOCOL");
  both(t, client, "/cut-member", corrupt, "a second gzip member cut short is HTTP_E_PROTOCOL");
  both(t, client, "/one-byte", corrupt, "a deflate body of one byte is HTTP_E_PROTOCOL");
  both(t, client, "/gzip", SHORT, "and the client decodes the next body after a refusal");

  // --- redirects
  const follow: HttpOptions = decoding();
  follow.followRedirects = true;
  both(t, new FetchSyncClient(follow), "/hop", SHORT, "a redirect in a coding that was not offered is followed");
  both(t, new FetchSyncClient(follow), "/hop-again", SHORT, "and its body is discarded undecoded, so its connection carries the next request");
  both(t, client, "/hop", refused, "and a redirect that is answered is decoded like any response");

  // --- the limit
  const exact: HttpOptions = decoding();
  exact.maxBodyBytes = toI64(long.length);
  both(t, new FetchSyncClient(exact), "/long-gzip", longText, "a gzip body of exactly maxBodyBytes is decoded");
  both(t, new FetchSyncClient(exact), "/long-zlib", longText, "a zlib body of exactly maxBodyBytes is decoded");
  const under: HttpOptions = decoding();
  under.maxBodyBytes = toI64(long.length) - 1;
  const tooLarge: string = `error ${HTTP_E_BODY_TOO_LARGE}`;
  both(t, new FetchSyncClient(under), "/long-gzip", tooLarge, "a gzip body one byte past maxBodyBytes is HTTP_E_BODY_TOO_LARGE");
  both(t, new FetchSyncClient(under), "/long-zlib", tooLarge, "a zlib body one byte past maxBodyBytes is HTTP_E_BODY_TOO_LARGE");
  const members: HttpOptions = decoding();
  members.maxBodyBytes = toI64(SHORT.length) * 2;
  both(t, new FetchSyncClient(members), "/members", SHORT + SHORT, "two gzip members of exactly maxBodyBytes together are decoded");
  members.maxBodyBytes = toI64(SHORT.length) * 2 - 1;
  both(t, new FetchSyncClient(members), "/members", tooLarge, "two gzip members one byte past maxBodyBytes together are HTTP_E_BODY_TOO_LARGE");
  const sent: HttpOptions = decoding();
  sent.maxBodyBytes = 4000;
  both(t, new FetchSyncClient(sent), "/empty-members", "", "a run of empty gzip members decodes to an empty body");
  sent.maxBodyBytes = 1000;
  both(t, new FetchSyncClient(sent), "/empty-members", tooLarge, "gzip that decodes to nothing but is sent past maxBodyBytes is HTTP_E_BODY_TOO_LARGE");
  // The decoder still holds output when readAll gives up.
  const refusedAll: HttpResponse | null = client.fetch(new HttpRequest("GET", `${t.base}/long-gzip`));
  const overrun: u8[] | null = refusedAll !== null ? refusedAll.body.readAll(toI32(10)) : null;
  const again: i32 = refusedAll !== null ? refusedAll.body.read(held, toI32(0), toI32(7)) : 0;
  t.check(refusedAll !== null && overrun === null && again === -HTTP_E_BODY_TOO_LARGE, "a coded body past readAll's limit stays refused");
  const moving: HttpOptions = decoding();
  moving.maxBodyBytes = toI64(long.length);
  const moved: FetchSyncClient = new FetchSyncClient(moving);
  const beforeGzip: string = whole(t, moved, "GET", "/long-gzip");
  const beforeZlib: string = whole(t, moved, "GET", "/long-zlib");
  moving.maxBodyBytes = toI64(long.length) - 1;
  const afterGzip: string = whole(t, moved, "GET", "/long-gzip");
  const afterZlib: string = whole(t, moved, "GET", "/long-zlib");
  t.check(beforeGzip === longText && beforeZlib === longText && afterGzip === tooLarge && afterZlib === tooLarge, "a maxBodyBytes lowered between fetches holds for the next body");
  const negative: HttpOptions = decoding();
  negative.maxBodyBytes = -1;
  const none: FetchSyncClient = new FetchSyncClient(negative);
  t.check(whole(t, none, "GET", "/gzip") !== SHORT && none.error === HTTP_E_BODY_TOO_LARGE, "a negative maxBodyBytes refuses a gzip body");
  t.check(whole(t, none, "GET", "/zlib") !== SHORT && none.error === HTTP_E_BODY_TOO_LARGE, "and a deflate one");
  t.check(whole(t, none, "GET", "/until-close") !== SHORT && none.error === HTTP_E_BODY_TOO_LARGE, "and a gzip body that ends with the connection");
  // Chunked: a declared length is refused at the head, with no response to read.
  t.check(pieces(t, none, "GET", "/chunked-gzip", toI32(7)) === tooLarge, "a negative maxBodyBytes refuses a chunked gzip body read in pieces");
  t.check(pieces(t, none, "GET", "/chunked-zlib", toI32(7)) === tooLarge, "and a chunked deflate one");

  console.log(`content coding: ${t.tally.passed} passed, ${t.tally.failed} failed`);
  return t.tally.failed;
};

/** Serves the coded answers to a child that runs `codingClient`; its exit status. */
export const codingChecks = (): i32 => {
  const listen: i32 = tcpListen("127.0.0.1", 0, 64);
  if (listen < 0) {
    console.log("FAIL  the coding server could not listen");
    return 1;
  }
  const pid: i32 = spawn([selfPath(), "coding-measure", `${netLocalPort(listen)}`]);
  if (pid <= 0) {
    console.log("FAIL  the coding client could not be started");
    return 1;
  }
  return serve(listen, pid);
};
