import { NET_TCP_HOLD, netSetOption } from "nish:net"

export const hold = (fd: i32): i32 => netSetOption(fd, NET_TCP_HOLD)
