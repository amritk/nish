// `nish/crypto/pki` against OpenSSL's certificates (fixtures.ts says how they
// were made) and an outside signer's ML-DSA-65 ones (mldsa.ts): the chains it
// accepts, a refusal for each check it makes, its bounds at their limits and
// one past, its name constraints, RFC 6125 hostname matching and the keys a
// store distrusts. `crypto_pki_f64` runs the same suites in f64 mode.
import { accepts, bounds, constraints, distrust, hostnames, mldsa, reasons, refusals } from "./suites"

export const main = (): i32 =>
  accepts("") +
  refusals("") +
  mldsa("") +
  constraints("") +
  bounds("") +
  hostnames("") +
  reasons("") +
  distrust("")
