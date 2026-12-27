/**
 * `nish/crypto/pki-roots-host` on macOS: the twin a build for
 * `aarch64-apple-darwin` or `x86_64-apple-darwin` compiles in place of
 * `pki-roots-host.ts`. The bundle file macOS ships, `/etc/ssl/cert.pem`, comes
 * with the OS version and does not follow the machine's settings: it lacks a
 * root an administrator or a user has trusted and still holds one they have
 * denied. Both come from the trust settings the Keychain keeps, through
 * Security.framework (PKI-R7).
 *
 * Private helpers share the importing program's flat symbol namespace
 * (`docs/wp26-stdlib.md` §3e), which is why each one carries the module's name.
 */
// biome-ignore-all lint/style/useNamingConvention: the declarations name C symbols
import { realpathSync } from "nish:fs"
import { PkiRootsStore, pkiRootsRecords } from "nish/crypto/pki-roots-records"

/** `runtime/runtime-keychain.c`: the certificates the trust settings decide for TLS, as `nish/crypto/pki-roots-records` reads them, complete only when the answer is at most `n`. */
declare function nishpki_trust_read(buf: u8[], n: u64): i32

/**
 * The first buffer's size, 1 MiB: several times the roots macOS ships, so
 * that one read of the settings is the usual case and not two.
 */
const PKI_ROOTS_HOST_FIRST_BYTES: i32 = 1048576

/**
 * Where `path` leads when that is a regular file, or `null`: a missing path,
 * a directory, and a FIFO or device, whose `open` could wait forever or whose
 * read never ends, are not a file of roots (PKI-R2). The same check as
 * `pki-roots-host.ts`: a fix to one belongs in both.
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
 * The certificates the system, admin and user trust settings trust or deny for
 * TLS, in that order. One that two of them decide is there twice, in both
 * lists when they disagree. Each domain that could not be listed, each
 * certificate whose bytes could not be copied, and settings past 16 MiB, or
 * that outgrow the second buffer, as a whole give one empty trusted entry,
 * which the caller counts as skipped.
 *
 * @returns What the three trust and what any of them denies.
 */
export const pkiRootsHostStore = (): PkiRootsStore => {
  const out: PkiRootsStore = new PkiRootsStore()
  let size: i32 = PKI_ROOTS_HOST_FIRST_BYTES
  // A second pass for settings larger than the first buffer, or that grew.
  for (let attempt: i32 = 0; attempt < 2 && size > 0; attempt = attempt + 1) {
    const buf: u8[] = new Array<u8>(size)
    const got: i32 = nishpki_trust_read(buf, toU64(buf.length))
    if (got >= 0 && got <= toI32(buf.length)) {
      pkiRootsRecords(out, buf, got)
      return out
    }
    size = got
  }
  const unread: u8[] = []
  out.trusted.push(unread)
  return out
}

/**
 * Whether the defaults read `pkiSystemBundles()` and `/etc/ssl/certs`, the
 * paths where this host's system keeps its roots.
 *
 * @returns `true`: `/etc/ssl/cert.pem` holds the roots macOS ships.
 */
export const pkiRootsHostReadsFiles = (): boolean => true
