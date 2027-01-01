// `oidcParseJwks` honours a JWK's `key_ops`, tested by two new programs that
// run the Wycheproof JWT and JWK vectors. Both import std/ modules that other
// changes have moved since the last release, so those files are declared too.
const CHANGED = [
  {
    files: ["main.h", "oidc.ll"],
    changelog: "no longer verifies with a JWK whose key_ops leaves out verify",
    why: "a test program new in this change, running the Wycheproof JWT and JWK vectors; the reference builds it against its own std/, whose oidc.ts reads no key_ops and declares other classes, so the module and the header's structs differ",
  },
  {
    files: ["checks.ll", "jwt.ll"],
    changelog: "TLS, certificate, JWT and Postgres checks follow their documented rules",
    why: "`JwtVerifier` gains the private method `clearClaims`, which jwt.ll defines and checks.ll declares, so the lines after it move",
  },
  {
    files: ["tls.ll"],
    changelog: "TLS, certificate, JWT and Postgres checks follow their documented rules",
    why: "`selectTicket` reads at most `TLS_SERVER_MAX_IDENTITIES` identities, so its loop has a second condition and the labels and values after it renumber",
  },
  {
    files: ["testing.ll"],
    changelog: "number the differing line in std/testing's eqLines as an f64",
    why: "`Suite.eqLines` counts the differing line's number as an `f64`, so testing.ll converts, adds and prints it as a double (#3747)",
  },
  {
    files: ["json-value.ll"],
    changelog: "load YAML non-finite numbers and resolved keys on request",
    why: "`JsonDocument` gains `isFinite` and reads and writes `.inf`, `-.inf` and `.nan`, so json-value.ll gains functions and strings and the numbering after them moves",
  },
]

export const declared = [
  "tests/link/crypto_jwt_wycheproof/main.ts",
  "tests/link/crypto_jwt_wycheproof_f64/main.ts",
].flatMap((program) =>
  CHANGED.flatMap(({ files, changelog, why }) => files.map((file) => ({ program, file, changelog, why })))
)
