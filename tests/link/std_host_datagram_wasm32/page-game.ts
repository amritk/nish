// A game over `nish/host/datagram` for tests/host-datagram/page/check.mjs,
// which plays the page: thin exports over each call of the module, and scratch
// bytes the page reads and writes as a game's buffer. It sits beside this link
// case so that every Nish source over the module is under tests/link.
import {
  datagramClose,
  datagramCloseCode,
  datagramCloseReason,
  datagramConnect,
  datagramDropped,
  datagramLastError,
  datagramMaxSize,
  datagramReceive,
  datagramSend,
  datagramState,
} from "nish/host/datagram"

/** A datagram's bytes, out or in. */
export const SCRATCH = new Array<u8>(65536)

/**
 * Connects to one of the URLs the checks use: 0 a path, 1 a whole `https:`
 * URL, 2 a path of 1025 bytes, 3 a whole `http:` URL, 4 a relative reference,
 * and 5 a path of exactly 1024 bytes. The certificate hash is `hashBytes`
 * bytes, `1, 2, 3, …`.
 */
export const dial = (which: i32, hashBytes: i32): boolean => {
  const hash: u8[] = []
  for (let i: i32 = 0; i < hashBytes; i++) {
    hash.push(toU8(i + 1))
  }
  if (which === 1) {
    return datagramConnect("https://example.test:4433/a", hash)
  }
  if (which === 2 || which === 5) {
    const parts: string[] = ["/"]
    const more: i32 = which === 2 ? 1024 : 1023
    for (let i: i32 = 0; i < more; i++) {
      parts.push("a")
    }
    return datagramConnect(parts.join(""), hash)
  }
  if (which === 3) {
    return datagramConnect("http://example.test/x", hash)
  }
  if (which === 4) {
    return datagramConnect("room?id=7", hash)
  }
  return datagramConnect("/game", hash)
}

/** Sends `n` scratch bytes from `at`. */
export const put = (at: i32, n: i32): boolean => datagramSend(SCRATCH, at, n)

/** Takes the next datagram into the scratch bytes at `at`. */
export const take = (at: i32): i32 => datagramReceive(SCRATCH, at)

export const state = (): i32 => datagramState()

export const closeReason = (): i32 => datagramCloseReason()

export const closeCode = (): i32 => datagramCloseCode()

export const maxSize = (): i32 => datagramMaxSize()

export const dropped = (way: i32): i32 => datagramDropped(way)

export const lastError = (): i32 => datagramLastError()

export const hangUp = (code: i32): void => {
  datagramClose(code)
}

export const main = (): void => {}
