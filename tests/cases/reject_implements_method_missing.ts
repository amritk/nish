// WP60: a class that `implements` an interface defines each method it declares.
interface Shape {
  area(): i32;
}

export class Square implements Shape {
  side: i32;

  constructor(side: i32) {
    this.side = side;
  }
}
