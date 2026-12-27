// #193, the interface form: `./lib`'s `Shape` is private and this module
// declares its own. Both were once one type id, so this `Shape` was passed to
// `nameOf` with no coercion, and `s.name` read past the one field it has. Since
// WP57 S3d they are two types, and passing one for the other is refused.
import { nameOf } from "./lib";

interface Shape {
  area: f64;
}

export const main = (): i32 => {
  const s: Shape = { area: toF64(2) };
  console.log(nameOf(s));
  return 0;
};
