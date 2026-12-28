// A search compares with `===`, which vectors do not have.
import { i32x4, splatI32x4 } from "nish:simd";

export const g = (xs: i32x4[]): boolean => xs.includes(splatI32x4(0));
