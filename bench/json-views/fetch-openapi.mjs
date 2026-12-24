// Fetches the two real documents bench/json-views' openapi case decodes,
// Cloudflare's and DigitalOcean's public OpenAPI specs, and writes each
// minified (one JSON.stringify of its parse) to build/json-views-docs/.
//
//   node bench/json-views/fetch-openapi.mjs [--out <dir>]
//
// The documents are not vendored: both move upstream, so a run records the
// SHA-256 this prints for the bytes it timed. DigitalOcean publishes YAML,
// which is converted with the `yaml` package (in node_modules through knip
// and typedoc). Both are only parsed, as data.
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")

export const SOURCES = [
  {
    name: "cloudflare",
    url: "https://raw.githubusercontent.com/cloudflare/api-schemas/main/openapi.json",
    yaml: false,
  },
  {
    name: "digitalocean",
    url: "https://api-engineering.nyc3.cdn.digitaloceanspaces.com/spec-ci/DigitalOcean-public.v2.yaml",
    yaml: true,
  },
]

/** Downloads `url` with curl, which follows the environment's proxy settings. */
const download = (url) => {
  const got = spawnSync("curl", ["-fsSL", "--max-time", "300", url], { maxBuffer: 1 << 30, timeout: 330000 })
  if (got.status !== 0) {
    throw new Error(`fetch-openapi: ${url}: curl exit ${got.status}\n${got.stderr}`)
  }
  return got.stdout.toString("utf8")
}

/** Writes each document to `out` as `<name>.json` and answers their sizes and hashes. */
export const fetchAll = ({ out, log = console.log }) => {
  fs.mkdirSync(out, { recursive: true })
  const parseYaml = createRequire(import.meta.url)("yaml").parse
  const got = []
  for (const s of SOURCES) {
    const text = download(s.url)
    const value = s.yaml ? parseYaml(text, { maxAliasCount: -1 }) : JSON.parse(text)
    const min = JSON.stringify(value)
    const file = path.join(out, `${s.name}.json`)
    fs.writeFileSync(file, min)
    const sha = createHash("sha256").update(min).digest("hex")
    got.push({ name: s.name, url: s.url, bytes: Buffer.byteLength(min), sha256: sha })
    log(`${s.name}: ${Buffer.byteLength(min)} bytes minified, sha256 ${sha}`)
  }
  return got
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2)
  const at = argv.indexOf("--out")
  fetchAll({ out: path.resolve(at >= 0 ? argv[at + 1] : path.join(root, "build", "json-views-docs")) })
}
