// NL2030: A field initializer does not build a C struct layout; build it in the constructor.
declare class Point {
  x: i32;
  y: i32;
}

class Holder {
  point: Point = new Point();
}
