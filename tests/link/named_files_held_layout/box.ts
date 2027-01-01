// Not named on the command line. `main.ts` hands `Box` to a host, so the header
// defines it, and the C struct it holds first. `Private` is handed to no one:
// its layout restates libc's and stays out of the header.
declare class Packet {
  tag: i32
  size: i32
}

declare class timeval {
  sec: i64
  usec: i64
}

export class Box {
  n: i32
  p: Packet
  constructor(n: i32) {
    this.n = n
    const p = new Packet()
    p.tag = n & 15
    p.size = n
    this.p = p
  }
}

export class Private {
  t: timeval
  constructor() {
    this.t = new timeval()
  }
}
