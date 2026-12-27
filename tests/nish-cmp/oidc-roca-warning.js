// The Wycheproof JWT and JWK programs read `OidcKeySet.weakKids`, which is new
// in this release, so the reference's std/ has no such field to compile.
export const declared = [
  "tests/link/crypto_jwt_wycheproof/main.ts",
  "tests/link/crypto_jwt_wycheproof_f64/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog: "an OpenID Connect RSA key with the ROCA weakness",
  why: "the program reads `OidcKeySet.weakKids`, which is new in this release, so the reference refuses it",
}))
