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
import { realpathSync } from "nish:fs"

/** `runtime/runtime-os.c`: the `ROOT` store as `[u32 BE length][DER]` records, written only when all fit in `n`. */
declare function nishpki_store_read(buf: u8[], n: u64): i32

/** The most certificates one read of the store keeps, as `PKI_ROOTS_MAX_ROOTS` bounds a load. */
const PKI_ROOTS_HOST_MAX_CERTS: i32 = 4096

/**
 * Where `path` leads when that is a regular file, or `null`. `fileOpen` on
 * Windows opens only a disk file and refuses a directory, a pipe, a console
 * and a device, so a path it opens is a regular file (PKI-R2).
 *
 * @param path The path to resolve, as given; symbolic links are followed.
 * @returns The resolved path when it is a regular file, or `null`.
 */
export const pkiRootsHostRegular = (path: string): string | null => {
  const real: string | null = realpathSync(path)
  if (real === null) {
    return null
  }
  const fd: i32 = fileOpen(real)
  if (fd < 0) {
    return null
  }
  fileClose(fd)
  return real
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
 * @returns The certificates' DER, at most 4096 of them.
 */
export const pkiRootsHostStore = (): u8[][] => {
  const out: u8[][] = []
  let size: i32 = nishpki_store_read([], toU64(0))
  for (let attempt: i32 = 0; attempt < 2 && size > 0; attempt = attempt + 1) {
    const buf: u8[] = new Array<u8>(size)
    const got: i32 = nishpki_store_read(buf, toU64(size))
    if (got >= 0 && got <= size) {
      pkiRootsHostSplit(out, buf, got)
      return out
    }
    size = got
  }
  return out
}

/** Cuts `buf[0 .. n)` into its length-prefixed records; a record that runs past `n` ends the list. */
const pkiRootsHostSplit = (out: u8[][], buf: u8[], n: i32): void => {
  const end: i32 = n < toI32(buf.length) ? n : toI32(buf.length)
  let at: i32 = 0
  while (at + 4 <= end && toI32(out.length) < PKI_ROOTS_HOST_MAX_CERTS) {
    // The length's last byte: the other three sit just below it.
    const last: i32 = at + 3
    if (last < 3 || last >= buf.length) {
      return
    }
    const len: i32 =
      (toI32(buf[last - 3]) << 24) | (toI32(buf[last - 2]) << 16) | (toI32(buf[last - 1]) << 8) | toI32(buf[last])
    if (len < 0 || len > end - at - 4) {
      return
    }
    out.push(buf.slice(at + 4, at + 4 + len))
    at = at + 4 + len
  }
}
