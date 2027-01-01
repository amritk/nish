// Every group of the packs of tests/json-schema-suite compiled under its
// draft and every test's instance validated by nish/json-schema, and the
// format corpus of tests/json-schema-suite-format/cases.txt with formats
// asserted. waiting.ts lists what no answer is expected of yet. A listed group
// or test that starts to agree fails the run, so no list can go stale.
import { SCHEMA_INVALID, SCHEMA_UNUSABLE, SCHEMA_VALID } from "nish/json-schema";
import { JsonLimits } from "nish/json-tokenizer";
import { JSON_VALUE_STRING, JsonDocument } from "nish/json-value";
import { Suite } from "nish/testing";
import { splitLines } from "nish/text";
import { JsuDocuments, JsuOptions, jsuCompiler } from "./ask";
import { JsuPack, jsuPacks } from "./waiting";
import { JftCase, jftLoadCases } from "../std_json_format/cases";
import { jftIsListed, jftListedCount, jftVerdict } from "../std_json_format/disagree";

/** What one file's groups came to. */
class JsuTally {
  file: string;
  ran: i32;
  waiting: i32;
  /** The groups `waiting` is made of. */
  groups: i32;
  /** The tests the pack lists one by one. */
  apart: i32;
  /** The tests the format corpus lists. */
  formats: i32;
  wrong: string[];

  constructor(file: string) {
    this.file = file;
    this.ran = 0;
    this.waiting = 0;
    this.groups = 0;
    this.apart = 0;
    this.formats = 0;
    this.wrong = [];
  }
}

/** Whether `data`, the instance of a test of `file`, is one of `listed`: the format corpus has the same test and its list has the reason. */
const jsuFormatIsListed = (listed: JftCase[], file: string, doc: JsonDocument, data: i32, valid: boolean): boolean => {
  if (!file.startsWith("optional/format/") || doc.kind(data) !== JSON_VALUE_STRING) {
    return false;
  }
  const format: string = file.slice(16);
  const text: string = doc.string(data);
  for (const c of listed) {
    if (c.format === format && c.isString && c.valid === valid && c.data === text) {
      return true;
    }
  }
  return false;
};

/** Run one group, a line's JSON, into `tally`. */
const jsuGroup = (tally: JsuTally, text: string, pack: JsuPack, listed: JftCase[], documents: JsuDocuments): void => {
  const doc = new JsonDocument(new JsonLimits());
  const group: i32 = doc.parseText(text);
  const tests: i32 = doc.get(group, "tests");
  const count: i32 = doc.length(tests);
  const name: string = `${tally.file}: ${doc.string(doc.get(group, "description"))}`;
  const options = new JsuOptions(pack.dialect);
  // The files under optional/format, and optional/format-assertion, are the ones that assert formats.
  options.setAssertFormats(tally.file.startsWith("optional/format"));
  options.documents = documents;
  const compiled = options.compile(doc, doc.get(group, "schema"));
  if (compiled.isErr()) {
    tally.wrong.push(`${name}: ${compiled.error}`);
    return;
  }
  const wrong: string[] = [];
  let apart: i32 = 0;
  let formats: i32 = 0;
  let answered: boolean = true;
  for (let i: i32 = 0; i < count; i++) {
    const test: i32 = doc.at(tests, i);
    const valid: boolean = doc.boolean(doc.get(test, "valid"));
    const data: i32 = doc.get(test, "data");
    const got = compiled.value.validate(doc, data);
    answered = answered && got.state !== SCHEMA_UNUSABLE;
    const label: string = `${name}: ${doc.string(doc.get(test, "description"))}`;
    const isApart: boolean = pack.apart.indexOf(label) >= 0;
    if (isApart || jsuFormatIsListed(listed, tally.file, doc, data, valid)) {
      apart += isApart ? 1 : 0;
      formats += isApart ? 0 : 1;
      if (got.state !== (valid ? SCHEMA_INVALID : SCHEMA_VALID)) {
        wrong.push(`${label}: agrees now, so take it off the list`);
      }
    } else if (got.state !== (valid ? SCHEMA_VALID : SCHEMA_INVALID)) {
      wrong.push(`${label}: ${got.state}`);
    }
  }
  if (answered && pack.needsVocabulary.indexOf(`${name}: ${wrong.length}`) >= 0) {
    tally.waiting += count;
    tally.groups += 1;
    return;
  }
  for (const entry of pack.needsVocabulary) {
    if (entry.startsWith(`${name}: `)) {
      tally.wrong.push(`${name}: ${wrong.length} answers differ, so correct the list`);
      return;
    }
  }
  tally.ran += count - apart - formats;
  tally.apart += apart;
  tally.formats += formats;
  for (const line of wrong) {
    tally.wrong.push(line);
  }
};

