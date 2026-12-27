/**
 * `nish/crypto/pki-roots-host` on Windows: the twin a build for
 * `x86_64-w64-windows-gnu` compiles in place of `pki-roots-host.ts`
 * (`docs/wp79-windows-target.md` §3.3). Windows has no `lstat` mode to ask
 * and keeps its roots in the `ROOT` system store rather than in a bundle
 * file, so both answers come from Win32 here.
 *
 * Private helpers share the importing program's flat symbol namespace
 * (`docs/wp26-stdlib.md` §3e), which is why each one carries the module's name.
 */
// biome-ignore-all lint/style/useNamingConvention: the declarations name C symbols
import { realpathSync } from "nish:fs"
import { PkiRootsStore, pkiRootsRecords } from "nish/crypto/pki-roots-records"

/** `runtime/runtime-os.c`: the `ROOT` store as `[u32 BE length][DER]` records, written only when all fit in `n`. */
declare function nishpki_store_read(buf: u8[], n: u64): i32

/**
 * Where `path` leads when that is a regular file, or `null`. `fileOpen` on
 * Windows opens only a disk file and refuses a directory, a pipe, a console
 * and a device, so a path it opens is a regular file (PKI-R2).
 *
 * @param path The path to resolve, as given; symbolic links are followed.
 * @returns The resolved path when it is a regular file, or `null`.
 */
export const pkiRootsHostRegular = (path: string): string | null => {
  const real = realpathSync(path)
  if (real.isErr()) {
    return null
  }
  const fd: i32 = fileOpen(real.value).unwrapOr(toI32(-1))
  if (fd < 0) {
    return null
  }
  fileClose(fd).isOk()
  return real.value
}

/**
 * The character that separates the directories of `SSL_CERT_DIR`, as
 * OpenSSL's `LIST_SEPARATOR_CHAR` does on this host.
 *
 * @returns `;` (59), since a Windows path holds a `:` after its drive letter.
 */
export const pkiRootsHostListSeparator = (): i32 => 59

/**
 * The DER of every certificate in the current user's `ROOT` system store,
 * the store Schannel and the browsers trust, in the store's order (PKI-R9).
 * A store that does not open, or one past 16 MiB, gives an empty list, as a
 * missing bundle file does.
 *
 * @returns The store's certificates, all as trusted: the ones Windows
 *   distrusts are in another store, `Disallowed`, which is not read (PKI-R11).
 */
export const pkiRootsHostStore = (): PkiRootsStore => {
  const out: PkiRootsStore = new PkiRootsStore()
  const none: u8[] = []
  let size: i32 = nishpki_store_read(none, toU64(none.length))
  for (let attempt: i32 = 0; attempt < 2 && size > 0; attempt = attempt + 1) {
    const buf: u8[] = new Array<u8>(size)
    const got: i32 = nishpki_store_read(buf, toU64(buf.length))
    if (got >= 0 && got <= toI32(buf.length)) {
      pkiRootsRecords(out, buf, got)
      return out
    }
    size = got
  }
  return out
}

/**
 * Whether the defaults read `pkiSystemBundles()` and `/etc/ssl/certs`. On
 * Windows those paths are drive-rooted, `C:\etc\ssl\...`, a directory any
 * user can create, so the defaults are the `ROOT` store alone (PKI-R12).
 *
 * @returns `false`: no file is read unless a variable names it.
 */
export const pkiRootsHostReadsFiles = (): boolean => false
