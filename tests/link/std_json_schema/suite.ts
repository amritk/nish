// Every group of tests/json-schema-suite/cases.txt compiled and every test's
// instance validated by nish/json-schema, and the format corpus of
// tests/json-schema-suite-format/cases.txt with formats asserted. The three
// lists below are what no answer is expected of yet, and tests/json-schema-suite/README.md
// gives the reason for each. A listed group or test that starts to agree
// fails the run, so no list can go stale.
import { SCHEMA_INVALID, SCHEMA_UNUSABLE, SCHEMA_VALID, SchemaCompiler } from "nish/json-schema";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDocument } from "nish/json-value";
import { Suite } from "nish/testing";
import { splitLines } from "nish/text";
import { jftLoadCases } from "../std_json_format/cases";
import { jftIsListed, jftListed, jftVerdict } from "../std_json_format/disagree";

const JSU_CASES_PATH: string = "tests/json-schema-suite/cases.txt";

/** Every file of the pack with the number of tests in it. */
const jsuFiles = (): string[] => [
  "const 54",
  "enum 53",
  "uniqueItems 69",
  "multipleOf 11",
  "minimum 11",
  "maximum 8",
  "exclusiveMinimum 4",
  "exclusiveMaximum 4",
  "minLength 7",
  "maxLength 7",
  "pattern 12",
  "minItems 6",
  "maxItems 6",
  "minProperties 10",
  "maxProperties 10",
  "optional/bignum 9",
  "optional/float-overflow 1",
  "optional/format/json-pointer 40",
  "optional/format/relative-json-pointer 26",
  "additionalProperties 21",
  "allOf 30",
  "anchor 8",
  "anyOf 18",
  "boolean_schema 18",
  "contains 21",
  "content 18",
  "default 7",
  "defs 2",
  "dependentRequired 20",
  "dependentSchemas 20",
  "dynamicRef 44",
  "format 133",
  "if-then-else 30",
  "infinite-loop-detection 2",
  "items 29",
  "maxContains 14",
  "minContains 28",
  "not 40",
  "oneOf 27",
  "patternProperties 26",
  "prefixItems 11",
  "properties 28",
  "propertyNames 22",
  "ref 79",
  "refRemote 31",
  "required 18",
  "type 80",
  "unevaluatedItems 71",
  "unevaluatedProperties 129",
  "vocabulary 5",
  "optional/anchor 4",
  "optional/cross-draft 1",
  "optional/dependencies-compatibility 36",
  "optional/dynamicRef 2",
  "optional/ecmascript-regex 74",
  "optional/format-assertion 4",
  "optional/id 3",
  "optional/no-schema 3",
  "optional/non-bmp-regex 12",
  "optional/refOfUnknownKeyword 10",
  "optional/unknownKeyword 3",
  "optional/format/ecmascript-regex 12",
];

/** The groups whose schema refers to a document outside itself: `compile` refuses each, naming the reference. */
const jsuNeedsDocument = (): string[] => [
  "defs: validate definition against metaschema",
  "dynamicRef: strict-tree schema, guards against misspelled properties",
  "dynamicRef: tests for implementation dynamic anchor and reference link",
  "dynamicRef: $ref and $dynamicAnchor are independent of order - $defs first",
  "dynamicRef: $ref and $dynamicAnchor are independent of order - $ref first",
  "dynamicRef: $ref to $dynamicRef finds detached $dynamicAnchor",
  "ref: remote ref, containing refs itself",
  "refRemote: remote ref",
  "refRemote: fragment within remote ref",
  "refRemote: anchor within remote ref",
  "refRemote: ref within remote ref",
  "refRemote: base URI change",
  "refRemote: base URI change - change folder",
  "refRemote: base URI change - change folder in subschema",
  "refRemote: root ref in remote ref",
  "refRemote: remote ref with ref to defs",
  "refRemote: Location-independent identifier in remote ref",
  "refRemote: retrieved nested refs resolve relative to their URI not $id",
  "refRemote: remote HTTP ref with different $id",
  "refRemote: remote HTTP ref with different URN $id",
  "refRemote: remote HTTP ref with nested absolute ref",
  "refRemote: $ref to $ref finds detached $anchor",
  "optional/cross-draft: refs to historic drafts are processed as historic drafts",
];

