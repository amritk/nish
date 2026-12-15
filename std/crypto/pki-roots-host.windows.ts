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

/** `runtime/runtime-os.c`: the `ROOT` store as `[u32 BE length][DER]` records, written only when all fit in `n`. */
declare function nishpki_store_read(buf: u8[], n: u64): i32

/** The most certificates one read of the store keeps, as `PKI_ROOTS_MAX_ROOTS` bounds a load. */
const PKI_ROOTS_HOST_MAX_CERTS: i32 = 4096

/** The most bytes the store's records fill: `NISHPKI_STORE_MAX` in `runtime/runtime-os.c`. */
const PKI_ROOTS_HOST_MAX_BYTES: i32 = 16777216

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
 * @returns The certificates' DER, at most 4096 of them.
 */
export const pkiRootsHostStore = (): u8[][] => {
  const out: u8[][] = []
  const none: u8[] = []
  let size: i32 = nishpki_store_read(none, toU64(none.length))
  for (let attempt: i32 = 0; attempt < 2 && size > 0; attempt = attempt + 1) {
    const buf: u8[] = new Array<u8>(size)
    const got: i32 = nishpki_store_read(buf, toU64(buf.length))
    if (got >= 0 && got <= toI32(buf.length)) {
      pkiRootsHostSplit(out, buf, got)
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

/**
 * Cuts `buf[0 .. n)` into its length-prefixed records; a record that runs
 * past `n`, or one of 16 MiB or more, ends the list.
 */
const pkiRootsHostSplit = (out: u8[][], buf: u8[], n: i32): void => {
  const end: i32 = n < toI32(buf.length) ? n : toI32(buf.length)
  let at: i32 = 0
  while (toI32(out.length) < PKI_ROOTS_HOST_MAX_CERTS) {
    // `at` stays under 2^25 (each step adds at most 2^24 + 4 and the store
    // is under 16 MiB), so `at + 4` and `from + len` cannot overflow.
    if (at < 0 || at > PKI_ROOTS_HOST_MAX_BYTES || at + 4 > end || at + 4 > toI32(buf.length)) {
      return
    }
    // The last byte is read first: once it is in range the three below it are proved.
    const b3: i32 = toI32(buf[at + 3])
    const b2: i32 = toI32(buf[at + 2])
    const b1: i32 = toI32(buf[at + 1])
    const b0: i32 = toI32(buf[at])
    const len: i32 = (b1 << 16) | (b2 << 8) | b3
    const from: i32 = at + 4
    if (
      b0 !== 0 ||
      len < 0 ||
      len > PKI_ROOTS_HOST_MAX_BYTES ||
      len > end - from ||
      from + len > toI32(buf.length)
    ) {
      return
    }
    // A loop, not `nish/bytes`: importing it would put its variable-time scan
    // kernels in std/crypto's IR (BYTES-2, docs/security/bytes.md). `der[i]`
    // is bounded by `der.length` and `buf[j]` by its own guard (which also
    // keeps `j++` under `buf.length`), so the copy adds no panic site.
    const der: u8[] = new Array<u8>(len)
    let j: i32 = from
    for (let i: i32 = 0; i < toI32(der.length); i++) {
      if (j < 0 || j >= toI32(buf.length)) {
        return
      }
      der[i] = buf[j]
      j++
    }
    out.push(der)
    at = from + len
  }
}
