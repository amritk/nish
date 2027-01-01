// The coded answers behind `coding.ts` and `net_fetch_async_coding`: one HTTP
// response per path, its body coded with the shipped compressors and then, for
// the refusals, damaged. Every answer closes its connection, so a server may
// take them one at a time.
import { Crc32 } from "nish/compress/checksum";
import { DEFLATE_DEFAULT, DEFLATE_FAST, compressBound, deflateCompress } from "nish/compress/deflate";
import { GzipWriter, gzipCompress } from "nish/compress/gzip";
import { zlibCompress } from "nish/compress/zlib";

/**
 * The decoded size of `/bomb`: 256 MiB. A larger one would test no more: the
 * client stops at its 1 MiB cap, so the rest is never decoded. At 1 GiB the
 * bomb is 1,284,115 bytes as sent, over that cap, so its Content-Length would
 * be refused and the decoder never run.
 */
const BOMB_BYTES: i64 = 268435456;

const MIB: i32 = 1048576;

export const bytesOf = (s: string): u8[] => {
  const out: u8[] = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(s.length); i++) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

/** The short body most paths answer. */
export const SHORT: string = "a coded body, a coded body, a coded body";

/**
 * 300,000 bytes that compress to several reads' worth: longer than either
 * decoder's window, so a body decoded in one step or from a window that does
 * not slide comes out wrong.
 */
export const longBody = (): u8[] => {
  const out: u8[] = new Array<u8>(300000);
  let x: i32 = 7;
  for (let i: i32 = 0; i < toI32(out.length); i++) {
    x = (x * 1103 + 12345) % 65521;
    out[i] = toU8(97 + (x >> 4) % 23);
  }
  return out;
};

const packed = (kind: string, plain: u8[]): u8[] => {
  const n: i32 = toI32(plain.length);
  const out: u8[] = new Array<u8>(compressBound(n) + 32);
  let end: i32 = 0;
  if (kind === "gzip") {
    end = gzipCompress(plain, 0, n, out, 0, DEFLATE_FAST);
  } else if (kind === "zlib") {
    end = zlibCompress(plain, 0, n, out, 0, DEFLATE_FAST);
  } else {
    end = deflateCompress(plain, 0, n, out, 0, DEFLATE_FAST);
  }
  return out.slice(0, end);
};

/**
 * One gzip member that decodes to 256 MiB of zeros. It is under 1 MiB itself,
 * so a client held to 1 MiB takes its Content-Length and only the decoded size
 * can be refused.
 */
export const gzipBomb = (): u8[] => {
  const zeros: u8[] = new Array<u8>(MIB);
  const writer: GzipWriter = new GzipWriter(DEFLATE_DEFAULT);
  const out: u8[] = new Array<u8>(writer.bound(MIB) + 8 * MIB);
  let at: i32 = 0;
  for (let done: i64 = 0; done < BOMB_BYTES; done += toI64(MIB)) {
    at = writer.write(zeros, 0, MIB, out, at);
  }
  return out.slice(0, writer.finish(out, at));
};

/** `bytes` with the bit pattern of the byte `back` from the end inverted. */
const damaged = (bytes: u8[], back: i32): u8[] => {
  const at: i32 = toI32(bytes.length) - back;
  bytes[at] = bytes[at] ^ 255;
  return bytes;
};

const cut = (bytes: u8[], back: i32): u8[] => bytes.slice(0, toI32(bytes.length) - back);

const joined = (a: u8[], b: u8[]): u8[] => {
  const out: u8[] = a.slice(0, toI32(a.length));
  for (const x of b) {
    out.push(x);
  }
  return out;
};

/** `plain` as a gzip member whose header has `flags` and, after its ten bytes, `fields`. */
const headed = (flags: i32, fields: u8[], plain: u8[]): u8[] => {
  const member: u8[] = packed("gzip", plain);
  member[3] = toU8(flags);
  return joined(joined(member.slice(0, 10), fields), member.slice(10, toI32(member.length)));
};

