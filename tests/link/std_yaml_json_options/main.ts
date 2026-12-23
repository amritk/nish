// `nish/yaml-json` (std/yaml-json.ts): the loader's two options, both off by
// default. `nonFinite` loads `.inf`, `-.inf` and `.nan` as numbers, and these
// pin what every reader and writer answers for one; `resolvedKeys` spells a
// key that is not a string as JavaScript's `String()` of its value.
import { JSON_WRITE_NON_FINITE, JsonWriter } from "nish/json";
import { jsonEqual, jsonEqualFirstDuplicate, jsonEqualHash } from "nish/json-equal";
import {
  JSON_NUMBER_ERR_NAN,
  JSON_NUMBER_ERR_SYNTAX,
  jsonNumberCanonical,
  jsonNumberCompare,
  jsonNumberMultipleOf,
} from "nish/json-number";
import { JSON_TOK_ERR_TOTAL_LIMIT, JsonLimits } from "nish/json-tokenizer";
import {
  JSON_VALUE_DUPLICATE_LAST,
  JSON_VALUE_ERR_DUPLICATE,
  JSON_VALUE_NUMBER,
  JsonDocument,
  JsonValue,
} from "nish/json-value";
import { Suite } from "nish/testing";
import { YamlOptions, parseYaml, parseYamlWith } from "nish/yaml";
import {
  YAML_JSON_ERR_EXPANSION,
  YAML_JSON_ERR_NOT_FINITE,
  YAML_JSON_ERR_NUMBER,
  YAML_JSON_ERR_YAML,
  YamlJsonLoader,
} from "nish/yaml-json";
import { stringifyYaml } from "nish/yaml-write";

const yoDoc = (): JsonDocument => new JsonDocument(new JsonLimits());

const yoLoader = (nonFinite: boolean, resolvedKeys: boolean): YamlJsonLoader => {
  const loader = new YamlJsonLoader();
  loader.nonFinite = nonFinite;
  loader.resolvedKeys = resolvedKeys;
  return loader;
};

/** Document 0 of `text`, with merge keys applied. */
const yoLoad = (loader: YamlJsonLoader, doc: JsonDocument, text: string): JsonValue => {
  const options = new YamlOptions();
  options.merge = true;
  return loader.load(parseYamlWith(text, options), 0, doc);
};

const yoSlice = (text: string, a: i32, b: i32): string =>
  a < 0 || b < a || b > toI32(text.length) ? `- ${a} ${b}` : text.substring(a, b);

/** `text` without the tag it opens with: a range starts after one. */
const yoUntagged = (text: string): string =>
  text.startsWith("!!") ? text.substring(toI32(text.indexOf(" ")) + 1, toI32(text.length)) : text;

/** The keys of object `o`, each in `<>`. */
const yoKeys = (doc: JsonDocument, o: JsonValue): string => {
  let out = "";
  for (let i: i32 = 0; i < doc.length(o); i += 1) {
    out = `${out}<${doc.keyAt(o, i)}>`;
  }
  return out;
};

const yoReaders = (t: Suite): void => {
  const spelled: string[] = [".inf", ".Inf", "+.INF", "-.inf", "-.INF", ".nan", ".NaN", ".NAN", "!!float .inf"];
  const texts: string[] = [".inf", ".inf", ".inf", "-.inf", "-.inf", ".nan", ".nan", ".nan", ".inf"];
  const reads: string[] = ["Infinity", "Infinity", "Infinity", "-Infinity", "-Infinity", "NaN", "NaN", "NaN", "Infinity"];
  for (let i: i32 = 0; i < toI32(spelled.length); i += 1) {
    const doc = yoDoc();
    const v = yoLoad(yoLoader(true, false), doc, spelled[i]);
    const name = spelled[i];
    t.eqI32(`${name}: is a number`, doc.kind(v), JSON_VALUE_NUMBER);
    t.eqStr(`${name}: numberText`, doc.numberText(v), texts[i]);
    t.eqStr(`${name}: f64`, `${doc.f64(v)}`, reads[i]);
    t.eqStr(`${name}: isFinite isI64 isU64 isIntegral`, `${doc.isFinite(v)} ${doc.isI64(v)} ${doc.isU64(v)} ${doc.isIntegral(v)}`, "false false false false");
    t.eqStr(`${name}: i64 u64`, `${doc.i64(v)} ${doc.u64(v)}`, "0 0");
    t.eqStr(`${name}: range`, yoSlice(spelled[i], doc.start(v), doc.end(v)), yoUntagged(spelled[i]));
  }
  const doc = yoDoc();
  const root = yoLoad(yoLoader(true, false), doc, "[1, -2.5, 1e400, 9, '.inf', null]");
  let finite = "";
  for (let i: i32 = 0; i < doc.length(root); i += 1) {
    finite = `${finite}${doc.isFinite(doc.at(root, i)) ? "t" : "f"}`;
  }
  t.eqStr("isFinite: every JSON number, 1e400 too, and nothing else", finite, "ttttff");
  t.eqStr("isFinite: 1e400 reads as Infinity all the same", `${doc.f64(doc.at(root, 2))}`, "Infinity");
};

