// The two ends of `main.ts`'s connection.
import { readable, writable } from "nish:async"
import { netClose, netRead, netWrite, tcpAccept, tcpConnect } from "nish:net"

/** Takes one connection and sends back each byte it reads, plus one. */
export const serve = async (listen: i32): Promise<void> => {
  await readable(listen)
  const peer: u8[] = new Array<u8>(28)
  const fd = tcpAccept(listen, peer)
  await readable(fd)
  const buf: u8[] = new Array<u8>(8)
  const n = netRead(fd, buf, 0, 8)
  const back: u8[] = []
  for (let i: i32 = 0; i < n && i < buf.length; i++) {
    back.push(toU8(toI32(buf[i]) + 1))
  }
  console.log(`server: read ${n}, wrote ${netWrite(fd, back, 0, back.length)}`)
  netClose(fd)
};

/** Connects to `addr`, writes three bytes and prints what comes back. */
export const ask = async (addr: u8[]): Promise<void> => {
  const fd = tcpConnect(addr)
  await writable(fd)
  const msg: u8[] = [10, 20, 30]
  netWrite(fd, msg, 0, 3)
  await readable(fd)
  const buf: u8[] = new Array<u8>(8)
  const n = netRead(fd, buf, 0, 8)
  console.log(`client: read ${n}: ${buf[0]} ${buf[1]} ${buf[2]}`)
  netClose(fd)
};
