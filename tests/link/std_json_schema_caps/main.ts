// `nish/json-schema` on documents in memory reaches nothing outside the
// program, and the report says so: resolving references, answering the URIs that
// are missing and taking a resource are all pure. It is compiled with no
// `--allow-panics`, so none of them can panic either.
import { SCHEMA_INVALID, SchemaCompiler } from "nish/json-schema"
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDocument } from "nish/json-value"

/** Compiles a schema with a reference out of it, giving the compiler what it asks for. */
export const resolving = (): boolean => {
  const doc = new JsonDocument(new JsonLimits())
  const schema = doc.parseText('{ "$ref": "https://example.com/size.json" }')
  const other = new JsonDocument(new JsonLimits())
  const size = other.parseText('{ "type": "integer" }')
  const compiler = new SchemaCompiler()
  if (compiler.compile(doc, schema).isOk()) {
    return false
  }
  for (const uri of compiler.missing()) {
    if (!compiler.addResource(uri, other, size)) {
      return false
    }
  }
  const compiled = compiler.compile(doc, schema)
  return compiled.isOk() && compiled.value.validate(doc, schema).state === SCHEMA_INVALID
}

export const main = (): number => (resolving() ? 0 : 1)
