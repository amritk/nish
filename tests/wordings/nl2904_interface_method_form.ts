// NL2904: An interface method is a plain signature, so a generic or optional one has no form to check against a class's.
interface Shape {
  area<T>(of: T): i32;
}
