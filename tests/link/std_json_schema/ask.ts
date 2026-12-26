// What units.ts and limits.ts share: compile a schema's text, validate a
// value's text, and write the answer on one line.
import { SCHEMA_UNUSABLE, SCHEMA_VALID, Schema, SchemaCompiler, SchemaResult } from "nish/json-schema";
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

/** `schema` compiled by `compiler`. */
export const jsuCompile = (compiler: SchemaCompiler, schema: string): Result<Schema, string> => {
  const text = new JsuText(schema);
  return compiler.compile(text.doc, text.root);
};

/** The reason `schema` does not compile, or `compiles`. */
export const jsuRefusal = (schema: string): string => {
  const compiled = jsuCompile(new SchemaCompiler(), schema);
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

/** `value` validated against `schema` by `compiler`, on one line. */
export const jsuAsk = (compiler: SchemaCompiler, schema: string, value: string): string => {
  const compiled = jsuCompile(compiler, schema);
  if (compiled.isErr()) {
    return `refused: ${compiled.error}`;
  }
  const text = new JsuText(value);
  return jsuShow(compiled.value.validate(text.doc, text.root));
};