/** One check for the groups of one file, whose name holds how many tests agree and how many wait, and its counts added to `total`. */
const jsuReport = (t: Suite, pack: JsuPack, tally: JsuTally, total: JsuTally): void => {
  total.ran += tally.ran;
  total.groups += tally.groups;
  total.apart += tally.apart;
  total.formats += tally.formats;
  const held: i32 = tally.waiting + tally.apart + tally.formats;
  const name: string = `${pack.name}: ${tally.file}, ${tally.ran} tests${held === 0 ? "" : `, ${held} waiting`}`;
  if (tally.wrong.length > 0) {
    t.fail(name, tally.wrong.join("; "));
  } else {
    t.pass(name);
  }
};

/** The documents the groups refer to: the suite's `remotes/` and the drafts' meta-schemas. */
const jsuDocuments = (t: Suite): JsuDocuments => {
  const documents = new JsuDocuments();
  for (const path of ["tests/json-schema-suite/remotes.txt", "tests/json-schema-suite/metaschemas.txt"]) {
    const read = readFileSync(path);
    if (read.isErr()) {
      t.fail("the documents", `${path} is missing`);
      continue;
    }
    for (const line of splitLines(read.value)) {
      const space: i32 = toI32(line.indexOf(" "));
      if (!line.startsWith("#") && space > 0) {
        documents.add(line.slice(0, space), line.slice(space + 1));
      }
    }
  }
  return documents;
};

/** Every file of `pack`, in the pack's order, and its totals. */
const jsuPack = (t: Suite, pack: JsuPack, listed: JftCase[], documents: JsuDocuments): void => {
  const textRead = readFileSync(pack.path);
  const text: string | null = textRead.isErr() ? null : textRead.value;
  if (text === null) {
    t.fail(pack.name, `${pack.path} is missing`);
    return;
  }
  const total = new JsuTally("");
  let tally = new JsuTally("");
  for (const line of splitLines(text)) {
    const space: i32 = toI32(line.indexOf(" "));
    if (line.startsWith("#") || space < 0) {
      continue;
    }
    const file: string = line.slice(0, space);
    if (file !== tally.file) {
      if (tally.file !== "") {
        jsuReport(t, pack, tally, total);
      }
      tally = new JsuTally(file);
    }
    jsuGroup(tally, line.slice(space + 1), pack, listed, documents);
  }
  jsuReport(t, pack, tally, total);
  t.eqI32(`${pack.name}: the tests that agree`, total.ran, pack.ran);
  t.eqI32(`${pack.name}: every listed group is in the pack`, total.groups, toI32(pack.needsVocabulary.length));
  t.eqI32(`${pack.name}: every listed test is in the pack`, total.apart, toI32(pack.apart.length));
  t.eqI32(`${pack.name}: the tests the format corpus lists`, total.formats, pack.formats);
};

/** Every test of every pack agrees with upstream or is listed. */
export const jsuSuite = (t: Suite): void => {
  const listed: JftCase[] = [];
  for (const c of jftLoadCases()) {
    if (jftIsListed(c)) {
      listed.push(c);
    }
  }
  const documents = jsuDocuments(t);
  for (const pack of jsuPacks()) {
    jsuPack(t, pack, listed, documents);
  }
};

/** The format corpus with formats asserted: each case gets the suite's answer or is listed in ../std_json_format/disagree.ts. */
export const jsuFormats = (t: Suite): void => {
  const compiler = jsuCompiler();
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
  const entries: i32 = jftListedCount();
  t.eqI32("formats: every listed case is in the pack", listed, entries);
  t.eqI32("formats: the listed cases", entries, 88);
};
