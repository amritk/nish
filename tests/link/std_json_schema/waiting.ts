// What the validator does not answer as JSON-Schema-Test-Suite does, a pack
// at a time; tests/json-schema-suite/README.md gives the reason for each.
import { SCHEMA_DRAFT_04, SCHEMA_DRAFT_06, SCHEMA_DRAFT_07, SCHEMA_DRAFT_2019_09, SCHEMA_DRAFT_2020_12 } from "nish/json-schema";

/** One pack of tests/json-schema-suite, the dialect its groups are compiled under, and what is listed for it. */
export class JsuPack {
  /** What its checks are called. */
  name: string;
  path: string;
  dialect: i32;
  /** The groups whose schema refers to a document outside itself, which a later stage lets a caller supply: compile refuses each. */
  needsDocument: string[];
  /** The groups whose `$schema` names a meta-schema of its own `$vocabulary`, each with the number of its tests that differ for want of it. */
  needsVocabulary: string[];
  /** The tests listed one by one: each gets the other answer. */
  apart: string[];
  /** How many tests agree. */
  ran: i32;
  /** How many tests the format corpus lists. */
  formats: i32;

  constructor(name: string, file: string, dialect: i32, ran: i32, formats: i32) {
    this.name = name;
    this.path = `tests/json-schema-suite/${file}`;
    this.dialect = dialect;
    this.needsDocument = [];
    this.needsVocabulary = [];
    this.apart = [];
    this.ran = ran;
    this.formats = formats;
  }
}

/** The groups of every draft up to draft-07 whose schema refers to a document outside itself. */
const jsuDocuments4 = (): string[] => [
  "definitions: validate definition against metaschema",
  "ref: remote ref, containing refs itself",
  "refRemote: remote ref",
  "refRemote: fragment within remote ref",
  "refRemote: ref within remote ref",
  "refRemote: base URI change",
  "refRemote: base URI change - change folder",
  "refRemote: base URI change - change folder in subschema",
  "refRemote: root ref in remote ref",
  "refRemote: Location-independent identifier in remote ref",
];

/** The ones draft-06 and draft-07 have besides. */
const jsuDocuments6 = (): string[] => [
  "refRemote: remote ref with ref to definitions",
  "refRemote: retrieved nested refs resolve relative to their URI not $id",
  "refRemote: $ref to $ref finds location-independent $id",
];

/** The ones of 2019-09 and 2020-12. */
const jsuDocuments2019 = (): string[] => [
  "defs: validate definition against metaschema",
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

/** The ones 2020-12 has besides. */
const jsuDocuments2020 = (): string[] => [
  "dynamicRef: strict-tree schema, guards against misspelled properties",
  "dynamicRef: tests for implementation dynamic anchor and reference link",
  "dynamicRef: $ref and $dynamicAnchor are independent of order - $defs first",
  "dynamicRef: $ref and $dynamicAnchor are independent of order - $ref first",
  "dynamicRef: $ref to $dynamicRef finds detached $dynamicAnchor",
];

/** The group of 2019-09 and 2020-12 whose meta-schema leaves the validation vocabulary out. */
const jsuVocabulary = (): string[] => ["vocabulary: schema that uses custom metaschema with with no validation vocabulary: 1"];

/** The tests whose regular expression ECMA-262 has and `nish/regex`, which matches in linear time, does not: `format` refuses each. */
const jsuRegexes = (): string[] => [
  "optional/format/ecmascript-regex: ECMA 262 named groups and backreferences are valid: an ECMA 262 named backreference \\k<name>",
  "optional/format/ecmascript-regex: ECMA 262 lookbehind is valid, including variable width: a variable-width lookbehind (ES2018)",
];

/** Two hyphens in the third and fourth place of a label: RFC 1034, which draft-04 and draft-06 name, allows them, and `nish/json-format` reads host names as the later drafts do. */
const jsuHyphens = (): string[] => ["optional/format/hostname: validation of host names: hostname with consecutive hyphens (RFC1123)"];

/** `first` with `more` after it. */
const jsuBoth = (first: string[], more: string[]): string[] => {
  for (const line of more) {
    first.push(line);
  }
  return first;
};

/** The tests that assert `contentEncoding` and `contentMediaType`, which draft-07 lets a validator leave unasserted and every later draft makes annotations. */
const jsuContent = (): string[] => [
  "optional/content: validation of string-encoded content based on media type: an invalid JSON document",
  "optional/content: validation of binary string-encoding: an invalid base64 string (% is not a valid character)",
  "optional/content: validation of binary-encoded media type documents: a validly-encoded invalid JSON document",
  "optional/content: validation of binary-encoded media type documents: an invalid base64 string that is valid JSON",
];

export const jsuPacks = (): JsuPack[] => {
  const draft4 = new JsuPack("draft4", "cases-draft4.txt", SCHEMA_DRAFT_04, 990, 0);
  draft4.needsDocument = jsuDocuments4();
  draft4.apart = jsuHyphens();
  const draft6 = new JsuPack("draft6", "cases-draft6.txt", SCHEMA_DRAFT_06, 1336, 0);
  draft6.needsDocument = jsuBoth(jsuDocuments4(), jsuDocuments6());
  draft6.apart = jsuHyphens();
  const draft7 = new JsuPack("draft7", "cases-draft7.txt", SCHEMA_DRAFT_07, 1739, 88);
  draft7.needsDocument = jsuBoth(jsuDocuments4(), jsuDocuments6());
  draft7.needsDocument.push("optional/cross-draft: refs to future drafts are processed as future drafts");
  draft7.apart = jsuBoth(jsuRegexes(), jsuContent());
  const draft2019 = new JsuPack("draft2019-09", "cases-draft2019-09.txt", SCHEMA_DRAFT_2019_09, 2184, 88);
  draft2019.needsDocument = jsuDocuments2019();
  draft2019.needsDocument.push("optional/cross-draft: refs to future drafts are processed as future drafts");
  draft2019.needsVocabulary = jsuVocabulary();
  draft2019.apart = jsuRegexes();
  const draft2020 = new JsuPack("suite", "cases.txt", SCHEMA_DRAFT_2020_12, 1488, 0);
  draft2020.needsDocument = jsuBoth(jsuDocuments2019(), jsuDocuments2020());
  draft2020.needsVocabulary = jsuVocabulary();
  draft2020.apart = jsuRegexes();
  return [draft4, draft6, draft7, draft2019, draft2020];
};
