// `nish/json-recover` (std/json-recover.ts) beyond the comparison with
// jsonc-parser that `tests/run.js` runs over reference.ts: what the module
// answers where it differs from jsonc-parser, the settings it adds, the limits
// it keeps, and the time two wide broken objects take.
import {
  JSON_RECOVER_ERR_COLON_EXPECTED,
  JSON_RECOVER_ERR_DEPTH,
  JSON_RECOVER_ERR_DUPLICATE_KEY,
  JSON_RECOVER_ERR_NO_VALUE,
  JSON_RECOVER_MAX_ERRORS,
  jsonRecoverErrorName,
  JsonRecoverReader,
} from "nish/json-recover";
import { JSON_TOK_ERR_TOTAL_LIMIT, JsonLimits } from "nish/json-tokenizer";
import { JSON_VALUE_ERR_VALUES, JsonDocument } from "nish/json-value";
import { Suite } from "nish/testing";

/** Keys in each wide object. */
const WIDE: i32 = 100000;
/**
 * Nanoseconds a wide object may take. It takes some 40 ms unoptimised, and a
 * look at every member for each key some 20 seconds or more even optimised.
 */
const WIDE_NANOS: i64 = 5000000000;

/** The last read's errors: each one's name and range. */
const jcErrors = (reader: JsonRecoverReader): string => {
  const parts: string[] = [];
  for (let i: i32 = 0; i < reader.errorCount(); i += 1) {
    parts.push(`${jsonRecoverErrorName(reader.errorCode(i))} ${reader.errorStart(i)}-${reader.errorEnd(i)}`);
  }
  return parts.join(", ");
};

/** The tree read from `text`, written strictly, or the code `read` answered. */
const jcTree = (reader: JsonRecoverReader, doc: JsonDocument, text: string): string => {
  const root = reader.read(text, doc);
  return root < 0 ? `${root}` : doc.stringify(root);
};

const jcRepeat = (text: string, count: i32): string => {
  const parts: string[] = [];
  for (let i: i32 = 0; i < count; i += 1) {
    parts.push(text);
  }
  return parts.join("");
};

const jcNested = (depth: i32): string => `${jcRepeat("[", depth)}${jcRepeat("]", depth)}`;

const jcDepth = (t: Suite): void => {
  const doc = new JsonDocument(new JsonLimits());
  const reader = new JsonRecoverReader();
  t.eqI32("depth: a reader's default", reader.maxDepth, 64);
  t.eqStr("depth: 64 containers are read", jcTree(reader, doc, jcNested(64)), jcNested(64));
  t.eqStr("depth: with no error", jcErrors(reader), "");
  t.eqI32("depth: 65 are not", reader.read(jcNested(65), doc), JSON_RECOVER_ERR_DEPTH);
  t.eqI32("depth: failed says so", reader.failed, JSON_RECOVER_ERR_DEPTH);
  t.eqStr("depth: the error is at the container too deep", jcErrors(reader), "TooDeep 64-65");
  reader.read(`[tru,${jcRepeat("[", 100)}`, doc);
  t.eqStr("depth: it is the last error", jcErrors(reader), "InvalidSymbol 1-4, ValueExpected 4-5, TooDeep 68-69");
  reader.maxDepth = 1000;
  t.eqI32("depth: a higher maxDepth is still 64", reader.read(jcNested(65), doc), JSON_RECOVER_ERR_DEPTH);
  reader.maxDepth = 2;
  t.eqStr("depth: a lower one holds", jcTree(reader, doc, '[{"a":1},[2]'), '[{"a":1},[2]]');
  t.eqI32("depth: and refuses one more", reader.read('[{"a":[1]}]', doc), JSON_RECOVER_ERR_DEPTH);
  t.eqStr("depth: at the object's array", jcErrors(reader), "TooDeep 6-7");
  reader.maxDepth = 3;
  reader.read('{"a":1,"a":2,"b":[{"c","c":[1]}]}', doc);
  t.eqStr("depth: the repeats in the objects left open are errors too", jcErrors(reader), "DuplicateKey 7-10, ColonExpected 22-23, DuplicateKey 23-26, TooDeep 27-28");
  reader.maxErrors = 1;
  reader.read('[tru,[[[]]]]', doc);
  t.ok("depth: with maxErrors kept already, it is one of the dropped", reader.failed === JSON_RECOVER_ERR_DEPTH && reader.errorCode(0) !== JSON_RECOVER_ERR_DEPTH && reader.dropped === 2);
  reader.maxErrors = 10;
  reader.maxDepth = -1;
  t.eqI32("depth: below 0 no container is read", reader.read("[]", doc), JSON_RECOVER_ERR_DEPTH);
  t.eqStr("depth: and a scalar is", jcTree(reader, doc, "1"), "1");
};

