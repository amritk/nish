// The routes a failing entropy source takes through `nish/net/tls/ticket`,
// for the check in `tests/run.js` that runs this program twice: as it is, and
// under a helper that makes `getrandom` answer EPERM to every size but 16
// (the Map seed, and a ticket key's id). It draws a ticket key, then seals a
// ticket under a fixed key, and prints `<key> <kept> <sealed>`: whether a key
// came back, whether the key's info kept its id, time and count, and whether
// the seal wrote bytes. With the source answering that is `true false true`;
// with it failing the id's 16-byte draw passes and the key's 32-byte one does
// not, so the draw answers null and leaves `info` as it was, id included, and
// the seal's 12-byte nonce fails, so it answers 0: `false true false`. A route that went back to
// `crypto.getRandomValues` would exit 1 instead.
import { secret, wipe } from "nish:secret"
import { tlsSuiteHashLength, TLS_AES_128_GCM_SHA256 } from "nish/net/tls/schedule"
import { TlsTicketKeyInfo, TlsTicketState, tlsTicketKeyDraw, tlsTicketSeal, tlsTicketSize } from "nish/net/tls/ticket"

/** 100 hours past the epoch, in nanoseconds: any fixed time does. */
const NOW: i64 = 360000000000000

export const main = (): i32 => {
  const drawnInfo: TlsTicketKeyInfo = new TlsTicketKeyInfo()
  drawnInfo.id = new Array<u8>(16)
  drawnInfo.id.fill(toU8(9))
  drawnInfo.createdAt = 5
  drawnInfo.sealed = 7
  const drawn = tlsTicketKeyDraw(drawnInfo, NOW)
  const keyed = drawn !== null
  let nines: i32 = 0
  for (const b of drawnInfo.id) {
    if (b === toU8(9)) {
      nines = nines + 1
    }
  }
  const kept = nines === 16 && drawnInfo.createdAt === 5 && drawnInfo.sealed === 7
  if (drawn !== null) {
    wipe(drawn)
  }
  const info: TlsTicketKeyInfo = new TlsTicketKeyInfo()
  info.id = new Array<u8>(16)
  info.id.fill(toU8(3))
  info.createdAt = NOW
  const fixed: u8[] = new Array<u8>(32)
  fixed.fill(toU8(4))
  const key = secret(fixed)
  const state: TlsTicketState = new TlsTicketState()
  state.suite = TLS_AES_128_GCM_SHA256
  state.lifetime = 7200
  state.pskLength = tlsSuiteHashLength(TLS_AES_128_GCM_SHA256)
  const out: u8[] = new Array<u8>(tlsTicketSize(state))
  const sealed: i32 = tlsTicketSeal(key, info, state, NOW, out)
  wipe(key)
  console.log(`${keyed} ${kept} ${sealed > 0}`)
  return 0
}
