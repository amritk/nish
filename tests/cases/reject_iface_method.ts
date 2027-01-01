// An interface method is a plain signature (WP60): a generic one with the
// optional marker is neither, and is refused as NL2904.
export interface Shape {
  x: i32;
  area?<T>(of: T): i32;
}
