// Writes ed25519_verify.ts, pbkdf2.ts and chacha20_counter.ts from Wycheproof's files:
//
//   node tests/link/crypto_wycheproof/generate.mjs <dir with the JSON files>
//
// Each file of testvectors_v1/ is named below with the commit it is taken at.
// Two of them are at a later commit than the rest of this directory: at
// 3fa63dd the Ed25519 file had 151 of its cases and chacha20_counter_test.json
// did not exist. The other vendored files were not written by this script.
import fs from "node:fs"
import path from "node:path"

const BASE = "3fa63dd0344abb611f1fb1d77e119938603ea230"
const LATER = "cb2308fa39a7451e03405ef4796d62dc9924d82d"

const dir = process.argv[2]
if (!dir) {
  console.error("usage: node generate.mjs <dir with the Wycheproof JSON files>")
  process.exit(2)
}

/** The parsed file, or a throw when its groups do not hold `total` cases. */
const read = (file, total) => {
  const json = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"))
  const held = json.testGroups.reduce((sum, group) => sum + group.tests.length, 0)
  if (held !== total || json.numberOfTests !== total) {
    throw new Error(`${file}: ${held} cases, numberOfTests ${json.numberOfTests}, expected ${total}`)
  }
  return json
}

/** The value as a Nish literal; a hex or result string has nothing to escape. */
const literal = (value) => {
  if (typeof value === "number") {
    return String(value)
  }
  if (typeof value !== "string" || !/^[\w-]*$/.test(value)) {
    throw new Error(`not a plain value: ${JSON.stringify(value)}`)
  }
  return `"${value}"`
}

const write = ({ target, source, commit, about, doc, name, fields, constant, list, rows }) => {
  const out = [
    "// Test vectors from Project Wycheproof (https://github.com/C2SP/wycheproof).",
    "// Copyright 2016-2026 The Wycheproof Authors. Used under the Apache License,",
    "// Version 2.0; see tests/link/crypto_wycheproof/LICENSE-wycheproof.",
    "//",
    `// Taken from testvectors_v1/${source}`,
    `// at commit ${commit},`,
    ...about.map((line) => `// ${line}`),
    "// Generated: do not edit; run generate.mjs again.",
    "",
    `/** ${doc} */`,
    `export interface ${name} {`,
    "  // `number` rather than `i32`, so the file compiles in either number mode.",
    ...Object.entries(fields).map(([field, type]) => `  ${field}: ${type};`),
    "}",
    "",
    `/** The number of cases in ${source}. */`,
    `export const ${constant}: i32 = ${rows.length};`,
    "",
    `/** Every case of ${source}, in the file's order. */`,
    `export const ${list} = (): ${name}[] => [`,
    ...rows.map((row) => {
      const cells = Object.keys(fields).map((field) => `${field}: ${literal(row[field])}`)
      return `  { ${cells.join(", ")} },`
    }),
    "];",
    "",
  ]
  const file = path.join(path.dirname(new URL(import.meta.url).pathname), target)
  fs.writeFileSync(file, out.join("\n"))
  console.log(`wrote ${file}`)
}

const ed25519 = read("ed25519_test.json", 210)
write({
  target: "ed25519_verify.ts",
  source: "ed25519_test.json",
  commit: LATER,
  about: [
    "and changed: the JSON is rewritten as Nish source by generate.mjs beside this",
    "file, each case carries its group's public key, and the per-case comments are",
    "left out. All 210 cases are kept (117 valid, 64 invalid, 29 acceptable), and",
    "every value kept is as upstream wrote it. `tests/link/crypto_ed25519` and",
    "`crypto_ed25519_f64` run them.",
  ],
  doc: "One `EddsaVerify` case: its id, the expected result, its one flag, and the public key, message and signature in hex.",
  name: "WycheproofEd25519Case",
  fields: { tcId: "number", result: "string", flag: "string", pub: "string", msg: "string", sig: "string" },
  constant: "WYCHEPROOF_ED25519_TOTAL",
  list: "wycheproofEd25519Cases",
  rows: ed25519.testGroups.flatMap((group) =>
    group.tests.map((t) => {
      if (t.flags.length !== 1) {
        throw new Error(`ed25519_test.json tcId ${t.tcId}: ${t.flags.length} flags`)
      }
      return { tcId: t.tcId, result: t.result, flag: t.flags[0], pub: group.publicKey.pk, msg: t.msg, sig: t.sig }
    }),
  ),
})

const pbkdf2 = read("pbkdf2_hmacsha256_test.json", 60)
write({
  target: "pbkdf2.ts",
  source: "pbkdf2_hmacsha256_test.json",
  commit: BASE,
  about: [
    "and changed: the JSON is rewritten as Nish source by generate.mjs beside this",
    "file, and the per-case comments, flags and `dkLen` are left out, since the hex",
    "length of the derived key carries the last. All 60 cases are kept, every one of",
    "them valid, and every value kept is as upstream wrote it.",
    "`tests/link/std_pbkdf2` and `std_pbkdf2_f64` run them.",
  ],
  doc: "One `PbkdfTest` case: its id, the expected result, the iteration count, and the password, salt and derived key in hex.",
  name: "WycheproofPbkdf2Case",
  fields: { tcId: "number", result: "string", iterations: "number", password: "string", salt: "string", dk: "string" },
  constant: "WYCHEPROOF_PBKDF2_SHA256_TOTAL",
  list: "wycheproofPbkdf2Sha256Cases",
  rows: pbkdf2.testGroups.flatMap((group) =>
    group.tests.map((t) => {
      if (t.dk.length !== 2 * t.dkLen) {
        throw new Error(`pbkdf2_hmacsha256_test.json tcId ${t.tcId}: dkLen ${t.dkLen} does not match dk`)
      }
      return { ...t, iterations: t.iterationCount }
    }),
  ),
})

const counter = read("chacha20_counter_test.json", 42)
write({
  target: "chacha20_counter.ts",
  source: "chacha20_counter_test.json",
  commit: LATER,
  about: [
    "and changed: the JSON is rewritten as Nish source by generate.mjs beside this",
    "file, each case carries its group's algorithm, the per-case comments and flags",
    'are left out, and an invalid case, which has no `ct` upstream, has `ct: ""`.',
    "All 42 cases are kept, 28 XChaCha20 and 14 ChaCha20-IETF (11 valid, 3",
    "invalid), and every value kept is as upstream wrote it.",
    "`tests/link/crypto_chacha20poly1305` and `crypto_chacha20poly1305_f64` run the",
    "ChaCha20-IETF ones: std has no XChaCha20.",
  ],
  doc: "One `StreamCipherTest` case: its id, algorithm and expected result, and the key, nonce, little-endian initial counter, message and ciphertext in hex.",
  name: "WycheproofChaCha20CounterCase",
  fields: {
    tcId: "number",
    algorithm: "string",
    result: "string",
    key: "string",
    iv: "string",
    initialCounter: "string",
    msg: "string",
    ct: "string",
  },
  constant: "WYCHEPROOF_CHACHA20_COUNTER_TOTAL",
  list: "wycheproofChaCha20CounterCases",
  rows: counter.testGroups.flatMap((group) =>
    group.tests.map((t) => {
      if ((t.ct === undefined) !== (t.result === "invalid")) {
        throw new Error(`chacha20_counter_test.json tcId ${t.tcId}: a ${t.result} case and its ct`)
      }
      return { ...t, algorithm: group.algorithm, ct: t.ct ?? "" }
    }),
  ),
})
