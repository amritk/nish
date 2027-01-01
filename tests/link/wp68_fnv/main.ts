// `nish/atoms/hash` beside the steps it was written from, kept here as they
// stood: the byte step in `u32`, as `std/net/postgres.ts` and the compiler had
// it, `std/net/tls/ticket.ts`'s in a masked `u64`, and `std/net/router.ts`'s,
// which takes a whole word. The published FNV-1a answers pin the constants, so a
// change to every copy at once is caught too, and one ticket id's slot pins the
// basis and the modulus `TlsTicketStrikes.home` puts around the step.
import { fnv1aStep } from "nish/atoms/hash";
import { TlsTicketStrikes } from "nish/net/tls/ticket";
import { Suite } from "nish/testing";

const BASIS: u32 = 2166136261;

const oldStep = (hash: u32, value: u32): u32 => (hash ^ value) * 16777619;

const oldMasked = (hash: u64, byte: u8): u64 => ((hash ^ toU64(byte)) * 16777619) & 4294967295;

/** FNV-1a of `text`, a byte a step from the offset basis, as a caller writes it. */
const fnv1a = (text: string): u32 => {
  let hash: u32 = BASIS;
  for (let i: i32 = 0; i < text.length; i++) {
    hash = fnv1aStep(hash, toU32(text.charCodeAt(i)));
  }
  return hash;
};

export const main = (): i32 => {
  const t = new Suite("wp68 fnv");

  // The test vectors of the FNV reference code, 32-bit FNV-1a.
  t.eqI64("the empty string", toI64(fnv1a("")), 0x811c9dc5);
  t.eqI64("a", toI64(fnv1a("a")), 0xe40c292c);
  t.eqI64("b", toI64(fnv1a("b")), 0xe70c2de5);
  t.eqI64("foobar", toI64(fnv1a("foobar")), 0xbf9cf968);

  // Every byte from 4096 hashes, each the last answer, so the high bits vary.
  let bytesWrong: u32 = 0;
  let maskedWrong: u32 = 0;
  let wordsWrong: u32 = 0;
  let hash: u32 = BASIS;
  let word: u32 = 1;
  for (let round: i32 = 0; round < 4096; round++) {
    for (let b: i32 = 0; b < 256; b++) {
      const got: u32 = fnv1aStep(hash, toU32(b));
      if (got !== oldStep(hash, toU32(b))) {
        bytesWrong += 1;
      }
      if (toU64(got) !== oldMasked(toU64(hash), toU8(b))) {
        maskedWrong += 1;
      }
    }
    if (fnv1aStep(hash, word) !== oldStep(hash, word)) {
      wordsWrong += 1;
    }
    hash = fnv1aStep(hash, toU32(round & 255));
    word = word * 1664525 + 1013904223;
  }
  t.eqI64("no byte answers otherwise than the u32 step", toI64(bytesWrong), 0);
  t.eqI64("no byte answers otherwise than the masked u64 step", toI64(maskedWrong), 0);
  t.eqI64("no word answers otherwise than the router's step", toI64(wordsWrong), 0);

  // FNV-1a of "ticket-nonce", 12 bytes, is 0x2a8dcb57; the slot is that modulo 1000.
  const id: u8[] = [];
  const text: string = "ticket-nonce";
  for (let i: i32 = 0; i < text.length; i++) {
    id.push(toU8(text.charCodeAt(i)));
  }
  t.eqI64("a ticket id's slot", toI64(new TlsTicketStrikes(1000).home(id)), 703);
  return t.done();
};
