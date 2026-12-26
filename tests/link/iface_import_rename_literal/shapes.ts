export interface Measured {
  area(): i32
}

export class Square implements Measured {
  side: i32 = 1

  area(): i32 {
    return this.side * this.side
  }
}
