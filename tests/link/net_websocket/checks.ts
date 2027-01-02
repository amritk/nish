// `nish/net/websocket` against RFC 6455: the §1.3 accept key, the §5.7
// example frames encoded byte for byte and decoded, a stream of frames fed at
// every split point, fragmentation with control frames between the fragments,
// UTF-8 across fragment boundaries, every refusal with its close code, and the
// opening handshake read through `nish/net/http1-codec`, and the client's side of
// it: the key, the request bytes, and every check of the server's answer.
import { Suite } from "nish/testing";
import { base64StdPadDecodedLength, base64StdPadEncodeInto } from "nish/crypto/base64url";
import { HTTP1_END, HTTP1_HEAD, HTTP1_NO_ROOM, HTTP1_REFUSED, HTTP1_UPGRADE, Http1Parser } from "nish/net/http1-codec";
import { Http1ResponseParser } from "nish/net/http1-client-codec";
import {
  WS_CLOSE,
  WS_CLOSE_INVALID_DATA,
  WS_CLOSE_NO_STATUS,
  WS_CLOSE_NORMAL,
  WS_CLOSE_PROTOCOL_ERROR,
  WS_CLOSE_TOO_BIG,
  WS_ERROR,
  WS_GUID,
  WS_HS_ACCEPT,
  WS_HS_CONNECTION,
  WS_HS_EXTENSION,
  WS_HS_OK,
  WS_HS_PROTOCOL,
  WS_HS_STATUS,
  WS_HS_UPGRADE,
  WS_HS_VERSION,
  WS_MAX_CONTROL,
  WS_MESSAGE,
  WS_NEED_MORE,
  WS_NO_ROOM,
  WS_OP_BINARY,
  WS_OP_CLOSE,
  WS_OP_CONTINUATION,
  WS_OP_PING,
  WS_OP_PONG,
  WS_OP_TEXT,
  WS_PING,
  WS_PONG,
  WS_REFUSED,
  WsAcceptKey,
  WsDecoder,
  WsHandshake,
  websocketAcceptKey,
  websocketCheckResponse,
  websocketClientKey,
  websocketClosePayload,
  websocketFrame,
  websocketFrameSize,
  websocketIsUtf8,
  websocketKeyIsValid,
  websocketOfferedProtocols,
  websocketOriginAllowed,
  websocketRequestKey,
  websocketRequestKeyField,
  websocketUpgradeRequest,
  websocketUpgradeResponse,
  websocketWriteFrame,
  websocketWriteUpgradeResponse,
} from "nish/net/websocket";

const HEX_DIGITS: string = "0123456789abcdef";

/** `buf[off .. off + len)` as lowercase hex. */
const hexOf = (buf: u8[], off: i32, len: i32): string => {
  const parts: string[] = [];
  for (let i: i32 = off; i >= 0 && i < off + len && i < toI32(buf.length); i += 1) {
    const v: i32 = toI32(buf[i]);
    parts.push(HEX_DIGITS.substring(v >> 4, (v >> 4) + 1));
    parts.push(HEX_DIGITS.substring(v & 15, (v & 15) + 1));
  }
  return parts.join("");
};

/** The value of one lowercase hex digit. */
const hexDigit = (c: i32): i32 => (c >= 97 ? c - 87 : c - 48);

/** The bytes a hex string spells, spaces ignored, for the frames below. */
const fromHex = (hex: string): u8[] => {
  const out: u8[] = [];
  const n: i32 = toI32(hex.length);
  let i: i32 = 0;
  while (i >= 0 && i + 1 < n && i < n) {
    if (toI32(hex.charCodeAt(i)) === 32) {
      i += 1;
    } else {
      out.push(toU8(hexDigit(toI32(hex.charCodeAt(i))) * 16 + hexDigit(toI32(hex.charCodeAt(i + 1)))));
      i += 2;
    }
  }
  return out;
};

/** The bytes of a string. */
const bytesOf = (text: string): u8[] => {
  const out: u8[] = [];
  const n: i32 = toI32(text.length);
  for (let i: i32 = 0; i < n; i += 1) {
    out.push(toU8(text.charCodeAt(i)));
  }
  return out;
};

/** `buf[0 .. len)` as a string. */
const textOf = (buf: u8[], len: i32): string => {
  const parts: string[] = [];
  for (let i: i32 = 0; i < len && i < toI32(buf.length); i += 1) {
    parts.push(String.fromCharCode(toI32(buf[i])));
  }
  return parts.join("");
};

/** A frame as hex, or "null" for a refusal. */
const frameHex = (frame: u8[] | null): string => (frame === null ? "null" : hexOf(frame, 0, toI32(frame.length)));

/** An event as one line of a transcript. */
const describe = (d: WsDecoder, e: i32): string => {
  if (e === WS_MESSAGE) {
    return d.opcode === WS_OP_TEXT
      ? `text "${textOf(d.data, d.dataLen)}"`
      : `binary ${d.dataLen} bytes ${hexOf(d.data, 0, d.dataLen < 8 ? d.dataLen : 8)}`;
  }
  if (e === WS_PING) {
    return `ping "${textOf(d.data, d.dataLen)}"`;
  }
  if (e === WS_PONG) {
    return `pong "${textOf(d.data, d.dataLen)}"`;
  }
  if (e === WS_CLOSE) {
    return `close ${d.closeCode} "${d.closeReason}"`;
  }
  if (e === WS_ERROR) {
    return `error ${d.closeCode}`;
  }
  return `event ${e}`;
};

/** Pulls events into `log` until the decoder wants more or has stopped; answers the last. */
const drain = (d: WsDecoder, log: string[]): i32 => {
  let e: i32 = d.next();
  while (e !== WS_NEED_MORE && e !== WS_CLOSE && e !== WS_ERROR) {
    log.push(describe(d, e));
    e = d.next();
  }
  return e;
};

/** The transcript of `data` fed to a decoder as `data[0 .. cut)` and then the rest. */
const transcript = (data: u8[], cut: i32, server: boolean): string => {
  const maxMessage: i32 = 100000;
  const d: WsDecoder = new WsDecoder(server, maxMessage);
  const log: string[] = [];
  const start: i32 = 0;
  d.feed(data, start, cut);
  drain(d, log);
  d.feed(data, cut, toI32(data.length) - cut);
  const last: i32 = drain(d, log);
  log.push(last === WS_NEED_MORE ? "needs more" : describe(d, last));
  return log.join("\n");
};

/** The first cut of `data` whose transcript differs from the whole one, or -1. */
const firstBadCut = (data: u8[], server: boolean): i32 => {
  const n: i32 = toI32(data.length);
  const whole: string = transcript(data, n, server);
  for (let cut: i32 = 0; cut < n; cut += 1) {
    // Each pass builds a decoder and its transcript, which nothing keeps. A
    // `using a = arena()` block would free them, but NL2424 refuses it: the decoder
    // stores what it allocates into memory. The inputs are short, so the passes are
    // left to the arena until the program exits.
    const same: boolean = transcript(data, cut, server) === whole;
    if (!same) {
      return cut;
    }
  }
  return -1;
};

/** The close code `hex` is refused with by a decoder of the given role, or 0 when it is not. */
const refusalOf = (hex: string, server: boolean): i32 => {
  const maxMessage: i32 = 300;
  const d: WsDecoder = new WsDecoder(server, maxMessage);
  const data: u8[] = fromHex(hex);
  const start: i32 = 0;
  d.feed(data, start, toI32(data.length));
  const log: string[] = [];
  return drain(d, log) === WS_ERROR ? d.closeCode : 0;
};

