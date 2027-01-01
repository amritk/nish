#!/usr/bin/env node
/**
 * Generate the table of `std/crypto/public-suffix.ts` from the Public Suffix List.
 *
 *   node scripts/gen-public-suffix.mjs                 download the list and rewrite the table
 *   node scripts/gen-public-suffix.mjs --from <list>   the same from a copy already on disk
 *   node scripts/gen-public-suffix.mjs --check         exit 1 if the region was edited by hand,
 *                                                      or its list is over `MAX_AGE_DAYS` old
 *                                                      or dated after today
 *
 * `--module <file>` reads and writes another copy of the module, and
 * `--today <YYYY-MM-DD>` checks the age against another day; both are for the
 * tests. `--check` reads the module alone and never the network, so a change
 * to the published list turns no run red: only the committed date does, once
 * the copy is old enough that it needs downloading again.
 *
 * The table is the region of the module between the `gen-public-suffix:begin`
 * and `gen-public-suffix:end` lines. It holds the ICANN section only: the
 * PRIVATE section is a list of hosting namespaces, not of registries, and it
 * is left out by the decision recorded under PKI-28 in
 * docs/security/crypto-pki.md.
 *
 * **The table** is `|parent=,rule,rule,…,|parent=,…,|`: every rule filed under
 * the name after its first dot, so that a lookup reads one group rather than
 * the list. In a group a rule is its first label (`co` under `uk`), `*` for
 * the wildcard rule (`*.ck` under `ck`), or `!label` for an exception
 * (`!www.ck`). Names are A-labels. A rule of one label is dropped, because
 * the list's own default rule already makes every one-label name a suffix.
 */
import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { domainToASCII, fileURLToPath } from "node:url"

const SOURCE = "https://publicsuffix.org/list/public_suffix_list.dat"
const MAX_AGE_DAYS = 365
const BEGIN = "// gen-public-suffix:begin"
const END = "// gen-public-suffix:end"
const DAY_MS = 86400000

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

/** The value after `name` on the command line, or null where the option is absent. */
const option = (name) => {
  const at = process.argv.indexOf(name)
  if (at < 0) {
    return null
  }
  const value = process.argv[at + 1]
  if (value === undefined || value.startsWith("--")) {
    fail(`${name} needs a value`)
  }
  return value
}

const fail = (message) => {
  console.error(`gen-public-suffix: ${message}`)
  process.exit(1)
}

const HASH_LINE = /^\/\/ Region sha256: ([0-9a-f]{64})\n/m
/** The hash of a region up to its end marker, less the line that states it. */
const regionHash = (text) => createHash("sha256").update(text.replace(HASH_LINE, "")).digest("hex")

/** The first group of `pattern` in `text`; `what` names it where it is missing. */
const need = (text, pattern, what) => pattern.exec(text)?.[1] ?? fail(`no ${what}`)

/** The rules of the ICANN section, as the lines the list writes them on. */
const icannRules = (list) =>
  need(list, /===BEGIN ICANN DOMAINS===\n([\s\S]*?)\/\/ ===END ICANN DOMAINS===/, "ICANN section in the list")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("//"))

/** The table for `rules`, its groups and their members in byte order. */
const encode = (rules) => {
  const groups = new Map()
  for (const rule of rules) {
    const mark = /^(?:!|\*\.)?/.exec(rule)[0]
    const name = domainToASCII(rule.slice(mark.length))
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*$/.test(name)) {
      fail(`cannot read the rule ${JSON.stringify(rule)}`)
    }
    const dot = name.indexOf(".")
    if (mark !== "*." && dot < 0) {
      continue
    }
    const parent = mark === "*." ? name : name.slice(dot + 1)
    const member = mark === "*." ? "*" : `${mark}${name.slice(0, dot)}`
    groups.set(parent, (groups.get(parent) ?? new Set()).add(member))
  }
  return `${[...groups]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([parent, members]) => `|${parent}=,${[...members].sort().join(",")},`)
    .join("")}|`
}

/** The region between the markers for `list`. Upstream's own notice is copied from its head. */
const region = (list) => {
  const notice = list
    .slice(0, list.indexOf("\n\n"))
    .split("\n")
    .map((line) => line.replace(/^\/\/ ?/, ""))
  if (!notice.join(" ").includes("Mozilla Public License, v. 2.0")) {
    fail("the list does not open with its licence notice")
  }
  const table = encode(icannRules(list))
  const head = `${BEGIN} (scripts/gen-public-suffix.mjs)
// Data from the Public Suffix List (https://publicsuffix.org/), its ICANN section
// rewritten as the string below.
${notice.map((line) => `// ${line}`).join("\n")}
// See std/crypto/LICENSE-public-suffix-list.
//
// Source: ${SOURCE}
// Version: ${need(list, /^\/\/ VERSION: (\d{4}-\d{2}-\d{2})/m, "VERSION in the list")}
// Commit: ${need(list, /^\/\/ COMMIT: ([0-9a-f]{40})$/m, "COMMIT in the list")}
`
  const body = `const PUBLIC_SUFFIX_RULES: string =
  "${table}"
`
  return `${head}// Region sha256: ${regionHash(head + body)}
${body}${END}`
}

const file = path.resolve(option("--module") ?? path.join(root, "std/crypto/public-suffix.ts"))
const module = fs.readFileSync(file, "utf8")
const start = module.indexOf(BEGIN)
const end = module.indexOf(END)
if (start < 0 || end < start) {
  fail("the module has no generated region")
}
const committed = module.slice(start, end)

if (process.argv.includes("--check")) {
  if (regionHash(committed) !== need(committed, HASH_LINE, "sha256 in the module")) {
    fail("the generated region is not as the script wrote it; run node scripts/gen-public-suffix.mjs")
  }
  const version = need(committed, /^\/\/ Version: (\d{4}-\d{2}-\d{2})$/m, "version in the module")
  const today = option("--today")
  const age = Math.floor(((today === null ? Date.now() : Date.parse(today)) - Date.parse(version)) / DAY_MS)
  // A date in the future would keep the copy fresh for years.
  if (age < 0) {
    fail(`the list of ${version} is dated after today; run node scripts/gen-public-suffix.mjs`)
  }
  // Written so that a date that does not parse fails too.
  if (!(age <= MAX_AGE_DAYS)) {
    fail(
      `the list of ${version} is ${age} days old, over ${MAX_AGE_DAYS}; run node scripts/gen-public-suffix.mjs`
    )
  }
  console.log(`gen-public-suffix: the list of ${version}, as generated and at most ${MAX_AGE_DAYS} days old`)
} else {
  const from = option("--from")
  let list
  if (from === null) {
    const response = await fetch(SOURCE)
    if (!response.ok) {
      fail(`${SOURCE} answered ${response.status}`)
    }
    list = await response.text()
  } else {
    list = fs.readFileSync(from, "utf8")
  }
  const next = region(list)
  fs.writeFileSync(file, `${module.slice(0, start)}${next}${module.slice(end + END.length)}`)
  console.log(`gen-public-suffix: wrote ${path.relative(root, file)}`)
}
