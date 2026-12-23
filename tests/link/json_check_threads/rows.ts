// The decode `c/threads.c` calls on each of its threads.
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, jsonDecode } from "nish/json-typed";

export class Word {
  static readonly json = { constraints: { word: { pattern: "^(a|b|ab)*c$" } } };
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

/** `{"rows":[…]}` of 50 words that match and, when `last` does not, one that breaks it. */
const body = (last: string): u8[] => {
  const parts: string[] = [];
  for (let i: i32 = 0; i < 50; i += 1) {
    parts.push(`{"word":"ababbaab${i % 2 === 0 ? "ab" : "ba"}c"}`);
  }
  parts.push(`{"word":"${last}"}`);
  return bytes(`{"rows":[${parts.join(",")}]}`);
};

const right = (d: JsonDecoder, src: u8[], fails: boolean): boolean => {
  d.reset(src, 0, toI32(src.length));
  const out = new Words();
  jsonDecode(d, out);
  return fails ? d.failed !== 0 && toI32(out.rows.length) >= 50 : d.failed === 0 && toI32(out.rows.length) === 51;
};

/** How many of `2 * rounds` decodes answered right: one body passes, one fails at its last row. */
export const decodeRound = (rounds: i32): i32 => {
  const good = body("abc");
  const bad = body("abcab");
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
