// The interop server's smoke checks, in process over loopback: the server of
// `server.ts` with the test leaf of `tests/link/net_tls_common`, serving this
// case's `www`, and one request per protocol from the repository's scripted
// clients — HTTP/1.1 through `H1Loop`'s own client, HTTP/2 over TLS,
// `hq-interop` and HTTP/3 over QUIC, and a WebTransport session's datagram
// and bidirectional stream, and the WebSocket echo port Autobahn drives. A
// change in `nish/net` that breaks the server the interop job drives fails
// here, inside `npm test`, before that job runs.
// Then the refusals of the command line, each with its exit code, and the
// runner's `rebind-port` case played sans-IO against the server's QUIC
// configuration (`rebind.ts`).
import { Secret, secret, wipe } from "nish:secret";
import { Suite } from "nish/testing";
import { TlsTicketKeyInfo, tlsTicketKeyDraw } from "nish/net/tls/ticket";
import { x509ParseCertificate } from "nish/crypto/x509";
import { H2_FLAG_END_STREAM } from "nish/net/http2-frame";
import {
  H3_FRAME_DATA,
  H3_FRAME_HEADERS,
  H3_FRAME_WEBTRANSPORT_STREAM,
  H3_STREAM_CONTROL,
  H3_STREAM_QPACK_DECODER,
  H3_STREAM_QPACK_ENCODER,
} from "nish/net/http3-frame";
import { QpackEncoder } from "nish/net/qpack";
import { rebindChecks } from "./rebind";
import {
  WS_CLOSE,
  WS_CLOSE_INVALID_DATA,
  WS_MESSAGE,
  WS_OP_BINARY,
  WS_OP_CLOSE,
  WS_OP_CONTINUATION,
  WS_OP_PING,
  WS_OP_TEXT,
  WS_PONG,
  websocketClosePayload,
} from "nish/net/websocket";
import { bytesOf, sameBytes, textOf } from "../crypto_x509/hex";
import { ZERO, range } from "../net_tls_record_common/bytes";
import { n32, n64 } from "../net_quic_frame/typed";
import { leafCertificate, leafPrivate } from "../net_tls_common/server";
import { getOf } from "../net_http2/peer";
import { CLIENT_CONTROL, CLIENT_DECODER, CLIENT_ENCODER, H3Limits, h3Cat, h3ClientParams, h3ClientSettings, h3Frame, h3Section, h3Varint } from "../net_http3/peer";
import { WtLimits, wtClientParams, wtClientSettingIds, wtClientSettingValues, wtSettingsFrame } from "../net_webtransport/peer";
import { H2TlsClient, QuicClient, WsClient, h3Answer } from "./client";
import { parseServe, serve } from "./cli";
import { certificateHash, loadChain, loadKey, mintCertificate, mintKey } from "./identity";
import { InteropOptions, InteropServer, poolSlots, supportedTestcase } from "./server";

/** A ticket key drawn now; these checks run where the source works, so a failure is a bug here. */
const drawnTicketKey = (info: TlsTicketKeyInfo): Secret<u8[]> => {
  const key: Secret<u8[]> | null = tlsTicketKeyDraw(info, monotonicNanos());
  if (key === null) {
    panic("tlsTicketKeyDraw: the source failed");
  }
  return key;
};

/** One `rotateTickets` turn now, as `drawnTicketKey` is one draw. */
const rotated = (server: InteropServer): Secret<u8[]> => {
  const key: Secret<u8[]> | null = server.h2.rotateTickets(monotonicNanos());
  if (key === null) {
    panic("rotateTickets: the source failed");
  }
  return key;
};

/** The file the checks ask for, and what it holds. */
export const FILE: string = "/hello.txt";
export const CONTENT: string = "a file from www\n";

/** A client's three unidirectional HTTP/3 streams, with `settings` on the control stream. */
export const openH3 = (q: QuicClient, settings: u8[]): void => {
  q.send(CLIENT_CONTROL, h3Cat([h3Varint(H3_STREAM_CONTROL), settings]), false);
  q.send(CLIENT_ENCODER, h3Varint(H3_STREAM_QPACK_ENCODER), false);
  q.send(CLIENT_DECODER, h3Varint(H3_STREAM_QPACK_DECODER), false);
};

/** The HEADERS frame of a request with these pseudo-headers, then `names`/`values`. */
export const request = (method: string, path: string, names: string[], values: string[]): u8[] => {
  const allNames: string[] = [":method", ":scheme", ":authority", ":path"];
  const allValues: string[] = [method, "https", "localhost", path];
  for (let k: i32 = 0; k < toI32(names.length) && k < toI32(values.length); k++) {
    allNames.push(names[k]);
    allValues.push(values[k]);
  }
  return h3Frame(H3_FRAME_HEADERS, h3Section(new QpackEncoder(), allNames, allValues));
};

