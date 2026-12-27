// Writes digits.ts: RSA keys whose sizes no usual key has, for the 64-bit
// digits `nish/crypto/rsa-sign` multiplies in where the target has a wide
// multiply:
//
//   node tests/link/crypto_rsa_sign/generate-digits.mjs
//
// A Montgomery product takes 64-bit digits when the modulus has an even number
// of 32-bit limbs, and its squaring treats an odd number of digits and an even
// number differently. The keys of 2048, 3072 and 4096 bits have an even number
// of digits everywhere. A 2112-bit modulus is 33 digits over primes of 33
// limbs, which take the 32-bit loop; a 2176-bit one is 34 digits over primes
// of 17. OpenSSL makes the keys; the PSS answer is computed here with BigInt,
// under the salt nish/crypto/rsa-sign derives, and OpenSSL must verify it.
// Keys are new on each run.
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const LABEL = Buffer.from("nish rsa-pss-sha256 salt", "ascii")
const MESSAGE = Buffer.from("abc", "ascii")
const HASH = 32

const sha256 = (...parts) => {
  const h = crypto.createHash("sha256")
  for (const p of parts) h.update(p)
  return h.digest()
}
const big = (buf) => BigInt(`0x${buf.toString("hex")}`)
const bytes = (n, k) => Buffer.from(n.toString(16).padStart(2 * k, "0"), "hex")
const modPow = (b, e, m) => {
  let r = 1n
  b %= m
  while (e > 0n) {
    if (e & 1n) r = (r * b) % m
    b = (b * b) % m
    e >>= 1n
  }
  return r
}

/** RSASSA-PSS-SIGN with SHA-256 (RFC 8017 §8.1.1, §9.1.1) for a modulus of a whole number of bytes. */
const pssSign = (n, d, k, msg, salt) => {
  const h = sha256(Buffer.alloc(8), sha256(msg), salt)
  const db = Buffer.concat([Buffer.alloc(k - salt.length - HASH - 2), Buffer.from([1]), salt])
  for (let c = 0; c * HASH < db.length; c++) {
    const counter = Buffer.alloc(4)
    counter.writeUInt32BE(c)
    const mask = sha256(h, counter)
    for (let i = 0; i < HASH && c * HASH + i < db.length; i++) db[c * HASH + i] ^= mask[i]
  }
  db[0] &= 0x7f
  return bytes(modPow(big(Buffer.concat([db, h, Buffer.from([0xbc])])), d, n), k)
}

const keys = [2112, 2176].map((bits) => {
  const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: bits })
  const jwk = privateKey.export({ format: "jwk" })
  const n = big(Buffer.from(jwk.n, "base64url"))
  const d = big(Buffer.from(jwk.d, "base64url"))
  const k = bits / 8
  if (n.toString(2).length !== bits) throw new Error(`OpenSSL gave a modulus of ${n.toString(2).length} bits, not ${bits}`)
  const salt = sha256(LABEL, bytes(d, k), sha256(MESSAGE))
  const sig = pssSign(n, d, k, MESSAGE, salt)
  const padding = crypto.constants.RSA_PKCS1_PSS_PADDING
  if (!crypto.verify("sha256", MESSAGE, { key: publicKey, padding, saltLength: HASH }, sig)) {
    throw new Error(`OpenSSL refuses the ${bits}-bit answer`)
  }
  const der = (key) => key.export({ type: "pkcs1", format: "der" }).toString("hex")
  return `  { bits: ${bits}, pkcs1: "${der(privateKey)}", pub: "${der(publicKey)}", sig: "${sig.toString("hex")}" },\n`
})

const target = path.join(path.dirname(fileURLToPath(import.meta.url)), "digits.ts")
fs.writeFileSync(
  target,
  "// Keys whose moduli and primes have an odd number of 64-bit digits or of 32-bit\n" +
    "// limbs, made by OpenSSL, and one RSASSA-PSS-SHA256 answer under each.\n" +
    "// Generated: do not edit; run generate-digits.mjs again, which says why these\n" +
    "// sizes. The keys are test keys, published here.\n\n" +
    "/** A private key and its public key as PKCS #1 DER in hex, and its signature of `abc` under the derived salt. */\n" +
    "export interface DigitKey {\n  bits: number;\n  pkcs1: string;\n  pub: string;\n  sig: string;\n}\n\n" +
    `/** The keys, ${keys.length} of them. */\nexport const digitKeys = (): DigitKey[] => [\n${keys.join("")}];\n`,
)
console.log(`wrote ${target}: ${keys.length} keys`)
