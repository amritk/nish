export class Lid {
  width: i32
  constructor(width: i32) {
    this.width = width
  }
  open(): i32 {
    return this.width ^ 8
  }
}

export class Crate {
  size: i32
  lid: Lid
  constructor(size: i32) {
    this.size = size
    this.lid = new Lid(size ^ 7)
  }
}
