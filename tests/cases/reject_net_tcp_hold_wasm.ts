import { NET_TCP_HOLD, NET_TCP_JOINABLE, netSetOption } from "nish:net"

// Both ids are options of `netSetOption`, which a wasm32 build has no system for.
export const joinable = (listener: i32): i32 => netSetOption(listener, NET_TCP_JOINABLE, 1)
export const hold = (fd: i32): i32 => netSetOption(fd, NET_TCP_HOLD, 1)