/** The identity and the command line: no socket. */
const identityChecks = (t: Suite): void => {
  const key: Secret<u8[]> = mintKey();
  const der: u8[] = mintCertificate(key, n64(1767225600000));
  wipe(key);
  const cert = x509ParseCertificate(der);
  t.ok("a minted certificate parses, a P-256 key signed with ecdsa-with-SHA256", cert !== null && cert.p256 && cert.ecdsaSha256);
  t.eqI32("and its SHA-256 is 64 hex digits", toI32(certificateHash(der).length), n32(64));
  const missing: Secret<u8[]> | null = loadKey("tests/link/net_interop_server/www");
  t.ok("no cert.pem or priv.key where none is: no chain, no key", loadChain("tests/link/net_interop_server/www") === null && missing === null);
  if (missing !== null) {
    wipe(missing);
  }

  t.ok(
    "the runner's server test cases are taken",
    supportedTestcase("") && supportedTestcase("handshake") && supportedTestcase("transfer") && supportedTestcase("retry") &&
      supportedTestcase("chacha20") && supportedTestcase("multiconnect") && supportedTestcase("http3")
  );
  t.ok("and resumption, 0-RTT and migration are not", !supportedTestcase("resumption") && !supportedTestcase("zerortt") && !supportedTestcase("connectionmigration"));
  const parsed = parseServe(["main", "serve", "--www", "/www", "--certs", "/certs", "--testcase", "retry", "--port", "443", "--hash-file", "/tmp/h"]);
  t.ok(
    "serve's flags are read",
    parsed.error === "" && parsed.options.www === "/www" && parsed.certs === "/certs" && parsed.options.testcase === "retry" &&
      parsed.options.quicPort === n32(443) && parsed.hashFile === "/tmp/h"
  );
  t.eqStr("an unknown flag is refused", parseServe(["main", "serve", "--nope", "1"]).error, "unknown flag --nope");
  t.eqStr("a flag with no value is refused", parseServe(["main", "serve", "--www"]).error, "--www wants a value");
  t.eqStr("a port past 65535 is refused", parseServe(["main", "serve", "--port", "65536"]).error, "a port outside 0 to 65535");
  const withWs = parseServe(["main", "serve", "--ws-port", "9001"]);
  t.ok("--ws-port is read", withWs.error === "" && withWs.options.wsPort === n32(9001));
  t.eqStr("a --ws-port past 65535 is refused", parseServe(["main", "serve", "--ws-port", "70000"]).error, "a port outside 0 to 65535");
  const sized = parseServe(["main", "serve", "--slots", "4096", "--only", "h3"]);
  t.ok("--slots and --only are read", sized.error === "" && sized.options.slots === n32(4096) && sized.options.only === "h3");
  t.eqStr("--slots 0 is refused", parseServe(["main", "serve", "--slots", "0"]).error, "--slots wants a count from 1 to 4096");
  t.eqStr("--slots past 4096 is refused", parseServe(["main", "serve", "--slots", "4097"]).error, "--slots wants a count from 1 to 4096");
  t.eqStr("--slots x is refused", parseServe(["main", "serve", "--slots", "x"]).error, "--slots wants a count from 1 to 4096");
  t.eqStr("an --only that names no pool is refused", parseServe(["main", "serve", "--only", "h4"]).error, "--only wants h1, h1s, h2 or h3");
  const one = new InteropOptions();
  one.slots = n32(600);
  one.only = "h1s";
  const all = new InteropOptions();
  all.slots = n32(600);
  t.ok(
    "--slots 600 --only h1s: HTTPS/1.1 stops at 500 and the other pools take one slot",
    poolSlots(one, "h1s") === n32(500) && poolSlots(one, "h1") === n32(1) && poolSlots(one, "h2") === n32(1) && poolSlots(one, "h3") === n32(1)
  );
  t.ok("--slots 600: QUIC and HTTP/2 take 600, both HTTP/1.1 pools 500", poolSlots(all, "h3") === n32(600) && poolSlots(all, "h2") === n32(600) && poolSlots(all, "h1") === n32(500) && poolSlots(all, "h1s") === n32(500));
  t.eqI32("serve exits 2 for a command line it cannot read", serve(["main", "serve", "--h2-port", "x"]), n32(2));
  t.eqI32("127 for a test case it does not take, the runner's unsupported", serve(["main", "serve", "--testcase", "zerortt"]), n32(127));
  t.eqI32("3 for a certificate directory with nothing in it", serve(["main", "serve", "--certs", "tests/link/net_interop_server/www"]), n32(3));
};

