// nish/credential gains the Secret Service and auto backends, so every program that imports it changes.
const changelog = "the Linux Secret Service backend through secret-tool"
const why =
  "std/credential.ts gains the Secret Service and auto backends, and set replaces an index line whose backend holds nothing"

export const declared = [
  // The old secret is compared in constant time, so `nish/crypto/ct` is a new module here.
  ["bench/std-credential.ts", ["credential.ll", "ct.ll", "std-credential.h", "std-credential.ll"]],
  ["tests/link/std_credential/main.ts", ["credential.ll", "ct.ll", "main.h", "main.ll"]],
  ["tests/link/std_credential_strict/main.ts", ["credential.ll", "ct.ll", "main.h", "main.ll"]],
  // The last release has neither backend, so it refuses the program.
  ["tests/link/std_credential_secret_service/main.ts", ["exit"]],
].flatMap(([program, files]) => files.map((file) => ({ program, file, changelog, why })))
