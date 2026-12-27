import { Crate } from "./crates"

export interface Holder {
  held(): Crate
  put(crate: Crate): i32
}

export class Fresh implements Holder {
  size: i32
  constructor(size: i32) {
    this.size = size
  }
  held(): Crate {
    return new Crate(this.size)
  }
  put(crate: Crate): i32 {
    return crate.size
  }
}

export class Kept implements Holder {
  crate: Crate
  constructor(size: i32) {
    this.crate = new Crate(size)
  }
  held(): Crate {
    return this.crate
  }
  put(crate: Crate): i32 {
    return crate.lid.width
  }
}
