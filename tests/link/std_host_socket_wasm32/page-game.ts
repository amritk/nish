// A game over `nish/host/socket` for tests/host-socket/page/check.mjs, which
// plays the page: thin exports over each call of the module, and scratch bytes
// the page reads and writes as a game's buffer. It sits beside this link case
// so that every Nish source over the module is under tests/link.
import {
  socketBufferedAmount,
  socketClose,
  socketCloseCode,
  socketConnect,
  socketLastError,
  socketReceive,
  socketSend,
  socketState,
} from "nish/host/socket"

/** A message's bytes, out or in. */
export const SCRATCH = new Array<u8>(262144)

/**
 * Connects to one of the URLs the checks use: 0 a path, 1 a whole `wss:` URL,
 * 2 a path of 1025 bytes, 3 a whole `http:` URL, 4 a relative reference, and
 * 5 a path of exactly 1024 bytes.
 */
export const dial = (which: i32): boolean => {
  if (which === 1) {
    return socketConnect("wss://example.test/a")
  }
  if (which === 2 || which === 5) {
    const parts: string[] = ["/"]
    const more: i32 = which === 2 ? 1024 : 1023
    for (let i: i32 = 0; i < more; i++) {
      parts.push("a")
    }
    return socketConnect(parts.join(""))
  }
  if (which === 3) {
    return socketConnect("http://example.test/x")
  }
  if (which === 4) {
    return socketConnect("room?id=7")
  }
  return socketConnect("/ws")
}

/** Sends `n` scratch bytes from `at`. */
export const put = (at: i32, n: i32): boolean => socketSend(SCRATCH, at, n)

/** Takes the next message into the scratch bytes at `at`. */
export const take = (at: i32): i32 => socketReceive(SCRATCH, at)

export const state = (): i32 => socketState()

export const closeCode = (): i32 => socketCloseCode()

export const buffered = (): i32 => socketBufferedAmount()

export const lastError = (): i32 => socketLastError()

export const hangUp = (code: i32): void => {
  socketClose(code)
}

export const main = (): void => {}
