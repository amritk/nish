import { readStruct } from "nish:unsafe";

declare class Point {
  x: f64;
  y: f64;
}
declare const origin: Point & CPtr;

export const width = (): i32 => {
  const at: Point = readStruct(origin);
  return at.x > at.y ? 1 : 0;
};
