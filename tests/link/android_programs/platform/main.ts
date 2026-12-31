// What a program says and does differently because it runs on Android: its
// name for the system, where a save is kept, which store holds a secret, and
// that a listener asking for io_uring serves descriptors instead.
import { NET_LISTEN_RING, netClose, netRingState, tcpListenFlags } from "nish:net"
import { secret, wipe } from "nish:secret"
import {
  CRED_BACKEND_AUTO,
  CRED_BACKEND_FILE,
  CRED_BACKEND_SECRET_SERVICE,
  CRED_OK,
  CredentialStore,
} from "nish/credential"
import { saveFolders } from "nish/host/save-place"

export const main = (): i32 => {
  console.log(process.platform)
  console.log(saveFolders(process.platform, null, "/home/ada", null, "g").join("|"))
  console.log(saveFolders(process.platform, "/data/ada", "/home/ada", null, "g").join("|"))

  const service = new CredentialStore("phone", CRED_BACKEND_SECRET_SERVICE)
  console.log(service.detail())
  const auto = new CredentialStore("phone", CRED_BACKEND_AUTO)
  const bytes: u8[] = [1, 2, 3]
  const token = secret(bytes)
  const kept: boolean = auto.set("ada", token) === CRED_OK
  wipe(token)
  console.log(`${kept} ${auto.backendOf("ada") === CRED_BACKEND_FILE}`)

  const listener = tcpListenFlags("127.0.0.1", 0, 1, NET_LISTEN_RING)
  console.log(`${listener >= 0} ${netRingState()}`)
  netClose(listener)
  return 0
}
