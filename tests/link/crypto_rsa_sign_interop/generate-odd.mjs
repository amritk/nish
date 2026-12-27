// Writes odd.ts for tests/link/crypto_rsa_sign_interop: RSASSA-PSS-SHA256
// answers under fixed salts at sizes where every product `nish/crypto/rsa-sign`
// makes takes its 32-bit loop on a target with a wide multiply too:
//
//   node tests/link/crypto_rsa_sign_interop/generate-odd.mjs
//
// A Montgomery product takes 64-bit digits when its count of 32-bit limbs is
// even, and the count follows from the modulus's length alone: 64, 96 and 128
// limbs at 2048, 3072 and 4096 bits, over halves of 32, 48 and 64, so no key of
// those sizes reaches the 32-bit loop natively. The sizes here are the nearest
// ones below or above them whose modulus and halves both have an odd count.
//
// Go's crypto/rsa (interop.go) makes the keys and signs under the salts below;
// OpenSSL (through node) and pyca/cryptography (interop.py) must each verify
// every signature at its salt length. OpenSSL and pyca sign the empty-salt
// ones, which Go cannot be asked for, and must agree. Needs go and python3 with
// cryptography on PATH. Keys are new on each run.
import { execFileSync } from "node:child_process"
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const ask = (cmd, args, request) =>
  JSON.parse(execFileSync(cmd, args, { cwd: here, input: JSON.stringify(request), encoding: "utf8", maxBuffer: 1 << 26 }))
const go = (request) => ask("go", ["run", "interop.go"], request)
const pyca = (request) => ask("python3", ["-I", "interop.py"], request)

const SIZES = [2080, 3104, 4000]
const text = (s) => Buffer.from(s, "ascii").toString("hex")
/** Salts of the hash's length: one that counts up from 0, one of all ones. */
const COUNTING = Buffer.from(Array.from({ length: 32 }, (_, i) => i)).toString("hex")
const ONES = "ff".repeat(32)
const LONG = text("a message of more than one SHA-256 block, so its hash takes more than one compression of the state")
const CASES = [
  { msg: text("abc"), salt: COUNTING },
  { msg: LONG, salt: ONES },
  { msg: "", salt: COUNTING.slice(0, 40) },
  { msg: text("abc"), salt: "" },
]

const pss = { padding: crypto.constants.RSA_PKCS1_PSS_PADDING }
const limbs = (bits) => Math.ceil(bits / 32)
const keys = go({ keygen: SIZES }).keys.map((k, i) => {
  if (k.bits !== SIZES[i]) throw new Error(`Go gave ${k.bits} bits, not ${SIZES[i]}`)
  const full = limbs(k.bits)
  if (full % 2 === 0 || Math.ceil(full / 2) % 2 === 0) throw new Error(`${k.bits} bits is an even count of limbs`)
  const pub = crypto.createPublicKey(k.pkcs8)
  const n = Buffer.from(pub.export({ format: "jwk" }).n, "base64url")
  if (n.length * 8 !== k.bits) throw new Error("the modulus has another length")
  return { ...k, node: pub, pub: pub.export({ type: "pkcs1", format: "der" }).toString("hex") }
})

const cases = keys.flatMap((k, key) => CASES.map((c) => ({ key, pkcs1: k.pkcs1, saltLen: c.salt.length / 2, ...c })))
const salted = cases.filter((c) => c.salt !== "")
go({ sign: salted }).sigs.forEach((sig, i) => {
  salted[i].sig = sig
})
const empty = cases.filter((c) => c.salt === "")
pyca({ sign: empty }).sigs.forEach((sig, i) => {
  const c = empty[i]
  const own = crypto.sign("sha256", Buffer.from(c.msg, "hex"), { key: keys[c.key].pkcs8, ...pss, saltLength: 0 }).toString("hex")
  if (own !== sig) throw new Error("OpenSSL and pyca disagree on an empty-salt signature")
  c.sig = sig
})
const byPyca = pyca({ verify: cases }).verified
cases.forEach((c, i) => {
  const byNode = crypto.verify("sha256", Buffer.from(c.msg, "hex"), { key: keys[c.key].node, ...pss, saltLength: c.saltLen }, Buffer.from(c.sig, "hex"))
  if (!byNode || !byPyca[i]) throw new Error(`case ${i} does not verify: OpenSSL ${byNode}, pyca ${byPyca[i]}`)
})

const version = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8" }).trim()
const goVersion = version("go", ["env", "GOVERSION"])
const pycaVersion = version("python3", ["-I", "-c", "import cryptography; print(cryptography.__version__)"])
const target = path.join(here, "odd.ts")
fs.writeFileSync(
  target,
  `// Keys whose modulus and halves both have an odd number of 32-bit limbs, made by
// ${goVersion}'s crypto/rsa, and RSASSA-PSS-SHA256 answers under fixed salts: Go
// signed the salted ones, OpenSSL ${process.versions.openssl} (through node) and pyca/cryptography
// ${pycaVersion} each signed the empty-salt ones to the same bytes, and OpenSSL and pyca
// each verified all of them. The keys are test keys, published here. Generated:
// do not edit; run generate-odd.mjs again, which says why these sizes.
import { InteropCase, InteropKey } from "./vectors";

/** The keys, ${keys.length} of them. */
export const oddKeys = (): InteropKey[] => [
${keys.map((k) => `  { from: "Go ${k.bits}", bits: ${k.bits}, e: "010001", pkcs1: "${k.pkcs1}", pkcs8: ${JSON.stringify(k.pkcs8)}, pub: "${k.pub}" },\n`).join("")}];

/** The signatures, ${CASES.length} under each key. */
export const oddCases = (): InteropCase[] => [
${cases.map((c) => `  { key: ${c.key}, derived: false, msg: "${c.msg}", salt: "${c.salt}", sig: "${c.sig}" },\n`).join("")}];
`,
)
console.log(`wrote ${target}: ${keys.length} keys, ${cases.length} signatures`)
