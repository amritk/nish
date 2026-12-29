// What `nish/json-recover` reads of a document, printed for `tests/run.js` to
// hold against jsonc-parser's (tests/json-recover/). The first argument says
// whether comments are accepted, `comments` or `strict`, and each other one is
// a document, the lower-case hex of its UTF-8 bytes, read as the string
// `String.fromBytes` makes, which under Node has one unit per byte, the only
// kind the reader takes beyond ASCII there.
//
// One line per document, then one per error and one per value in it:
//
//   document tree                                     or `none`, or its error code
//   error <name> <start> <end>
//   <path> <value> <start> <end>                      the root, or an array's element
//   <path> <value> <start> <end> <keyStart> <keyEnd>  an object's member
//
// A path is `$`, then per level `/i<index>` for an element or `/k<hex>` for a
// member; a value is `{`, `[`, `s<hex>` for a string or `n<text>`. The hex is
// of the string's bytes, so no line holds a space or a line break of its own.
import {
  JSON_RECOVER_ERR_NO_VALUE,
  jsonRecoverErrorName,
  JsonRecoverReader,
} from "nish/json-recover";
import { JsonLimits } from "nish/json-tokenizer";
import {
  JSON_VALUE_ARRAY,
  JSON_VALUE_BOOLEAN,
  JSON_VALUE_NUMBER,
  JSON_VALUE_OBJECT,
  JSON_VALUE_STRING,
  JsonDocument,
} from "nish/json-value";

const HEX: string = "0123456789abcdef";

/** The value of one lower-case hex digit. */
const jcNibble = (c: i32): i32 => (c >= 97 ? c - 87 : c - 48);

/** The bytes `hex` spells. */
const jcUnhex = (hex: string): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i + 1 < toI32(hex.length); i += 2) {
    out.push(toU8(jcNibble(toI32(hex.charCodeAt(i))) * 16 + jcNibble(toI32(hex.charCodeAt(i + 1)))));
  }
  return out;
};

/** The hex of a string's bytes: the document gives one unit per byte under Node too. */
const jcHex = (text: string): string => {
  const parts: string[] = [];
  for (let i: i32 = 0; i < toI32(text.length); i += 1) {
    const byte: i32 = toI32(text.charCodeAt(i));
    parts.push(HEX.substring(byte >> 4, (byte >> 4) + 1));
    parts.push(HEX.substring(byte & 15, (byte & 15) + 1));
  }
  return parts.join("");
};

/** What `v` says itself, as the lines above spell it. */
const jcShown = (doc: JsonDocument, v: i32): string => {
  const kind = doc.kind(v);
  if (kind === JSON_VALUE_OBJECT) {
    return "{";
  }
  if (kind === JSON_VALUE_ARRAY) {
    return "[";
  }
  if (kind === JSON_VALUE_STRING) {
    return `s${jcHex(doc.string(v))}`;
  }
  if (kind === JSON_VALUE_NUMBER) {
    return `n${doc.numberText(v)}`;
  }
  if (kind === JSON_VALUE_BOOLEAN) {
    return doc.boolean(v) ? "ntrue" : "nfalse";
  }
  return "nnull";
};

/** Print `v`, a line `path` starts, then everything inside it. `key` is ` keyStart keyEnd` for a member. */
const jcPrint = (doc: JsonDocument, v: i32, path: string, key: string): void => {
  console.log(`${path} ${jcShown(doc, v)} ${doc.start(v)} ${doc.end(v)}${key}`);
  const kind = doc.kind(v);
  if (kind === JSON_VALUE_ARRAY) {
    for (let i: i32 = 0; i < doc.length(v); i += 1) {
      jcPrint(doc, doc.at(v, i), `${path}/i${i}`, "");
    }
  } else if (kind === JSON_VALUE_OBJECT) {
    for (let i: i32 = 0; i < doc.length(v); i += 1) {
      const member = `${path}/k${jcHex(doc.keyAt(v, i))}`;
      jcPrint(doc, doc.at(v, i), member, ` ${doc.keyStart(v, i)} ${doc.keyEnd(v, i)}`);
    }
  }
};

export const main = (): number => {
  // One document and one reader for all of them, so what a read leaves behind
  // would show in the next one.
  const doc = new JsonDocument(new JsonLimits());
  const reader = new JsonRecoverReader();
  reader.comments = process.argv[1] === "comments";
  for (let i: i32 = 2; i < toI32(process.argv.length); i += 1) {
    const bytes = jcUnhex(process.argv[i]);
    const root = reader.read(String.fromBytes(bytes, 0, toI32(bytes.length)), doc);
    if (root >= 0) {
      console.log("document tree");
    } else {
      console.log(root === JSON_RECOVER_ERR_NO_VALUE ? "document none" : `document ${root}`);
    }
    for (let e: i32 = 0; e < reader.errorCount(); e += 1) {
      console.log(`error ${jsonRecoverErrorName(reader.errorCode(e))} ${reader.errorStart(e)} ${reader.errorEnd(e)}`);
    }
    if (root >= 0) {
      jcPrint(doc, root, "$", "");
    }
  }
  return 0;
};
