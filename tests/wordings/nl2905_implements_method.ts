// NL2905: A class that implements an interface defines each method it declares, taking and returning the same types.
interface Shape {
  area(): i32;
}
export class Square implements Shape {
  side: i32;
  constructor(side: i32) {
    this.side = side;
  }
}
