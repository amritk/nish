// WP79 S4: the Windows ROOT store reaches `pkiLoadRootsFor`
// (docs/wp79-windows-target.md §4.1). The windows section of tests/run.js
// links it as `nish_pki_roots.exe` and runs it under Wine, whose crypt32 fills
// the ROOT store from the host's certificates; CI's windows job runs the same
// file natively. With neither `SSL_CERT_FILE` nor `SSL_CERT_DIR` and no
// directories or bundles, every root the load keeps came from the store; with
// `SSL_CERT_FILE` naming a file that is missing, the store is not read
// (PKI-R5 on Windows). The answer is the exit status: 0, or the number of the first check that failed,
// with a line on stderr naming it.

import { PKI_ROOTS_SYSTEM_STORE, PkiRoots, pkiLoadRootsFor } from "nish/crypto/pki-roots"

const fail = (n: number, what: string): number => {
  writeError(`nish_pki_roots: check ${n} failed: ${what}\n`);
  return n;
};

export const main = (): number => {
  const roots: PkiRoots = pkiLoadRootsFor(null, null, [], []);
  if (roots.sources.length !== 1 || roots.sources[0] !== PKI_ROOTS_SYSTEM_STORE) {
    return fail(1, `the sources are ${roots.sources.length}, not the system store alone`);
  }
  if (roots.roots.length === 0) {
    return fail(2, "the ROOT store gave no root the load kept");
  }
  const named: PkiRoots = pkiLoadRootsFor("nish-pki-roots-missing.pem", null, [], []);
  if (named.sources.length !== 0 || named.roots.length !== 0) {
    return fail(3, `a set SSL_CERT_FILE that is missing gave ${named.roots.length} roots from ${named.sources.length} sources`);
  }
  console.log(`roots ${roots.roots.length}`);
  return 0;
};
