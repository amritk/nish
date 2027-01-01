// #173: `implements` names a declaration, not a name. This module's `Shape` is
// not `./lib`'s, so `Circle` does not implement it. It used to be accepted by
// comparing the two names, and `s.name` then read `Circle`'s `area` as a string
// pointer. Two private interfaces of one name are legal since WP57 S3d, so the
// conversion is what is refused.
import { Circle } from "./lib";

interface Shape {
  radius: f64;
  name: string;
}

export const main = (): i32 => {
  const s: Shape = new Circle();
  console.log(s.name);
  return 0;
};
