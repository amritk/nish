/**
 * `nish/crypto/pki-roots-host` — the two questions `nish/crypto/pki-roots`
 * asks the operating system: whether a path leads to a regular file, and
 * which roots the system's own certificate store holds. This file answers
 * them for Linux, macOS and the BSDs; `pki-roots-host.windows.ts`, its twin,
 * answers them on Windows (`docs/wp79-windows-target.md` §3.3), and a build
 * for that target compiles the twin in its place.
 *
 * **Native only**, as `nish/crypto/pki-roots` is (PKI-R4).
 *
 * Private helpers share the importing program's flat symbol namespace
 * (`docs/wp26-stdlib.md` §3e), which is why each one carries the module's name.
 */
import { realpathSync } from "nish:fs"

/**
 * Where `path` leads when that is a regular file, or `null`: a missing path,
 * a directory, and a FIFO or device, whose `open` could wait forever or whose
 * read never ends, are not a file of roots (PKI-R2).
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
 * The DER of every certificate in the system's own root store, for a host
 * whose roots live in one rather than in files. Here none do: the roots are
 * the bundle files and `/etc/ssl/certs`, which `nish/crypto/pki-roots` reads.
 *
 * @returns An empty list.
 */
export const pkiRootsHostStore = (): u8[][] => []

/**
 * Whether the defaults read `pkiSystemBundles()` and `/etc/ssl/certs`, the
 * paths where this host's system keeps its roots.
 *
 * @returns `true`: the files are the system's roots here.
 */
export const pkiRootsHostReadsFiles = (): boolean => true