/**
 * The groups that need `$schema`'s vocabularies read, or the older drafts' `dependencies`, which a
 * draft 2020-12 validator may still enforce. After each is how many of its answers are not upstream's.
 */
const jsuNeedsKeyword = (): string[] => [
  "vocabulary: schema that uses custom metaschema with with no validation vocabulary: 1",
  "optional/dependencies-compatibility: single dependency: 1",
  "optional/dependencies-compatibility: multiple dependents required: 3",
  "optional/dependencies-compatibility: dependencies with escaped characters: 2",
  "optional/dependencies-compatibility: single schema dependency: 3",
  "optional/dependencies-compatibility: boolean subschemas: 2",
  "optional/dependencies-compatibility: schema dependencies with escaped characters: 3",
];

/** The tests whose regular expression ECMA-262 has and `nish/regex`, which matches in linear time, does not: `format` refuses each. */
const jsuNeedsRegex = (): string[] => [
  "optional/format/ecmascript-regex: ECMA 262 named groups and backreferences are valid: an ECMA 262 named backreference \\k<name>",
  "optional/format/ecmascript-regex: ECMA 262 lookbehind is valid, including variable width: a variable-width lookbehind (ES2018)",
];

/** What one file's groups came to. */
class JsuTally {
  file: string;
  ran: i32;
  tests: i32;
  waiting: i32;
  /** The tests `jsuNeedsRegex` lists that were refused. */
  refused: i32;
  wrong: string[];

  constructor(file: string) {
    this.file = file;
    this.ran = 0;
    this.tests = 0;
    this.waiting = 0;
    this.refused = 0;
    this.wrong = [];
  }
}

/** Run one group, a line's JSON, into `tally`. */
const jsuGroup = (tally: JsuTally, text: string, needsDocument: string[], needsKeyword: string[], needsRegex: string[]): void => {
  const doc = new JsonDocument(new JsonLimits());
  const group: i32 = doc.parseText(text);
  const tests: i32 = doc.get(group, "tests");
  const count: i32 = doc.length(tests);
  const name: string = `${tally.file}: ${doc.string(doc.get(group, "description"))}`;
  tally.tests += count;
  const compiler = new SchemaCompiler();
  // The files under optional/format, and optional/format-assertion, are the ones that assert formats.
  compiler.setAssertFormats(tally.file.startsWith("optional/format"));
  const compiled = compiler.compile(doc, doc.get(group, "schema"));
  if (compiled.isErr()) {
    if (needsDocument.indexOf(name) >= 0 && compiled.error.endsWith("leads nowhere in this document")) {
      tally.waiting += count;
    } else {
      tally.wrong.push(`${name}: ${compiled.error}`);
    }
    return;
  }
  const wrong: string[] = [];
  let refused: i32 = 0;
  let answered: boolean = true;
  for (let i: i32 = 0; i < count; i++) {
    const test: i32 = doc.at(tests, i);
    const want: i32 = doc.boolean(doc.get(test, "valid")) ? SCHEMA_VALID : SCHEMA_INVALID;
    const got = compiled.value.validate(doc, doc.get(test, "data"));
    answered = answered && got.state !== SCHEMA_UNUSABLE;
    const label: string = `${name}: ${doc.string(doc.get(test, "description"))}`;
    if (needsRegex.indexOf(label) >= 0) {
      refused += 1;
      if (want !== SCHEMA_VALID || got.state !== SCHEMA_INVALID) {
        wrong.push(`${label}: agrees now, so take it off the list`);
      }
    } else if (got.state !== want) {
      wrong.push(`${label}: ${got.state}`);
    }
  }
  if (needsDocument.indexOf(name) >= 0) {
    tally.wrong.push(`${name}: agrees now, so take it off the list`);
    return;
  }
  if (answered && needsKeyword.indexOf(`${name}: ${wrong.length}`) >= 0) {
    tally.waiting += count;
    return;
  }
  for (const entry of needsKeyword) {
    if (entry.startsWith(`${name}: `)) {
      tally.wrong.push(`${name}: ${wrong.length} answers differ, so correct the list`);
      return;
    }
  }
  tally.ran += count - refused;
  tally.refused += refused;
  for (const line of wrong) {
    tally.wrong.push(line);
  }
};

