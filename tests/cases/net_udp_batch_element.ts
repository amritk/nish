// `udpSendBatch` reads its offsets, lengths, address offsets, segment
// sizes and ECN marks as `i32[]`: a `u8[]` there is refused.
import { udpSendBatch } from "nish:net"
const b: u8[] = [1]
const offs: u8[] = [0]
const r = udpSendBatch(-1, b, offs, [1], b, [0], [0], [0], 1)
if (r.ok) console.log("x")