const jcRepeats = (t: Suite): void => {
  const doc = new JsonDocument(new JsonLimits());
  const reader = new JsonRecoverReader();
  const text = '{"a":1,"b":2,"a":3,"\\u0061":4,}';
  const root = reader.read(text, doc);
  t.eqStr("repeats: the last value, at the first place", doc.stringify(root), '{"a":4,"b":2}');
  t.eqStr("repeats: an error at each repeat", jcErrors(reader), "DuplicateKey 13-16, DuplicateKey 19-27, PropertyNameExpected 30-31, ValueExpected 30-31");
  t.eqI32("repeats: with its own code", reader.errorCode(0), JSON_RECOVER_ERR_DUPLICATE_KEY);
  t.ok("repeats: the first key's range", doc.keyStart(root, 0) === 1 && doc.keyEnd(root, 0) === 4);
  t.ok("repeats: and the last value's", doc.start(doc.at(root, 0)) === 28 && doc.end(doc.at(root, 0)) === 29);
  t.eqStr("repeats: a member with no value is no first place", jcTree(reader, doc, '{"a","b":2,"a":3}'), '{"b":2,"a":3}');
  t.eqStr("repeats: but its key counts", jcErrors(reader), "ColonExpected 4-5, DuplicateKey 11-14");
  t.eqStr("repeats: the same key in another object is none", jcTree(reader, doc, '{"a":{"a":1},"b":{"a":2}'), '{"a":{"a":1},"b":{"a":2}}');
  t.eqStr("repeats: only the brace is missing", jcErrors(reader), "CloseBraceExpected 24-24");
};

/** Where `@stoplight/json` 3.21 or jsonc-parser 2.2 answers otherwise, as the module's comment says. */
const jcDifferences = (t: Suite): void => {
  const doc = new JsonDocument(new JsonLimits());
  const reader = new JsonRecoverReader();
  reader.comments = true;
  const root = reader.read("[1 /* x", doc);
  t.eqStr("differences: an unclosed comment ends with the text", jcErrors(reader), "UnexpectedEndOfComment 3-7, CloseBracketExpected 7-7");
  t.eqI32("differences: and so does the open container", doc.end(root), 7);
  const outer = reader.read('{"x":{"a"},"b":1}', doc);
  t.eqStr("differences: a member after an object that ends without a value", doc.stringify(outer), '{"x":{},"b":1}');
  t.ok("differences: has its range in the outer object", doc.keyStart(outer, 1) === 11 && doc.end(doc.at(outer, 1)) === 16);
};

const jcComments = (t: Suite): void => {
  const doc = new JsonDocument(new JsonLimits());
  const reader = new JsonRecoverReader();
  const text = "[1, // one\n 2 /* two */]";
  t.eqStr("comments: skipped by default", jcTree(reader, doc, text), "[1,2]");
  t.eqStr("comments: each one an error", jcErrors(reader), "InvalidCommentToken 4-10, InvalidCommentToken 14-23");
  reader.comments = true;
  t.eqStr("comments: skipped when accepted", jcTree(reader, doc, text), "[1,2]");
  t.eqStr("comments: with no error", jcErrors(reader), "");
  t.eqStr("comments: a trailing comma is still one", `${jcTree(reader, doc, "[1,]")} ${jcErrors(reader)}`, "[1] ValueExpected 3-4");
};

