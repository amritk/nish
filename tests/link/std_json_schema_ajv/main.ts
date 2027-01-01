// `nish/json-schema` held to ajv's answers over the published OpenAPI and
// AsyncAPI meta-schemas: every case of tests/json-schema-ajv/cases.txt, its
// verdict with the first error alone and with every error, and then each
// error's keyword, instance path and schema path in ajv's order. Where the
// draft decides against ajv the case has a second answer, which is the one
// asked for; tests/json-schema-ajv/README.md names the suite tests that say so.
import { SCHEMA_DIALECT_AUTO, SCHEMA_INVALID, SCHEMA_VALID, Schema, SchemaResult } from "nish/json-schema";
import { Suite } from "nish/testing";
import { split, splitLines } from "nish/text";
import { JsuDocuments, JsuOptions, JsuText } from "../std_json_schema/ask";

/** One case, and the answer to it. */
class JsaCase {
  /** The document and the edit, which is what a case is known by. */
  name: string;
  /** What is validated: the document with the case's edit in it. */
  text: string;
  /**
   * The answer: the verdict that stops at the first error and the one with
   * every error, then a line for each error of its keyword, instance path and
   * schema path. All with tabs between.
   */
  answer: string[];
  /** ajv's answer, where the draft gives another one; else empty. */
  ajv: string[];

  constructor(name: string, text: string, verdicts: string) {
    this.name = name;
    this.text = text;
    this.answer = [verdicts];
    this.ajv = [];
  }
}

/** The lines of the file at `path`, comments left out. */
const jsaLines = (t: Suite, path: string): string[] => {
  const lines: string[] = [];
  const read = readFileSync(path);
  if (read.isErr()) {
    t.fail(path, "is missing");
    return lines;
  }
  for (const line of splitLines(read.value)) {
    if (line !== "" && !line.startsWith("#")) {
      lines.push(line);
    }
  }
  return lines;
};

/** The `<name> <text>` lines of the packs at `paths`, by name. */
const jsaTexts = (t: Suite, paths: string[]): Map<string, string> => {
  const texts = new Map<string, string>();
  for (const path of paths) {
    for (const line of jsaLines(t, path)) {
      const space: i32 = toI32(line.indexOf(" "));
      texts.set(line.slice(0, space), line.slice(space + 1));
    }
  }
  return texts;
};

/** The cases of cases.txt over the documents `texts`, by the URI of their schema. */
const jsaCases = (t: Suite, texts: Map<string, string>): Map<string, JsaCase[]> => {
  const cases = new Map<string, JsaCase[]>();
  let last = new JsaCase("", "", "");
  for (const line of jsaLines(t, "tests/json-schema-ajv/cases.txt")) {
    const fields: string[] = split(line, "\t");
    if (fields[0] === "case") {
      const text: string = texts.get(fields[2]) ?? "";
      const at: i32 = parseInt(fields[3]);
      const edited: string = text.slice(0, at) + fields[5] + text.slice(at + parseInt(fields[4]));
      last = new JsaCase(fields.slice(2, 6).join(" "), edited, `${fields[6]}\t${fields[7]}`);
      if (!cases.has(fields[1])) {
        cases.set(fields[1], []);
      }
      (cases.get(fields[1]) ?? []).push(last);
    } else if (fields[0] === "draft") {
      last.ajv = last.answer;
      last.answer = [fields.slice(1).join("\t")];
    } else {
      last.answer.push(fields.slice(0, 3).join("\t"));
    }
  }
  return cases;
};

const jsaVerdict = (result: SchemaResult): string => {
  if (result.state === SCHEMA_VALID) {
    return "valid";
  }
  return result.state === SCHEMA_INVALID ? "invalid" : `unusable: ${result.reason}`;
};

/** What `first` and `all`, one schema compiled both ways, answer to `c`, as `JsaCase.answer` has it. */
const jsaAnswer = (c: JsaCase, first: Schema, all: Schema): string => {
  const value = new JsuText(c.text);
  const verdict: string = jsaVerdict(first.validate(value.doc, value.root));
  const got = all.validate(value.doc, value.root);
  const lines: string[] = [`${verdict}\t${jsaVerdict(got)}`];
  for (const e of got.errors) {
    lines.push(`${e.keyword}\t${e.instancePath}\t${e.schemaPath}`);
  }
  return lines.join("\n");
};

/** Asks every case of the schema `uri`. The check's name counts them, so that one that goes missing is seen. */
const jsaCheck = (t: Suite, uri: string, text: string, documents: JsuDocuments, cases: JsaCase[]): void => {
  const schema = new JsuText(text);
  const options = new JsuOptions(SCHEMA_DIALECT_AUTO);
  options.setAssertFormats(true);
  options.documents = documents;
  const first = options.compile(schema.doc, schema.root);
  options.setAllErrors(true);
  const all = options.compile(schema.doc, schema.root);
  if (first.isErr()) {
    t.fail(uri, first.error);
    return;
  }
  if (all.isErr()) {
    t.fail(uri, all.error);
    return;
  }
  const wrong: string[] = [];
  let errors: i32 = 0;
  let apart: i32 = 0;
  for (const c of cases) {
    const got: string = jsaAnswer(c, first.value, all.value);
    errors += c.answer.length - 1;
    apart += c.ajv.length > 0 ? 1 : 0;
    if (got !== c.answer.join("\n")) {
      wrong.push(`${c.name}\n${got}\nnot\n${c.answer.join("\n")}`);
    }
    if (got === c.ajv.join("\n")) {
      wrong.push(`${c.name}\nis listed as apart from ajv, and agrees`);
    }
  }
  if (wrong.length > 0) {
    t.fail(uri, wrong.join("\n\n"));
  } else {
    t.pass(`${uri}: ${cases.length} cases, ${errors} errors, ${apart} by the draft where ajv is wrong`);
  }
};

export const main = (): i32 => {
  const t = new Suite("json-schema-ajv");
  const texts = jsaTexts(t, ["tests/json-schema-ajv/documents-openapi.txt", "tests/json-schema-ajv/documents-asyncapi.txt"]);
  const schemas = jsaTexts(t, [
    "tests/json-schema-suite/metaschemas.txt",
    "tests/json-schema-ajv/metaschemas-openapi.txt",
    "tests/json-schema-ajv/metaschemas-asyncapi.txt",
  ]);
  const documents = new JsuDocuments();
  for (const uri of schemas.keys()) {
    documents.add(uri, schemas.get(uri) ?? "");
  }
  const cases = jsaCases(t, texts);
  for (const uri of cases.keys()) {
    jsaCheck(t, uri, schemas.get(uri) ?? "", documents, cases.get(uri) ?? []);
  }
  return t.done();
};
