// `nish/crypto/jwt` verifies ML-DSA-65 (PQ signatures M3), so it imports `nish/crypto/mldsa`.
const changelog = "verify ML-DSA-65 JWTs"
const why =
  "`std/crypto/jwt.ts` now imports `nish/crypto/mldsa`, which imports `nish/crypto/sha3`, so a program that reaches the JWT module compiles both; the reference ships the older std/, whose JWT module imports neither"

export const declared = [
  ...[
    "bench/jwt-verify/main.ts",
    "bench/sha256-block/main.ts",
    "tests/link/crypto_jwt_reuse/main.ts",
  ].flatMap((program) => ["mldsa.ll", "sha3.ll"].map((file) => ({ program, file, changelog, why }))),
  {
    program: "tests/link/crypto_jwt_reuse/main.ts",
    file: "main.h",
    changelog,
    why: "the header lists the structs of every module the program compiles, and those now include the SHA-3 ones",
  },
  ...["tests/link/crypto_jwt_wycheproof/main.ts", "tests/link/crypto_jwt_wycheproof_f64/main.ts"].flatMap(
    (program) => [
      { program, file: "mldsa.ll", changelog, why },
      ...["bytes.ll", "gzip.ll", "main.mjs"].map((file) => ({
        program,
        file,
        changelog,
        why: "the program compiles two more modules before this one, so the module number in the names of its constants and storage moves",
      })),
    ]
  ),
  {
    program: "tests/link/crypto_jwt_refusals/main.ts",
    file: "exit",
    changelog,
    why: "the program makes keys with `jwtMlDsa65Key`, which the reference's older std/ does not export",
  },
]
