/**
 * `nish/crypto/pki-roots-host` — the two questions `nish/crypto/pki-roots`
 * asks the operating system: whether a path leads to a regular file, and
 * which roots the system's own certificate store holds. This file answers
 * them for Linux and the BSDs. Its twins answer them where the system keeps a
 * store: `pki-roots-host.windows.ts` on Windows
 * (`docs/wp79-windows-target.md` §3.3) and `pki-roots-host.darwin.ts` on
 * macOS. A build for one of those targets compiles its twin in place of this
 * file.
 *
 * **Native only**, as `nish/crypto/pki-roots` is (PKI-R4).
 *
 * Private helpers share the importing program's flat symbol namespace
 * (`docs/wp26-stdlib.md` §3e), which is why each one carries the module's name.
 */
import { realpathSync } from "nish:fs"
import { PkiRootsStore } from "nish/crypto/pki-roots-records"

/**
 * Where `path` leads when that is a regular file, or `null`: a missing path,
 * a directory, and a FIFO or device, whose `open` could wait forever or whose
 * read never ends, are not a file of roots (PKI-R2). The same check as
 * `pki-roots-host.darwin.ts`: a fix to one belongs in both.
 *
 * @param path The path to resolve, as given; symbolic links are followed.
 * @returns The resolved path when it is a regular file, or `null`.
 */
export const pkiRootsHostRegular = (path: string): string | null => {
  const real = realpathSync(path)
  if (real.isErr()) {
    return null
  }
  const om: i64 = lstatOwnerModeSync(real.value).unwrapOr(toI64(-1))
  return om >= 0 && (om & 0xf000) === 0x8000 ? real.value : null
}

/**
 * The character that separates the directories of `SSL_CERT_DIR`, as
 * OpenSSL's `LIST_SEPARATOR_CHAR` does on this host.
 *
 * @returns `:` (58).
 */
export const pkiRootsHostListSeparator = (): i32 => 58

/**
 * What the system's own certificate store trusts and denies, for a host that
 * keeps one. Here there is none: the roots are the bundle files and
 * `/etc/ssl/certs`, which `nish/crypto/pki-roots` reads.
 *
 * @returns A store with nothing in it.
 */
export const pkiRootsHostStore = (): PkiRootsStore => new PkiRootsStore()

/**
 * Whether the defaults read `pkiSystemBundles()` and `/etc/ssl/certs`, the
 * paths where this host's system keeps its roots.
 *
 * @returns `true`: the files are the system's roots here.
 */
export const pkiRootsHostReadsFiles = (): boolean => true
