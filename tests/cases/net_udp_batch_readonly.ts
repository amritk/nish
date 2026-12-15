// `udpRecvBatch` writes each length into `lens`: a `readonly i32[]` there
// is refused as a store through it is.
import { udpRecvBatch } from "nish:net"
const b: u8[] = [1]
const lens: readonly i32[] = [0]
const r = udpRecvBatch(-1, b, 1, 1, lens, b)
if (r.ok) console.log("x")
