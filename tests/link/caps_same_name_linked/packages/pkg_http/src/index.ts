// A workspace package: `node_modules/pkg_http` links here.
import { netAddress, tcpConnect } from "nish:net";

export const fetchText = (port: i32): i32 => {
  const addr: u8[] = [];
  return netAddress(addr, "127.0.0.1", port) >= 0 && tcpConnect(addr) >= 0 ? 1 : 2;
};
