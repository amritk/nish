// The TLS 1.2 key schedule and record protection, and the programs that test them.
const changelog = "the TLS 1.2 PRF and AEAD record protection"

export const declared = [
  ...["net_tls12_prf", "net_tls12_prf_f64", "net_tls12_record", "net_tls12_record_f64"].map((name) => ({
    program: `tests/link/${name}/main.ts`,
    file: "exit",
    changelog,
    why: "a program new in this change: it imports `nish/net/tls/prf12`, which the reference does not have, so only the candidate compiles it",
  })),
  {
    program: "bench/std-net-tls12.ts",
    file: "exit",
    changelog,
    why: "the counted program for the two modules, new in this change, which the reference refuses for the same reason",
  },
]
