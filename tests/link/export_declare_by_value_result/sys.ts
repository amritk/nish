// WP99 S5: a struct C returns by value is built in the module that declares it,
// so an importer, which has no layout for `Point`, cannot be given one.
declare class Point {
  x: i32
  y: i32
}
export declare function origin(): ByValue<Point>
