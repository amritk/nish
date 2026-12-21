// The ranges `parseRanged` or `parseTextRanged` records, printed for
// `tests/run.js` to hold against jsonc-parser's (tests/json-ranges/). The first
// argument is the method's name, and each other one a document, the lower-case
// hex of its UTF-8 bytes, so both runs, native and under Node, have the same
// bytes to count offsets in. `parseTextRanged` takes them as the string
// `String.fromBytes` makes, which under Node has one unit per byte, the only
// kind it reads beyond ASCII there.
//
// One line per document, `document <error>`, then one per value in it:
//
//   <path> <start> <end>                       the root, or an array's element
//   <path> <start> <end> <keyStart> <keyEnd>   an object's member
//
// A path is `$`, then per level `/i<index>` for an element or `/k<hex>` for a
// member, the hex of the key's bytes, so no key can hold a space or a slash.
import { JsonLimits } from "nish/json-tokenizer";
import { JSON_VALUE_ARRAY, JSON_VALUE_DUPLICATE_LAST, JSON_VALUE_OBJECT, JsonDocument } from "nish/json-value";

const HEX: string = "0123456789abcdef";

/** The value of one lower-case hex digit. */
const jrNibble = (c: i32): i32 => (c >= 97 ? c - 87 : c - 48);

/** The bytes `hex` spells. */
const jrUnhex = (hex: string): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i + 1 < toI32(hex.length); i += 2) {
    out.push(toU8(jrNibble(toI32(hex.charCodeAt(i))) * 16 + jrNibble(toI32(hex.charCodeAt(i + 1)))));
  }
  return out;
};

/** The hex of a key's UTF-8 bytes: `keyAt` gives one unit per byte under Node too (`String.fromBytes`). */
const jrHex = (key: string): string => {
  const parts: string[] = [];
  for (let i: i32 = 0; i < toI32(key.length); i += 1) {
    const byte: i32 = toI32(key.charCodeAt(i));
    parts.push(HEX.substring(byte >> 4, (byte >> 4) + 1));
    parts.push(HEX.substring(byte & 15, (byte & 15) + 1));
  }
  return parts.join("");
};

/** Print `v`, a line `path` starts, then everything inside it. `key` is ` keyStart keyEnd` for a member. */
const jrPrint = (doc: JsonDocument, v: i32, path: string, key: string): void => {
  console.log(`${path} ${doc.start(v)} ${doc.end(v)}${key}`);
  const kind = doc.kind(v);
  if (kind === JSON_VALUE_ARRAY) {
    for (let i: i32 = 0; i < doc.length(v); i += 1) {
      jrPrint(doc, doc.at(v, i), `${path}/i${i}`, "");
    }
  } else if (kind === JSON_VALUE_OBJECT) {
    for (let i: i32 = 0; i < doc.length(v); i += 1) {
      const member = `${path}/k${jrHex(doc.keyAt(v, i))}`;
      jrPrint(doc, doc.at(v, i), member, ` ${doc.keyStart(v, i)} ${doc.keyEnd(v, i)}`);
    }
  }
};

export const main = (): number => {
  const doc = new JsonDocument(new JsonLimits());
  // What JSON.parse, and so @stoplight/json, does with a repeated key.
  doc.duplicates = JSON_VALUE_DUPLICATE_LAST;
  const text = process.argv[1] === "parseTextRanged";
  for (let i: i32 = 2; i < toI32(process.argv.length); i += 1) {
    const bytes = jrUnhex(process.argv[i]);
    const length = toI32(bytes.length);
    const root = text ? doc.parseTextRanged(String.fromBytes(bytes, 0, length)) : doc.parseRanged(bytes, 0, length);
    if (root < 0) {
      console.log(`document ${root}@${doc.errorAt}`);
      continue;
    }
    console.log("document 0");
    jrPrint(doc, root, "$", "");
  }
  return 0;
};
