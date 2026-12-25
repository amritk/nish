// WP99 S8: a struct's layout stays in its module, and the variable is the struct.
import { readStruct } from "nish:unsafe";

declare class Spot {
  x: i32
  y: i32
}
export declare const origin: Spot & CPtr;

export const main = (): i32 => {
  const at: Spot = readStruct(origin);
  return at.x;
};
