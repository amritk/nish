// Writes vectors.ts from Wycheproof's JSON Web Signature, Key and Crypto files:
//
//   node tests/link/crypto_jwt_wycheproof/generate.mjs <dir with the JSON files>
//
// The files are testvectors_v1/json_web_{signature,key,crypto}_test.json at the
// commit below. Each case keeps its id, result and token as upstream wrote
// them. Each group's key is listed once, as the JWK Set `oidcParseJwks` reads:
// the public key where the group has one, and the symmetric key where it has
// not. A JWE case has no `jws`, so only its id is kept.
import fs from "node:fs"
import path from "node:path"

const COMMIT = "3fa63dd0344abb611f1fb1d77e119938603ea230"
const lists = [
  { file: "json_web_signature_test.json", name: "Signature" },
  { file: "json_web_key_test.json", name: "Key" },
  { file: "json_web_crypto_test.json", name: "Crypto" },
]

const dir = process.argv[2]
if (!dir) {
  console.error("usage: node generate.mjs <dir with the Wycheproof JSON files>")
  process.exit(2)
}

const text = (value) => JSON.stringify(value)
const counts = []
const bodies = []
for (const list of lists) {
  const json = JSON.parse(fs.readFileSync(path.join(dir, list.file), "utf8"))
  const keys = []
  const hmac = []
  const rows = []
  const encrypted = []
  for (const group of json.testGroups) {
    const signed = group.tests.filter((t) => t.jws !== undefined)
    for (const t of group.tests) {
      if (t.result !== "valid" && t.result !== "invalid") {
        throw new Error(`${list.file}: tcId ${t.tcId} is ${t.result}`)
      }
      if (t.jws === undefined && t.jwe === undefined) {
        throw new Error(`${list.file}: tcId ${t.tcId} has neither a jws nor a jwe`)
      }
      if (t.jws === undefined) {
        encrypted.push(t.tcId)
      }
    }
    if (signed.length === 0) {
      continue
    }
    const key = group.public ?? group.private
    const set = key.keys ? key : { keys: [key] }
    const algs = new Set(set.keys.map((k) => k.alg ?? ""))
    // One algorithm a set, so a case the library has no algorithm for is one
    // whose set names it; a set that mixes them is a symmetric one.
    const alg = algs.size === 1 ? [...algs][0] : ""
    for (const k of set.keys.filter((jwk) => jwk.kty === "oct")) {
      hmac.push(`  { key: ${keys.length}, kid: ${text(k.kid ?? "")}, alg: ${text(k.alg ?? "")}, k: ${text(k.k)} },`)
    }
    keys.push(`  { alg: ${text(alg)}, jwks: ${text(JSON.stringify(set))} },`)
    for (const t of signed) {
      const jws = typeof t.jws === "string" ? t.jws : JSON.stringify(t.jws)
      rows.push(`  { tcId: ${t.tcId}, key: ${keys.length - 1}, result: "${t.result}", jws: ${text(jws)} },`)
    }
  }
  if (rows.length + encrypted.length !== json.numberOfTests) {
    throw new Error(`${list.file}: ${rows.length + encrypted.length} cases, but numberOfTests is ${json.numberOfTests}`)
  }
  counts.push(`${list.file} (${rows.length}${encrypted.length ? ` of ${json.numberOfTests}` : ""})`)
  bodies.push(
    `/** The key of each test group of ${list.file} that signs, as a JWK Set. */`,
    `export const wycheproofJwt${list.name}Keys = (): WycheproofJwtKey[] => [`,
    ...keys,
    "];",
    "",
    `/** The symmetric keys of those sets; \`key\` indexes \`wycheproofJwt${list.name}Keys\`. */`,
    `export const wycheproofJwt${list.name}HmacKeys = (): WycheproofJwtHmacKey[] => [`,
    ...hmac,
    "];",
    "",
    `/** Every JWS case of ${list.file}; \`key\` indexes \`wycheproofJwt${list.name}Keys\`. */`,
    `export const wycheproofJwt${list.name}Cases = (): WycheproofJwtCase[] => [`,
    ...rows,
    "];",
    "",
  )
  if (encrypted.length > 0) {
    bodies.push(
      `/** The ids of the JWE cases of ${list.file}, which are left out: Nish has no JWE. */`,
      `export const wycheproofJwt${list.name}Encrypted = (): number[] => [`,
      ...encrypted.map((id) => `  ${id},`),
      "];",
      "",
    )
  }
}

const out = [
  "// Test vectors from Project Wycheproof (https://github.com/C2SP/wycheproof).",
  "// Copyright 2016-2026 The Wycheproof Authors. Used under the Apache License,",
  "// Version 2.0; see tests/link/crypto_jwt_wycheproof/LICENSE-wycheproof.",
  "//",
  `// Taken from three files of testvectors_v1/ at commit ${COMMIT}:`,
  ...counts.map((c) => `// ${c}`),
  "// And changed: the JSON is rewritten as Nish source by generate.mjs beside",
  "// this file, each group's key is listed once and each case names it by index,",
  "// a lone JWK is wrapped as a set of one, the symmetric keys are listed again on",
  "// their own, an asymmetric group's private key and the per-case comments and",
  "// flags are left out, the one token that is a JSON object (json_web_crypto 17)",
  "// is kept as its text, and a JWE case keeps only its id. Every other value is",
  "// as upstream wrote it. The symmetric keys are upstream's published test keys.",
  "// Generated: do not edit; run generate.mjs again.",
  "",
  "/** One symmetric JWK: the group key that holds it, its `kid`, its `alg` and its `k`, in base64url. */",
  "export interface WycheproofJwtHmacKey {",
  "  // `number` rather than `i32`, so the file compiles in either number mode.",
  "  key: number;",
  "  kid: string;",
  "  alg: string;",
  "  k: string;",
  "}",
  "",
  "/** One group's key: the JWK Set, and the `alg` its keys share (`\"\"` for none). */",
  "export interface WycheproofJwtKey {",
  "  alg: string;",
  "  jwks: string;",
  "}",
  "",
  "/** One case: its id, its group's key, the expected result and the token. */",
  "export interface WycheproofJwtCase {",
  "  tcId: number;",
  "  key: number;",
  "  result: string;",
  "  jws: string;",
  "}",
  "",
  ...bodies,
]
const target = path.join(path.dirname(new URL(import.meta.url).pathname), "vectors.ts")
fs.writeFileSync(target, `${out.join("\n").trimEnd()}\n`)
console.log(`wrote ${target}`)