/** Every file of the pack: its number of tests, and that each agrees with upstream. */
export const jsuSuite = (t: Suite): void => {
  const textRead = readFileSync(JSU_CASES_PATH);
  const text: string | null = textRead.isErr() ? null : textRead.value;
  if (text === null) {
    t.fail("suite", `${JSU_CASES_PATH} is missing`);
    return;
  }
  const lines: string[] = splitLines(text);
  const needsDocument: string[] = jsuNeedsDocument();
  const needsKeyword: string[] = jsuNeedsKeyword();
  const needsRegex: string[] = jsuNeedsRegex();
  let ran: i32 = 0;
  let waiting: i32 = 0;
  let refused: i32 = 0;
  let groups: i32 = 0;
  for (const entry of jsuFiles()) {
    const file: string = entry.slice(0, entry.indexOf(" "));
    const tally = new JsuTally(file);
    for (const line of lines) {
      const space: i32 = toI32(line.indexOf(" "));
      if (line.startsWith("#") || space < 0 || line.slice(0, space) !== file) {
        continue;
      }
      groups += 1;
      jsuGroup(tally, line.slice(space + 1), needsDocument, needsKeyword, needsRegex);
    }
    ran += tally.ran;
    waiting += tally.waiting;
    refused += tally.refused;
    const held: string = tally.waiting + tally.refused === 0 ? "" : `, ${tally.waiting + tally.refused} waiting`;
    const name: string = `suite: ${file}, ${tally.ran} tests${held}`;
    if (`${file} ${tally.tests}` !== entry) {
      t.fail(name, `the pack holds ${tally.tests}, not ${entry}`);
    } else if (tally.wrong.length > 0) {
      t.fail(name, tally.wrong.join("; "));
    } else {
      t.pass(name);
    }
  }
  t.eqI32("suite: the list above names every group's file", groups, jsuRecords(lines));
  t.eqI32("suite: the tests that ran", ran, 1455);
  t.eqI32("suite: the tests that wait", waiting, 85);
  t.eqI32("suite: the regular expressions nish/regex does not have", refused, 2);
};

/** How many records the pack holds, whatever their file. */
const jsuRecords = (lines: string[]): i32 => {
  let count: i32 = 0;
  for (const line of lines) {
    if (line.length > 0 && !line.startsWith("#")) {
      count += 1;
    }
  }
  return count;
};

/** The format corpus with formats asserted: each case gets the suite's answer or is listed in ../std_json_format/disagree.ts. */
export const jsuFormats = (t: Suite): void => {
  const compiler = new SchemaCompiler();
  compiler.setAssertFormats(true);
  const wrong: string[] = [];
  let ran: i32 = 0;
  let listed: i32 = 0;
  for (const c of jftLoadCases()) {
    const schema = new JsonDocument(new JsonLimits());
    const compiled = compiler.compile(schema, schema.parseText(`{"format":"${c.format}"}`));
    const value = new JsonDocument(new JsonLimits());
    const data: i32 = c.isString ? value.newString(c.data) : value.parseText(c.data);
    if (compiled.isErr()) {
      wrong.push(`${c.key}: ${compiled.error}`);
      continue;
    }
    const want: i32 = c.valid ? SCHEMA_VALID : SCHEMA_INVALID;
    const got: i32 = compiled.value.validate(value, data).state;
    if (got === SCHEMA_UNUSABLE) {
      wrong.push(`${c.key}: no verdict`);
      continue;
    }
    const verdict: string = jftVerdict(c, got === want);
    if (verdict !== "") {
      wrong.push(verdict);
    }
    ran += 1;
    listed += jftIsListed(c) ? 1 : 0;
  }
  if (wrong.length > 0) {
    t.fail("formats: every case agrees with upstream or is listed", wrong.join("; "));
  } else {
    t.pass("formats: every case agrees with upstream or is listed");
  }
  t.eqI32("formats: the cases that ran", ran, 884);
  const entries: i32 = toI32(jftListed("hostname").length + jftListed("idn-email").length + jftListed("idn-hostname").length);
  t.eqI32("formats: every listed case is in the pack", listed, entries);
  t.eqI32("formats: the listed cases", entries, 88);
};
