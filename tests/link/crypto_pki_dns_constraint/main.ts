// A dNSName name constraint that is not a DNS name is refused with
// PKI_ERR_NAME_CONSTRAINTS, whether it is excluded or permitted and whether or
// not a sound constraint stands beside it. A sound one still decides by the
// names: each control below is the same leaf under a constraint that is a name.
// docs/security/crypto-pki.md, PKI-34.
import { Suite } from "nish/testing"
import { PKI_ERR_NAME_CONSTRAINTS, PKI_OK, PkiTrustStore, pkiReason, pkiTrustStore, pkiVerifyServer } from "nish/crypto/pki"
import { X509Certificate, x509ParseCertificate } from "nish/crypto/x509"
import { fromHex } from "../crypto_x25519/hex"
import {
  DNS_LEAF,
  DNS_NOW_MS,
  DNS_ROOT,
  INT_EX_HIT,
  INT_EX_INNER,
  INT_EX_LEAD,
  INT_EX_OTHER,
  INT_EX_SECOND,
  INT_EX_STAR,
  INT_EX_TRAIL,
  INT_EX_TWO,
  INT_PM_ALL,
  INT_PM_DOT,
  INT_PM_OK,
  INT_PM_STAR
} from "./certs"

/** Checks the code the leaf's chain through `int` answers. */
const chain = (s: Suite, store: PkiTrustStore, name: string, int: string, want: i32): void => {
  const code: i32 = pkiVerifyServer([fromHex(DNS_LEAF), fromHex(int)], "www.example.com", DNS_NOW_MS, store).code
  if (code === want) {
    s.pass(name)
  } else {
    s.fail(name, pkiReason(code))
  }
}

export const main = (): i32 => {
  const s = new Suite("pki dns constraint")
  const root: X509Certificate | null = x509ParseCertificate(fromHex(DNS_ROOT))
  if (root === null) {
    s.fail("the root parses", "null")
    return s.done()
  }
  const store: PkiTrustStore = pkiTrustStore([root])
  chain(s, store, "excluded example.org: accepted", INT_EX_OTHER, PKI_OK)
  chain(s, store, "excluded .example.org: accepted", INT_EX_LEAD, PKI_OK)
  chain(s, store, "excluded example.org.: accepted", INT_EX_TRAIL, PKI_OK)
  chain(s, store, "excluded .example.com: refused", INT_EX_HIT, PKI_ERR_NAME_CONSTRAINTS)
  chain(s, store, "excluded *.example.com: refused", INT_EX_STAR, PKI_ERR_NAME_CONSTRAINTS)
  chain(s, store, "excluded ..example.com: refused", INT_EX_TWO, PKI_ERR_NAME_CONSTRAINTS)
  chain(s, store, "excluded www..example.com: refused", INT_EX_INNER, PKI_ERR_NAME_CONSTRAINTS)
  chain(s, store, "excluded example.org, *.example.com: refused", INT_EX_SECOND, PKI_ERR_NAME_CONSTRAINTS)
  chain(s, store, "permitted example.com: accepted", INT_PM_OK, PKI_OK)
  chain(s, store, "permitted example.com, *.example.org: refused", INT_PM_STAR, PKI_ERR_NAME_CONSTRAINTS)
  chain(s, store, "permitted the empty name: accepted", INT_PM_ALL, PKI_OK)
  chain(s, store, "permitted a single dot: accepted", INT_PM_DOT, PKI_OK)
  return s.done()
}