/** The transcript of a server's decoder fed `data` one byte at a time, ending at its last event. */
const byteAtATime = (data: u8[]): string => {
  const maxMessage: i32 = 300;
  const d: WsDecoder = new WsDecoder(true, maxMessage);
  const log: string[] = [];
  const one: i32 = 1;
  for (let k: i32 = 0; k < toI32(data.length); k += 1) {
    d.feed(data, k, one);
    const last: i32 = drain(d, log);
    if (last !== WS_NEED_MORE) {
      log.push(describe(d, last));
    }
  }
  return log.join("\n");
};

/** Whether `data` fed a byte at a time to a server's decoder reads as it does fed whole. */
const sameByteAtATime = (data: u8[]): boolean =>
  `${byteAtATime(data)}\nneeds more` === transcript(data, toI32(data.length), true);

/** The size of the message buffer once a client's decoder has read `hex`, a text frame still arriving. */
const roomAfter = (hex: string): i32 => {
  const maxMessage: i32 = 100000;
  const d: WsDecoder = new WsDecoder(false, maxMessage);
  const data: u8[] = fromHex(hex);
  const start: i32 = 0;
  d.feed(data, start, toI32(data.length));
  const log: string[] = [];
  return drain(d, log) === WS_NEED_MORE ? toI32(d.message.length) : 2147483647;
};

/** `n` copies of `b` as hex. */
const repeatHex = (b: string, n: i32): string => {
  const parts: string[] = [];
  for (let i: i32 = 0; i < n; i += 1) {
    parts.push(b);
  }
  return parts.join("");
};

/** The head an `Http1Parser` reads from `text`, for the handshake checks. */
const headOf = (text: string): Http1Parser => {
  const p: Http1Parser = new Http1Parser(64, 1024, 16, 0);
  const data: u8[] = bytesOf(text);
  const start: i32 = 0;
  p.feed(data, start, toI32(data.length));
  if (p.next() !== HTTP1_HEAD) {
    panic("net_websocket: a handshake fixture that is not a head");
  }
  return p;
};

/** The key `websocketRequestKey` answers for `text`, or "null". */
const requestKeyOf = (text: string): string => {
  const key: string | null = websocketRequestKey(headOf(text));
  return key === null ? "null" : key;
};

/** The protocols `websocketOfferedProtocols` reads from `text`, comma-joined, or "null". */
const offerOf = (text: string): string => {
  const offer: string[] | null = websocketOfferedProtocols(headOf(text));
  return offer === null ? "null" : `[${offer.join(",")}]`;
};

/** A request head as text, or "null" for a refusal. */
const requestText = (head: u8[] | null): string => (head === null ? "null" : textOf(head, toI32(head.length)));

/** The §1.3 key, and the accept value a server answers it with. */
const SAMPLE_KEY: string = "dGhlIHNhbXBsZSBub25jZQ==";
const SAMPLE_ACCEPT: string = "s3pPLMBiTxaQ9kYGzzhZRbK+xOo=";

/**
 * The response parser after it read the head of `text`, a response to an
 * opening handshake: told the request asked to switch protocols.
 */
const responseFrom = (data: u8[]): Http1ResponseParser => {
  const p: Http1ResponseParser = new Http1ResponseParser(256, 4096, 32, toI64(1024), 1024);
  p.expect(false, false);
  p.expectUpgrade();
  const start: i32 = 0;
  p.feed(data, start, toI32(data.length));
  if (p.next() !== HTTP1_HEAD) {
    panic("net_websocket: a response fixture that is not a head");
  }
  return p;
};

/** `responseFrom` for a response written as text. */
const responseOf = (text: string): Http1ResponseParser => responseFrom(bytesOf(text));

/** What `websocketCheckResponse` answers for `text` and the §1.3 key, as "code protocol". */
const checkOf = (text: string, offered: string[]): string => {
  const answer: WsHandshake = websocketCheckResponse(responseOf(text), SAMPLE_KEY, offered);
  return `${answer.error} ${answer.protocol}`;
};

/** A 101 to the §1.3 key with `extra` field lines (each ending CRLF) after its accept. */
const switching = (extra: string): string =>
  `HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${SAMPLE_ACCEPT}\r\n${extra}\r\n`;

const SAMPLE_REQUEST: string =
  "GET /chat HTTP/1.1\r\nHost: server.example.com\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n" +
  "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nOrigin: http://example.com\r\n" +
  "Sec-WebSocket-Protocol: chat, superchat\r\nSec-WebSocket-Version: 13\r\n\r\n";

/**
 * Runs every check and answers the exit code. A function of its own so that
 * `tests/link/net_websocket_f64` can run the same checks under
 * `--number-mode f64`.
 */
