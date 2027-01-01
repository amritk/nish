// WP60: an optional method, `area?()`, is no plain signature: a class that
// implements `Shape` would not have to define it, and a call through
// `<T extends Shape>` could find nothing to run.
interface Shape {
  area?(): i32;
}

export const test = (): number => 0;