const jcLimits = (t: Suite): void => {
  const doc = new JsonDocument(new JsonLimits());
  const reader = new JsonRecoverReader();
  t.eqI32("limits: a reader's errors", reader.maxErrors, JSON_RECOVER_MAX_ERRORS);
  t.eqI32("limits: a text with no value", reader.read(" ", doc), JSON_RECOVER_ERR_NO_VALUE);
  t.eqStr("limits: is an error at its end", jcErrors(reader), "ValueExpected 1-1");
  t.eqStr("limits: a value after an unknown word is read", jcTree(reader, doc, "x 1"), "1");
  t.ok("limits: an error past the last has no code", reader.errorCode(1) === 0 && reader.errorStart(1) === -1 && reader.errorEnd(1) === -1);
  t.ok("limits: nor one before the first", reader.errorCode(-1) === 0 && reader.errorStart(-1) === -1 && reader.errorEnd(-1) === -1);
  // Three repeats and two syntax errors: the first ones in the text are kept, whichever pass found them.
  const text = '{"a":1,"a":2,"a" 3,"a":4,}';
  const whole = jcTree(reader, doc, text);
  t.eqI32("limits: every error of a text", reader.errorCount(), 6);
  t.eqI32("limits: none dropped", reader.dropped, 0);
  reader.maxErrors = 3;
  t.eqStr("limits: fewer kept, the same tree", jcTree(reader, doc, text), whole);
  t.eqStr("limits: the first ones", jcErrors(reader), "DuplicateKey 7-10, DuplicateKey 13-16, ColonExpected 17-18");
  t.eqI32("limits: the rest are counted", reader.dropped, 3);
  reader.maxErrors = 0;
  t.eqStr("limits: none kept, the same tree", jcTree(reader, doc, text), whole);
  t.ok("limits: all of them counted", reader.errorCount() === 0 && reader.dropped === 6);
  reader.maxErrors = -1;
  reader.read(text, doc);
  t.ok("limits: below 0 is none", reader.errorCount() === 0 && reader.dropped === 6);
  reader.maxErrors = 1;
  reader.read('{"a" 1}', doc);
  t.ok("limits: the next read counts from 0", reader.dropped === 0 && reader.errorCode(0) === JSON_RECOVER_ERR_COLON_EXPECTED);
  doc.maxValues = 3;
  t.eqStr("limits: as many values as the document holds", jcTree(reader, doc, "[1,2,]"), "[1,2]");
  t.eqI32("limits: one more", reader.read("[1,2,3]", doc), JSON_VALUE_ERR_VALUES);
  t.eqI32("limits: failed says which", reader.failed, JSON_VALUE_ERR_VALUES);
  t.eqStr("limits: and the reader still reads", jcTree(reader, doc, "[1"), "[1]");
  t.eqI32("limits: with failed reset", reader.failed, 0);
  doc.maxValues = 1;
  t.eqI32("limits: a value too many before an unknown word", reader.read("[1,2 x", doc), JSON_VALUE_ERR_VALUES);
  t.eqStr("limits: is the end, and the word is not read", jcErrors(reader), "");
  doc.maxValues = 3;
  t.eqStr("limits: keys with no value, as many as values", jcTree(reader, doc, '{"a","b","c"}'), "{}");
  t.eqI32("limits: one more key", reader.read('{"a","b","c","d"}', doc), JSON_VALUE_ERR_VALUES);
  t.eqI32("limits: whatever object it is in", reader.read('[{"a","b"},{"c","d"}]', doc), JSON_VALUE_ERR_VALUES);
  t.eqI32("limits: a key too many after a repeat", reader.read('{"a":1,"a":2,"b":3,"c":4}', doc), JSON_VALUE_ERR_VALUES);
  t.eqStr("limits: leaves the repeat an error", jcErrors(reader), "DuplicateKey 7-10");
  const small = new JsonLimits();
  small.maxTotalBytes = 4;
  const short = new JsonDocument(small);
  t.eqStr("limits: a text as long as maxTotalBytes", jcTree(reader, short, "[12,"), "[12]");
  t.eqI32("limits: one byte more", reader.read("[123,", short), JSON_TOK_ERR_TOTAL_LIMIT);
  t.eqI32("limits: which reads nothing", reader.errorCount(), 0);
};

/** The bytes of the string read from `text`, the document's root. */
const jcBytes = (reader: JsonRecoverReader, doc: JsonDocument, text: string): string => {
  const value = doc.string(reader.read(text, doc));
  const parts: string[] = [];
  for (let i: i32 = 0; i < toI32(value.length); i += 1) {
    parts.push(`${value.charCodeAt(i)}`);
  }
  return parts.join(" ");
};

