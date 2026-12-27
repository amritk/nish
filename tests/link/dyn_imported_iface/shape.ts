// `Shape` declares `area`; `Square` and `Rect` implement it.
export interface Shape {
  area(): i32
}

export class Square implements Shape {
  side: i32
  constructor(side: i32) {
    this.side = side
  }
  area(): i32 {
    return this.side * this.side
  }
}

export class Rect implements Shape {
  w: i32
  h: i32
  constructor(w: i32, h: i32) {
    this.w = w
    this.h = h
  }
  area(): i32 {
    return this.w * this.h
  }
}