const yoCompare = (t: Suite): void => {
  t.eqI32("compare: Infinity is above 1e400", jsonNumberCompare(".inf", "1e400"), 1);
  t.eqI32("compare: 1e400 is below Infinity", jsonNumberCompare("1e400", ".inf"), -1);
  t.eqI32("compare: -Infinity is below -1e400", jsonNumberCompare("-.inf", "-1e400"), -1);
  t.eqI32("compare: -1e400 is above -Infinity", jsonNumberCompare("-1e400", "-.inf"), 1);
  t.eqI32("compare: -Infinity is below Infinity", jsonNumberCompare("-.inf", ".inf"), -1);
  t.eqI32("compare: Infinity equals Infinity", jsonNumberCompare(".inf", ".inf"), 0);
  t.eqI32("compare: -Infinity equals -Infinity", jsonNumberCompare("-.inf", "-.inf"), 0);
  t.eqI32("compare: Infinity is above an exponent past the bound", jsonNumberCompare(".inf", "1e1000000000000001"), 1);
  t.eqI32("compare: an exponent past the bound is above -Infinity", jsonNumberCompare("1e1000000000000001", "-.inf"), 1);
  const others: string[] = ["0", ".inf", "-.inf", ".nan"];
  for (let i: i32 = 0; i < toI32(others.length); i += 1) {
    t.eqI32(`compare: NaN with ${others[i]}`, jsonNumberCompare(".nan", others[i]), JSON_NUMBER_ERR_NAN);
    t.eqI32(`compare: ${others[i]} with NaN`, jsonNumberCompare(others[i], ".nan"), JSON_NUMBER_ERR_NAN);
  }
  t.eqI32("compare: a text that is no number is still a syntax error", jsonNumberCompare(".inf", "x"), JSON_NUMBER_ERR_SYNTAX);
  t.eqI32("compare: against NaN too", jsonNumberCompare("x", ".nan"), JSON_NUMBER_ERR_SYNTAX);
  t.eqI32("compare: YAML's other spellings are not these", jsonNumberCompare(".INF", "1"), JSON_NUMBER_ERR_SYNTAX);
  t.eqI32("multipleOf: Infinity is refused", jsonNumberMultipleOf(".inf", "2"), JSON_NUMBER_ERR_SYNTAX);
  t.eqStr("canonical: has none", jsonNumberCanonical(".nan"), "");
};

const yoEqual = (t: Suite): void => {
  const doc = yoDoc();
  const root = yoLoad(yoLoader(true, false), doc, "[.inf, .INF, -.inf, .nan, .nan, 1e400, [.nan], [.nan], '.inf']");
  const at = (i: i32): JsonValue => doc.at(root, i);
  t.ok("equal: Infinity equals Infinity", jsonEqual(doc, at(0), doc, at(1)));
  t.ok("equal: and hashes the same", jsonEqualHash(doc, at(0)) === jsonEqualHash(doc, at(1)));
  t.ok("equal: Infinity is not -Infinity", !jsonEqual(doc, at(0), doc, at(2)));
  t.ok("equal: Infinity is not 1e400", !jsonEqual(doc, at(0), doc, at(5)));
  t.ok("equal: Infinity is not the string", !jsonEqual(doc, at(0), doc, at(8)));
  t.ok("equal: NaN is not another NaN", !jsonEqual(doc, at(3), doc, at(4)));
  t.ok("equal: NaN is not itself", !jsonEqual(doc, at(3), doc, at(3)));
  t.ok("equal: an array holding NaN is not itself", !jsonEqual(doc, at(6), doc, at(6)));
  const lists: string[] = [
    "[.nan, .nan]",
    "[[.nan], [.nan]]",
    "[{a: .nan}, {a: .nan}]",
    "[.inf, -.inf, 1e400]",
    "[.inf, 1, .INF]",
    "[-.inf, -.INF]",
    "[.nan, 2, .nan, 2]",
  ];
  const repeats: i32[] = [-1, -1, -1, -1, 2, 1, 3];
  for (let i: i32 = 0; i < toI32(lists.length); i += 1) {
    const items = yoDoc();
    const v = yoLoad(yoLoader(true, false), items, lists[i]);
    t.eqI32(`firstDuplicate: ${lists[i]}`, jsonEqualFirstDuplicate(items, v), repeats[i]);
  }
};