const jcStrings = (t: Suite): void => {
  const doc = new JsonDocument(new JsonLimits());
  const reader = new JsonRecoverReader();
  t.eqStr("strings: a pair of escapes is one character", jcBytes(reader, doc, '"\\ud83d\\ude00"'), "240 159 152 128");
  t.eqStr("strings: half a pair is its own three bytes", jcBytes(reader, doc, '"\\ud800b"'), "237 160 128 98");
  t.eqStr("strings: with no error", jcErrors(reader), "");
  t.ok("strings: which the strict parser refuses", doc.parseText('"\\ud800b"') < 0);
  t.eqStr("strings: a bad escape leaves nothing", jcBytes(reader, doc, '"a\\qb"'), "97 98");
  t.eqStr("strings: but before an emoji its low surrogate", jcBytes(reader, doc, '"\\😀"'), "237 184 128");
  t.eqStr("strings: an escape beside characters of two, three and four bytes", jcBytes(reader, doc, '"\\né€😀"'), "10 195 169 226 130 172 240 159 152 128");
  t.eqStr("strings: and in a key", jcTree(reader, doc, '{"é\\u00e9":"\\u20ac€"'), '{"éé":"€€"}');
  const every: u8[] = [34, 92, 110];
  const wanted: string[] = ["10"];
  for (let b: i32 = 128; b < 256; b += 1) {
    every.push(toU8(b));
    wanted.push(`${b}`);
  }
  every.push(34);
  t.eqStr("strings: every byte past ASCII is kept beside an escape", jcBytes(reader, doc, String.fromBytes(every, 0, toI32(every.length))), wanted.join(" "));
  const raw: u8[] = [34, 255, 200, 34];
  const text = String.fromBytes(raw, 0, 4);
  t.eqStr("strings: bytes that are not UTF-8 stay", jcBytes(reader, doc, text), "255 200");
  t.eqStr("strings: with no error either", jcErrors(reader), "");
  t.ok("strings: and the strict parser refuses them", doc.parseText(text) < 0);
};

/** Whether a hundred more reads of `text`, by a reader and a document that know it, take no memory. */
const jcFlat = (text: string): boolean => {
  const doc = new JsonDocument(new JsonLimits());
  const reader = new JsonRecoverReader();
  reader.read(text, doc);
  reader.read(text, doc);
  const before = Arena.used();
  for (let i: i32 = 0; i < 100; i += 1) {
    reader.read(text, doc);
  }
  return Arena.used() === before;
};

const jcMemory = (t: Suite): void => {
  t.ok("memory: reads of plain strings and keys take none", jcFlat('{"a":"plain","b":"two"'));
  t.ok("memory: nor of escaped ones", jcFlat('{"\\n":"\\u00e9 x","\\ud83d\\ude00":"\\q"'));
  t.ok("memory: nor of numbers, words and bad tokens", jcFlat('[true,false,null,nul,1.5,1.,1e,"open'));
  t.ok("memory: nor of repeated keys", jcFlat('{"a":1,"a":2,"b":[3,4],"b":{}'));
};

const jcNames = (t: Suite): void => {
  const names: string[] = [];
  for (let code: i32 = -50; code >= -71; code -= 1) {
    names.push(jsonRecoverErrorName(code));
  }
  t.eqStr(
    "names: every code's, and none for the others",
    names.join(" "),
    "NoValue InvalidSymbol InvalidNumberFormat PropertyNameExpected ValueExpected ColonExpected CommaExpected CloseBraceExpected CloseBracketExpected EndOfFileExpected InvalidCommentToken UnexpectedEndOfComment UnexpectedEndOfString UnexpectedEndOfNumber InvalidUnicode InvalidEscapeCharacter InvalidCharacter TooDeep   DuplicateKey ",
  );
};

/** An object of `WIDE` members, all of one key when `same`, whose closing brace is missing. */
const jcWideText = (same: boolean): string => {
  const parts: string[] = [];
  for (let i: i32 = 0; i < WIDE; i += 1) {
    parts.push(same ? `"key":${i}` : `"key${i}":${i}`);
  }
  return `{${parts.join(",")}`;
};

const jcWide = (t: Suite): void => {
  const doc = new JsonDocument(new JsonLimits());
  const reader = new JsonRecoverReader();
  reader.maxErrors = 2 * WIDE;
  const distinct = jcWideText(false);
  const repeated = jcWideText(true);
  const start: i64 = monotonicNanos();
  const wide = reader.read(distinct, doc);
  const wideTook: i64 = monotonicNanos() - start;
  t.eqI32("wide: 100,000 different keys are 100,000 members", doc.length(wide), WIDE);
  t.eqI32("wide: and the missing brace the one error", reader.errorCount(), 1);
  t.ok("wide: inside five seconds", wideTook < WIDE_NANOS);
  const again: i64 = monotonicNanos();
  const one = reader.read(repeated, doc);
  const oneTook: i64 = monotonicNanos() - again;
  t.eqStr("wide: 100,000 repeats of a key are its last value", doc.stringify(one), '{"key":99999}');
  t.eqI32("wide: and an error each but the first, and the brace", reader.errorCount(), WIDE);
  t.ok("wide: inside five seconds too", oneTook < WIDE_NANOS);
};

export const main = (): number => {
  const t = new Suite("std/json-recover");
  jcDepth(t);
  jcRepeats(t);
  jcDifferences(t);
  jcComments(t);
  jcLimits(t);
  jcStrings(t);
  jcMemory(t);
  jcNames(t);
  jcWide(t);
  return t.done();
};
