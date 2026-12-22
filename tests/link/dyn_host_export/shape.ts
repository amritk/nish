// `Shape` declares `area`; `Square` implements it.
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
