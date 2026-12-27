// Writes acvp.ts, wycheproof.ts and sample.ts from the published files:
//
//   node tests/link/crypto_mldsa/generate.mjs <ACVP internalProjection.json> <Wycheproof mldsa_65_verify_test.json>
//
// The files are gen-val/json-files/ML-DSA-sigVer-FIPS204/internalProjection.json
// of usnistgov/ACVP-Server and testvectors_v1/mldsa_65_verify_test.json of
// C2SP/wycheproof, at the commits below.
import fs from "node:fs"
import path from "node:path"

const ACVP_COMMIT = "3adf0837732eab0f801b387692b2db2166687208"
const WYCHEPROOF_COMMIT = "cb2308fa39a7451e03405ef4796d62dc9924d82d"

const [acvpFile, wycheproofFile] = process.argv.slice(2)
if (!acvpFile || !wycheproofFile) {
  console.error("usage: node generate.mjs <ACVP internalProjection.json> <Wycheproof mldsa_65_verify_test.json>")
  process.exit(2)
}

const here = path.dirname(new URL(import.meta.url).pathname)
const write = (name, lines) => {
  const target = path.join(here, name)
  fs.writeFileSync(target, `${lines.join("\n")}\n`)
  console.log(`wrote ${target}`)
}

// The terms NIST asks to be kept whole, as comment lines of at most 80 columns.
const acvpNotice = fs
  .readFileSync(path.join(here, "LICENSE-acvp"), "utf8")
  .trim()
  .split("\n")
  .flatMap((paragraph) =>
    paragraph.split(" ").reduce(
      (lines, word) => {
        const longer = `${lines.at(-1)} ${word}`
        return longer.length <= 80 ? [...lines.slice(0, -1), longer] : [...lines, `// ${word}`]
      },
      ["//"],
    ),
  )
  .map((line) => line.trimEnd())

const group = JSON.parse(fs.readFileSync(acvpFile, "utf8")).testGroups.find(
  (g) => g.parameterSet === "ML-DSA-65" && g.signatureInterface === "external" && g.preHash === "pure",
)
write("acvp.ts", [
  "// Test vectors from the ACVP server of the National Institute of Standards and",
  "// Technology (https://github.com/usnistgov/ACVP-Server),",
  "// gen-val/json-files/ML-DSA-sigVer-FIPS204/internalProjection.json at commit",
  `// ${ACVP_COMMIT}.`,
  "// Changed on 2026-12-23: the JSON is rewritten as Nish source by generate.mjs",
  "// beside this file, one test group is kept, and its hex is in lower case.",
  "//",
  `// These are the ${group.tests.length} cases of test group ${group.tgId}: ML-DSA-65,`,
  "// the external interface, pure. The file's other ML-DSA-65 groups test HashML-DSA,",
  "// the external-mu form and the internal interface, which `nish/crypto/mldsa` does",
  "// not export. Generated: do not edit; run generate.mjs again.",
  "//",
  "// NIST's terms, from the License section of that repository's README.md (also in",
  "// tests/link/crypto_mldsa/LICENSE-acvp):",
  ...acvpNotice,
  'import { Suite } from "nish/testing";',
  'import { checkVerify } from "./check";',
  "",
  "/** ACVP ML-DSA-65 sigVer, external and pure. */",
  "export const acvpVerify = (t: Suite): void => {",
  ...group.tests.map(
    (c) =>
      `  checkVerify(t, "ACVP tcId ${c.tcId} (${c.reason})", ${c.testPassed}, ${[c.pk, c.message, c.context, c.signature]
        .map((v) => `"${v.toLowerCase()}"`)
        .join(", ")});`,
  ),
  "};",
])

const json = JSON.parse(fs.readFileSync(wycheproofFile, "utf8"))
const total = json.testGroups.reduce((n, g) => n + g.tests.length, 0)
if (total !== json.numberOfTests) {
  throw new Error(`${total} cases, but numberOfTests is ${json.numberOfTests}`)
}
const wycheproofNotice = [
  "// Test vectors from Project Wycheproof (https://github.com/C2SP/wycheproof).",
  "// Copyright 2016-2026 The Wycheproof Authors. Used under the Apache License,",
  "// Version 2.0; see tests/link/crypto_mldsa/LICENSE-wycheproof.",
  "//",
  "// Taken from testvectors_v1/mldsa_65_verify_test.json at commit",
  `// ${WYCHEPROOF_COMMIT}.`,
]
write("wycheproof.ts", [
  ...wycheproofNotice,
  `// And changed: the JSON is rewritten as Nish source by generate.mjs beside this`,
  "// file, one function a test group with the group's key listed once, and the flags",
  `// are left out. All ${total} cases are kept, and every value is as upstream wrote it.`,
  "// Generated: do not edit; run generate.mjs again.",
  'import { Suite } from "nish/testing";',
  'import { checkVerify } from "./check";',
  "",
  ...json.testGroups.flatMap((g, i) => [
    `const group${i} = (t: Suite): void => {`,
    `  const pub: string = "${g.publicKey}";`,
    ...g.tests.map((c) => {
      if (c.result !== "valid" && c.result !== "invalid") {
        throw new Error(`tcId ${c.tcId}: result ${c.result}`)
      }
      const name = JSON.stringify(`Wycheproof tcId ${c.tcId} (${c.comment})`)
      return `  checkVerify(t, ${name}, ${c.result === "valid"}, pub, "${c.msg}", "${c.ctx ?? ""}", "${c.sig}");`
    }),
    "};",
    "",
  ]),
  `/** Every case of mldsa_65_verify_test.json. */`,
  "export const wycheproofVerify = (t: Suite): void => {",
  ...json.testGroups.map((_, i) => `  group${i}(t);`),
  "};",
])

const first = json.testGroups[0]
const valid = first.tests[0]
if (valid.result !== "valid" || valid.ctx) {
  throw new Error("the first case is no longer a valid signature with no context")
}
write("sample.ts", [
  ...wycheproofNotice,
  `// And changed: tcId ${valid.tcId} alone, a valid signature with no context, rewritten as Nish`,
  "// source by generate.mjs beside this file, for the checks that alter a valid",
  "// signature. Generated: do not edit; run generate.mjs again.",
  "",
  "/** The public key, in hex. */",
  `export const samplePub = (): string =>\n  "${first.publicKey}";`,
  "",
  "/** The message, in hex. */",
  `export const sampleMsg = (): string => "${valid.msg}";`,
  "",
  "/** The signature, in hex. */",
  `export const sampleSig = (): string =>\n  "${valid.sig}";`,
])
