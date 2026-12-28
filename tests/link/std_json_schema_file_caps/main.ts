// `nish/json-schema-file` is `fs.read` and nothing else, and the report says so
// with the chain. The root named here is no directory, so nothing is read on any
// machine. It is compiled with no `--allow-panics`, so the loader cannot panic.
import { SchemaCompiler } from "nish/json-schema"
import { SchemaFileLoader } from "nish/json-schema-file"

/** Asks for a file under a root that does not exist. */
export const loading = (): boolean => {
  const files = new SchemaFileLoader(new SchemaCompiler())
  return !files.setRoot("no-such-directory") && files.compileFile("no-such-directory/order.json").isErr()
}

export const main = (): number => (loading() ? 0 : 1)
