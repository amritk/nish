// WP99 S8: two modules may each have a private class `Point`, and those are two
// layouts, so one C variable cannot be declared with both.
import { readStruct } from "nish:unsafe";
import { width } from "./other";

declare class Point {
  x: i32;
  y: i32;
}
declare const origin: Point & CPtr;

export const main = (): i32 => {
  const at: Point = readStruct(origin);
  return at.x + width();
};
