// The root package's own module, whoever imports it.
import { netAddress, tcpConnect } from "nish:net";

export class Client {
  port: i32;

  constructor(port: i32) {
    this.port = port;
  }

  dial(): i32 {
    const addr: u8[] = [];
    return netAddress(addr, "127.0.0.1", this.port) >= 0 && tcpConnect(addr) >= 0 ? 1 : 2;
  }
}
