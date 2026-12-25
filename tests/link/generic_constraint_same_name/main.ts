// #161: a constraint is a declaration, not a name. This module's private
// `Shape` is not `./lib`'s, so `Circle implements Shape` says nothing about
// `areaOf`'s bound. The two interfaces are legal beside each other since WP57
// S3d, so the call is what is refused.
import { areaOf } from "./lib";

interface Shape {
  radius: i32;
}

class Circle implements Shape {
  radius: i32 = 3;
}

export const main = (): i32 => areaOf(new Circle());