const yoWrite = (t: Suite): void => {
  const doc = yoDoc();
  const root = yoLoad(yoLoader(true, false), doc, "{a: .INF, b: [-.Inf, .NaN], c: '.inf', d: 1}");
  t.eqStr("stringify: null, as JSON.stringify writes", doc.stringify(root), '{"a":null,"b":[null,null],"c":".inf","d":1}');
  const w = new JsonWriter(new Array<u8>(64), 0);
  w.setStrict(true);
  doc.write(root, w);
  t.eqI32("write: refused by a strict writer", w.failed, JSON_WRITE_NON_FINITE);
  const yaml = stringifyYaml(doc, root);
  t.eqStr("yaml: the core schema's spellings", yaml, 'a: .inf\nb:\n  - -.inf\n  - .nan\nc: ".inf"\nd: 1\n');
  const again = yoDoc();
  const back = yoLoad(yoLoader(true, false), again, yaml);
  t.eqStr("yaml: loads back", stringifyYaml(again, back), yaml);
  t.eqI32("yaml: only with the option", yoLoad(yoLoader(false, false), again, yaml), YAML_JSON_ERR_NOT_FINITE);
};

const yoCopies = (t: Suite): void => {
  const text = "base: &b\n  low: -.inf\nuse:\n  <<: *b\n  top: &t .inf\nagain: *t\n";
  const doc = yoDoc();
  const root = yoLoad(yoLoader(true, false), doc, text);
  const low = doc.get(doc.get(root, "use"), "low");
  t.eqStr("merge: the value", doc.numberText(low), "-.inf");
  t.eqStr("merge: the anchor's range", `${doc.start(low)} ${yoSlice(text, doc.start(low), doc.end(low))}`, "16 -.inf");
  const again = doc.get(root, "again");
  t.eqStr("alias: the value", `${doc.f64(again)}`, "Infinity");
  t.eqStr("alias: the range every alias copy has", yoSlice(text, doc.start(again), doc.end(again)), "*t");
};

/** A `0x` integer of `digits` digits; 256 is the most one may have. */
const yoLongHex = (digits: i32): string => `0x${yoRepeat("f", digits)}`;

const yoKeySpellings = (t: Suite): void => {
  const keys: string[] = [
    "0x10", "0o17", "0x1fffffffffffff1", "123456789012345678901234567890", "007", "+5", "-0", "-0x10",
    "1.0", "1.50", "-0.0", "1e3", "1e21", "1e-7", "1e400", "0.1", "!!float 0x10", "!!float 3",
    ".inf", "-.INF", ".nan", "~", "null", "", "True", "FALSE", "'0x10'", "!!str 1.0", "a", "[1.0, ~]", "2001-01-01",
  ];
  const want: string[] = [
    "16", "15", "144115188075855857", "123456789012345678901234567890", "7", "5", "0", "-16",
    "1", "1.5", "0", "1000", "1e+21", "1e-7", "Infinity", "0.1", "16", "3",
    "Infinity", "-Infinity", "NaN", "null", "null", "null", "true", "false", "0x10", "1.0", "a", "[ 1.0, null ]", "2001-01-01",
  ];
  for (let i: i32 = 0; i < toI32(keys.length); i += 1) {
    const doc = yoDoc();
    const text = `? ${keys[i]}\n: 1\n`;
    const o = yoLoad(yoLoader(false, true), doc, text);
    t.eqStr(`key ${keys[i]}`, yoKeys(doc, o), `<${want[i]}>`);
    t.eqStr(`key ${keys[i]}: its range`, yoSlice(text, doc.keyStart(o, 0), doc.keyEnd(o, 0)), yoUntagged(keys[i]));
    const plain = yoDoc();
    const same = yoLoad(yoLoader(false, false), plain, text);
    t.eqStr(`key ${keys[i]}: the range without the option`, yoSlice(text, plain.keyStart(same, 0), plain.keyEnd(same, 0)), yoUntagged(keys[i]));
  }
  const doc = yoDoc();
  const o = yoLoad(yoLoader(false, false), doc, "{0x10: 1, 1.0: 2, True: 3, ~: 4}");
  t.eqStr("keys: the default is the source text", yoKeys(doc, o), "<0x10><1.0><True><>");
  const list = yoLoad(yoLoader(false, false), doc, "? [1.0, ~]\n: 1\n");
  t.eqStr("keys: a collection's text is the default's", yoKeys(doc, list), "<[ 1.0, null ]>");
  const missing = yoLoad(yoLoader(false, true), doc, ": 1\n");
  t.eqStr("keys: a missing one is null", yoKeys(doc, missing), "<null>");
  const alias = yoLoad(yoLoader(false, true), doc, "a: &n 0x10\n*n : 1\n");
  t.eqStr("keys: an alias is its anchor's value", yoKeys(doc, alias), "<a><16>");
  const merged = yoLoad(yoLoader(false, true), doc, "a: &m {0x10: 1, 2: 1}\nb: {<<: *m, 16: 3}\n");
  t.eqStr("keys: a merged map's are settled by value", doc.stringify(doc.get(merged, "b")), '{"16":3,"2":1}');
};