/** `plain` as a gzip member with every optional header field, its header checksum off by `error`. */
const named = (plain: u8[], error: i64): u8[] => {
  const extra: u8[] = [3, 0, 31, 0, 139];
  const fields: u8[] = joined(extra, joined(joined(bytesOf("name.txt"), [0]), joined(bytesOf("a comment"), [0])));
  const top: u8[] = headed(30, fields, plain).slice(0, 10 + toI32(fields.length));
  const sum: i64 = (new Crc32().ofRange(top, 0, toI32(top.length)) + error) & 0xffff;
  return headed(30, joined(fields, [toU8(sum & 255), toU8(sum >> 8)]), plain);
};

/**
 * Two members, the second of which copies its three bytes from the last of the
 * first. Its trailer is right for them, so only the reach is wrong.
 */
const reaching = (plain: u8[]): u8[] => {
  const last: u8 = plain[toI32(plain.length) - 1];
  const copied: u8[] = packed("gzip", [last, last, last]);
  const n: i32 = toI32(copied.length);
  // One final block of fixed codes: length 3 at distance 1, then its end.
  const member: u8[] = joined(joined(copied.slice(0, 10), [3, 2, 0]), copied.slice(n - 8, n));
  return joined(packed("gzip", plain), member);
};

/** `n`, below 4096, in hexadecimal. */
const hex = (n: i32): string => {
  const digits: string = "0123456789abcdef";
  const a: i32 = (n >> 8) & 15;
  const b: i32 = (n >> 4) & 15;
  const c: i32 = n & 15;
  return `${digits.substring(a, a + 1)}${digits.substring(b, b + 1)}${digits.substring(c, c + 1)}`;
};

/** The parts of `s` between each `by`. */
const parts = (s: string, by: string): string[] => {
  const out: string[] = [];
  let rest: string = s;
  let at: i32 = toI32(rest.indexOf(by));
  while (at >= 0) {
    out.push(rest.substring(0, at));
    rest = rest.substring(at + toI32(by.length), toI32(rest.length));
    at = toI32(rest.indexOf(by));
  }
  out.push(rest);
  return out;
};

const answer = (coding: string, body: u8[], head: boolean): u8[] => {
  const field: string = coding === "" ? "" : `Content-Encoding: ${coding}\r\n`;
  const top: string = `HTTP/1.1 200 OK\r\n${field}Content-Length: ${toI32(body.length)}\r\nConnection: close\r\n\r\n`;
  return head ? bytesOf(top) : joined(bytesOf(top), body);
};

/** `body` in chunks of `size` bytes, so a coded stream is split where no decoder would. */
const chunked = (coding: string, body: u8[], size: i32): u8[] => {
  let out: u8[] = bytesOf(`HTTP/1.1 200 OK\r\nContent-Encoding: ${coding}\r\nTransfer-Encoding: chunked\r\nConnection: close\r\n\r\n`);
  for (let at: i32 = 0; at < toI32(body.length); at += size) {
    const piece: u8[] = body.slice(at, at + size);
    out = joined(joined(out, bytesOf(`${hex(toI32(piece.length))}\r\n`)), joined(piece, [13, 10]));
  }
  return joined(out, bytesOf("0\r\n\r\n"));
};

/** The value of every `Accept-Encoding` field of a request head, joined by `|`; "none" without one. */
const accepts = (head: string): string => {
  const found: string[] = [];
  for (const line of parts(head, "\r\n")) {
    const colon: i32 = toI32(line.indexOf(":"));
    const name: string = colon > 0 ? line.substring(0, colon) : "";
    if (name === "Accept-Encoding" || name === "accept-encoding") {
      found.push(line.substring(colon + 2, toI32(line.length)));
    }
  }
  return found.length === 0 ? "none" : found.join("|");
};

