// `Square` implements `Shape`, so the importer's refusal can name it.
export interface Shape {
  side: i32;
  area(): i32;
}

export class Square implements Shape {
  side: i32;
  constructor(side: i32) {
    this.side = side;
  }
  area(): i32 {
    return this.side;
  }
}