const yoKeyRefusals = (t: Suite): void => {
  const pairs: string[] = ["{0x10: 1, 16: 2}", "{~: 1, 'null': 2}", "{'16': 1, 0x10: 2}", "{true: 1, True: 2}", "{1.0: 1, 1: 2}"];
  const seconds: string[] = ["16", "'null'", "0x10", "True", "1"];
  for (let i: i32 = 0; i < toI32(pairs.length); i += 1) {
    const doc = yoDoc();
    const loader = yoLoader(false, true);
    // `uniqueKeys` is on: the parser lets these through, since their source text differs.
    t.eqI32(`repeat ${pairs[i]}: refused`, yoLoad(loader, doc, pairs[i]), JSON_VALUE_ERR_DUPLICATE);
    t.eqStr(`repeat ${pairs[i]}: at the second`, yoSlice(pairs[i], loader.errorStart, loader.errorEnd), seconds[i]);
    doc.duplicates = JSON_VALUE_DUPLICATE_LAST;
    const last = yoLoad(loader, doc, pairs[i]);
    t.eqStr(`repeat ${pairs[i]}: the last value`, `${doc.length(last)} ${doc.i64(doc.get(last, doc.keyAt(last, 0)))}`, "1 2");
  }
  const loader = yoLoader(false, true);
  const doc = yoDoc();
  const most = yoLoad(loader, doc, `? ${yoLongHex(256)}\n: 1\n`);
  t.eqI32("long: 256 hex digits are 309 decimal ones", toI32(doc.keyAt(most, 0).length), 309);
  t.eqI32("long: 257 are refused", yoLoad(loader, doc, `a: 1\n? ${yoLongHex(257)}\n: 1\n`), YAML_JSON_ERR_NUMBER);
  t.eqStr("long: at the key", `${loader.errorStart} ${loader.errorEnd}`, "7 266");
  const signs = yoLoad(loader, doc, '"#": 1\n1: 2\n');
  t.eqStr("long: a # key is a string", yoKeys(doc, signs), "<#><1>");
  const limits = new JsonLimits();
  limits.maxTotalBytes = 300;
  const small = new JsonDocument(limits);
  t.eqI32("long: a key's decimal text counts against the text limit", yoLoad(loader, small, `? ${yoLongHex(256)}\n: 1\n`), JSON_TOK_ERR_TOTAL_LIMIT);
};

/** `n` of `text`. */
const yoRepeat = (text: string, n: i32): string => {
  let out = "";
  for (let i: i32 = 0; i < n; i += 1) {
    out = `${out}${text}`;
  }
  return out;
};

/** A long key that resolves to a short one is charged for the text each copy reads. */
const yoKeyLimits = (t: Suite): void => {
  const longs: string[] = [`1.${yoRepeat("0", 1000)}`, `${yoRepeat("0", 1000)}1`];
  for (let i: i32 = 0; i < toI32(longs.length); i += 1) {
    const limits = new JsonLimits();
    limits.maxTotalBytes = 20000;
    const doc = new JsonDocument(limits);
    const loader = yoLoader(false, true);
    const copies = `a: &m {${longs[i]}: 1}\nb: [*m${yoRepeat(", *m", 30)}]\n`;
    const named = `a: &n ${longs[i]}\nb: [{*n : 1}${yoRepeat(", {*n : 1}", 30)}]\n`;
    // Each resolves to `1`: the text it is read from is what a copy costs.
    t.eqI32(`limit ${i}: a copied map's long key`, yoLoad(loader, doc, copies), YAML_JSON_ERR_EXPANSION);
    t.eqI32(`limit ${i}: a long key named by an alias`, yoLoad(loader, doc, named), JSON_TOK_ERR_TOTAL_LIMIT);
    // The key is what costs too much, not the value after it.
    limits.maxTotalBytes = 500;
    t.eqI32(`limit ${i}: a key past the limit`, yoLoad(loader, new JsonDocument(limits), `? ${longs[i]}\n: 1\n`), JSON_TOK_ERR_TOTAL_LIMIT);
    t.eqStr(`limit ${i}: at the key`, `${loader.errorStart} ${loader.errorEnd}`, `2 ${2 + toI32(longs[i].length)}`);
    limits.maxTotalBytes = 40000;
    const roomy = new JsonDocument(limits);
    const o = yoLoad(loader, roomy, copies);
    t.eqStr(`limit ${i}: with the room it loads`, yoKeys(roomy, roomy.at(roomy.get(o, "b"), 30)), "<1>");
  }
};