export const websocketChecks = (): i32 => {
  const t = new Suite("websocket");
  const zero: i32 = 0;
  const none: i32 = -1;

  // --- The opening handshake (§1.3, §4.2) ----------------------------------
  t.eqStr("WS_GUID is §1.3's", WS_GUID, "258EAFA5-E914-47DA-95CA-C5AB0DC85B11");
  t.eqStr(
    "the §1.3 accept key: dGhlIHNhbXBsZSBub25jZQ== gives s3pPLMBiTxaQ9kYGzzhZRbK+xOo=",
    websocketAcceptKey("dGhlIHNhbXBsZSBub25jZQ=="),
    "s3pPLMBiTxaQ9kYGzzhZRbK+xOo="
  );
  // A key whose accept value has both a `+` and a `/`, where the URL alphabet
  // would have `-` and `_` (checked against OpenSSL).
  t.eqStr("an accept key with + and /", websocketAcceptKey("MDAwMDAwMDAwMDAwMDAxMg=="), "SI8+ZDWY/3CvhQ4D69HioKIAv9s=");
  t.eqBool("the §1.3 key is valid", websocketKeyIsValid("dGhlIHNhbXBsZSBub25jZQ=="), true);
  t.eqBool("a key with + and / is valid", websocketKeyIsValid("ab+/ab+/ab+/ab+/ab+/aQ=="), true);
  t.eqBool("refused key: 23 characters", websocketKeyIsValid("dGhlIHNhbXBsZSBub25jZQ="), false);
  t.eqBool("refused key: no padding", websocketKeyIsValid("dGhlIHNhbXBsZSBub25jZQAA"), false);
  t.eqBool("refused key: a URL-alphabet character", websocketKeyIsValid("ab-_ab+/ab+/ab+/ab+/aQ=="), false);
  t.eqBool("refused key: a character outside the alphabet", websocketKeyIsValid("dGhlIHNhbXBsZSBub25jZ!=="), false);
  t.eqBool("refused key: nonzero unused bits", websocketKeyIsValid("dGhlIHNhbXBsZSBub25jZR=="), false);
  t.eqBool("refused key: padding inside", websocketKeyIsValid("dGhlIHNh=XBsZSBub25jZQ=="), false);

  t.eqStr("the §1.3 request's key", requestKeyOf(SAMPLE_REQUEST), "dGhlIHNhbXBsZSBub25jZQ==");
  t.eqStr(
    "Upgrade: WebSocket in another case",
    requestKeyOf(
      "GET / HTTP/1.1\r\nHost: a\r\nUpgrade: WebSocket\r\nConnection: upgrade\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n"
    ),
    "dGhlIHNhbXBsZSBub25jZQ=="
  );
  t.eqStr(
    "not a handshake: POST",
    requestKeyOf(
      "POST / HTTP/1.1\r\nHost: a\r\nUpgrade: websocket\r\nConnection: upgrade\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n"
    ),
    "null"
  );
  t.eqStr(
    "not a handshake: HTTP/1.0",
    requestKeyOf(
      "GET / HTTP/1.0\r\nUpgrade: websocket\r\nConnection: upgrade\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n"
    ),
    "null"
  );
  t.eqStr(
    "not a handshake: no Connection: upgrade",
    requestKeyOf(
      "GET / HTTP/1.1\r\nHost: a\r\nUpgrade: websocket\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n"
    ),
    "null"
  );
  t.eqStr(
    "not a handshake: Upgrade: h2c",
    requestKeyOf(
      "GET / HTTP/1.1\r\nHost: a\r\nUpgrade: h2c\r\nConnection: upgrade\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n"
    ),
    "null"
  );
  t.eqStr(
    "not a handshake: version 8",
    requestKeyOf(
      "GET / HTTP/1.1\r\nHost: a\r\nUpgrade: websocket\r\nConnection: upgrade\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 8\r\n\r\n"
    ),
    "null"
  );
  t.eqStr(
    "not a handshake: no version",
    requestKeyOf(
      "GET / HTTP/1.1\r\nHost: a\r\nUpgrade: websocket\r\nConnection: upgrade\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n\r\n"
    ),
    "null"
  );
  t.eqStr(
    "not a handshake: no key",
    requestKeyOf("GET / HTTP/1.1\r\nHost: a\r\nUpgrade: websocket\r\nConnection: upgrade\r\nSec-WebSocket-Version: 13\r\n\r\n"),
    "null"
  );
  t.eqStr(
    "not a handshake: a key of 15 bytes",
    requestKeyOf(
      "GET / HTTP/1.1\r\nHost: a\r\nUpgrade: websocket\r\nConnection: upgrade\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25j\r\nSec-WebSocket-Version: 13\r\n\r\n"
    ),
    "null"
  );

  const accepted: u8[] | null = websocketUpgradeResponse("dGhlIHNhbXBsZSBub25jZQ==", "chat");
  t.eqStr(
    "the §1.3 response, with the protocol the server chose",
    accepted === null ? "null" : textOf(accepted, toI32(accepted.length)),
    "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n" +
      "Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=\r\nSec-WebSocket-Protocol: chat\r\n\r\n"
  );
  const plain: u8[] | null = websocketUpgradeResponse("dGhlIHNhbXBsZSBub25jZQ==", "");
  t.eqStr(
    "a response with no protocol",
    plain === null ? "null" : textOf(plain, toI32(plain.length)),
    "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n" +
      "Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=\r\n\r\n"
  );
  t.eqBool("refused response: an invalid key", websocketUpgradeResponse("short==", "") === null, true);
  t.eqBool(
    "refused response: a protocol that would split the response",
    websocketUpgradeResponse("dGhlIHNhbXBsZSBub25jZQ==", "chat\r\nX: y") === null,
    true
  );

  // --- The allocation-free accept a server connection keeps (H1-3) -------------
  const at0: i32 = 0;
  const sampleHead: Http1Parser = headOf(
    "GET / HTTP/1.1\r\nHost: a\r\nUpgrade: websocket\r\nConnection: upgrade\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n"
  );
  const keyField: i32 = websocketRequestKeyField(sampleHead);
  t.eqBool("the key field of a §1.3 handshake is found", keyField >= 0, true);
  t.eqI32(
    "and no key field in a head that is not a handshake",
    websocketRequestKeyField(headOf("GET / HTTP/1.1\r\nHost: a\r\n\r\n")),
    toI32(-1)
  );
  const acceptKey: WsAcceptKey = new WsAcceptKey();
  const keyBytes: u8[] = bytesOf("dGhlIHNhbXBsZSBub25jZQ==");
  t.eqBool("WsAcceptKey takes the §1.3 key", acceptKey.compute(keyBytes, at0, toI32(keyBytes.length)), true);
  t.eqStr("and holds §1.3's accept value", textOf(acceptKey.value, toI32(acceptKey.value.length)), SAMPLE_ACCEPT);
  t.eqBool(
    "WsAcceptKey refuses a key of 15 bytes",
    acceptKey.compute(bytesOf("dGhlIHNhbXBsZSBub25j"), at0, toI32(20)),
    false
  );
  t.eqBool("and a reused WsAcceptKey takes the §1.3 key again", acceptKey.compute(keyBytes, at0, toI32(keyBytes.length)), true);
  const room: u8[] = new Array<u8>(256);
  const headEnd: i32 = websocketWriteUpgradeResponse(room, at0, acceptKey.value, "chat");
  t.eqStr(
    "websocketWriteUpgradeResponse writes the bytes websocketUpgradeResponse answers",
    headEnd < 0 ? "refused" : textOf(room, headEnd),
    accepted === null ? "null" : textOf(accepted, toI32(accepted.length))
  );
  t.eqI32(
    "and answers HTTP1_NO_ROOM when the head does not fit",
    websocketWriteUpgradeResponse(new Array<u8>(64), at0, acceptKey.value, "chat"),
    HTTP1_NO_ROOM
  );
  t.eqI32(
    "and HTTP1_REFUSED for a protocol that is not a token",
    websocketWriteUpgradeResponse(room, at0, acceptKey.value, "a b"),
    HTTP1_REFUSED
  );
  t.eqI32(
    "and HTTP1_REFUSED for an accept value that is not 28 bytes",
    websocketWriteUpgradeResponse(room, at0, bytesOf("short"), ""),
    HTTP1_REFUSED
  );

  // --- The base64 forms the accept is built from ---------------------------------
  const encoded: u8[] = new Array<u8>(8);
  const foo: u8[] = bytesOf("foob");
  t.eqI32("base64StdPadEncodeInto answers the end of what it wrote", base64StdPadEncodeInto(foo, at0, toI32(4), encoded, at0), toI32(8));
  t.eqStr("and writes RFC 4648's padded text", textOf(encoded, toI32(8)), "Zm9vYg==");
  t.eqI32("base64StdPadDecodedLength reads back the length", base64StdPadDecodedLength(encoded, at0, toI32(8)), toI32(4));
  t.eqI32(
    "and answers -1 for a non-canonical last sextet",
    base64StdPadDecodedLength(bytesOf("Zm9vYh=="), at0, toI32(8)),
    toI32(-1)
  );
  t.eqI32("and -1 for a length that is not a multiple of 4", base64StdPadDecodedLength(encoded, at0, toI32(7)), toI32(-1));
  const windows: i32[] = [-1, 4, 0, -4, 0, 12, 4, 8, 8, 4];
  for (let w = 0; w + 1 < windows.length; w += 2) {
    const wOff: i32 = windows[w];
    const wLen: i32 = windows[w + 1];
    t.eqI32(`and -1 for the range ${wOff}, ${wLen} of 8 bytes`, base64StdPadDecodedLength(encoded, wOff, wLen), toI32(-1));
  }

  // --- The client's side of the handshake (§4.1) ------------------------------
  const nonce: u8[] = bytesOf("the sample nonce");
  const clientKey: string | null = websocketClientKey(nonce);
  const sampleKey: string = clientKey === null ? "null" : clientKey;
  t.eqStr("the §1.3 nonce gives the §1.3 key", sampleKey, SAMPLE_KEY);
  t.eqStr("the client key's accept value is §1.3's", websocketAcceptKey(sampleKey), SAMPLE_ACCEPT);
  t.eqBool("refused client key: a 15-byte nonce", websocketClientKey(bytesOf("the sample nonc")) === null, true);
  t.eqBool("refused client key: a 17-byte nonce", websocketClientKey(bytesOf("the sample nonce!")) === null, true);
  t.eqBool("refused client key: no nonce", websocketClientKey([]) === null, true);

  const noProtocols: string[] = [];
  t.eqStr(
    "the client's request with no protocols",
    requestText(websocketUpgradeRequest("server.example.com", "/chat", SAMPLE_KEY, noProtocols)),
    "GET /chat HTTP/1.1\r\nHost: server.example.com\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n" +
      "Sec-WebSocket-Version: 13\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n\r\n"
  );
  t.eqStr(
    "the client's request offering chat and superchat",
    requestText(websocketUpgradeRequest("server.example.com", "/chat", SAMPLE_KEY, ["chat", "superchat"])),
    "GET /chat HTTP/1.1\r\nHost: server.example.com\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n" +
      "Sec-WebSocket-Version: 13\r\nSec-WebSocket-Protocol: chat, superchat\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n\r\n"
  );
  t.eqStr(
    "the client's request is a handshake the server reads",
    requestKeyOf(requestText(websocketUpgradeRequest("a", "/", SAMPLE_KEY, ["chat"]))),
    SAMPLE_KEY
  );
  t.eqStr("refused request: an invalid key", requestText(websocketUpgradeRequest("a", "/", "short==", noProtocols)), "null");
  t.eqStr("refused request: a protocol that is not a token", requestText(websocketUpgradeRequest("a", "/", SAMPLE_KEY, ["a b"])), "null");
  t.eqStr("refused request: a protocol holding a comma", requestText(websocketUpgradeRequest("a", "/", SAMPLE_KEY, ["a,b"])), "null");
  t.eqStr("refused request: an empty protocol", requestText(websocketUpgradeRequest("a", "/", SAMPLE_KEY, ["chat", ""])), "null");
  t.eqStr(
    "refused request: a protocol offered twice",
    requestText(websocketUpgradeRequest("a", "/", SAMPLE_KEY, ["chat", "superchat", "chat"])),
    "null"
  );
  t.eqStr("refused request: CR LF in the host", requestText(websocketUpgradeRequest("a\r\nX: y", "/", SAMPLE_KEY, noProtocols)), "null");
  t.eqStr("refused request: an empty host", requestText(websocketUpgradeRequest("", "/", SAMPLE_KEY, noProtocols)), "null");
  t.eqStr(
    "refused request: CR LF in the target",
    requestText(websocketUpgradeRequest("a", "/\r\nX: y", SAMPLE_KEY, noProtocols)),
    "null"
  );
  t.eqStr(
    "refused request: CR LF in a protocol",
    requestText(websocketUpgradeRequest("a", "/", SAMPLE_KEY, ["chat\r\nX: y"])),
    "null"
  );
  t.eqStr("refused request: a lone CR in the host", requestText(websocketUpgradeRequest("a\rb", "/", SAMPLE_KEY, noProtocols)), "null");
  t.eqStr("refused request: a lone LF in the host", requestText(websocketUpgradeRequest("a\nb", "/", SAMPLE_KEY, noProtocols)), "null");
  t.eqStr("refused request: a lone CR in the target", requestText(websocketUpgradeRequest("a", "/a\rb", SAMPLE_KEY, noProtocols)), "null");
  t.eqStr("refused request: a lone LF in the target", requestText(websocketUpgradeRequest("a", "/a\nb", SAMPLE_KEY, noProtocols)), "null");
  t.eqStr("refused request: a lone CR in a protocol", requestText(websocketUpgradeRequest("a", "/", SAMPLE_KEY, ["ch\rat"])), "null");
  t.eqStr("refused request: a lone LF in a protocol", requestText(websocketUpgradeRequest("a", "/", SAMPLE_KEY, ["ch\nat"])), "null");

  t.eqStr("offer: none", offerOf("GET / HTTP/1.1\r\nHost: a\r\nSec-WebSocket-Version: 13\r\n\r\n"), "[]");
  t.eqStr("offer: the §1.3 request's list", offerOf(SAMPLE_REQUEST), "[chat,superchat]");
  t.eqStr(
    "offer: repeated fields, OWS and empty elements",
    offerOf("GET / HTTP/1.1\r\nHost: a\r\nSec-WebSocket-Protocol: chat ,\t, v2\r\nSec-WebSocket-Protocol:  superchat\r\n\r\n"),
    "[chat,v2,superchat]"
  );
  t.eqStr("refused offer: an element that is not a token", offerOf("GET / HTTP/1.1\r\nHost: a\r\nSec-WebSocket-Protocol: chat, a b\r\n\r\n"), "null");
  t.eqStr("refused offer: a quoted element", offerOf("GET / HTTP/1.1\r\nHost: a\r\nSec-WebSocket-Protocol: \"chat\"\r\n\r\n"), "null");

  // `websocketOriginAllowed`, the opt-in check against cross-site WebSocket
  // hijacking (H1-10): exactly one `Origin`, equal to an allowed origin whole.
  const site: string[] = ["https://example.com", "http://localhost:8080"];
  t.eqBool("origin: an allowed origin is accepted", websocketOriginAllowed(headOf("GET / HTTP/1.1\r\nHost: a\r\nOrigin: https://example.com\r\n\r\n"), site), true);
  t.eqBool("origin: the second allowed origin, with its port, is accepted", websocketOriginAllowed(headOf("GET / HTTP/1.1\r\nHost: a\r\nOrigin: http://localhost:8080\r\n\r\n"), site), true);
  t.eqBool("origin: compared in any ASCII case, on either side", websocketOriginAllowed(headOf("GET / HTTP/1.1\r\nHost: a\r\norigin: HTTPS://Example.COM\r\n\r\n"), ["https://EXAMPLE.com"]), true);
  t.eqBool("refused origin: another site", websocketOriginAllowed(headOf("GET / HTTP/1.1\r\nHost: a\r\nOrigin: https://evil.example\r\n\r\n"), site), false);
  t.eqBool("refused origin: an allowed origin as a prefix", websocketOriginAllowed(headOf("GET / HTTP/1.1\r\nHost: a\r\nOrigin: https://example.com.evil.example\r\n\r\n"), site), false);
  t.eqBool("refused origin: an allowed origin's suffix", websocketOriginAllowed(headOf("GET / HTTP/1.1\r\nHost: a\r\nOrigin: https://notexample.com\r\n\r\n"), site), false);
  t.eqBool("refused origin: the other scheme", websocketOriginAllowed(headOf("GET / HTTP/1.1\r\nHost: a\r\nOrigin: http://example.com\r\n\r\n"), site), false);
  t.eqBool("refused origin: another port", websocketOriginAllowed(headOf("GET / HTTP/1.1\r\nHost: a\r\nOrigin: http://localhost:8081\r\n\r\n"), site), false);
  t.eqBool("refused origin: none sent", websocketOriginAllowed(headOf("GET / HTTP/1.1\r\nHost: a\r\n\r\n"), site), false);
  t.eqBool(
    "refused origin: two Origin fields, the first allowed",
    websocketOriginAllowed(headOf("GET / HTTP/1.1\r\nHost: a\r\nOrigin: https://example.com\r\nOrigin: https://evil.example\r\n\r\n"), site),
    false
  );
  t.eqBool("refused origin: an opaque origin not listed", websocketOriginAllowed(headOf("GET / HTTP/1.1\r\nHost: a\r\nOrigin: null\r\n\r\n"), site), false);
  const noOrigins: string[] = [];
  t.eqBool("refused origin: an empty allowed list", websocketOriginAllowed(headOf("GET / HTTP/1.1\r\nHost: a\r\nOrigin: https://example.com\r\n\r\n"), noOrigins), false);

  const offered: string[] = ["chat", "superchat"];
  t.eqStr("check: the §1.3 response, no protocol offered", checkOf(switching(""), noProtocols), `${WS_HS_OK} `);
  t.eqStr("check: the server chose superchat", checkOf(switching("Sec-WebSocket-Protocol: superchat\r\n"), offered), `${WS_HS_OK} superchat`);
  t.eqStr("check: the server chose no protocol of those offered", checkOf(switching(""), offered), `${WS_HS_OK} `);
  t.eqStr(
    "check: Upgrade and Connection in other cases, Connection a list",
    checkOf(
      `HTTP/1.1 101 OK\r\nupgrade: WebSocket\r\nConnection: keep-alive, UPGRADE\r\nSec-WebSocket-Accept: ${SAMPLE_ACCEPT}\r\n\r\n`,
      noProtocols
    ),
    `${WS_HS_OK} `
  );
  const redirect: Http1ResponseParser = responseOf("HTTP/1.1 302 Found\r\nLocation: /elsewhere\r\nContent-Length: 5\r\n\r\nmoved");
  t.eqI32("refused check 1: a 302 is not followed", websocketCheckResponse(redirect, SAMPLE_KEY, noProtocols).error, WS_HS_STATUS);
  t.eqI32("refused check 1: and its status stays readable", redirect.status, toI32(302));
  t.eqStr("refused check 1: a 200", checkOf("HTTP/1.1 200 OK\r\nContent-Length: 0\r\n\r\n", noProtocols), `${WS_HS_STATUS} `);
  t.eqStr(
    "refused check 2: an HTTP/1.0 101",
    checkOf(`HTTP/1.0 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${SAMPLE_ACCEPT}\r\n\r\n`, noProtocols),
    `${WS_HS_VERSION} `
  );
  t.eqStr(
    "refused check 3: no Upgrade",
    checkOf(`HTTP/1.1 101 Switching Protocols\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${SAMPLE_ACCEPT}\r\n\r\n`, noProtocols),
    `${WS_HS_UPGRADE} `
  );
  t.eqStr(
    "refused check 3: Upgrade: h2c",
    checkOf(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: h2c\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${SAMPLE_ACCEPT}\r\n\r\n`, noProtocols),
    `${WS_HS_UPGRADE} `
  );
  t.eqStr("refused check 3: Upgrade twice", checkOf(switching("Upgrade: websocket\r\n"), noProtocols), `${WS_HS_UPGRADE} `);
  t.eqStr(
    "refused check 4: no Connection",
    checkOf(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nSec-WebSocket-Accept: ${SAMPLE_ACCEPT}\r\n\r\n`, noProtocols),
    `${WS_HS_CONNECTION} `
  );
  t.eqStr(
    "refused check 4: Connection without upgrade",
    checkOf(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: keep-alive, upgraded\r\nSec-WebSocket-Accept: ${SAMPLE_ACCEPT}\r\n\r\n`, noProtocols),
    `${WS_HS_CONNECTION} `
  );
  t.eqStr(
    "refused check 5: no Sec-WebSocket-Accept",
    checkOf("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n\r\n", noProtocols),
    `${WS_HS_ACCEPT} `
  );
  t.eqStr(
    "refused check 5: a forged Sec-WebSocket-Accept",
    checkOf(
      "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: SI8+ZDWY/3CvhQ4D69HioKIAv9s=\r\n\r\n",
      noProtocols
    ),
    `${WS_HS_ACCEPT} `
  );
  t.eqStr(
    "refused check 5: Sec-WebSocket-Accept twice",
    checkOf(switching(`Sec-WebSocket-Accept: ${SAMPLE_ACCEPT}\r\n`), noProtocols),
    `${WS_HS_ACCEPT} `
  );
  t.eqI32(
    "refused check 5: an accept for another key",
    websocketCheckResponse(responseOf(switching("")), "MDAwMDAwMDAwMDAwMDAxMg==", noProtocols).error,
    WS_HS_ACCEPT
  );
  t.eqI32(
    "refused check 5: an invalid key matches nothing",
    websocketCheckResponse(responseOf(switching("")), "short==", noProtocols).error,
    WS_HS_ACCEPT
  );
  t.eqStr(
    "refused check 6: a Sec-WebSocket-Extensions",
    checkOf(switching("Sec-WebSocket-Extensions: permessage-deflate\r\n"), noProtocols),
    `${WS_HS_EXTENSION} `
  );
  t.eqStr(
    "refused check 7: a protocol when none was offered",
    checkOf(switching("Sec-WebSocket-Protocol: chat\r\n"), noProtocols),
    `${WS_HS_PROTOCOL} `
  );
  t.eqStr(
    "refused check 7: a protocol that was not offered",
    checkOf(switching("Sec-WebSocket-Protocol: v2\r\n"), offered),
    `${WS_HS_PROTOCOL} `
  );
  t.eqStr(
    "refused check 7: a protocol list",
    checkOf(switching("Sec-WebSocket-Protocol: chat, superchat\r\n"), offered),
    `${WS_HS_PROTOCOL} `
  );
  t.eqStr(
    "refused check 7: Sec-WebSocket-Protocol twice",
    checkOf(switching("Sec-WebSocket-Protocol: chat\r\nSec-WebSocket-Protocol: chat\r\n"), offered),
    `${WS_HS_PROTOCOL} `
  );
  t.eqStr(
    "refused check 7: a protocol in another case",
    checkOf(switching("Sec-WebSocket-Protocol: Chat\r\n"), offered),
    `${WS_HS_PROTOCOL} `
  );

  // A 101 with the server's first frame glued to its head: the frame is the
  // tunnel's, and a client's decoder reads it unmasked.
  const gluedBytes: u8[] = bytesOf(switching(""));
  const serverFrame: u8[] = fromHex("81 05 48 65 6c 6c 6f");
  for (let i: i32 = 0; i < toI32(serverFrame.length); i += 1) {
    gluedBytes.push(serverFrame[i]);
  }
  const glued: Http1ResponseParser = responseFrom(gluedBytes);
  t.eqI32("glued: the 101 is accepted", websocketCheckResponse(glued, SAMPLE_KEY, noProtocols).error, WS_HS_OK);
  t.eqI32("glued: then HTTP1_END", glued.next(), HTTP1_END);
  t.eqI32("glued: then HTTP1_UPGRADE", glued.next(), HTTP1_UPGRADE);
  const tunnel: u8[] = glued.tunnelBytes();
  const client: WsDecoder = new WsDecoder(false, 100);
  client.feed(tunnel, zero, toI32(tunnel.length));
  t.eqI32("glued: the frame past the head is a message", client.next(), WS_MESSAGE);
  t.eqStr("glued: and it says Hello", textOf(client.data, client.dataLen), "Hello");

  // --- §5.7's examples, encoded ----------------------------------------------
  const hello: u8[] = bytesOf("Hello");
  const helloLength: i32 = 5;
  const key: u8[] = fromHex("37fa213d");
  t.eqStr(
    "§5.7: a single-frame unmasked text message",
    frameHex(websocketFrame(true, WS_OP_TEXT, hello, zero, helloLength, null)),
    "810548656c6c6f"
  );
  t.eqStr(
    "§5.7: a single-frame masked text message",
    frameHex(websocketFrame(true, WS_OP_TEXT, hello, zero, helloLength, key)),
    "818537fa213d7f9f4d5158"
  );
  const three: i32 = 3;
  const two: i32 = 2;
  t.eqStr(
    "§5.7: the first fragment of an unmasked text message",
    frameHex(websocketFrame(false, WS_OP_TEXT, hello, zero, three, null)),
    "010348656c"
  );
  t.eqStr(
    "§5.7: the second fragment",
    frameHex(websocketFrame(true, WS_OP_CONTINUATION, hello, three, two, null)),
    "80026c6f"
  );
  t.eqStr(
    "§5.7: an unmasked ping",
    frameHex(websocketFrame(true, WS_OP_PING, hello, zero, helloLength, null)),
    "890548656c6c6f"
  );
  t.eqStr(
    "§5.7: a masked pong answering it",
    frameHex(websocketFrame(true, WS_OP_PONG, hello, zero, helloLength, key)),
    "8a8537fa213d7f9f4d5158"
  );
  const kib: u8[] = new Array<u8>(65536);
  const k256: i32 = 256;
  const k64: i32 = 65536;
  const frame256: u8[] | null = websocketFrame(true, WS_OP_BINARY, kib, zero, k256, null);
  t.eqStr(
    "§5.7: 256 bytes of binary in a single unmasked frame (the header)",
    frame256 === null ? "null" : hexOf(frame256, 0, 4),
    "827e0100"
  );
  t.eqI32("and its length", frame256 === null ? zero : toI32(frame256.length), k256 + 4);
  const frame64k: u8[] | null = websocketFrame(true, WS_OP_BINARY, kib, zero, k64, null);
  t.eqStr(
    "§5.7: 64 KiB of binary in a single unmasked frame (the header)",
    frame64k === null ? "null" : hexOf(frame64k, 0, 10),
    "827f0000000000010000"
  );
  t.eqI32("and its length", frame64k === null ? zero : toI32(frame64k.length), k64 + 10);
  const k125: i32 = 125;
  const k126: i32 = 126;
  const k65535: i32 = 65535;
  const frame125: u8[] | null = websocketFrame(true, WS_OP_PING, kib, zero, k125, null);
  t.eqStr("a 125-byte ping keeps the 7-bit length", frame125 === null ? "null" : hexOf(frame125, 0, 2), "897d");
  const frame126: u8[] | null = websocketFrame(true, WS_OP_BINARY, kib, zero, k126, null);
  t.eqStr("126 bytes take the 16-bit length", frame126 === null ? "null" : hexOf(frame126, 0, 4), "827e007e");
  const frame65535: u8[] | null = websocketFrame(false, WS_OP_BINARY, kib, zero, k65535, key);
  t.eqStr(
    "65535 bytes masked keep the 16-bit length",
    frame65535 === null ? "null" : hexOf(frame65535, 0, 8),
    "02feffff37fa213d"
  );
  const reserved: i32 = 3;
  const control: i32 = 11;
  const shortKey: u8[] = fromHex("37fa21");
  t.eqStr("refused frame: opcode 3", frameHex(websocketFrame(true, reserved, hello, zero, helloLength, null)), "null");
  t.eqStr("refused frame: opcode 11", frameHex(websocketFrame(true, control, hello, zero, helloLength, null)), "null");
  t.eqStr("refused frame: a ping that is not FIN", frameHex(websocketFrame(false, WS_OP_PING, hello, zero, helloLength, null)), "null");
  t.eqStr("refused frame: a 126-byte pong", frameHex(websocketFrame(true, WS_OP_PONG, kib, zero, k126, null)), "null");
  t.eqStr("refused frame: a 3-byte mask", frameHex(websocketFrame(true, WS_OP_TEXT, hello, zero, helloLength, shortKey)), "null");

  t.eqStr("a close payload: 1000 and \"bye\"", frameHex(websocketClosePayload(WS_CLOSE_NORMAL, "bye")), "03e8627965");
  const app: i32 = 4999;
  t.eqStr("a close payload: 4999, no reason", frameHex(websocketClosePayload(app, "")), "1387");
  const codes: i32[] = [999, 1004, 1005, 1006, 1015, 1016, 2999, 5000];
  for (const code of codes) {
    t.eqStr(`refused close payload: code ${code}`, frameHex(websocketClosePayload(code, "")), "null");
  }
  const reason123: string[] = [];
  for (let i: i32 = 0; i < 123; i += 1) {
    reason123.push("r");
  }
  const r123: string = reason123.join("");
  t.eqI32("a 123-byte reason fills a control frame", toI32(frameHex(websocketClosePayload(WS_CLOSE_NORMAL, r123)).length), k125 + k125);
  t.eqStr("refused close payload: a 124-byte reason", frameHex(websocketClosePayload(WS_CLOSE_NORMAL, `${r123}r`)), "null");
  t.eqStr("refused close payload: a reason that is not UTF-8", frameHex(websocketClosePayload(WS_CLOSE_NORMAL, String.fromCharCode(255))), "null");

  // --- §5.7's examples, decoded, and a stream cut at every byte --------------
  t.eqStr("§5.7 unmasked text, read by a client", transcript(fromHex("810548656c6c6f"), 7, false), 'text "Hello"\nneeds more');
  t.eqStr("§5.7 masked text, read by a server", transcript(fromHex("818537fa213d7f9f4d5158"), 11, true), 'text "Hello"\nneeds more');
  t.eqStr("§5.7 fragments, read as one message", transcript(fromHex("010348656c 80026c6f"), 9, false), 'text "Hello"\nneeds more');
  t.eqStr("§5.7 ping", transcript(fromHex("890548656c6c6f"), 7, false), 'ping "Hello"\nneeds more');
  t.eqStr("§5.7 masked pong", transcript(fromHex("8a8537fa213d7f9f4d5158"), 11, true), 'pong "Hello"\nneeds more');
  const big: u8[] = fromHex("827e0100");
  for (let i: i32 = 0; i < 256; i += 1) {
    big.push(toU8(i));
  }
  t.eqStr("§5.7 256 bytes of binary", transcript(big, toI32(big.length), false), "binary 256 bytes 0001020304050607\nneeds more");
  const huge: u8[] = fromHex("827f0000000000010000");
  for (let i: i32 = 0; i < 65536; i += 1) {
    huge.push(toU8(i >> 8));
  }
  t.eqStr("§5.7 64 KiB of binary", transcript(huge, toI32(huge.length), false), "binary 65536 bytes 0000000000000000\nneeds more");

  // A server's stream: a fragmented text message with a ping between its
  // fragments, a binary message, a pong, and a close with a reason; every
  // frame masked with a different key, the message's euro sign cut between
  // two fragments (e2 | 82 ac).
  const stream: u8[] = fromHex(
    "01 83 01020304 49 67 e1" + // "He" and e2, masked: 48^01 65^02 e2^03
      "89 82 0a0b0c0d 63 62" + // ping "ii" (63^0a, 62^0b) between the fragments
      "80 83 00000000 82 ac 21" + // 82 ac and "!", unmasked by a zero key
      "82 82 ffffffff 00 ff" + // binary ff 00
      "8a 80 01020304" + // an empty pong
      "88 85 00000000 03 e8 62 79 65" // close 1000 "bye"
  );
  const streamTranscript: string = 'ping "ii"\ntext "He€!"\nbinary 2 bytes ff00\npong ""\nclose 1000 "bye"';
  t.eqStr("a server's stream, whole", transcript(stream, toI32(stream.length), true), streamTranscript);
  t.eqI32("the same stream cut at every byte", firstBadCut(stream, true), none);
  const clientStream: u8[] = fromHex("010348656c 890548656c6c6f 80026c6f 880203e9");
  t.eqStr(
    "a client's stream with a ping between fragments, whole",
    transcript(clientStream, toI32(clientStream.length), false),
    'ping "Hello"\ntext "Hello"\nclose 1001 ""'
  );
  t.eqI32("the client's stream cut at every byte", firstBadCut(clientStream, false), none);

  // --- Close, and the decoder after it ---------------------------------------
  const closing: WsDecoder = new WsDecoder(false, 100);
  const closeFrames: u8[] = fromHex("8800 810548656c6c6f");
  closing.feed(closeFrames, zero, toI32(closeFrames.length));
  t.eqI32("a close frame with no payload", closing.next(), WS_CLOSE);
  t.eqI32("reports no status", closing.closeCode, WS_CLOSE_NO_STATUS);
  t.eqI32("and the close is final", closing.next(), WS_CLOSE);
  closing.feed(closeFrames, zero, toI32(closeFrames.length));
  t.eqI32("input after it is dropped", closing.next(), WS_CLOSE);

  // --- The refusals -----------------------------------------------------------
  const refusals: string[] = [
    "c10548656c6c6f", "RSV1 set",
    "a10548656c6c6f", "RSV2 set",
    "910548656c6c6f", "RSV3 set",
    "830548656c6c6f", "opcode 3",
    "8b00", "opcode 11",
    "090548656c6c6f", "a fragmented ping",
    "897e007e" + repeatHex("00", 126), "a 126-byte ping",
    "818537fa213d7f9f4d5158", "a masked frame to a client",
    "827e007d" + repeatHex("00", 125), "a 16-bit length of 125",
    "827f000000000000ffff", "a 64-bit length of 65535",
    "827f8000000000000000", "a 64-bit length with its top bit set",
    "800548656c6c6f", "a continuation with no message",
    "010348656c 810548656c6c6f", "a text message inside a fragmented one",
    "880103", "a close with a one-byte payload",
    "880203e7", "close code 999",
    "880203ec", "close code 1004",
    "880203ed", "close code 1005",
    "880203ee", "close code 1006",
    "880203f7", "close code 1015",
    "88020bb7", "close code 2999",
    "8802138a", "close code 5000",
  ];
  for (let i: i32 = 0; i >= 0 && i + 1 < toI32(refusals.length) && i < toI32(refusals.length); i += 2) {
    t.eqI32(`refused with 1002: ${refusals[i + 1]}`, refusalOf(refusals[i], false), WS_CLOSE_PROTOCOL_ERROR);
  }
  t.eqI32("refused with 1002: an unmasked frame to a server", refusalOf("810548656c6c6f", true), WS_CLOSE_PROTOCOL_ERROR);
  const invalid: string[] = [
    "8102c080", "an overlong NUL",
    "8103eda080", "a surrogate",
    "8104f4908080", "a code point past U+10FFFF",
    "8101f5", "the byte f5",
    "8101ff", "the byte ff",
    "810180", "a stray continuation byte",
    "8102e282", "a character cut by the end of the message",
    "0102e282 8001ff", "a bad byte in the second fragment",
    "880403e8c328", "a close reason that is not UTF-8",
  ];
  for (let i: i32 = 0; i >= 0 && i + 1 < toI32(invalid.length) && i < toI32(invalid.length); i += 2) {
    t.eqI32(`refused with 1007: ${invalid[i + 1]}`, refusalOf(invalid[i], false), WS_CLOSE_INVALID_DATA);
  }
  // The bad byte in the first fragment is refused before the message ends.
  t.eqI32("refused with 1007 at the first fragment: c0 never starts a character", refusalOf("0101c0", false), WS_CLOSE_INVALID_DATA);
  // §8.1 fails fast: a bad byte is refused as soon as it arrives, while the
  // rest of its frame is still owed (Autobahn 6.4.3 and 6.4.4).
  t.eqI32("refused with 1007 inside a frame still arriving", refusalOf("817e00c8 48656cc0", false), WS_CLOSE_INVALID_DATA);
  t.eqI32("refused with 1007 inside a masked frame still arriving", refusalOf("81fe00c8 37fa213d 7f9f4dfd", true), WS_CLOSE_INVALID_DATA);
  t.eqI32("refused with 1007 inside a continuation still arriving", refusalOf("010348656c 007e00c8 ff", false), WS_CLOSE_INVALID_DATA);
  t.eqI32("a valid prefix of a frame still arriving is not refused", refusalOf("817e00c8 48656c6cce", false), zero);
  t.eqStr("masked text fed a byte at a time", byteAtATime(fromHex("818537fa213d7f9f4d5158")), 'text "Hello"');
  t.eqStr(
    "masked text fragments fed a byte at a time",
    byteAtATime(fromHex("018237fa213d7f9f 808337fa213d5b964e")),
    'text "Hello"'
  );
  // A four-byte character split across reads, and across the growth of the
  // message buffer past its first 256 bytes, reads as it does whole.
  t.eqBool("a four-byte character fed a byte at a time", sameByteAtATime(fromHex("818637fa213d560ab1b0bf98")), true);
  t.eqBool(
    "a four-byte character across the buffer's growth, fed a byte at a time",
    sameByteAtATime(
      fromHex(`81fe011837fa213d${repeatHex("569b405c", 63)}569b40cda777a95c${repeatHex("569b405c", 5)}`)
    ),
    true
  );
  // The buffer grows with the bytes received, not the length a header declares.
  t.eqBool("a 65536-byte text frame with one byte arrived holds a small buffer", roomAfter("817f0000000000010000 61") <= 256, true);
  t.eqI32("refused with 1009: a 301-byte message", refusalOf(`827e012d${repeatHex("00", 301)}`, false), WS_CLOSE_TOO_BIG);
  t.eqI32("refused with 1009 from the header alone", refusalOf("827e012d", false), WS_CLOSE_TOO_BIG);
  t.eqI32(
    "refused with 1009: fragments that pass the limit together",
    refusalOf(`027e00c8${repeatHex("00", 200)}007e00c8`, false),
    WS_CLOSE_TOO_BIG
  );
  t.eqI32("refused with 1009: a 64-bit length past 2^31", refusalOf("827f0000000100000000", false), WS_CLOSE_TOO_BIG);
  t.eqI32("a 300-byte message is read", refusalOf(`827e012c${repeatHex("00", 300)}`, false), zero);

  const negativeLimit: i32 = -1;
  const tight: WsDecoder = new WsDecoder(false, negativeLimit);
  const emptyThenOne: u8[] = fromHex("8100 810141");
  tight.feed(emptyThenOne, zero, toI32(emptyThenOne.length));
  t.eqI32("a negative message limit reads an empty message", tight.next(), WS_MESSAGE);
  t.eqI32("and refuses a one-byte one", tight.next(), WS_ERROR);
  t.eqI32("with 1009", tight.closeCode, WS_CLOSE_TOO_BIG);

  const after: WsDecoder = new WsDecoder(true, 100);
  const bad: u8[] = fromHex("810548656c6c6f");
  after.feed(bad, zero, toI32(bad.length));
  t.eqI32("an error is reported", after.next(), WS_ERROR);
  t.eqStr("with its reason", after.closeReason, "an unmasked frame from a client");
  t.eqI32("and is final", after.next(), WS_ERROR);

  // --- A close's reason, read and not ------------------------------------------
  // 1000 and a reason of one to four byte characters; then 1000 and 123 bytes.
  const mixed: u8[] = fromHex("880c 03e8 24c2a2e282acf0908d88");
  const longest: u8[] = fromHex("887d 03e8");
  for (let k: i32 = 0; k < 123; k++) {
    longest.push(toU8(toI32(97) + (k % 26)));
  }
  const kept: WsDecoder = new WsDecoder(false, 100);
  t.eqBool("a decoder keeps the reason unless told not to", kept.keepCloseReason, true);
  kept.feed(mixed, zero, toI32(mixed.length));
  t.eqI32("a close with a reason in UTF-8", kept.next(), WS_CLOSE);
  const first: string = kept.closeReason;
  t.eqStr("gives it as text", first, "$\u00a2\u20ac\u{10348}");
  kept.reset();
  kept.feed(longest, zero, toI32(longest.length));
  kept.next();
  t.eqI32("the longest reason is given whole", toI32(kept.closeReason.length), toI32(123));
  t.eqStr("and the reason before it, which the program stored, is as it was", first, "$\u00a2\u20ac\u{10348}");
  const unread: WsDecoder = new WsDecoder(false, 100);
  unread.keepCloseReason = false;
  let moved: i32 = 0;
  let wrong: i32 = 0;
  for (let k: i32 = 0; k < 1000; k++) {
    const frame: u8[] = k % 2 === 0 ? longest : mixed;
    const before: i64 = Arena.mark();
    unread.reset();
    unread.feed(frame, zero, toI32(frame.length));
    const event: i32 = unread.next();
    // The first grows the buffer the decoder keeps.
    if (k > 0 && Arena.mark() !== before) {
      moved += 1;
    }
    const last: i32 = toI32(frame.length) - 1;
    if (event !== WS_CLOSE || unread.closeCode !== 1000 || unread.closeReason !== "" || unread.dataLen !== last - 1 || unread.data[unread.dataLen - 1] !== frame[last]) {
      wrong += 1;
    }
  }
  t.eqI32("told not to, it gives the code, no text, and the reason's bytes in data, a thousand times", wrong, zero);
  t.eqI32("and keeps nothing of any of them", moved, zero);

  // --- UTF-8 -------------------------------------------------------------------
  const utf8: u8[] = fromHex("24 c2a2 e282ac f0908d88 00 7f efbfbf f48fbfbf");
  t.eqBool("UTF-8 of one to four bytes, NUL and the largest code point", websocketIsUtf8(utf8, zero, toI32(utf8.length)), true);
  const cut: i32 = 4;
  t.eqBool("a window ending inside a character is not", websocketIsUtf8(utf8, zero, cut), false);
  const empty: u8[] = [];
  t.eqBool("the empty window is", websocketIsUtf8(empty, zero, zero), true);

  // Runs of ASCII are skipped 64 and 16 bytes at a time, so every check below
  // puts its byte at each place in texts that fall short of a block, fill one
  // or run past one: a skip that went too far would miss it.
  const lengths: i32[] = [15, 16, 17, 63, 64, 65, 127, 128, 129, 200];
  // A continuation byte, bytes that start no character, and lead bytes, which
  // ASCII cannot follow: a lead byte that ends one stretch of the byte loop
  // leaves its character open when the next skip is tried.
  const misplaced: u8[] = [0x80, 0xc0, 0xff, 0xc2, 0xe2, 0xf0];
  const euro: u8[] = fromHex("e282ac");
  const clef: u8[] = fromHex("f09d849e");
  let missed: i32 = 0;
  let refused: i32 = 0;
  let joined: i32 = 0;
  for (const n of lengths) {
    for (let at: i32 = 0; at < n; at += 1) {
      for (const b of misplaced) {
        const text: u8[] = new Array<u8>(n);
        text.fill(toU8(0x61));
        text[at] = b;
        if (websocketIsUtf8(text, zero, n)) {
          missed += 1;
        }
      }
      if (at + 2 < n) {
        const text: u8[] = new Array<u8>(n);
        text.fill(toU8(0x61));
        text[at] = toU8(0xc2);
        text[n - 1] = toU8(0x80);
        if (websocketIsUtf8(text, zero, n)) {
          joined += 1;
        }
      }
      for (const ch of [euro, clef]) {
        if (at + toI32(ch.length) <= n) {
          const text: u8[] = new Array<u8>(n);
          text.fill(toU8(0x61));
          for (let j: i32 = 0; j < toI32(ch.length); j += 1) {
            text[at + j] = ch[j];
          }
          if (!websocketIsUtf8(text, zero, n)) {
            refused += 1;
          }
        }
      }
    }
  }
  t.eqI32("a byte that cannot stand in ASCII is found wherever it falls", missed, zero);
  t.eqI32("a character of three or four bytes is read wherever it falls in ASCII", refused, zero);
  t.eqI32(
    "a lead byte and a continuation byte with ASCII between them are not one character",
    joined,
    zero
  );
  const fenced: u8[] = fromHex(`ff${repeatHex("61", 100)}ff`);
  const one: i32 = 1;
  const hundred: i32 = 100;
  const hundredOne: i32 = 101;
  t.eqBool("100 ASCII bytes between two bytes outside the window are", websocketIsUtf8(fenced, one, hundred), true);
  t.eqBool("and the window that takes in the first of them is not", websocketIsUtf8(fenced, zero, hundredOne), false);
  t.eqBool("nor the one that takes in the last", websocketIsUtf8(fenced, one, hundredOne), false);
  t.eqI32(
    "a character split after 79 ASCII bytes of a fragment is read",
    refusalOf(`0150${repeatHex("61", 79)}e2 800282ac`, false),
    zero
  );
  t.eqI32(
    "refused with 1007: the split character ends in ASCII",
    refusalOf(`0150${repeatHex("61", 79)}e2 80024141`, false),
    WS_CLOSE_INVALID_DATA
  );
  t.eqI32(
    "refused with 1007: ff after 80 ASCII bytes",
    refusalOf(`8151${repeatHex("61", 80)}ff`, false),
    WS_CLOSE_INVALID_DATA
  );

  // --- Writing into a caller's buffer, and starting over ------------------------
  const into: u8[] = new Array<u8>(20);
  const helloBytes: u8[] = fromHex("48656c6c6f");
  const five: i32 = 5;
  const offset: i32 = 2;
  const written: i32 = websocketWriteFrame(into, offset, true, WS_OP_TEXT, helloBytes, zero, five, null);
  t.eqStr("websocketWriteFrame writes §5.7's unmasked Hello at its offset", hexOf(into, offset, written - offset), "810548656c6c6f");
  const masked: i32 = websocketWriteFrame(into, zero, true, WS_OP_TEXT, helloBytes, zero, five, fromHex("37fa213d"));
  t.eqStr("and the masked one", hexOf(into, zero, masked), "818537fa213d7f9f4d5158");
  t.ok(
    "websocketFrameSize counts each length form and the mask",
    websocketFrameSize(toI32(125), false) === 127 &&
      websocketFrameSize(toI32(126), false) === 130 &&
      websocketFrameSize(toI32(65536), true) === 65550
  );
  const small: u8[] = new Array<u8>(6);
  t.eqI32("a frame that does not fit is WS_NO_ROOM", websocketWriteFrame(small, zero, true, WS_OP_TEXT, helloBytes, zero, five, null), WS_NO_ROOM);
  const sevenBytes: u8[] = new Array<u8>(7);
  t.eqI32("one that just fits is written", websocketWriteFrame(sevenBytes, zero, true, WS_OP_TEXT, helloBytes, zero, five, null), toI32(7));
  t.eqI32("refused: a reserved opcode", websocketWriteFrame(into, zero, true, toI32(3), helloBytes, zero, five, null), WS_REFUSED);
  t.eqI32("refused: a fragmented ping", websocketWriteFrame(into, zero, false, WS_OP_PING, helloBytes, zero, five, null), WS_REFUSED);
  t.eqI32("refused: a 3-byte mask", websocketWriteFrame(into, zero, true, WS_OP_TEXT, helloBytes, zero, five, fromHex("010203")), WS_REFUSED);

  const reused: WsDecoder = new WsDecoder(true, 100);
  reused.feed(bad, zero, toI32(bad.length));
  reused.next();
  reused.reset();
  const maskedHello: u8[] = fromHex("818537fa213d7f9f4d5158");
  reused.feed(maskedHello, zero, toI32(maskedHello.length));
  t.eqI32("reset() starts a refused decoder over", reused.next(), WS_MESSAGE);
  t.eqStr("and it reads the next connection's message", hexOf(reused.data, zero, reused.dataLen), "48656c6c6f");

  // Constants the encoder and decoder agree on.
  t.eqI32("WS_MAX_CONTROL is 125 (§5.5)", WS_MAX_CONTROL, k125);
  t.eqI32("WS_OP_CLOSE is 8 (§5.2)", WS_OP_CLOSE, WS_OP_PING - 1);
  t.eqI32("WS_MESSAGE follows WS_NEED_MORE", WS_MESSAGE, WS_NEED_MORE + 1);
  t.eqI32("WS_CLOSE_TOO_BIG is 1009 (§7.4.1)", WS_CLOSE_TOO_BIG, WS_CLOSE_NORMAL + 9);
  return t.done();
};
