// What units.ts and limits.ts share: compile a schema's text, validate a
// value's text, and write the answer on one line.
import { JSON_SCHEMA_MAX_WORK, SCHEMA_DRAFT_2020_12, SCHEMA_UNUSABLE, SCHEMA_VALID, Schema, SchemaCompiler, SchemaResult } from "nish/json-schema";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDocument } from "nish/json-value";

/** `text` as a document of its own that takes many values, with the handle in `root`. */
export class JsuText {
  doc: JsonDocument;
  root: i32;

  constructor(text: string) {
    this.doc = new JsonDocument(new JsonLimits());
    this.doc.maxValues = 2000000;
    this.root = this.doc.parseText(text);
  }
}

/** `n` copies of `one`, with `between` between them. */
export const jsuTimes = (n: i32, one: string, between: string): string => {
  const parts: string[] = [];
  for (let i: i32 = 0; i < n; i++) {
    parts.push(one);
  }
  return parts.join(between);
};

/** Documents by their URI, for a compile to take the ones it misses from. */
export class JsuDocuments {
  uris: string[];
  texts: JsuText[];

  constructor() {
    this.uris = [];
    this.texts = [];
  }

  add(uri: string, text: string): void {
    this.uris.push(uri);
    this.texts.push(new JsuText(text));
  }

  /** The document at `uri`, or null. */
  at(uri: string): JsuText | null {
    const i: i32 = toI32(this.uris.indexOf(uri));
    return i < 0 ? null : this.texts[i];
  }
}

/**
 * What a schema is compiled with, set as on a `SchemaCompiler`. An exported
 * function that takes the compiler itself is refused in a build with a C
 * header, because the compiler holds a function reference.
 */
export class JsuOptions {
  dialect: i32;
  allErrors: boolean;
  assertFormats: boolean;
  maxWork: i64;
  /** What `compile` gives the compiler as it asks. */
  documents: JsuDocuments;

  constructor(dialect: i32) {
    this.dialect = dialect;
    this.allErrors = false;
    this.assertFormats = false;
    this.maxWork = JSON_SCHEMA_MAX_WORK;
    this.documents = new JsuDocuments();
  }

  setAllErrors(all: boolean): void {
    this.allErrors = all;
  }

  setAssertFormats(assert: boolean): void {
    this.assertFormats = assert;
  }

  setMaxWork(steps: i64): void {
    this.maxWork = steps;
  }

  /** `SchemaCompiler.compile` with these options, again for as long as it misses one of `documents`. */
  compile(doc: JsonDocument, value: i32): Result<Schema, string> {
    const compiler = new SchemaCompiler();
    compiler.setDialect(this.dialect);
    compiler.setAllErrors(this.allErrors);
    compiler.setAssertFormats(this.assertFormats);
    compiler.setMaxWork(this.maxWork);
    while (true) {
      const compiled = compiler.compile(doc, value);
      let more: boolean = false;
      for (const uri of compiler.missing()) {
        const held: JsuText | null = this.documents.at(uri);
        if (held !== null && compiler.addResource(uri, held.doc, held.root)) {
          more = true;
        }
      }
      if (compiled.isOk() || !more) {
        return compiled;
      }
    }
  }
}

/** `schema` compiled with `options`. */
export const jsuCompile = (options: JsuOptions, schema: string): Result<Schema, string> => {
  const text = new JsuText(schema);
  return options.compile(text.doc, text.root);
};

/** The options for draft 2020-12, which the schemas of units.ts and limits.ts are written in unless they say otherwise. */
export const jsuCompiler = (): JsuOptions => new JsuOptions(SCHEMA_DRAFT_2020_12);

/** The reason `schema` does not compile, or `compiles`. */
export const jsuRefusal = (schema: string): string => {
  const compiled = jsuCompile(jsuCompiler(), schema);
  return compiled.isErr() ? compiled.error : "compiles";
};

/** `result` on one line: `valid`, the reason it is unusable, or each error as `keyword instancePath schemaPath params`. */
export const jsuShow = (result: SchemaResult): string => {
  if (result.state === SCHEMA_VALID) {
    return result.errors.length === 0 && result.reason === "" ? "valid" : "valid, with errors";
  }
  if (result.state === SCHEMA_UNUSABLE) {
    return result.errors.length === 0 ? `unusable: ${result.reason}` : "unusable, with errors";
  }
  const lines: string[] = [];
  for (const e of result.errors) {
    lines.push(`${e.keyword} "${e.instancePath}" ${e.schemaPath} ${e.params}`);
  }
  return lines.join("; ");
};

/** `value` validated against the schema `compiled` holds, or why there is none, on one line. */
export const jsuAnswer = (compiled: Result<Schema, string>, value: string): string => {
  if (compiled.isErr()) {
    return `refused: ${compiled.error}`;
  }
  const text = new JsuText(value);
  return jsuShow(compiled.value.validate(text.doc, text.root));
};

/** `value` validated against `schema` with `options`, on one line. */
export const jsuAsk = (options: JsuOptions, schema: string, value: string): string => jsuAnswer(jsuCompile(options, schema), value);
