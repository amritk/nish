// The decode `c/threads.c` calls on each of its threads.
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

// The word has an `a` 11 letters from its end, so a search has to know which of
// the last 11 letters were one: up to 2048 states, which the regex builds as it
// meets them. Four threads that start with nothing compiled are all still
// building when they overlap, where a small pattern would soon be only read.
export class Word {
  static readonly json = { constraints: { word: { pattern: "^[ab]*a[ab]{10}$" } } };
  word: string = "";
}

class Words {
  rows: Word[] = [];
}

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

/** `{"rows":[…]}` of 200 words that match, each a new run of letters, and then `last`. */
const body = (last: string): u8[] => {
  const parts: string[] = [];
  let seed: u32 = 1;
  for (let i: i32 = 0; i < 200; i += 1) {
    const letters: string[] = [];
    for (let k: i32 = 0; k < 40; k += 1) {
      seed = seed * 1103515245 + 12345;
      letters.push(k === 29 || ((seed >> 16) & 1) === 0 ? "a" : "b");
    }
    parts.push(`{"word":"${letters.join("")}"}`);
  }
  parts.push(`{"word":"${last}"}`);
  return bytes(`{"rows":[${parts.join(",")}]}`);
};

const right = (d: JsonDecoder, src: u8[], fails: boolean): boolean => {
  d.reset(src, 0, toI32(src.length));
  const out = new Words();
  jsonDecode(d, out);
  return fails ? d.failed !== 0 && toI32(out.rows.length) >= 200 : d.failed === 0 && toI32(out.rows.length) === 201;
};

/** How many of `2 * rounds` decodes answered right: one body passes, one fails at its last row. */
export const decodeRound = (rounds: i32): i32 => {
  const good = body("abbbbbbbbbb");
  const bad = body("babbbbbbbbb");
  const d = new JsonDecoder(good, 0, 0, new JsonLimits());
  let count: i32 = 0;
  for (let i: i32 = 0; i < rounds; i += 1) {
    if (right(d, good, false)) {
      count += 1;
    }
    if (right(d, bad, true)) {
      count += 1;
    }
  }
  return count;
};