/** One request per protocol against one server. */
const carrierChecks = (t: Suite): void => {
  const options = new InteropOptions();
  options.host = "127.0.0.1";
  options.www = "tests/link/net_interop_server/www";
  options.slots = n32(4);
  const key: Secret<u8[]> = secret(leafPrivate());
  const server = new InteropServer(options, [leafCertificate()]);
  t.ok(
    "the server listens: QUIC, HTTP/1.1 plain and over TLS, HTTP/2, the WebSocket echo port",
    server.udp >= 0 && server.h1.plainPort > 0 && server.h1.tlsPort > 0 && server.h2.port > 0 && server.ws.port > 0
  );

  // HTTP/1.1, through the loop H1Loop owns.
  const plain: i32 = server.h1.connect(false);
  server.h1.send(plain, bytesOf("GET /hello HTTP/1.1\r\nHost: localhost\r\n\r\n"));
  const answer = server.h1.response(plain, false);
  t.eqStr("HTTP/1.1: a GET of /hello", `${answer.status} ${textOf(answer.body)}`, "200 hello from nish/net/http1\n");

  // The WebSocket echo port, as Autobahn's fuzzingclient drives it.
  const ws = new WsClient(server);
  const upgraded: string = ws.open("/runCase?case=1&agent=nish", key);
  t.ok("WebSocket: the opening handshake on any target is answered 101", upgraded.indexOf("HTTP/1.1 101 ") === 0);
  // RFC 6455 §1.3's sample key and the accept value it gives.
  t.ok("WebSocket: the 101 carries the key's Sec-WebSocket-Accept", upgraded.indexOf("\r\nSec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=\r\n") > 0);
  const big: u8[] = [];
  for (let k: i32 = 0; k < 65536; k++) {
    big.push(toU8((k * 7) & 255));
  }
  ws.frame(true, WS_OP_BINARY, big, key);
  t.ok(
    "a 64 KiB binary message, four fragments on the way back, is echoed whole and byte for byte",
    ws.next(key) === WS_MESSAGE && ws.decoder.opcode === WS_OP_BINARY && sameBytes(range(ws.decoder.data, ZERO, ws.decoder.dataLen), big)
  );
  ws.frame(false, WS_OP_TEXT, bytesOf("frag"), key);
  ws.frame(true, WS_OP_CONTINUATION, bytesOf("mented"), key);
  t.ok("a fragmented text message is echoed as text", ws.next(key) === WS_MESSAGE && ws.decoder.opcode === WS_OP_TEXT && textOf(range(ws.decoder.data, ZERO, ws.decoder.dataLen)) === "fragmented");
  const empty: u8[] = [];
  ws.frame(true, WS_OP_TEXT, empty, key);
  t.ok("an empty text message is echoed empty", ws.next(key) === WS_MESSAGE && ws.decoder.dataLen === n32(0));
  ws.frame(true, WS_OP_PING, bytesOf("hi"), key);
  t.ok("a ping is answered with a pong", ws.next(key) === WS_PONG && textOf(range(ws.decoder.data, ZERO, ws.decoder.dataLen)) === "hi");
  const normal: u8[] | null = websocketClosePayload(n32(1000), "");
  ws.frame(true, WS_OP_CLOSE, normal !== null ? normal : empty, key);
  t.ok("a close is echoed with its code", ws.next(key) === WS_CLOSE && ws.decoder.closeCode === n32(1000));
  t.eqI32("the three messages counted echoed", server.ws.echoed, n32(3));

  const bad = new WsClient(server);
  bad.open("/", key);
  bad.frame(true, WS_OP_TEXT, [toU8(0xc3), toU8(0x28)], key);
  t.ok("text that is not UTF-8 is closed with 1007", bad.next(key) === WS_CLOSE && bad.decoder.closeCode === WS_CLOSE_INVALID_DATA);
  const get = new WsClient(server);
  t.ok("a request that asks no upgrade is answered 400", get.openPlain("/", key).indexOf("HTTP/1.1 400 ") === 0);

  // HTTP/2 over TLS.
  // The server's date, pinned so the heads compare byte for byte.
  const noon: i64 = 1792138314000;
  server.h2.server.date.pin(noon);
  const h2 = new H2TlsClient(server);
  t.ok("HTTP/2: a TLS handshake offering h2, the server's signature and Finished verified", h2.handshake(server.h2.port, key) && h2.verified);
  const none: i32[] = [];
  const noValues: i64[] = [];
  h2.wire.preface();
  h2.wire.settings(none, noValues);
  h2.wire.settingsAck();
  h2.wire.headers(n32(1), getOf(FILE), H2_FLAG_END_STREAM);
  h2.flush(key, null, null);
  const frames: string = h2.awaitFrames(n32(5), key, null, null);
  t.ok(
    "a GET of the file: 200 and its bytes",
    frames.indexOf("HEADERS 1 :status=200 date=Fri, 16 Oct 2026 08:11:54 GMT content-type=application/octet-stream server=nish") >= 0 && frames.indexOf(`DATA 1 16 "a file from www\n" end`) >= 0
  );
  h2.wire.headers(n32(3), getOf("/missing"), H2_FLAG_END_STREAM);
  h2.flush(key, null, null);
  t.eqStr("a GET of a file that is not there: 404", h2.awaitFrames(n32(2), key, null, null), 'HEADERS 3 :status=404 date=Fri, 16 Oct 2026 08:11:54 GMT content-type=text/plain server=nish; DATA 3 10 "not found\n" end');

  // hq-interop, the runner's HTTP/0.9.
  const hqLimits = new H3Limits();
  const hq = new QuicClient(server);
  t.ok("hq-interop: the handshake through the listener into a slot, the server's flight verified", hq.connect("hq-interop", h3ClientParams(hqLimits), key));
  hq.send(n64(0), bytesOf(`GET ${FILE}\r\n`), true);
  t.ok("a request answered and ended", hq.turnUntil(key, n64(0), false));
  t.eqStr("with the file's bytes", textOf(hq.stream(n64(0)).data), CONTENT);
  hq.send(n64(4), bytesOf("GET /../main.ts\r\n"), true);
  t.ok("a path that climbs out of www is answered with nothing", hq.turnUntil(key, n64(4), false) && toI32(hq.stream(n64(4)).data.length) === 0);

  // HTTP/3.
  const h3 = new QuicClient(server);
  t.ok("HTTP/3: the handshake, ALPN h3", h3.connect("h3", h3ClientParams(new H3Limits()), key));
  openH3(h3, h3ClientSettings(n64(-1)));
  const noNames: string[] = [];
  h3.send(n64(0), request("GET", FILE, noNames, noNames), true);
  t.ok("a GET answered and ended", h3.turnUntil(key, n64(0), false));
  const got = h3Answer(h3.stream(n64(0)));
  t.eqStr("200 with the file's bytes", `${got.status} ${got.body}`, `200 ${CONTENT}`);
  h3.send(n64(4), h3Cat([request("POST", "/upload", ["content-length"], ["10"]), h3Frame(H3_FRAME_DATA, bytesOf("0123456789"))]), true);
  t.ok("a POST answered and ended", h3.turnUntil(key, n64(4), false));
  const posted = h3Answer(h3.stream(n64(4)));
  t.eqStr("with how many bytes its body carried", `${posted.status} ${posted.body}`, "200 received 10 bytes\n");

  // WebTransport.
  const wt = new QuicClient(server);
  t.ok("WebTransport: the handshake, DATAGRAM frames on", wt.connect("h3", wtClientParams(new WtLimits()), key));
  openH3(wt, wtSettingsFrame(wtClientSettingIds(), wtClientSettingValues()));
  wt.send(
    n64(0),
    request("CONNECT", "/echo", [":protocol", "origin"], ["webtransport", "https://localhost"]),
    false
  );
  wt.turnUntil(key, n64(-1), false);
  t.eqStr("an extended CONNECT is accepted: 200", h3Answer(wt.stream(n64(0))).status, "200");
  const ping: u8[] = bytesOf("ping");
  wt.datagram(h3Cat([h3Varint(n64(0)), ping]));
  t.ok("a datagram comes back", wt.turnUntil(key, n64(-1), true));
  t.eqStr("echoed, under the session's quarter stream ID", textOf(wt.datagrams[0]), "\u0000ping");
  wt.send(n64(4), h3Cat([h3Varint(H3_FRAME_WEBTRANSPORT_STREAM), h3Varint(n64(0)), bytesOf("a bidirectional stream")]), true);
  t.ok("a bidirectional stream is echoed and ended", wt.turnUntil(key, n64(4), false));
  t.eqStr("byte for byte", textOf(wt.stream(n64(4)).data), "a bidirectional stream");

  t.ok(
    "the application counted each: two hq requests, two HTTP/3, one session, one datagram, one stream",
    server.app.hqAnswered === n32(2) && server.app.h3Answered === n32(2) && server.app.sessions === n32(1) &&
      server.app.datagramsEchoed === n32(1) && server.app.streamsEchoed === n32(1)
  );
  t.eqI32("one QUIC port taken already: serve exits 1", serve(["main", "serve", "--host", "127.0.0.1", "--port", `${server.quicPort}`]), n32(1));
  wipe(key);
};

