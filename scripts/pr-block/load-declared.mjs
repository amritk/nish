/**
 * Loads one `tests/nish-cmp/` file and writes what it declares to a file as
 * JSON: node load-declared.mjs <module> <out>
 *
 * `declared.mjs` runs it. The answer goes to a file because the module may
 * print, and what it is written with is taken before the module runs because it
 * may patch `JSON`.
 */
import { writeFileSync } from "node:fs"
import { argv } from "node:process"
import { pathToFileURL } from "node:url"

const { stringify } = JSON
const [, , file, out] = argv

const { declared } = await import(pathToFileURL(file).href)
writeFileSync(
  out,
  stringify(declared, (_, value) => (typeof value === "function" ? String(value) : value))
)