/** The whole response to a request whose head is `request`. */
export const codedAnswer = (request: string, bomb: u8[]): u8[] => {
  const words: string[] = parts(request, " ");
  const head: boolean = words[0] === "HEAD";
  const path: string = toI32(words.length) > 1 ? words[1] : "";
  const plain: u8[] = bytesOf(SHORT);
  if (path === "/accept") {
    return answer("", bytesOf(accepts(request)), head);
  }
  if (path === "/gzip" || path === "/x-gzip" || path === "/GZip") {
    return answer(path.substring(1, toI32(path.length)), packed("gzip", plain), head);
  }
  if (path === "/zlib") {
    return answer("deflate", packed("zlib", plain), head);
  }
  if (path === "/raw") {
    return answer("deflate", packed("raw", plain), head);
  }
  // A stored block with non-zero padding bits: the first byte reads as the zlib
  // format's CM and CINFO, and only the header's own check says it is not one.
  if (path === "/raw-stored") {
    return answer("deflate", joined(joined([8, 40, 0, 215, 255], plain), [1, 0, 0, 255, 255]), head);
  }
  if (path === "/identity") {
    return answer("identity", plain, head);
  }
  if (path === "/plain" || path === "/again") {
    return answer("", plain, head);
  }
  if (path === "/br") {
    return answer("br", plain, head);
  }
  if (path === "/stacked") {
    return answer("gzip, gzip", packed("gzip", packed("gzip", plain)), head);
  }
  if (path === "/two-fields") {
    return answer("gzip\r\nContent-Encoding: gzip", packed("gzip", packed("gzip", plain)), head);
  }
  if (path === "/long-gzip") {
    return answer("gzip", packed("gzip", longBody()), head);
  }
  if (path === "/long-zlib") {
    return answer("deflate", packed("zlib", longBody()), head);
  }
  if (path === "/long-raw") {
    return answer("deflate", packed("raw", longBody()), head);
  }
  if (path === "/chunked-gzip") {
    return chunked("gzip", packed("gzip", plain), 1);
  }
  if (path === "/chunked-zlib") {
    return chunked("deflate", packed("zlib", plain), 1);
  }
  if (path === "/until-close") {
    return joined(bytesOf("HTTP/1.1 200 OK\r\nContent-Encoding: gzip\r\nConnection: close\r\n\r\n"), packed("gzip", plain));
  }
  if (path === "/members") {
    return answer("gzip", joined(packed("gzip", plain), packed("gzip", plain)), head);
  }
  if (path === "/chunked-members") {
    return chunked("gzip", joined(packed("gzip", plain), packed("gzip", plain)), 1);
  }
  if (path === "/reaching") {
    return answer("gzip", reaching(plain), head);
  }
  if (path === "/long-reaching") {
    return answer("gzip", reaching(longBody()), head);
  }
  if (path === "/long-members") {
    return answer("gzip", joined(packed("gzip", longBody()), packed("gzip", plain)), head);
  }
  if (path === "/trailing-gzip") {
    return answer("gzip", joined(packed("gzip", plain), [1, 2, 3]), head);
  }
  if (path === "/cut-member") {
    return answer("gzip", joined(packed("gzip", plain), [31, 139, 8]), head);
  }
  if (path === "/named") {
    return answer("gzip", named(plain, 0), head);
  }
  if (path === "/chunked-named") {
    return chunked("gzip", named(plain, 0), 1);
  }
  if (path === "/chunked-name") {
    return chunked("gzip", headed(8, joined(bytesOf("name.txt"), [0]), plain), 1);
  }
  if (path === "/bad-header-crc") {
    return answer("gzip", named(plain, 1), head);
  }
  if (path === "/reserved-flag") {
    return answer("gzip", headed(32, [], plain), head);
  }
  if (path === "/other-method") {
    const member: u8[] = packed("gzip", plain);
    member[2] = 7;
    return answer("gzip", member, head);
  }
  if (path === "/other-magic") {
    const member: u8[] = packed("gzip", plain);
    member[0] = 30;
    return answer("gzip", member, head);
  }
  if (path === "/cut-extra") {
    return answer("gzip", named(plain, 0).slice(0, 13), head);
  }
  if (path === "/cut-name") {
    return answer("gzip", named(plain, 0).slice(0, 18), head);
  }
  if (path === "/full-name" || path === "/long-name") {
    // Ten fixed bytes, the name and its zero: a header of 16,384 bytes, the
    // decoder's whole input, or of one more.
    const name = new Array<u8>(path === "/full-name" ? 16373 : 16374);
    name.fill(97);
    return answer("gzip", headed(8, joined(name, [0]), plain), head);
  }
  if (path === "/bad-crc") {
    return answer("gzip", damaged(packed("gzip", plain), 8), head);
  }
  if (path === "/bad-size") {
    return answer("gzip", damaged(packed("gzip", plain), 1), head);
  }
  if (path === "/bad-adler") {
    return answer("deflate", damaged(packed("zlib", plain), 1), head);
  }
  if (path === "/not-gzip") {
    return answer("gzip", plain, head);
  }
  if (path === "/dictionary") {
    const stream: u8[] = packed("zlib", plain);
    // The same method and window, FDICT set, and a header checksum that holds.
    stream[1] = 32;
    return answer("deflate", stream, head);
  }
  if (path === "/trailing-zlib") {
    return answer("deflate", joined(packed("zlib", plain), [1, 2, 3]), head);
  }
  if (path === "/trailing-raw") {
    return answer("deflate", joined(packed("raw", plain), [1, 2, 3]), head);
  }
  if (path === "/cut-gzip") {
    return answer("gzip", cut(packed("gzip", plain), 12), head);
  }
  if (path === "/cut-gzip-trailer") {
    return answer("gzip", cut(packed("gzip", plain), 3), head);
  }
  if (path === "/cut-zlib") {
    return answer("deflate", cut(packed("zlib", plain), 8), head);
  }
  if (path === "/cut-zlib-trailer") {
    return answer("deflate", cut(packed("zlib", plain), 1), head);
  }
  if (path === "/cut-raw") {
    return answer("deflate", cut(packed("raw", plain), 4), head);
  }
  if (path === "/one-byte") {
    return answer("deflate", [120], head);
  }
  if (path === "/empty-gzip") {
    return answer("gzip", [], head);
  }
  if (path === "/empty-br") {
    return answer("br", [], head);
  }
  if (path === "/204") {
    return bytesOf("HTTP/1.1 204 No Content\r\nContent-Encoding: gzip\r\nConnection: close\r\n\r\n");
  }
  if (path === "/304") {
    return bytesOf("HTTP/1.1 304 Not Modified\r\nContent-Encoding: gzip\r\nConnection: close\r\n\r\n");
  }
  // A redirect whose connection the server keeps for one request more.
  if (path === "/hop-again") {
    return bytesOf("HTTP/1.1 302 Found\r\nLocation: /again\r\nContent-Encoding: br\r\nContent-Length: 5\r\n\r\nmoved");
  }
  // A redirect to a port nothing listens on, whose own connection may be kept.
  if (path === "/hop-kept") {
    return bytesOf("HTTP/1.1 302 Found\r\nLocation: http://127.0.0.1:1/\r\nContent-Encoding: br\r\nContent-Length: 5\r\n\r\nmoved");
  }
  if (path === "/hop") {
    return bytesOf("HTTP/1.1 302 Found\r\nLocation: /gzip\r\nContent-Encoding: br\r\nContent-Length: 5\r\nConnection: close\r\n\r\nmoved");
  }
  if (path === "/bomb") {
    return answer("gzip", bomb, head);
  }
  if (path === "/empty-members") {
    // 2000 bytes as sent, none decoded. Chunked, so no Content-Length is refused at the head.
    const member: u8[] = packed("gzip", []);
    let run: u8[] = [];
    while (run.length < 2000) {
      run = joined(run, member);
    }
    return chunked("gzip", run, 100);
  }
  if (path === "/zlib-bomb") {
    return answer("deflate", packed("zlib", new Array<u8>(4 * MIB)), head);
  }
  return bytesOf("HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
};
