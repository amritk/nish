// The route a failing entropy source takes through the relay's self-signed
// identity, for the check in `tests/run.js` that runs this program twice: as
// it is, and under a helper that makes `getrandom` answer EPERM to every size
// but 16 (the Map seed). `relayMintIdentity` draws its P-256 scalar first, 32
// bytes, so under the helper that draw fails. It prints `minted` when a key
// and certificate came back, or `null: <id.error>` when none did: with the
// source answering that is `minted`; with it failing, the null with the
// error the relay prints before it refuses to start, exit 0. A route that
// went back to `crypto.getRandomValues` would exit 1 instead.
import { Secret, wipe } from "nish:secret"
import { RelayIdentity, relayMintIdentity } from "../../../examples/relay/identity"

export const main = (): i32 => {
  const id = new RelayIdentity()
  const key: Secret<u8[]> | null = relayMintIdentity(toI64(0), id)
  if (key === null) {
    console.log(`null: ${id.error}`)
    return 0
  }
  wipe(key)
  console.log(id.chain.length === 1 && id.hash.length > 0 ? "minted" : "empty")
  return 0
}
