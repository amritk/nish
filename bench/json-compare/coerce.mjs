#!/usr/bin/env node
// Writes bench/json-compare/coerce.json, the document of run.mjs's `coerce`
// workload, from bench/json-api/expected.json: the same page of 20 users with
// a fixed share of its values spelled wrongly or left out. Counting users
// from 0, every odd one has its `id`, `score`, `followers`, `admin` and
// `verified` written as strings, and users 0, 4, 8, … have no `followers` and
// no `verified`.
//
//   node bench/json-compare/coerce.mjs
//
// tests/suite/bench.js derives the text again and compares it with the file.
import fs from "node:fs"
import path from "node:path"

const here = import.meta.dirname

/** The members an odd user has as strings. */
const SPELLED = ["id", "score", "followers", "admin", "verified"]
/** The members every fourth user is without. */
const LEFT_OUT = ["followers", "verified"]

/** What coerce.json holds, derived from bench/json-api/expected.json. */
export const coerceDocument = () => {
  const source = path.join(here, "..", "json-api", "expected.json")
  const page = JSON.parse(fs.readFileSync(source, "utf8"))
  page.users.forEach((user, i) => {
    if (i % 2 !== 0) {
      for (const key of SPELLED) {
        user[key] = String(user[key])
      }
    }
    if (i % 4 === 0) {
      for (const key of LEFT_OUT) {
        delete user[key]
      }
    }
  })
  return JSON.stringify(page)
}

if (process.argv[1] === import.meta.filename) {
  fs.writeFileSync(path.join(here, "coerce.json"), coerceDocument())
}