/** A key whose escapes and line breaks decode to little is charged for the source each copy reads. */
const yoKeySourceLimits = (t: Suite): void => {
  const gap = yoRepeat(" ", 1000);
  const keys: string[] = [
    `{? !!int "1\\\n${gap}" : 1}`,
    `{? !!bool "tr\\\n${gap}ue" : 1}`,
    `{? !!null "nu\\\n${gap}ll" : 1}`,
    `{? !!float ".in\\\n${gap}f" : 1}`,
    `\n  ? !!int |-\n    1\n${yoRepeat("\n", 1000)}  : 1`,
  ];
  const spelled: string[] = ["1", "true", "null", "Infinity", "1"];
  for (let i: i32 = 0; i < toI32(keys.length) && i < toI32(spelled.length); i += 1) {
    const limits = new JsonLimits();
    limits.maxTotalBytes = 20000;
    const doc = new JsonDocument(limits);
    const loader = yoLoader(false, true);
    const text = `a: &m ${keys[i]}\nb: [*m${yoRepeat(", *m", 30)}]\n`;
    t.eqI32(`source limit ${i}: a copied map's key`, yoLoad(loader, doc, text), YAML_JSON_ERR_EXPANSION);
    limits.maxTotalBytes = 40000;
    const roomy = new JsonDocument(limits);
    const o = yoLoad(loader, roomy, text);
    t.eqStr(
      `source limit ${i}: with the room it loads`,
      yoKeys(roomy, roomy.at(roomy.get(o, "b"), 30)),
      `<${spelled[i]}>`,
    );
  }
};

/** More keys than are compared one by one, so repeats are found in the map of the rest. */
const yoManyKeys = (t: Suite): void => {
  let text = "";
  for (let i: i32 = 0; i < 40; i += 1) {
    text = `${text}${i}.0: ${i}\n`;
  }
  const doc = yoDoc();
  const loader = yoLoader(false, true);
  const o = yoLoad(loader, doc, text);
  t.eqI32("many: every key", doc.length(o), 40);
  t.eqStr("many: a late one by value", `${doc.i64(doc.get(o, "39"))}`, "39");
  t.eqI32("many: a late repeat is refused", yoLoad(loader, doc, `${text}0x27: 1\n`), JSON_VALUE_ERR_DUPLICATE);
};

/** The parser's own check compares the default spellings, a null's `""` among them. */
const yoParserRepeats = (t: Suite): void => {
  const texts: string[] = ['{~: 1, "": 2}', '{1.0: 1, "1.0": 2}'];
  const want: string[] = ["<null><>", "<1><1.0>"];
  for (let i: i32 = 0; i < toI32(texts.length); i += 1) {
    const doc = yoDoc();
    const loader = yoLoader(false, true);
    t.eqI32(`parser ${texts[i]}: refused`, yoLoad(loader, doc, texts[i]), YAML_JSON_ERR_YAML);
    const options = new YamlOptions();
    options.uniqueKeys = false;
    const o = loader.load(parseYamlWith(texts[i], options), 0, doc);
    t.eqStr(`parser ${texts[i]}: two keys without its check`, yoKeys(doc, o), want[i]);
  }
};

export const main = (): number => {
  const t = new Suite("std/yaml-json options");
  yoReaders(t);
  yoCompare(t);
  yoEqual(t);
  yoWrite(t);
  yoCopies(t);
  yoKeySpellings(t);
  yoKeyRefusals(t);
  yoKeyLimits(t);
  yoKeySourceLimits(t);
  yoManyKeys(t);
  yoParserRepeats(t);
  return t.done();
};