/**
 * Session tickets on the HTTP/2 port, as the interop job's curl and Chromium
 * lanes drive them: a full handshake and its ticket, a resumption with it, the
 * same ticket replayed, `/close`, and tickets sealed under a key across two
 * rotation turns.
 */
const resumptionChecks = (t: Suite): void => {
  const options = new InteropOptions();
  options.host = "127.0.0.1";
  options.www = "tests/link/net_interop_server/www";
  // One slot for each client below: none closes its connection.
  options.slots = n32(8);
  const key: Secret<u8[]> = secret(leafPrivate());
  const server = new InteropServer(options, [leafCertificate()]);
  server.h2.enableTickets();
  const old: Secret<u8[]> = drawnTicketKey(server.h2.currentInfo);
  server.h2.previousInfo.copyFrom(server.h2.currentInfo);
  const port: i32 = server.h2.port;

  const first = new H2TlsClient(server);
  t.ok("tickets: a first connection is a full handshake, its Finished verified, and issued a ticket", first.resume(port, key, null, old, old) && !first.resumed && first.verified && first.ticket.ok);
  const second = new H2TlsClient(server);
  t.ok("its ticket resumes the next connection, the server's Finished verified, and a new ticket issued", second.resume(port, key, first.ticket, old, old) && second.resumed && second.verified && second.ticket.ok);
  const replay = new H2TlsClient(server);
  t.ok("the same ticket replayed falls back to a full handshake", replay.resume(port, key, first.ticket, old, old) && !replay.resumed && replay.verified);

  const none: i32[] = [];
  const noValues: i64[] = [];
  second.wire.preface();
  second.wire.settings(none, noValues);
  second.wire.settingsAck();
  second.wire.headers(n32(1), getOf("/close"), H2_FLAG_END_STREAM);
  second.flush(key, old, old);
  const frames: string = second.awaitFrames(n32(16), key, old, old);
  t.ok(
    "/close on the resumed connection: 200, its body, then GOAWAY",
    frames.indexOf("HEADERS 1 :status=200") >= 0 && frames.indexOf(`DATA 1 8 "closing
" end`) >= 0 && frames.indexOf("GOAWAY 1 0") >= 0
  );
  t.ok("and the server closes the connection", second.closed);

  // Two rotation turns, as `run` makes them: wipe the previous key, if any,
  // then `rotateTickets`. Each ticket below comes from a full handshake and is
  // offered once, so a refusal is the retired key's and not the strike
  // register's. `replay`'s and `spare`'s were sealed under the first key.
  const spare = new H2TlsClient(server);
  t.ok("a second full handshake under the first key is issued a ticket", spare.resume(port, key, null, old, old) && !spare.resumed && spare.verified && spare.ticket.ok);
  const kept: Secret<u8[]> = rotated(server);
  const turned = new H2TlsClient(server);
  t.ok("after one rotation turn, a ticket sealed under the first key resumes under the previous one", turned.resume(port, key, replay.ticket, kept, old) && turned.resumed && turned.verified);
  const issued = new H2TlsClient(server);
  t.ok("and a full handshake after it is issued a ticket sealed under the second key", issued.resume(port, key, null, kept, old) && !issued.resumed && issued.verified && issued.ticket.ok);
  wipe(old);
  const fresh: Secret<u8[]> = rotated(server);
  const retired = new H2TlsClient(server);
  t.ok("after the second turn, a ticket sealed under the first key falls back to a full handshake", retired.resume(port, key, spare.ticket, fresh, kept) && !retired.resumed && retired.verified);
  const later = new H2TlsClient(server);
  t.ok("and one sealed under the second key resumes under the previous one", later.resume(port, key, issued.ticket, fresh, kept) && later.resumed && later.verified);
  wipe(fresh);
  wipe(kept);
  wipe(key);
};

/** Every check, in one suite. */
export const interopChecks = (): i32 => {
  const t = new Suite("interop server");
  identityChecks(t);
  carrierChecks(t);
  resumptionChecks(t);
  rebindChecks(t);
  return t.done();
};
