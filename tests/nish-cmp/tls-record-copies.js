// `nish/net/tls/record` and its server and client copy a record's bytes with
// `tryCopyBytes` instead of one at a time (#4096), so every program that seals
// or opens a record now compiles `nish/bytes` too. The list is a
// `--no-sidecars` run's; `record.ll` itself moved for earlier entries.
const changelog = "Carry 32 streams in a QUIC packet"
const why =
  "the TLS record layer now imports `tryCopyBytes`, so nish/bytes is a module the reference does not write for this program"

const programs = [
  "bench/std-net-tls-record.ts",
  "tests/link/crypto_x509/main.ts",
  "tests/link/net_tls_client_handshake/main.ts",
  "tests/link/net_tls_client_refusals/main.ts",
  "tests/link/net_tls_client_tcp/main.ts",
  "tests/link/net_tls_ecdsa/main.ts",
  "tests/link/net_tls_ecdsa_f64/main.ts",
  "tests/link/net_tls_ext_alpn/main.ts",
  "tests/link/net_tls_ext_f64/main.ts",
  "tests/link/net_tls_ext_hrr/main.ts",
  "tests/link/net_tls_ext_quic/main.ts",
  "tests/link/net_tls_ext_refusals/main.ts",
  "tests/link/net_tls_ext_sni/main.ts",
  "tests/link/net_tls_p256/main.ts",
  "tests/link/net_tls_psk_wire/main.ts",
  "tests/link/net_tls_psk_wire_f64/main.ts",
  "tests/link/net_tls_record_pool_spent/main.ts",
  "tests/link/net_tls_rfc8448/main.ts",
  "tests/link/net_tls_rfc8448_f64/main.ts",
]

// These also have a `bytes.ts` of their own, so both modules are written under their paths.
const programsWithOwnBytes = [
  "tests/link/net_tls_client_record/main.ts",
  "tests/link/net_tls_memory/main.ts",
  "tests/link/net_tls_memory_f64/main.ts",
  "tests/link/net_tls_psk_many/main.ts",
  "tests/link/net_tls_record_f64/main.ts",
  "tests/link/net_tls_record_refusals/main.ts",
  "tests/link/net_tls_record_rfc8448/main.ts",
  "tests/link/net_tls_record_size_limit/main.ts",
  "tests/link/net_tls_record_size_limit_f64/main.ts",
  "tests/link/net_tls_record_tcp/main.ts",
  "tests/link/net_tls_record_tcp_f64/main.ts",
  "tests/link/net_tls_resume/main.ts",
  "tests/link/net_tls_resume_bench/main.ts",
  "tests/link/net_tls_resume_f64/main.ts",
]

export const declared = [
  ...programs.map((program) => ({ program, file: "bytes.ll", changelog, why })),
  ...programsWithOwnBytes.flatMap((program) =>
    ["net_tls_record_common_bytes.ll", "std_bytes.ll"].map((file) => ({
      program,
      file,
      changelog,
      why,
    }))
  ),
]
