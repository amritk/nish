// WP60: a signature's parameters are typed, as a class method's are; an
// untyped one is the parse error every bodiless signature gets.
interface Shape {
  scale(by): i32;
}

export const test = (): number => 0;
