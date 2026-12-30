// `nish/json-schema-http` is `net`, and the report says so with the chain. The
// loader is off, so nothing is sent on any machine. It is compiled with no
// `--allow-panics`, so the loader cannot panic.
import { SchemaCompiler } from "nish/json-schema"
import { SchemaHttpLoader } from "nish/json-schema-http"
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDocument } from "nish/json-value"

/** Asks a loader that is off for a document at a URL. */
export const loading = (): boolean => {
  const web = new SchemaHttpLoader(new SchemaCompiler())
  const doc = new JsonDocument(new JsonLimits())
  const root = doc.parseText('{ "$ref": "https://schemas.example.com/order.json" }')
  return web.compile(doc, root).isErr()
}

export const main = (): number => (loading() ? 0 : 1)
