// #161's other half: the argument is this module's `Shape` itself, not an
// implementer. The two `Shape`s once shared a type id, so an id comparison took
// one for the other. Since WP57 S3d each has its own, and the call is refused.
import { areaOf } from "./lib";

interface Shape {
  area: i32;
}

export const main = (): i32 => {
  const own: Shape = { area: 4 };
  return areaOf(own);
};
