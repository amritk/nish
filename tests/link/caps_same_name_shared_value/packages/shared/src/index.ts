// In no `node_modules`: every package that uses it loads it by a relative import.
import { netAddress, tcpConnect } from "nish:net";

export const pick = (n: i32): i32 => (n > 0 ? n : 1);

export const dial = (port: i32): i32 => {
  const addr: u8[] = [];
  return netAddress(addr, "127.0.0.1", port) >= 0 && tcpConnect(addr) >= 0 ? 1 : 2;
};
